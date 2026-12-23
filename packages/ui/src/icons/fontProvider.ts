import { defineIconAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  type PXIconAdapter,
} from './contracts'

export type PXIconFontEntry =
  string | { glyph: string; className?: string; label?: string }

export interface PXIconFontProviderOptions {
  name?: string
  collection?: string
  className?: string
  glyphs: Record<string, PXIconFontEntry>
  priority?: number
}

const SAFE_CLASS_RE = /^[a-zA-Z0-9_:\- ]+$/

function isSafeClassName(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return Boolean(trimmed) && SAFE_CLASS_RE.test(trimmed)
}

export function createIconFontProvider(
  options: PXIconFontProviderOptions,
): PXIconAdapter {
  const collection =
    typeof options.collection === 'string' && options.collection.trim()
      ? options.collection.trim()
      : DEFAULT_ICON_COLLECTION
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : `font:${collection}`
  const baseClass =
    options.className === undefined
      ? ''
      : isSafeClassName(options.className)
        ? options.className.trim()
        : null
  const entries = new Map<string, PXIconFontEntry>()

  if (options.glyphs && typeof options.glyphs === 'object') {
    for (const key of Object.keys(options.glyphs)) {
      if (isUnsafeIconKey(key)) continue
      const entry = options.glyphs[key]
      if (typeof entry === 'string' || (entry && typeof entry === 'object')) {
        entries.set(key, entry)
      }
    }
  }

  return defineIconAdapter({
    name: adapterName,
    priority: options.priority ?? 0,
    supports: (ref) =>
      ref.valid &&
      ref.collection === collection &&
      !isUnsafeIconKey(ref.name) &&
      entries.has(ref.name),
    resolve: (ref) => {
      if (
        baseClass === null ||
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const entry = entries.get(ref.name)
      if (!entry) return null
      if (typeof entry === 'string') {
        if (!entry) return null
        return {
          format: 'font',
          collection: ref.collection,
          name: ref.name,
          glyph: entry,
          ...(baseClass ? { className: baseClass } : {}),
        }
      }
      if (typeof entry.glyph !== 'string' || !entry.glyph) return null
      if (entry.className !== undefined && !isSafeClassName(entry.className)) {
        return null
      }
      const combined = [baseClass, entry.className?.trim()]
        .filter(Boolean)
        .join(' ')
      const label =
        typeof entry.label === 'string' && entry.label.trim()
          ? entry.label.trim()
          : undefined
      return {
        format: 'font',
        collection: ref.collection,
        name: ref.name,
        glyph: entry.glyph,
        ...(combined ? { className: combined } : {}),
        ...(label ? { label } : {}),
      }
    },
  })
}
