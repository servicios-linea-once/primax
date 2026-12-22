import { isUnsafeKey } from './safe'

export type PXLocaleDictionary = Record<string, string>

export interface PXLocaleEngineOptions {
  locale?: string
  fallbackLocale?: string
  messages?: Record<string, PXLocaleDictionary>
}

export interface PXLocaleEngine {
  getLocale: () => string
  setLocale: (next: string) => void
  registerMessages: (locale: string, dict: PXLocaleDictionary) => void
  t: (key: string, params?: Record<string, string | number>) => string
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  formatCurrency: (
    value: number,
    currency: string,
    options?: Omit<Intl.NumberFormatOptions, 'style' | 'currency'>,
  ) => string
  formatDate: (
    value: Date | number,
    options?: Intl.DateTimeFormatOptions,
  ) => string
  compareStrings: (
    a: string,
    b: string,
    options?: Intl.CollatorOptions,
  ) => number
}

const PARAM_RE = /\{([^{}]+)\}/g

function safeDict(source?: PXLocaleDictionary): PXLocaleDictionary {
  const dict: PXLocaleDictionary = Object.create(null)
  if (!source) return dict
  for (const key of Object.keys(source)) {
    if (isUnsafeKey(key)) continue
    const val = source[key]
    if (typeof val === 'string') dict[key] = val
  }
  return dict
}

export function createLocaleEngine(
  options: PXLocaleEngineOptions = {},
): PXLocaleEngine {
  let locale = options.locale?.trim() || 'es'
  const fallbackLocale = options.fallbackLocale?.trim() || 'es'
  const catalogs = new Map<string, PXLocaleDictionary>()
  const numberCache = new Map<string, Intl.NumberFormat>()
  const dateCache = new Map<string, Intl.DateTimeFormat>()
  const collatorCache = new Map<string, Intl.Collator>()

  function registerMessages(rawLocale: string, dict: PXLocaleDictionary) {
    const code = rawLocale.trim()
    if (!code || isUnsafeKey(code)) return
    const existing =
      catalogs.get(code) ?? (Object.create(null) as PXLocaleDictionary)
    const next = safeDict(dict)
    for (const key of Object.keys(next)) {
      existing[key] = next[key]!
    }
    catalogs.set(code, existing)
  }

  if (options.messages) {
    for (const code of Object.keys(options.messages)) {
      const dict = options.messages[code]
      if (dict) registerMessages(code, dict)
    }
  }

  function t(key: string, params?: Record<string, string | number>): string {
    if (isUnsafeKey(key)) return key
    const primary = catalogs.get(locale)
    const fallback = catalogs.get(fallbackLocale)
    const template =
      (primary && Object.hasOwn(primary, key) ? primary[key] : undefined) ??
      (fallback && Object.hasOwn(fallback, key) ? fallback[key] : undefined) ??
      key
    if (!params) return template
    return template.replace(PARAM_RE, (match, name: string) => {
      const k = name.trim()
      if (!k || isUnsafeKey(k) || !Object.hasOwn(params, k)) return match
      const val = params[k]
      return val === undefined ? match : String(val)
    })
  }

  function formatNumber(
    value: number,
    opts: Intl.NumberFormatOptions = {},
  ): string {
    try {
      const key = `${locale}|${JSON.stringify(opts)}`
      let fmt = numberCache.get(key)
      if (!fmt) {
        fmt = new Intl.NumberFormat(locale, opts)
        numberCache.set(key, fmt)
      }
      return fmt.format(value)
    } catch {
      return String(value)
    }
  }

  function formatCurrency(
    value: number,
    currency: string,
    opts: Omit<Intl.NumberFormatOptions, 'style' | 'currency'> = {},
  ): string {
    return formatNumber(value, { ...opts, style: 'currency', currency })
  }

  function formatDate(
    value: Date | number,
    opts: Intl.DateTimeFormatOptions = {},
  ): string {
    try {
      const key = `${locale}|${JSON.stringify(opts)}`
      let fmt = dateCache.get(key)
      if (!fmt) {
        fmt = new Intl.DateTimeFormat(locale, opts)
        dateCache.set(key, fmt)
      }
      return fmt.format(value)
    } catch {
      return value instanceof Date
        ? Number.isNaN(value.getTime())
          ? String(value)
          : value.toISOString()
        : String(value)
    }
  }

  function compareStrings(
    a: string,
    b: string,
    opts: Intl.CollatorOptions = {},
  ): number {
    try {
      const key = `${locale}|${JSON.stringify(opts)}`
      let col = collatorCache.get(key)
      if (!col) {
        col = new Intl.Collator(locale, opts)
        collatorCache.set(key, col)
      }
      return col.compare(a, b)
    } catch {
      return a < b ? -1 : a > b ? 1 : 0
    }
  }

  return {
    getLocale: () => locale,
    setLocale: (next) => {
      const trimmed = next.trim()
      if (trimmed) locale = trimmed
    },
    registerMessages,
    t,
    formatNumber,
    formatCurrency,
    formatDate,
    compareStrings,
  }
}
