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
  sanitizeSvg,
  sanitizeViewBox,
} from './sanitizeSvg'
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
  const collection =
    typeof options.collection === 'string' && options.collection.trim()
      ? options.collection.trim()
      : DEFAULT_ICON_COLLECTION
  const pkgLabel =
    typeof options.packageName === 'string' && options.packageName.trim()
      ? options.packageName.trim()
      : collection
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : `npm:${pkgLabel}`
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
      if (entry !== undefined && entry !== null) {
        entries.set(key, entry)
      }
    }
  }

  function normalizeValue(
    raw: unknown,
    ref: PXIconSource,
    allowFunctionComponent: boolean,
  ): PXIconDefinition | null {
    if (raw === null || raw === undefined) return null
    if (customNormalize) {
      try {
        return customNormalize(raw, ref)
      } catch {
        return null
      }
    }
    if (typeof raw === 'string') {
      const extracted = extractSvgBodyAndViewBox(raw, {
        defaultViewBox,
        sanitize,
      })
      if (!extracted) return null
      return {
        format: 'svg',
        collection: ref.collection,
        name: ref.name,
        viewBox: extracted.viewBox,
        body: extracted.body,
      }
    }
    if (isIconDefinition(raw)) {
      const normalized: PXIconDefinition = {
        ...raw,
        collection: raw.collection ?? ref.collection,
        name: raw.name ?? ref.name,
      }
      if (raw.format === 'svg' && typeof raw.body === 'string' && sanitize) {
        normalized.body = sanitizeSvg(raw.body)
      }
      if (raw.viewBox !== undefined) {
        normalized.viewBox = sanitizeViewBox(raw.viewBox, defaultViewBox)
      }
      return normalized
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
    if (typeof raw === 'object' && 'default' in raw) {
      return normalizeValue(
        (raw as { default: unknown }).default,
        ref,
        allowFunctionComponent,
      )
    }
    return null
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
      return normalizeValue(entry, ref, false)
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
            return normalizeValue(loaded, ref, true)
          } catch {
            return null
          }
        }
        return normalizeValue(entry, ref, false)
      }
      if (!customLoader) return null
      try {
        const loaded = await customLoader(ref.name, ref)
        return normalizeValue(loaded, ref, true)
      } catch {
        return null
      }
    },
  })
}
