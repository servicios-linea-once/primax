import type { Component } from 'vue'
import { defineIconAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconFormat,
  type PXIconSource,
} from './contracts'
import {
  DEFAULT_ICON_VIEW_BOX,
  extractSvgBodyAndViewBox,
  isSafeSpriteHref,
  sanitizeSvg,
  sanitizeViewBox,
} from './sanitizeSvg'
import { isSafeClassName } from './cssProvider'
import { isVueComponentObject } from './vueProvider'

export type PXNpmIconEntry =
  PXIconDefinition | Component | string | (() => Promise<unknown>)

export interface PXNpmPackageProviderOptions {
  name?: string
  packageName?: string
  collection?: string
  icons?: Record<string, PXNpmIconEntry>
  loader?: (iconName: string, ref: PXIconSource) => Promise<unknown> | unknown
  normalize?: (raw: unknown, ref: PXIconSource) => PXIconDefinition | null
  defaultViewBox?: string
  priority?: number
  sanitize?: boolean
}

const VALID_FORMATS = new Set<PXIconFormat>([
  'svg',
  'component',
  'sprite',
  'css',
  'font',
])
const MAX_DEFAULT_DEPTH = 4
const trimStr = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

function isIconDefinition(value: unknown): value is PXIconDefinition {
  if (!value || typeof value !== 'object') return false
  const rec = value as Record<string, unknown>
  return (
    typeof rec.format === 'string' &&
    VALID_FORMATS.has(rec.format as PXIconFormat)
  )
}

export function createNpmPackageProvider(
  options: PXNpmPackageProviderOptions,
): PXIconAdapter {
  const collection = trimStr(options.collection) || DEFAULT_ICON_COLLECTION
  const adapterName =
    trimStr(options.name) || `npm:${trimStr(options.packageName) || collection}`
  const defaultViewBox = sanitizeViewBox(
    options.defaultViewBox,
    DEFAULT_ICON_VIEW_BOX,
  )
  const sanitize = options.sanitize !== false
  const customLoader =
    typeof options.loader === 'function' ? options.loader : null
  const customNormalize =
    typeof options.normalize === 'function' ? options.normalize : null
  const entries = new Map<string, PXNpmIconEntry>()

  if (options.icons && typeof options.icons === 'object') {
    for (const key of Object.keys(options.icons)) {
      if (isUnsafeIconKey(key)) continue
      const entry = options.icons[key]
      if (entry != null) entries.set(key, entry)
    }
  }

  function sanitizeDefinition(
    raw: PXIconDefinition,
    ref: PXIconSource,
  ): PXIconDefinition | null {
    const base: PXIconDefinition = {
      format: raw.format,
      collection: trimStr(raw.collection) || ref.collection,
      name: trimStr(raw.name) || ref.name,
    }
    const label = trimStr(raw.label)
    if (label) base.label = label
    if (raw.viewBox !== undefined) {
      base.viewBox = sanitizeViewBox(raw.viewBox, defaultViewBox)
    }

    if (raw.format === 'svg') {
      if (typeof raw.body !== 'string') return null
      const body = sanitize ? sanitizeSvg(raw.body) : raw.body
      if (sanitize && !body) return null
      return { ...base, body }
    }
    if (raw.format === 'sprite') {
      const href = isSafeSpriteHref(raw.href)
      return href ? { ...base, href } : null
    }
    if (raw.format === 'css') {
      return isSafeClassName(raw.className)
        ? { ...base, className: raw.className.trim() }
        : null
    }
    if (raw.format === 'font') {
      if (typeof raw.glyph !== 'string' || !raw.glyph) return null
      if (raw.className !== undefined && !isSafeClassName(raw.className)) {
        return null
      }
      return {
        ...base,
        glyph: raw.glyph,
        ...(raw.className !== undefined
          ? { className: raw.className.trim() }
          : {}),
      }
    }
    if (
      raw.format === 'component' &&
      (isVueComponentObject(raw.component) ||
        typeof raw.component === 'function')
    ) {
      return {
        ...base,
        component: raw.component,
        ...(isSafeClassName(raw.className)
          ? { className: raw.className.trim() }
          : {}),
      }
    }
    return null
  }

  function normalizeValue(
    raw: unknown,
    ref: PXIconSource,
    allowFunctionComponent: boolean,
    depth = 0,
    seen = new Set<object>(),
  ): PXIconDefinition | null {
    if (raw === null || raw === undefined) return null
    if (customNormalize) {
      return customNormalize(raw, ref)
    }
    if (typeof raw === 'string') {
      const extracted = extractSvgBodyAndViewBox(raw, {
        defaultViewBox,
        sanitize,
      })
      if (!extracted || (sanitize && !extracted.body)) return null
      return {
        format: 'svg',
        collection: ref.collection,
        name: ref.name,
        viewBox: extracted.viewBox,
        body: extracted.body,
      }
    }
    if (isIconDefinition(raw)) {
      return sanitizeDefinition(raw, ref)
    }
    if (
      isVueComponentObject(raw) ||
      (allowFunctionComponent && typeof raw === 'function')
    ) {
      return {
        format: 'component',
        collection: ref.collection,
        name: ref.name,
        viewBox: defaultViewBox,
        component: raw,
      }
    }
    if (typeof raw === 'object') {
      if (depth >= MAX_DEFAULT_DEPTH || seen.has(raw)) return null
      if (Object.hasOwn(raw, 'default')) {
        seen.add(raw)
        return normalizeValue(
          (raw as { default: unknown }).default,
          ref,
          allowFunctionComponent,
          depth + 1,
          seen,
        )
      }
    }
    return null
  }

  function safeNormalize(
    raw: unknown,
    ref: PXIconSource,
    allowFunctionComponent: boolean,
  ): PXIconDefinition | null {
    try {
      return normalizeValue(raw, ref, allowFunctionComponent)
    } catch {
      return null
    }
  }

  return defineIconAdapter({
    name: adapterName,
    priority: options.priority ?? 0,
    supports: (ref) =>
      ref.valid &&
      ref.collection === collection &&
      !isUnsafeIconKey(ref.name) &&
      (entries.has(ref.name) || customLoader !== null),
    resolve: (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const entry = entries.get(ref.name)
      if (entry === undefined || typeof entry === 'function') return null
      return safeNormalize(entry, ref, false)
    },
    load: async (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const entry = entries.get(ref.name)
      if (entry !== undefined) {
        if (typeof entry === 'function') {
          try {
            const loaded = await (entry as () => Promise<unknown>)()
            return safeNormalize(loaded, ref, true)
          } catch {
            return null
          }
        }
        return safeNormalize(entry, ref, false)
      }
      if (!customLoader) return null
      try {
        const loaded = await customLoader(ref.name, ref)
        return safeNormalize(loaded, ref, true)
      } catch {
        return null
      }
    },
  })
}
