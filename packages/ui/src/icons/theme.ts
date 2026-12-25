import { isUnsafeIconKey, type PXIconSize } from './contracts'
import { resolveIconSize } from './renderer'
import { decodeHtmlEntities } from './sanitizeSvg'

export interface PXIconTheme {
  size: PXIconSize
  strokeWidth: number
  color: string
  className: string
  vars: Record<string, string>
}

export const DEFAULT_ICON_THEME: Readonly<PXIconTheme> =
  /* @__PURE__ */ Object.freeze({
    size: 'md',
    strokeWidth: 2,
    color: 'currentColor',
    className: '',
    vars: /* @__PURE__ */ Object.freeze({}),
  })

const SAFE_VAR_KEY_RE = /^--px-icon-[a-z0-9-]+$/
const UNSAFE_CSS_VALUE_RE =
  /(?:javascript|vbscript|data)\s*:|expression\s*\(|url\s*\(|[;{}\\]|\/\*|\*\//i
const VALID_SIZE_TOKENS = new Set([
  '2xs',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
])

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code <= 0x1f || code === 0x7f) return true
  }
  return false
}

function isSafeCssValue(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed || hasControlChars(trimmed)) return false
  const decoded = decodeHtmlEntities(trimmed)
  if (hasControlChars(decoded) || UNSAFE_CSS_VALUE_RE.test(decoded)) {
    return false
  }
  return true
}

function normalizeThemeSize(size: unknown, fallback: PXIconSize): PXIconSize {
  if (typeof size === 'number' && Number.isFinite(size) && size > 0) {
    return size
  }
  if (typeof size === 'string' && VALID_SIZE_TOKENS.has(size)) {
    return size as PXIconSize
  }
  return fallback
}

function normalizeThemeFields(
  overrides: Partial<PXIconTheme>,
  fallback: PXIconTheme,
): Readonly<PXIconTheme> {
  const size = normalizeThemeSize(overrides.size, fallback.size)
  const strokeWidth =
    typeof overrides.strokeWidth === 'number' &&
    Number.isFinite(overrides.strokeWidth) &&
    overrides.strokeWidth > 0
      ? overrides.strokeWidth
      : fallback.strokeWidth
  const color = isSafeCssValue(overrides.color)
    ? overrides.color.trim()
    : fallback.color
  const className =
    typeof overrides.className === 'string' &&
    !hasControlChars(overrides.className)
      ? overrides.className.trim()
      : fallback.className
  const vars = Object.freeze(sanitizeThemeVars(overrides.vars))

  return Object.freeze({
    size,
    strokeWidth,
    color,
    className,
    vars,
  })
}

function sanitizeThemeVars(
  vars: Record<string, string> | undefined,
): Record<string, string> {
  const out: Record<string, string> = {}
  if (!vars || typeof vars !== 'object') return out
  for (const key of Object.keys(vars)) {
    if (isUnsafeIconKey(key) || !SAFE_VAR_KEY_RE.test(key)) continue
    const val = vars[key]
    if (!isSafeCssValue(val)) continue
    out[key] = val.trim()
  }
  return out
}

export function createIconTheme(
  overrides: Partial<PXIconTheme> = {},
): Readonly<PXIconTheme> {
  return normalizeThemeFields(overrides, DEFAULT_ICON_THEME)
}

export function mergeIconThemes(
  base: Partial<PXIconTheme>,
  override: Partial<PXIconTheme> = {},
): Readonly<PXIconTheme> {
  const safeBase = createIconTheme(base)
  return normalizeThemeFields(
    {
      ...override,
      vars: {
        ...safeBase.vars,
        ...sanitizeThemeVars(override.vars),
      },
    },
    safeBase,
  )
}

export function resolveIconThemeVars(
  theme: Partial<PXIconTheme> = {},
): Record<string, string> {
  const resolved = createIconTheme(theme)
  const px = resolveIconSize(resolved.size, DEFAULT_ICON_THEME.size)
  return {
    '--px-icon-size': `${px}px`,
    '--px-icon-stroke-width': String(resolved.strokeWidth),
    '--px-icon-color': resolved.color,
    ...resolved.vars,
  }
}

export function resolveIconThemeStyle(
  theme: Partial<PXIconTheme> = {},
): Record<string, string> {
  const resolved = createIconTheme(theme)
  const px = resolveIconSize(resolved.size, DEFAULT_ICON_THEME.size)
  const vars = resolveIconThemeVars(resolved)
  return {
    ...vars,
    width: `${px}px`,
    height: `${px}px`,
    color: resolved.color,
  }
}
