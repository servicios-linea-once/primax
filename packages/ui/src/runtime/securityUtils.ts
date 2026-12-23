const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const DEFAULT_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])
const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}
const HTML_ESCAPE_RE = /[&<>"']/g
const FORMULA_START_RE = /^[=+\-@\t\r]/

export interface PXSanitizeUrlOptions {
  allowedProtocols?: readonly string[]
  allowProtocolRelative?: boolean
}

export function isUnsafeObjectKey(key: string): boolean {
  return UNSAFE_KEYS.has(key)
}

function stripControlChars(value: string): string {
  let out = ''
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code > 0x1f && code !== 0x7f) out += value[i]
  }
  return out
}

function stripUnsafeKeysInner<T>(value: T, seen: WeakMap<object, unknown>): T {
  if (value === null || typeof value !== 'object') return value
  if (value instanceof Date || value instanceof RegExp) return value
  if (seen.has(value)) return seen.get(value) as T

  if (Array.isArray(value)) {
    const out: unknown[] = []
    seen.set(value, out)
    for (let i = 0; i < value.length; i += 1) {
      out.push(stripUnsafeKeysInner(value[i], seen))
    }
    return out as T
  }

  const out: Record<string, unknown> = {}
  seen.set(value, out)
  for (const key of Object.keys(value)) {
    if (isUnsafeObjectKey(key)) continue
    out[key] = stripUnsafeKeysInner(
      (value as Record<string, unknown>)[key],
      seen,
    )
  }
  return out as T
}

export function stripUnsafeKeys<T>(value: T): T {
  return stripUnsafeKeysInner(value, new WeakMap<object, unknown>())
}

export function safeJsonParse<T = unknown>(
  raw: string,
  fallback?: T,
): T | undefined {
  if (typeof raw !== 'string') return fallback
  try {
    return JSON.parse(raw, (key, val: unknown) => {
      if (isUnsafeObjectKey(key)) return undefined
      return val
    }) as T
  } catch {
    return fallback
  }
}

export function safeJsonStringify(value: unknown, space?: number): string {
  const stack: object[] = []
  return JSON.stringify(
    value,
    function (this: unknown, key: string, val: unknown) {
      if (isUnsafeObjectKey(key)) return undefined
      if (typeof val === 'bigint') return val.toString()
      if (val !== null && typeof val === 'object') {
        while (stack.length > 0 && stack[stack.length - 1] !== this) {
          stack.pop()
        }
        if (stack.includes(val)) return '[Circular]'
        stack.push(val)
      }
      return val
    },
    space,
  )
}

export function escapeHtml(input: string): string {
  return String(input).replace(
    HTML_ESCAPE_RE,
    (ch) => HTML_ESCAPE_MAP[ch] ?? ch,
  )
}

export function escapeAttr(input: string): string {
  return escapeHtml(input)
}

export function sanitizeUrl(
  value: unknown,
  options: PXSanitizeUrlOptions = {},
): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  const normalized = stripControlChars(trimmed).trim()
  if (!normalized) return null

  const allowProtoRel = Boolean(options.allowProtocolRelative)
  const slashNormalized = normalized.replace(/^[\\/]+/, (m) =>
    m.replaceAll('\\', '/'),
  )
  if (slashNormalized.startsWith('//')) {
    return allowProtoRel && normalized.startsWith('//') ? normalized : null
  }

  if (
    normalized.startsWith('/') ||
    normalized.startsWith('./') ||
    normalized.startsWith('../') ||
    normalized.startsWith('#') ||
    normalized.startsWith('?')
  ) {
    return normalized
  }

  const allowed = options.allowedProtocols
    ? new Set(options.allowedProtocols.map((p) => p.toLowerCase()))
    : DEFAULT_PROTOCOLS
  try {
    const { protocol } = new URL(normalized, 'https://example.org/')
    return allowed.has(protocol.toLowerCase()) ? normalized : null
  } catch {
    return null
  }
}

export function neutralizeFormula(value: string): string {
  const str = String(value)
  if (!str) return str
  const first = str[0] ?? ''
  if (FORMULA_START_RE.test(first)) return `'${str}`
  const leadingTrimmed = str.replace(/^[\s\u00A0]+/, '')
  if (leadingTrimmed && FORMULA_START_RE.test(leadingTrimmed[0] ?? '')) {
    return `'${str}`
  }
  return str
}
