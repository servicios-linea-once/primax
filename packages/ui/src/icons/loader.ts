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
  const maxEntries = Math.max(0, Math.floor(options.maxCacheEntries ?? 128))
  const defaultTtlMs =
    typeof options.ttlMs === 'number' && options.ttlMs > 0
      ? options.ttlMs
      : undefined
  const now = options.now ?? (() => Date.now())
  const cache =
    options.cache ??
    createIconCache({
      maxEntries: options.maxCacheEntries,
      ttlMs: options.ttlMs,
      now,
    })
  const cacheMisses = Boolean(options.cacheMisses)
  const inFlight = new Map<string, Promise<PXResolvedIcon>>()
  const metaMap = new WeakMap<PXIconDefinition, HitMeta>()
  const missed = new Map<string, number>()
  let clearEpoch = 0
  const keyEpochs = new Map<string, number>()

  function hasValidMiss(key: string): boolean {
    const exp = missed.get(key)
    if (exp === undefined) return false
    if (exp <= now()) {
      missed.delete(key)
      return false
    }
    return true
  }

  function recordMiss(key: string): void {
    if (maxEntries <= 0) return
    const expiresAt =
      defaultTtlMs !== undefined ? now() + defaultTtlMs : Infinity
    if (missed.has(key)) missed.delete(key)
    else if (missed.size >= maxEntries) {
      const oldest = missed.keys().next().value
      if (oldest !== undefined) missed.delete(oldest)
    }
    missed.set(key, expiresAt)
  }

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
      const meta = metaMap.get(cached)
      return {
        found: true,
        source: meta?.source ?? 'registry',
        ref: parsed,
        definition: cached,
        resolvedName: meta?.resolvedName ?? key,
        ...(meta?.adapterName ? { adapterName: meta.adapterName } : {}),
      }
    }

    const effectiveFallback =
      resolveOptions.fallback !== undefined
        ? resolveOptions.fallback
        : context.config.fallback
    if (cacheMisses && hasValidMiss(key) && effectiveFallback === null) {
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

    const startClearEpoch = clearEpoch
    const startKeyEpoch = keyEpochs.get(key) ?? 0
    const task = resolveIconAsync(input, context, resolveOptions)
      .then((res) => {
        const stillValid =
          startClearEpoch === clearEpoch &&
          startKeyEpoch === (keyEpochs.get(key) ?? 0)
        if (!stillValid) return res
        if (
          res.found &&
          res.definition &&
          (res.source === 'registry' || res.source === 'adapter')
        ) {
          if (cache.set(key, res.definition)) {
            metaMap.set(res.definition, {
              source: res.source,
              resolvedName: res.resolvedName,
              adapterName: res.adapterName,
            })
            missed.delete(key)
          }
        } else if (cacheMisses && res.source === 'missing') {
          recordMiss(key)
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
        clearEpoch += 1
        keyEpochs.clear()
        cache.clear()
        missed.clear()
        return
      }
      const parsed = parseIconName(key, context.config.defaultCollection)
      const target = parsed.valid ? parsed.canonical : key.trim()
      keyEpochs.set(target, (keyEpochs.get(target) ?? 0) + 1)
      cache.delete(target)
      missed.delete(target)
    },
    getPendingCount: () => inFlight.size,
  }
}
