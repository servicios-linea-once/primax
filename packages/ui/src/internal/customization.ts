export type PXSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'

export type PXBreakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

export type PXResponsive<T extends string> =
  T | Partial<Record<PXBreakpoint, T>>

export type PXPassThroughAttrs = Record<string, unknown>

const BLOCKED_ATTRS = new Set([
  'innerhtml',
  'outerhtml',
  'srcdoc',
  'formaction',
])
const URL_ATTRS = new Set(['href', 'src', 'action'])
const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:']
const BREAKPOINTS: readonly PXBreakpoint[] = [
  'base',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
]

function isSafeUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const { protocol } = new URL(value, 'https://example.org/')
    return SAFE_PROTOCOLS.includes(protocol)
  } catch {
    return false
  }
}

export function resolvePt(
  attrs?: PXPassThroughAttrs,
  reserved: readonly string[] = [],
): PXPassThroughAttrs {
  if (!attrs) return {}
  const blocked = new Set(reserved.map((key) => key.toLowerCase()))
  const clean: PXPassThroughAttrs = {}
  for (const [key, value] of Object.entries(attrs)) {
    const lower = key.toLowerCase()
    if (BLOCKED_ATTRS.has(lower) || blocked.has(lower)) continue
    if (lower.startsWith('on') && typeof value === 'string') continue
    if (URL_ATTRS.has(lower) && !isSafeUrl(value)) continue
    clean[key] = value
  }
  return clean
}

export function mergeClass(...values: unknown[]): string | undefined {
  const parts = values
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter(
      (value): value is string =>
        typeof value === 'string' && value.trim().length > 0,
    )
  return parts.length ? parts.join(' ') : undefined
}

/**
 * Resolves a static or responsive token value into Tailwind breakpoint-prefixed classes
 * without runtime resize listeners (SSR-safe, DS.023).
 */
export function resolveResponsive<T extends string>(
  value: PXResponsive<T> | undefined,
  map: Record<T, string>,
  fallback: T,
): string {
  if (typeof value === 'string') return map[value] ?? map[fallback]
  if (!value || typeof value !== 'object') return map[fallback]
  const classes: string[] = []
  for (const bp of BREAKPOINTS) {
    const key = value[bp]
    if (!key || !(key in map)) continue
    const tokens = map[key].split(/\s+/).filter(Boolean)
    classes.push(
      ...(bp === 'base' ? tokens : tokens.map((token) => `${bp}:${token}`)),
    )
  }
  return classes.length ? classes.join(' ') : map[fallback]
}
