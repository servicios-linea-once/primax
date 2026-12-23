import type { PXIconAdapterManager } from './adapter'
import {
  isUnsafeIconKey,
  parseIconName,
  type PXIconDefinition,
  type PXIconProviderConfig,
  type PXIconSource,
} from './contracts'
import type { PXIconRegistry } from './registry'

export interface PXIconResolverContext {
  registry: PXIconRegistry
  adapters: PXIconAdapterManager
  config: Readonly<PXIconProviderConfig>
}

export interface PXResolveIconOptions {
  fallback?: PXIconDefinition | string | null
  defaultCollection?: string
  maxAliasHops?: number
}

export interface PXResolvedIcon {
  found: boolean
  source: 'inline' | 'registry' | 'adapter' | 'fallback' | 'missing'
  ref: PXIconSource
  definition: PXIconDefinition | null
  resolvedName: string | null
  adapterName?: string
  cyclicAlias?: boolean
}

function lookupConfigAlias(
  aliases: Record<string, string> | undefined,
  ref: PXIconSource,
  defaultCollection: string,
): string | null {
  if (!aliases || typeof aliases !== 'object') return null
  if (
    !isUnsafeIconKey(ref.canonical) &&
    Object.hasOwn(aliases, ref.canonical)
  ) {
    const target = aliases[ref.canonical]
    if (typeof target === 'string') return target
  }
  if (
    ref.collection === defaultCollection &&
    !isUnsafeIconKey(ref.name) &&
    Object.hasOwn(aliases, ref.name)
  ) {
    const target = aliases[ref.name]
    if (typeof target === 'string') return target
  }
  return null
}

function expandAliases(
  start: PXIconSource,
  context: PXIconResolverContext,
  defaultCollection: string,
  maxHops: number,
): { ref: PXIconSource; cyclic: boolean } {
  const limit = Math.max(0, Math.floor(maxHops))
  const visited = new Set<string>([start.canonical])
  let current = start
  let hops = 0

  while (true) {
    const nextRaw =
      lookupConfigAlias(context.config.aliases, current, defaultCollection) ??
      context.registry.getAlias(current.canonical)
    if (!nextRaw) return { ref: current, cyclic: false }
    if (hops >= limit) return { ref: current, cyclic: true }
    const nextRef = parseIconName(nextRaw, defaultCollection)
    if (!nextRef.valid) return { ref: current, cyclic: false }
    hops += 1
    if (visited.has(nextRef.canonical)) return { ref: current, cyclic: true }
    visited.add(nextRef.canonical)
    current = nextRef
  }
}

function resolveFallbackSync(
  fallback: PXIconDefinition | string | null | undefined,
  origRef: PXIconSource,
  context: PXIconResolverContext,
  defaultCollection: string,
  maxHops: number,
  cyclicAlias: boolean,
): PXResolvedIcon {
  if (fallback && typeof fallback === 'object') {
    return {
      found: true,
      source: 'fallback',
      ref: origRef,
      definition: fallback,
      resolvedName: fallback.name ?? null,
      ...(cyclicAlias ? { cyclicAlias: true } : {}),
    }
  }
  if (typeof fallback === 'string') {
    const fbRef = parseIconName(fallback, defaultCollection)
    if (fbRef.valid) {
      const expanded = expandAliases(fbRef, context, defaultCollection, maxHops)
      if (!expanded.cyclic) {
        const regHit = context.registry.get(expanded.ref.canonical)
        if (regHit) {
          return {
            found: true,
            source: 'fallback',
            ref: origRef,
            definition: regHit,
            resolvedName: expanded.ref.canonical,
            ...(cyclicAlias ? { cyclicAlias: true } : {}),
          }
        }
        const adHit = context.adapters.resolveSync(expanded.ref)
        if (adHit) {
          return {
            found: true,
            source: 'fallback',
            ref: origRef,
            definition: adHit.definition,
            resolvedName: expanded.ref.canonical,
            adapterName: adHit.adapterName,
            ...(cyclicAlias ? { cyclicAlias: true } : {}),
          }
        }
      }
    }
  }
  return {
    found: false,
    source: 'missing',
    ref: origRef,
    definition: null,
    resolvedName: null,
    ...(cyclicAlias ? { cyclicAlias: true } : {}),
  }
}

export function resolveIcon(
  input: string | PXIconDefinition,
  context: PXIconResolverContext,
  options: PXResolveIconOptions = {},
): PXResolvedIcon {
  const defaultCollection =
    options.defaultCollection ?? context.config.defaultCollection
  const maxHops = options.maxAliasHops ?? 8
  const fallback =
    options.fallback !== undefined ? options.fallback : context.config.fallback

  if (input && typeof input === 'object') {
    const name = input.name ?? ''
    const col = input.collection ?? defaultCollection
    const ref = name
      ? parseIconName(`${col}:${name}`, defaultCollection)
      : { raw: '', collection: col, name: '', canonical: '', valid: true }
    return {
      found: true,
      source: 'inline',
      ref,
      definition: input,
      resolvedName: ref.canonical || null,
    }
  }

  const parsed = parseIconName(input, defaultCollection)
  if (!parsed.valid) {
    return resolveFallbackSync(
      fallback,
      parsed,
      context,
      defaultCollection,
      maxHops,
      false,
    )
  }

  const expanded = expandAliases(parsed, context, defaultCollection, maxHops)
  if (expanded.cyclic) {
    return resolveFallbackSync(
      fallback,
      parsed,
      context,
      defaultCollection,
      maxHops,
      true,
    )
  }

  const regHit = context.registry.get(expanded.ref.canonical)
  if (regHit) {
    return {
      found: true,
      source: 'registry',
      ref: parsed,
      definition: regHit,
      resolvedName: expanded.ref.canonical,
    }
  }

  const adHit = context.adapters.resolveSync(expanded.ref)
  if (adHit) {
    return {
      found: true,
      source: 'adapter',
      ref: parsed,
      definition: adHit.definition,
      resolvedName: expanded.ref.canonical,
      adapterName: adHit.adapterName,
    }
  }

  return resolveFallbackSync(
    fallback,
    parsed,
    context,
    defaultCollection,
    maxHops,
    false,
  )
}

export async function resolveIconAsync(
  input: string | PXIconDefinition,
  context: PXIconResolverContext,
  options: PXResolveIconOptions = {},
): Promise<PXResolvedIcon> {
  const defaultCollection =
    options.defaultCollection ?? context.config.defaultCollection
  const maxHops = options.maxAliasHops ?? 8
  const fallback =
    options.fallback !== undefined ? options.fallback : context.config.fallback

  if (input && typeof input === 'object') {
    return resolveIcon(input, context, options)
  }

  const parsed = parseIconName(input, defaultCollection)
  if (parsed.valid) {
    const expanded = expandAliases(parsed, context, defaultCollection, maxHops)
    if (expanded.cyclic) {
      return resolveFallbackAsync(
        fallback,
        parsed,
        context,
        defaultCollection,
        maxHops,
        true,
      )
    }

    const regHit = context.registry.get(expanded.ref.canonical)
    if (regHit) {
      return {
        found: true,
        source: 'registry',
        ref: parsed,
        definition: regHit,
        resolvedName: expanded.ref.canonical,
      }
    }

    const adHit = await context.adapters.resolveAsync(expanded.ref)
    if (adHit) {
      return {
        found: true,
        source: 'adapter',
        ref: parsed,
        definition: adHit.definition,
        resolvedName: expanded.ref.canonical,
        adapterName: adHit.adapterName,
      }
    }
  }

  return resolveFallbackAsync(
    fallback,
    parsed,
    context,
    defaultCollection,
    maxHops,
    false,
  )
}

async function resolveFallbackAsync(
  fallback: PXIconDefinition | string | null | undefined,
  origRef: PXIconSource,
  context: PXIconResolverContext,
  defaultCollection: string,
  maxHops: number,
  cyclicAlias: boolean,
): Promise<PXResolvedIcon> {
  const syncHit = resolveFallbackSync(
    fallback,
    origRef,
    context,
    defaultCollection,
    maxHops,
    cyclicAlias,
  )
  if (syncHit.found || typeof fallback !== 'string') return syncHit

  const fbRef = parseIconName(fallback, defaultCollection)
  if (fbRef.valid) {
    const expanded = expandAliases(fbRef, context, defaultCollection, maxHops)
    if (!expanded.cyclic) {
      const adHit = await context.adapters.resolveAsync(expanded.ref)
      if (adHit) {
        return {
          found: true,
          source: 'fallback',
          ref: origRef,
          definition: adHit.definition,
          resolvedName: expanded.ref.canonical,
          adapterName: adHit.adapterName,
          ...(cyclicAlias ? { cyclicAlias: true } : {}),
        }
      }
    }
  }
  return syncHit
}
