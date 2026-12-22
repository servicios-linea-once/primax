export interface PXStorageAdapter {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
  clear?: () => void
  keys?: () => string[]
}

export interface PXStorageEngineOptions {
  adapter?: PXStorageAdapter | null
  prefix?: string
  defaultTtlMs?: number
  now?: () => number
}

export interface PXStorageEngine {
  get: <T = unknown>(key: string, fallback?: T) => T | undefined
  set: <T = unknown>(key: string, value: T, ttlMs?: number) => boolean
  remove: (key: string) => void
  has: (key: string) => boolean
  keys: () => string[]
  clear: () => void
}

interface StoredEnvelope<T> {
  v: T
  exp?: number
}

export function createMemoryStorage(): PXStorageAdapter {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
    clear: () => map.clear(),
    keys: () => Array.from(map.keys()),
  }
}

export function getBrowserStorage(kind: 'local' | 'session'): PXStorageAdapter {
  if (typeof window === 'undefined') return createMemoryStorage()
  try {
    const raw = kind === 'local' ? window.localStorage : window.sessionStorage
    if (!raw) return createMemoryStorage()
    return {
      getItem: (key) => raw.getItem(key),
      setItem: (key, value) => raw.setItem(key, value),
      removeItem: (key) => raw.removeItem(key),
      clear: () => raw.clear(),
      keys: () => {
        const list: string[] = []
        for (let i = 0; i < raw.length; i += 1) {
          const k = raw.key(i)
          if (k !== null) list.push(k)
        }
        return list
      },
    }
  } catch {
    return createMemoryStorage()
  }
}

export function createStorageEngine(
  options: PXStorageEngineOptions = {},
): PXStorageEngine {
  const adapter = options.adapter ?? createMemoryStorage()
  const prefix = options.prefix ?? 'px:'
  const now = options.now ?? (() => Date.now())
  const defaultTtl =
    typeof options.defaultTtlMs === 'number' &&
    Number.isFinite(options.defaultTtlMs) &&
    options.defaultTtlMs > 0
      ? options.defaultTtlMs
      : undefined

  const fullKey = (key: string) => `${prefix}${key}`

  function safeRemove(rawKey: string) {
    try {
      adapter.removeItem(rawKey)
    } catch {
      // Ignore storage removal errors
    }
  }

  function readEnvelope<T>(key: string): StoredEnvelope<T> | null {
    const rawKey = fullKey(key)
    let raw: string | null = null
    try {
      raw = adapter.getItem(rawKey)
    } catch {
      return null
    }
    if (raw === null) return null
    try {
      const parsed = JSON.parse(raw) as unknown
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        !Object.hasOwn(parsed, 'v')
      ) {
        safeRemove(rawKey)
        return null
      }
      const env = parsed as StoredEnvelope<T>
      if (
        typeof env.exp === 'number' &&
        Number.isFinite(env.exp) &&
        env.exp <= now()
      ) {
        safeRemove(rawKey)
        return null
      }
      return env
    } catch {
      safeRemove(rawKey)
      return null
    }
  }

  function keys(): string[] {
    try {
      if (typeof adapter.keys !== 'function') return []
      return adapter
        .keys()
        .filter((k) => k.startsWith(prefix))
        .map((k) => k.slice(prefix.length))
    } catch {
      return []
    }
  }

  return {
    get<T = unknown>(key: string, fallback?: T): T | undefined {
      const env = readEnvelope<T>(key)
      return env ? env.v : fallback
    },
    set<T = unknown>(key: string, value: T, ttlMs?: number): boolean {
      const effectiveTtl =
        typeof ttlMs === 'number' && Number.isFinite(ttlMs) && ttlMs > 0
          ? ttlMs
          : defaultTtl
      const env: StoredEnvelope<T> =
        effectiveTtl !== undefined
          ? { v: value, exp: now() + effectiveTtl }
          : { v: value }
      try {
        adapter.setItem(fullKey(key), JSON.stringify(env))
        return true
      } catch {
        return false
      }
    },
    remove: (key) => safeRemove(fullKey(key)),
    has: (key) => readEnvelope(key) !== null,
    keys,
    clear: () => {
      for (const logical of keys()) {
        safeRemove(fullKey(logical))
      }
    },
  }
}
