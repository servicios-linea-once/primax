import {
  parseIconName,
  type PXIconDefinition,
  type PXIconSource,
  type PXIconAdapter,
} from './contracts'
import { validCollection } from './defaults'

export interface PXIconCollectionEntry {
  id: string
  adapter?: PXIconAdapter
  icons?: Record<string, PXIconDefinition>
  priority?: number
  aliases?: Record<string, string>
}

export interface PXMultiCollectionManager {
  register(entry: PXIconCollectionEntry): () => void
  unregister(id: string): boolean
  get(id: string): PXIconCollectionEntry | null
  list(): string[]
  resolveSync(ref: PXIconSource): PXIconDefinition | null
  resolveAsync(ref: PXIconSource): Promise<PXIconDefinition | null>
  clear(): void
}

export function createMultiCollectionManager(
  initial: readonly PXIconCollectionEntry[] = [],
): PXMultiCollectionManager {
  const entries = new Map<string, PXIconCollectionEntry>()
  function register(entry: PXIconCollectionEntry) {
    if (!validCollection(entry.id)) return () => {}
    const id = entry.id.trim()
    const item = { ...entry, id }
    entries.delete(id)
    entries.set(id, item)
    return () => {
      if (entries.get(id) === item) entries.delete(id)
    }
  }
  function list() {
    return [...entries.keys()]
      .reverse()
      .sort(
        (a, b) =>
          (entries.get(b)?.priority ?? 0) - (entries.get(a)?.priority ?? 0),
      )
  }

  function* candidates(ref: PXIconSource, asyncMode: boolean) {
    if (!ref.valid) return
    for (const id of ref.raw.includes(':') ? [ref.collection] : list()) {
      const entry = entries.get(id)
      if (!entry) continue
      const { icons, adapter, aliases } = entry
      try {
        let local = parseIconName(ref.name, id)
        const seen = new Set<string>()
        while (
          aliases &&
          local.valid &&
          local.collection === id &&
          Object.hasOwn(aliases, local.name)
        ) {
          if (seen.has(local.name)) break
          seen.add(local.name)
          local = parseIconName(aliases[local.name]!, id)
        }
        if (!local.valid || local.collection !== id || seen.has(local.name))
          continue
        local.raw = local.canonical
        if (icons && Object.hasOwn(icons, local.name)) yield icons[local.name]
        if (!adapter || (adapter.supports && !adapter.supports(local))) continue
        try {
          yield adapter.resolve?.(local)
        } catch {
          // A failing sync resolver can still have a working loader.
        }
        if (asyncMode && adapter.load) yield adapter.load(local)
      } catch {
        continue
      }
    }
  }
  initial.forEach(register)
  return {
    register,
    list,
    unregister: (id) => entries.delete(id.trim()),
    get: (id) => entries.get(id.trim()) ?? null,
    clear: () => entries.clear(),
    resolveSync(ref) {
      for (const def of candidates(ref, false))
        if (def) return def as PXIconDefinition
      return null
    },
    async resolveAsync(ref) {
      for (const candidate of candidates(ref, true)) {
        try {
          const def = await candidate
          if (def) return def
        } catch {
          continue
        }
      }
      return null
    },
  }
}
