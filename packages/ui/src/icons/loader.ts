import { createIconCache, type PXIconCache } from './cache'
import { parseIconName, type PXIconDefinition } from './contracts'
import {
  resolveIcon,
  resolveIconAsync,
  type PXIconResolverContext,
  type PXResolveIconOptions,
  type PXResolvedIcon,
} from './resolver'

export interface PXIconLoaderOptions {
  cache?: PXIconCache
  cacheMisses?: boolean
  maxCacheEntries?: number
  ttlMs?: number
  now?: () => number
}

export interface PXIconLoader {
  cache: PXIconCache
  load: (
    input: string | PXIconDefinition,
    options?: PXResolveIconOptions,
  ) => Promise<PXResolvedIcon>
  preload: (
    names: readonly string[],
    options?: PXResolveIconOptions,
  ) => Promise<PromiseSettledResult<PXResolvedIcon>[]>
  invalidate: (key?: string) => void
  getPendingCount: () => number
}

interface HitMeta {
  source: 'registry' | 'adapter'
  resolvedName: string | null
  adapterName?: string
}

export function createIconLoader(
  context: PXIconResolverContext,
  options: PXIconLoaderOptions = {},
): PXIconLoader {
  const cache =
    options.cache ??
    createIconCache({
      maxEntries: options.maxCacheEntries,
      ttlMs: options.ttlMs,
      now: options.now,
    })
  const cacheMisses = Boolean(options.cacheMisses)
  const inFlight = new Map<string, Promise<PXResolvedIcon>>()
  const metaMap = new Map<string, HitMeta>()
  const missed = new Set<string>()

  async function load(
    input: string | PXIconDefinition,
    resolveOptions: PXResolveIconOptions = {},
  ): Promise<PXResolvedIcon> {
    if (input && typeof input === 'object') {
      return resolveIcon(input, context, resolveOptions)
    }

    const defaultCollection =
      resolveOptions.defaultCollection ?? context.config.defaultCollection
    const parsed = parseIconName(input, defaultCollection)
    if (!parsed.valid) {
      return resolveIconAsync(input, context, resolveOptions)
    }

    const key = parsed.canonical
    const cached = cache.get(key)
    if (cached) {
      const meta = metaMap.get(key)
      return {
        found: true,
        source: meta?.source ?? 'registry',
        ref: parsed,
        definition: cached,
        resolvedName: meta?.resolvedName ?? key,
        ...(meta?.adapterName ? { adapterName: meta.adapterName } : {}),
      }
    }

    if (cacheMisses && missed.has(key)) {
      return {
        found: false,
        source: 'missing',
        ref: parsed,
        definition: null,
        resolvedName: null,
      }
    }

    const existing = inFlight.get(key)
    if (existing) return existing

    const task = resolveIconAsync(input, context, resolveOptions)
      .then((res) => {
        if (
          res.found &&
          res.definition &&
          (res.source === 'registry' || res.source === 'adapter')
        ) {
          if (cache.set(key, res.definition)) {
            metaMap.set(key, {
              source: res.source,
              resolvedName: res.resolvedName,
              adapterName: res.adapterName,
            })
            missed.delete(key)
          }
        } else if (cacheMisses && res.source === 'missing') {
          missed.add(key)
        }
        return res
      })
      .finally(() => {
        inFlight.delete(key)
      })

    inFlight.set(key, task)
    return task
  }

  return {
    cache,
    load,
    preload: (names, resolveOptions) =>
      Promise.allSettled(names.map((n) => load(n, resolveOptions))),
    invalidate: (key) => {
      if (key === undefined) {
        cache.clear()
        metaMap.clear()
        missed.clear()
        return
      }
      const parsed = parseIconName(key, context.config.defaultCollection)
      const target = parsed.valid ? parsed.canonical : key.trim()
      cache.delete(target)
      metaMap.delete(target)
      missed.delete(target)
    },
    getPendingCount: () => inFlight.size,
  }
}
