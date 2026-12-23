import { defineIconAdapter } from './adapter'
import {
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconSource,
} from './contracts'
import {
  DEFAULT_ICON_VIEW_BOX,
  sanitizeSvg,
  sanitizeViewBox,
} from './sanitizeSvg'

export interface PXIconifyIconData {
  body: string
  width?: number
  height?: number
  left?: number
  top?: number
}

export interface PXIconifyCollection {
  prefix: string
  icons: Record<string, PXIconifyIconData>
  aliases?: Record<string, { parent: string }>
  width?: number
  height?: number
  left?: number
  top?: number
}

export interface PXIconifyProviderOptions {
  name?: string
  collections?: Record<string, PXIconifyCollection>
  apiUrl?: string
  fetch?: typeof fetch
  sanitize?: boolean
  priority?: number
}

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9_-]+$/
const MAX_ALIAS_HOPS = 8

function isSafeSegment(value: string): boolean {
  return (
    Boolean(value) && !isUnsafeIconKey(value) && SAFE_SEGMENT_RE.test(value)
  )
}

function normalizeApiUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null
  try {
    const parsed = new URL(raw.trim())
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash
    ) {
      return null
    }
    return parsed.href.replace(/\/+$/, '')
  } catch {
    return null
  }
}

function resolveCollectionIcon(
  collection: PXIconifyCollection,
  iconName: string,
  ref: PXIconSource,
  sanitize: boolean,
): PXIconDefinition | null {
  if (!collection || typeof collection !== 'object' || !collection.icons) {
    return null
  }
  let current = iconName
  const visited = new Set<string>()
  for (let hop = 0; hop <= MAX_ALIAS_HOPS; hop += 1) {
    if (!isSafeSegment(current) || visited.has(current)) return null
    visited.add(current)

    if (Object.hasOwn(collection.icons, current)) {
      const data = collection.icons[current]
      if (!data || typeof data.body !== 'string') return null
      const left =
        typeof data.left === 'number' ? data.left : (collection.left ?? 0)
      const top =
        typeof data.top === 'number' ? data.top : (collection.top ?? 0)
      const width =
        typeof data.width === 'number' ? data.width : (collection.width ?? 24)
      const height =
        typeof data.height === 'number'
          ? data.height
          : (collection.height ?? 24)
      const viewBox = sanitizeViewBox(
        `${left} ${top} ${width} ${height}`,
        DEFAULT_ICON_VIEW_BOX,
      )
      return {
        format: 'svg',
        collection: ref.collection,
        name: ref.name,
        viewBox,
        body: sanitize ? sanitizeSvg(data.body) : data.body,
      }
    }

    if (
      collection.aliases &&
      Object.hasOwn(collection.aliases, current) &&
      typeof collection.aliases[current]?.parent === 'string'
    ) {
      current = collection.aliases[current]!.parent
      continue
    }
    return null
  }
  return null
}

export function createIconifyProvider(
  options: PXIconifyProviderOptions = {},
): PXIconAdapter {
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : 'iconify'
  const sanitize = options.sanitize !== false
  const apiUrl = normalizeApiUrl(options.apiUrl)
  const fetchFn =
    apiUrl && typeof options.fetch === 'function' ? options.fetch : null
  const collections = new Map<string, PXIconifyCollection>()

  if (options.collections && typeof options.collections === 'object') {
    for (const key of Object.keys(options.collections)) {
      if (!isSafeSegment(key)) continue
      const col = options.collections[key]
      if (col && typeof col === 'object' && col.icons) {
        collections.set(key, col)
      }
    }
  }

  return defineIconAdapter({
    name: adapterName,
    priority: options.priority ?? 0,
    supports: (ref) =>
      ref.valid &&
      isSafeSegment(ref.collection) &&
      isSafeSegment(ref.name) &&
      (collections.has(ref.collection) || fetchFn !== null),
    resolve: (ref) => {
      if (
        !ref.valid ||
        !isSafeSegment(ref.collection) ||
        !isSafeSegment(ref.name)
      ) {
        return null
      }
      const col = collections.get(ref.collection)
      if (!col) return null
      return resolveCollectionIcon(col, ref.name, ref, sanitize)
    },
    load: async (ref) => {
      if (
        !ref.valid ||
        !isSafeSegment(ref.collection) ||
        !isSafeSegment(ref.name)
      ) {
        return null
      }
      const localCol = collections.get(ref.collection)
      if (localCol) {
        const hit = resolveCollectionIcon(localCol, ref.name, ref, sanitize)
        if (hit) return hit
      }
      if (!fetchFn || !apiUrl) return null
      try {
        const endpoint = new URL(
          `${apiUrl}/${encodeURIComponent(ref.collection)}.json?icons=${encodeURIComponent(ref.name)}`,
        ).href
        const res = await fetchFn(endpoint, { redirect: 'error' })
        if (!res || !res.ok) return null
        const json = (await res.json()) as PXIconifyCollection
        return resolveCollectionIcon(json, ref.name, ref, sanitize)
      } catch {
        return null
      }
    },
  })
}
