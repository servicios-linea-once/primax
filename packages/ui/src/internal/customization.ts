export type PXSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'

export type PXPassThroughAttrs = Record<string, unknown>

const BLOCKED_ATTRS = new Set([
  'innerhtml',
  'outerhtml',
  'srcdoc',
  'formaction',
])
const URL_ATTRS = new Set(['href', 'src', 'action'])
const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:']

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
