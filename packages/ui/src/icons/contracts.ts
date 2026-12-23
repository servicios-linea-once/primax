export type PXIconFormat = 'svg' | 'component' | 'sprite' | 'css' | 'font'

export type PXIconSize =
  '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | number

export interface PXIconDefinition {
  format: PXIconFormat
  name?: string
  collection?: string
  body?: string
  viewBox?: string
  width?: number | string
  height?: number | string
  attrs?: Record<string, string | number | boolean>
  component?: unknown
  href?: string
  className?: string
  glyph?: string
  label?: string
}

export interface PXIconSource {
  raw: string
  collection: string
  name: string
  canonical: string
  valid: boolean
}

export interface PXIconAdapter {
  name: string
  priority?: number
  supports?: (ref: PXIconSource) => boolean
  resolve?: (ref: PXIconSource) => PXIconDefinition | null
  load?: (ref: PXIconSource) => Promise<PXIconDefinition | null>
}

export interface PXIconProviderConfig {
  defaultCollection: string
  aliases: Record<string, string>
  fallback: PXIconDefinition | string | null
  defaultSize: PXIconSize
  defaultStrokeWidth: number
  decorativeByDefault: boolean
}

export const DEFAULT_ICON_COLLECTION = 'px'

export const DEFAULT_ICON_CONFIG: Readonly<PXIconProviderConfig> =
  /* @__PURE__ */ Object.freeze({
    defaultCollection: DEFAULT_ICON_COLLECTION,
    aliases: /* @__PURE__ */ Object.freeze({}),
    fallback: null,
    defaultSize: 'md',
    defaultStrokeWidth: 2,
    decorativeByDefault: true,
  })

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export function isUnsafeIconKey(key: string): boolean {
  return UNSAFE_KEYS.has(key)
}

function invalidSource(raw: string): PXIconSource {
  return { raw, collection: '', name: '', canonical: '', valid: false }
}

export function parseIconName(
  input: string,
  defaultCollection: string = DEFAULT_ICON_COLLECTION,
): PXIconSource {
  if (typeof input !== 'string') return invalidSource('')
  const raw = input.trim()
  if (!raw) return invalidSource(raw)

  const parts = raw.split(':')
  if (parts.length > 2) return invalidSource(raw)

  let collection: string
  let name: string
  if (parts.length === 2) {
    collection = parts[0]!.trim()
    name = parts[1]!.trim()
  } else {
    collection = defaultCollection.trim()
    name = parts[0]!.trim()
  }

  if (
    !collection ||
    !name ||
    isUnsafeIconKey(collection) ||
    isUnsafeIconKey(name)
  ) {
    return invalidSource(raw)
  }

  return {
    raw,
    collection,
    name,
    canonical: `${collection}:${name}`,
    valid: true,
  }
}
