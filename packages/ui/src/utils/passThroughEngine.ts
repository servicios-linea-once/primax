import { isUnsafeKey } from './safe'

export type PXPassThroughInput = Record<string, unknown>
export type PXPassThroughSlotMap = Record<
  string,
  PXPassThroughInput | undefined
>

const BLOCKED_ATTRS = new Set([
  'innerhtml',
  'outerhtml',
  'srcdoc',
  'formaction',
])
const URL_ATTRS = new Set(['href', 'src', 'action'])
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])
const EVENT_KEY_RE = /^on[A-Z]/

function isSafeUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const { protocol } = new URL(value, 'https://example.org/')
    return SAFE_PROTOCOLS.has(protocol)
  } catch {
    return false
  }
}

function normalizeClass(value: unknown): string {
  if (!value) return ''
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) {
    return value.map(normalizeClass).filter(Boolean).join(' ')
  }
  if (typeof value === 'object') {
    const out: string[] = []
    for (const key of Object.keys(value)) {
      if (!isUnsafeKey(key) && (value as Record<string, unknown>)[key]) {
        out.push(key.trim())
      }
    }
    return out.filter(Boolean).join(' ')
  }
  return ''
}

function parseStyle(value: unknown): Record<string, string> {
  const out: Record<string, string> = Object.create(null)
  if (!value) return out
  if (typeof value === 'string') {
    for (const part of value.split(';')) {
      const idx = part.indexOf(':')
      if (idx <= 0) continue
      const prop = part.slice(0, idx).trim()
      const val = part.slice(idx + 1).trim()
      if (prop && val && !isUnsafeKey(prop)) out[prop] = val
    }
    return out
  }
  if (typeof value === 'object' && !Array.isArray(value)) {
    for (const key of Object.keys(value)) {
      if (isUnsafeKey(key)) continue
      const val = (value as Record<string, unknown>)[key]
      if (val !== undefined && val !== null && val !== false) {
        out[key] = String(val)
      }
    }
  }
  return out
}

export function resolvePassThrough(
  attrs?: PXPassThroughInput,
  reserved: readonly string[] = [],
): PXPassThroughInput {
  const clean: PXPassThroughInput = {}
  if (!attrs) return clean
  const blocked = new Set(reserved.map((k) => k.toLowerCase()))
  for (const key of Object.keys(attrs)) {
    if (isUnsafeKey(key)) continue
    const lower = key.toLowerCase()
    const value = attrs[key]
    if (BLOCKED_ATTRS.has(lower) || blocked.has(lower)) continue
    if (lower.startsWith('on') && typeof value === 'string') continue
    if (URL_ATTRS.has(lower) && !isSafeUrl(value)) continue
    clean[key] = value
  }
  return clean
}

export function mergePassThrough(
  ...layers: Array<PXPassThroughInput | undefined>
): PXPassThroughInput {
  const result: PXPassThroughInput = {}
  const classes: string[] = []
  let styleMerged: Record<string, string> | null = null

  for (const layer of layers) {
    const clean = resolvePassThrough(layer)
    for (const key of Object.keys(clean)) {
      const val = clean[key]
      if (key === 'class') {
        const cls = normalizeClass(val)
        if (cls) classes.push(cls)
        continue
      }
      if (key === 'style') {
        if (!styleMerged) styleMerged = Object.create(null)
        const parsed = parseStyle(val)
        for (const prop of Object.keys(parsed)) {
          styleMerged![prop] = parsed[prop]!
        }
        continue
      }
      if (
        EVENT_KEY_RE.test(key) &&
        typeof val === 'function' &&
        typeof result[key] === 'function'
      ) {
        const prev = result[key] as (...args: unknown[]) => unknown
        const next = val as (...args: unknown[]) => unknown
        result[key] = (...args: unknown[]) => {
          prev(...args)
          return next(...args)
        }
        continue
      }
      result[key] = val
    }
  }

  if (classes.length > 0) result.class = classes.join(' ')
  if (styleMerged && Object.keys(styleMerged).length > 0) {
    result.style = styleMerged
  }
  return result
}

export function resolvePassThroughSlots(
  base?: PXPassThroughSlotMap,
  override?: PXPassThroughSlotMap,
  reservedMap?: Record<string, readonly string[] | undefined>,
): PXPassThroughSlotMap {
  const out: PXPassThroughSlotMap = Object.create(null)
  const names = new Set<string>([
    ...(base ? Object.keys(base) : []),
    ...(override ? Object.keys(override) : []),
  ])
  for (const slot of names) {
    if (isUnsafeKey(slot)) continue
    const reserved =
      reservedMap && Object.hasOwn(reservedMap, slot)
        ? (reservedMap[slot] ?? [])
        : []
    out[slot] = resolvePassThrough(
      mergePassThrough(
        base && Object.hasOwn(base, slot) ? base[slot] : undefined,
        override && Object.hasOwn(override, slot) ? override[slot] : undefined,
      ),
      reserved,
    )
  }
  return out
}
