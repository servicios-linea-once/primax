import {
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconSource,
} from './contracts'

export interface PXAdapterMatch {
  definition: PXIconDefinition
  adapterName: string
}

export interface PXIconAdapterManager {
  register: (adapter: PXIconAdapter) => () => void
  list: () => PXIconAdapter[]
  clear: () => void
  resolveSync: (ref: PXIconSource) => PXAdapterMatch | null
  resolveAsync: (ref: PXIconSource) => Promise<PXAdapterMatch | null>
}

export function defineIconAdapter(adapter: PXIconAdapter): PXIconAdapter {
  const name = typeof adapter?.name === 'string' ? adapter.name.trim() : ''
  if (!name || isUnsafeIconKey(name)) {
    throw new TypeError(`Invalid icon adapter name: "${String(adapter?.name)}"`)
  }
  return { ...adapter, name }
}

export function createStaticMapAdapter(
  name: string,
  collection: string,
  icons: Record<string, PXIconDefinition>,
  priority = 0,
): PXIconAdapter {
  const col = collection.trim()
  return defineIconAdapter({
    name,
    priority,
    supports: (ref) => ref.valid && ref.collection === col,
    resolve: (ref) => {
      if (!ref.valid || ref.collection !== col || isUnsafeIconKey(ref.name)) {
        return null
      }
      if (!Object.hasOwn(icons, ref.name)) return null
      const def = icons[ref.name]
      if (!def) return null
      return {
        ...def,
        collection: def.collection ?? ref.collection,
        name: def.name ?? ref.name,
      }
    },
  })
}

export function createSvgBodyAdapter(
  name: string,
  collection: string,
  bodies: Record<string, string>,
  options: { viewBox?: string; priority?: number } = {},
): PXIconAdapter {
  const col = collection.trim()
  const viewBox = options.viewBox ?? '0 0 24 24'
  return defineIconAdapter({
    name,
    priority: options.priority ?? 0,
    supports: (ref) => ref.valid && ref.collection === col,
    resolve: (ref) => {
      if (!ref.valid || ref.collection !== col || isUnsafeIconKey(ref.name)) {
        return null
      }
      if (!Object.hasOwn(bodies, ref.name)) return null
      const body = bodies[ref.name]
      if (typeof body !== 'string') return null
      return {
        format: 'svg',
        collection: ref.collection,
        name: ref.name,
        body,
        viewBox,
      }
    },
  })
}

interface AdapterEntry {
  adapter: PXIconAdapter
  priority: number
  order: number
}

export function createAdapterManager(
  initial: readonly PXIconAdapter[] = [],
): PXIconAdapterManager {
  let seq = 0
  const entries = new Map<string, AdapterEntry>()

  function sorted(): PXIconAdapter[] {
    return [...entries.values()]
      .sort((a, b) => b.priority - a.priority || b.order - a.order)
      .map((e) => e.adapter)
  }

  function register(adapter: PXIconAdapter): () => void {
    const valid = defineIconAdapter(adapter)
    const entry: AdapterEntry = {
      adapter: valid,
      priority: valid.priority ?? 0,
      order: ++seq,
    }
    entries.set(valid.name, entry)
    return () => {
      if (entries.get(valid.name) === entry) entries.delete(valid.name)
    }
  }

  function safeSupports(adapter: PXIconAdapter, ref: PXIconSource): boolean {
    if (!adapter.supports) return true
    try {
      return Boolean(adapter.supports(ref))
    } catch {
      return false
    }
  }

  function resolveSync(ref: PXIconSource): PXAdapterMatch | null {
    if (!ref.valid) return null
    for (const adapter of sorted()) {
      if (!adapter.resolve || !safeSupports(adapter, ref)) continue
      try {
        const def = adapter.resolve(ref)
        if (def) return { definition: def, adapterName: adapter.name }
      } catch {
        continue
      }
    }
    return null
  }

  async function resolveAsync(
    ref: PXIconSource,
  ): Promise<PXAdapterMatch | null> {
    if (!ref.valid) return null
    for (const adapter of sorted()) {
      if (!safeSupports(adapter, ref)) continue
      if (adapter.resolve) {
        try {
          const def = adapter.resolve(ref)
          if (def) return { definition: def, adapterName: adapter.name }
        } catch {
          // continue to load or next adapter
        }
      }
      if (adapter.load) {
        try {
          const def = await adapter.load(ref)
          if (def) return { definition: def, adapterName: adapter.name }
        } catch {
          continue
        }
      }
    }
    return null
  }

  for (const adapter of initial) {
    register(adapter)
  }

  return {
    register,
    list: sorted,
    clear: () => {
      entries.clear()
    },
    resolveSync,
    resolveAsync,
  }
}
