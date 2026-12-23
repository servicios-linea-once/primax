import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  parseIconName,
  type PXIconDefinition,
} from './contracts'

export interface PXAliasResolution {
  canonical: string | null
  cyclic: boolean
  hops: number
}

export interface PXIconRegistryOptions {
  defaultCollection?: string
  aliases?: Record<string, string>
  icons?: Record<string, PXIconDefinition>
}

export interface PXIconRegistry {
  getDefaultCollection: () => string
  register: (
    name: string,
    def: PXIconDefinition,
    collection?: string,
  ) => boolean
  registerCollection: (
    collection: string,
    icons: Record<string, PXIconDefinition>,
  ) => number
  unregister: (name: string, collection?: string) => boolean
  has: (name: string, collection?: string) => boolean
  get: (name: string, collection?: string) => PXIconDefinition | null
  registerAlias: (alias: string, target: string) => boolean
  getAlias: (name: string) => string | null
  resolveAlias: (name: string, maxHops?: number) => PXAliasResolution
  list: (collection?: string) => PXIconDefinition[]
  listNames: (collection?: string) => string[]
  listCollections: () => string[]
  clear: () => void
}

export function createIconRegistry(
  options: PXIconRegistryOptions = {},
): PXIconRegistry {
  const defaultCollection =
    options.defaultCollection &&
    options.defaultCollection.trim() &&
    !isUnsafeIconKey(options.defaultCollection.trim())
      ? options.defaultCollection.trim()
      : DEFAULT_ICON_COLLECTION

  const icons = new Map<string, PXIconDefinition>()
  const aliases = new Map<string, string>()

  function parseWithCollection(name: string, collection?: string) {
    if (collection !== undefined) {
      const col = collection.trim()
      const cleanName = typeof name === 'string' ? name.trim() : ''
      if (!col || !cleanName || cleanName.includes(':')) {
        return parseIconName('', defaultCollection)
      }
      return parseIconName(`${col}:${cleanName}`, defaultCollection)
    }
    return parseIconName(name, defaultCollection)
  }

  function register(
    name: string,
    def: PXIconDefinition,
    collection?: string,
  ): boolean {
    if (!def || typeof def !== 'object') return false
    const ref = parseWithCollection(name, collection)
    if (!ref.valid) return false
    icons.set(ref.canonical, {
      ...def,
      collection: def.collection ?? ref.collection,
      name: def.name ?? ref.name,
    })
    return true
  }

  function registerCollection(
    collection: string,
    map: Record<string, PXIconDefinition>,
  ): number {
    const col = collection.trim()
    if (!col || isUnsafeIconKey(col) || !map || typeof map !== 'object') {
      return 0
    }
    let count = 0
    for (const key of Object.keys(map)) {
      if (isUnsafeIconKey(key)) continue
      const def = map[key]
      if (def && register(key, def, col)) count += 1
    }
    return count
  }

  function unregister(name: string, collection?: string): boolean {
    const ref = parseWithCollection(name, collection)
    if (!ref.valid) return false
    return icons.delete(ref.canonical)
  }

  function has(name: string, collection?: string): boolean {
    const ref = parseWithCollection(name, collection)
    return ref.valid && icons.has(ref.canonical)
  }

  function get(name: string, collection?: string): PXIconDefinition | null {
    const ref = parseWithCollection(name, collection)
    if (!ref.valid) return null
    return icons.get(ref.canonical) ?? null
  }

  function registerAlias(alias: string, target: string): boolean {
    const from = parseIconName(alias, defaultCollection)
    const to = parseIconName(target, defaultCollection)
    if (!from.valid || !to.valid) return false
    aliases.set(from.canonical, to.canonical)
    return true
  }

  function getAlias(name: string): string | null {
    const ref = parseIconName(name, defaultCollection)
    if (!ref.valid) return null
    return aliases.get(ref.canonical) ?? null
  }

  function resolveAlias(name: string, maxHops = 8): PXAliasResolution {
    const start = parseIconName(name, defaultCollection)
    if (!start.valid) return { canonical: null, cyclic: false, hops: 0 }

    const limit = Math.max(0, Math.floor(maxHops))
    const visited = new Set<string>([start.canonical])
    let current = start.canonical
    let hops = 0

    while (aliases.has(current)) {
      if (hops >= limit) return { canonical: null, cyclic: true, hops }
      const next = aliases.get(current)!
      hops += 1
      if (visited.has(next)) return { canonical: null, cyclic: true, hops }
      visited.add(next)
      current = next
    }

    return { canonical: current, cyclic: false, hops }
  }

  function listNames(collection?: string): string[] {
    if (collection === undefined) return [...icons.keys()]
    const col = collection.trim()
    if (!col || isUnsafeIconKey(col)) return []
    const prefix = `${col}:`
    return [...icons.keys()].filter((k) => k.startsWith(prefix))
  }

  function list(collection?: string): PXIconDefinition[] {
    return listNames(collection)
      .map((k) => icons.get(k))
      .filter((d): d is PXIconDefinition => d !== undefined)
  }

  function listCollections(): string[] {
    const set = new Set<string>()
    for (const key of icons.keys()) {
      const idx = key.indexOf(':')
      if (idx > 0) set.add(key.slice(0, idx))
    }
    return [...set]
  }

  if (options.icons && typeof options.icons === 'object') {
    for (const key of Object.keys(options.icons)) {
      if (isUnsafeIconKey(key)) continue
      const def = options.icons[key]
      if (def) register(key, def)
    }
  }
  if (options.aliases && typeof options.aliases === 'object') {
    for (const key of Object.keys(options.aliases)) {
      if (isUnsafeIconKey(key)) continue
      const target = options.aliases[key]
      if (typeof target === 'string') registerAlias(key, target)
    }
  }

  return {
    getDefaultCollection: () => defaultCollection,
    register,
    registerCollection,
    unregister,
    has,
    get,
    registerAlias,
    getAlias,
    resolveAlias,
    list,
    listNames,
    listCollections,
    clear: () => {
      icons.clear()
      aliases.clear()
    },
  }
}
