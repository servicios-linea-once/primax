import { getCurrentInstance, inject, provide, type InjectionKey } from 'vue'

export type PXThemeMode = 'light' | 'dark' | 'system'
export type PXContrastMode = 'normal' | 'high'
export type PXDensityMode =
  'dense' | 'compact' | 'default' | 'comfortable' | 'spacious'

export interface PXCoreConfig {
  prefix: string
  locale: string
  dir: 'ltr' | 'rtl'
  theme: PXThemeMode
  contrast: PXContrastMode
  density: PXDensityMode
}

export const DEFAULT_CORE_CONFIG: Readonly<PXCoreConfig> = Object.freeze({
  prefix: 'px',
  locale: 'es',
  dir: 'ltr',
  theme: 'system',
  contrast: 'normal',
  density: 'default',
})

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const THEME_MODES = new Set<PXThemeMode>(['light', 'dark', 'system'])
const CONTRAST_MODES = new Set<PXContrastMode>(['normal', 'high'])
const DENSITY_MODES = new Set<PXDensityMode>([
  'dense',
  'compact',
  'default',
  'comfortable',
  'spacious',
])
const CORE_CONFIG_KEY: InjectionKey<Readonly<PXCoreConfig>> =
  Symbol('PXCoreConfig')

export function isUnsafeKey(key: string): boolean {
  return UNSAFE_KEYS.has(key)
}

export function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

export function deepMerge<T extends Record<string, unknown>>(
  base: T,
  override?: Record<string, unknown> | null,
): T {
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(base)) {
    if (isUnsafeKey(key)) continue
    const val = base[key]
    result[key] = isPlainObject(val) ? deepMerge(val) : val
  }
  if (!override || !isPlainObject(override)) return result as T
  for (const key of Object.keys(override)) {
    if (isUnsafeKey(key)) continue
    const nextVal = override[key]
    if (nextVal === undefined) continue
    const prevVal = result[key]
    result[key] =
      isPlainObject(prevVal) && isPlainObject(nextVal)
        ? deepMerge(prevVal, nextVal)
        : isPlainObject(nextVal)
          ? deepMerge(nextVal)
          : nextVal
  }
  return result as T
}

export function createPrimaxConfig(
  overrides: Partial<PXCoreConfig> = {},
): Readonly<PXCoreConfig> {
  const prefix =
    typeof overrides.prefix === 'string' && overrides.prefix.trim()
      ? overrides.prefix.trim()
      : DEFAULT_CORE_CONFIG.prefix
  const locale =
    typeof overrides.locale === 'string' && overrides.locale.trim()
      ? overrides.locale.trim()
      : DEFAULT_CORE_CONFIG.locale
  const dir =
    overrides.dir === 'ltr' || overrides.dir === 'rtl'
      ? overrides.dir
      : DEFAULT_CORE_CONFIG.dir
  const theme =
    overrides.theme && THEME_MODES.has(overrides.theme)
      ? overrides.theme
      : DEFAULT_CORE_CONFIG.theme
  const contrast =
    overrides.contrast && CONTRAST_MODES.has(overrides.contrast)
      ? overrides.contrast
      : DEFAULT_CORE_CONFIG.contrast
  const density =
    overrides.density && DENSITY_MODES.has(overrides.density)
      ? overrides.density
      : DEFAULT_CORE_CONFIG.density
  return Object.freeze({ prefix, locale, dir, theme, contrast, density })
}

export function providePrimaxConfig(config: Readonly<PXCoreConfig>): void {
  if (getCurrentInstance()) provide(CORE_CONFIG_KEY, config)
}

export function usePrimaxConfig(): Readonly<PXCoreConfig> {
  if (getCurrentInstance()) {
    return inject(CORE_CONFIG_KEY, DEFAULT_CORE_CONFIG)
  }
  return DEFAULT_CORE_CONFIG
}

export type PXClassInput =
  | string
  | number
  | false
  | null
  | undefined
  | readonly PXClassInput[]
  | Record<string, unknown>

function collectClasses(input: PXClassInput, out: string[]): void {
  if (!input) return
  if (typeof input === 'string' || typeof input === 'number') {
    const str = String(input).trim()
    if (str) out.push(str)
    return
  }
  if (Array.isArray(input)) {
    for (const item of input) collectClasses(item, out)
    return
  }
  if (typeof input === 'object') {
    for (const [key, value] of Object.entries(input)) {
      if (value && key.trim()) out.push(key.trim())
    }
  }
}

export function cx(...inputs: PXClassInput[]): string {
  const out: string[] = []
  for (const input of inputs) collectClasses(input, out)
  return out.join(' ')
}
