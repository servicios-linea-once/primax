import { isUnsafeIconKey, type PXIconDefinition } from './contracts'

export interface PXIconCacheOptions {
  maxEntries?: number
  ttlMs?: number
  now?: () => number
}

export interface PXIconCache {
  get: (key: string) => PXIconDefinition | null
  set: (key: string, def: PXIconDefinition, ttlMs?: number) => boolean
  has: (key: string) => boolean
  delete: (key: string) => boolean
  clear: () => void
  size: () => number
  keys: () => string[]
}

interface CacheEntry {
  value: PXIconDefinition
  expiresAt: number | null
}

export function createIconCache(options: PXIconCacheOptions = {}): PXIconCache {
  const maxEntries = Math.max(0, Math.floor(options.maxEntries ?? 128))
  const defaultTtlMs =
    typeof options.ttlMs === 'number' && options.ttlMs > 0
      ? options.ttlMs
      : undefined
  const now = options.now ?? (() => Date.now())
  const store = new Map<string, CacheEntry>()

  function validKey(key: string): string | null {
    if (typeof key !== 'string') return null
    const clean = key.trim()
    if (!clean || isUnsafeIconKey(clean)) return null
    return clean
  }

  function isExpired(entry: CacheEntry): boolean {
    return entry.expiresAt !== null && entry.expiresAt <= now()
  }

  function pruneExpired(): void {
    for (const [key, entry] of store) {
      if (isExpired(entry)) store.delete(key)
    }
  }

  function get(key: string): PXIconDefinition | null {
    const clean = validKey(key)
    if (!clean) return null
    const entry = store.get(clean)
    if (!entry) return null
    if (isExpired(entry)) {
      store.delete(clean)
      return null
    }
    // Promote to MRU
    store.delete(clean)
    store.set(clean, entry)
    return entry.value
  }

  function has(key: string): boolean {
    const clean = validKey(key)
    if (!clean) return false
    const entry = store.get(clean)
    if (!entry) return false
    if (isExpired(entry)) {
      store.delete(clean)
      return false
    }
    return true
  }

  function set(key: string, def: PXIconDefinition, ttlMs?: number): boolean {
    if (maxEntries <= 0 || !def || typeof def !== 'object') return false
    const clean = validKey(key)
    if (!clean) return false

    const effectiveTtl =
      typeof ttlMs === 'number' && ttlMs > 0 ? ttlMs : defaultTtlMs
    const expiresAt = effectiveTtl !== undefined ? now() + effectiveTtl : null

    if (store.has(clean)) store.delete(clean)
    else if (store.size >= maxEntries) {
      pruneExpired()
      if (store.size >= maxEntries) {
        const oldest = store.keys().next().value
        if (oldest !== undefined) store.delete(oldest)
      }
    }
    store.set(clean, { value: def, expiresAt })
    return true
  }

  return {
    get,
    set,
    has,
    delete: (key) => {
      const clean = validKey(key)
      return clean ? store.delete(clean) : false
    },
    clear: () => {
      store.clear()
    },
    size: () => {
      pruneExpired()
      return store.size
    },
    keys: () => {
      pruneExpired()
      return [...store.keys()]
    },
  }
}
