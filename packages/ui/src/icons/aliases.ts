import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  parseIconName,
} from './contracts'
import type { PXIconRegistry } from './registry'

export const SEMANTIC_ICON_ALIASES: Readonly<Record<string, string>> =
  /* @__PURE__ */ Object.freeze({
    confirm: 'check',
    accept: 'check',
    cancel: 'close',
    dismiss: 'close',
    success: 'check',
    info: 'info',
    warning: 'warning',
    danger: 'error',
    error: 'error',
    loading: 'spinner',
    search: 'search',
    expand: 'chevron-down',
    collapse: 'chevron-up',
    prev: 'chevron-left',
    next: 'chevron-right',
    add: 'plus',
    remove: 'minus',
    menu: 'menu',
    profile: 'user',
    home: 'home',
  })

function qualifyTarget(target: string, collection: string): string {
  const clean = target.trim()
  if (!clean) return ''
  return clean.includes(':') ? clean : `${collection}:${clean}`
}

export function createSemanticAliases(
  overrides?: Record<string, string>,
  collection: string = DEFAULT_ICON_COLLECTION,
): Record<string, string> {
  const col =
    typeof collection === 'string' &&
    collection.trim() &&
    !isUnsafeIconKey(collection.trim())
      ? collection.trim()
      : DEFAULT_ICON_COLLECTION
  const out: Record<string, string> = {}

  for (const key of Object.keys(SEMANTIC_ICON_ALIASES)) {
    const target = SEMANTIC_ICON_ALIASES[key]!
    out[key] = qualifyTarget(target, col)
  }

  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(overrides)) {
      if (isUnsafeIconKey(key)) continue
      const raw = overrides[key]
      if (typeof raw !== 'string') continue
      const qualified = qualifyTarget(raw, col)
      if (qualified) out[key] = qualified
    }
  }
  return out
}

export function registerSemanticAliases(
  registry: PXIconRegistry,
  overrides?: Record<string, string>,
  collection: string = registry.getDefaultCollection(),
): number {
  const map = createSemanticAliases(overrides, collection)
  const defaultCol = registry.getDefaultCollection()
  let count = 0
  for (const key of Object.keys(map)) {
    const from = parseIconName(key, defaultCol)
    const to = parseIconName(map[key]!, defaultCol)
    // Skip identity mappings (e.g. px:info -> px:info) to avoid self-alias cycles.
    if (!from.valid || !to.valid || from.canonical === to.canonical) continue
    if (registry.registerAlias(from.canonical, to.canonical)) count += 1
  }
  return count
}
