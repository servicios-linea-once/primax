import { defineIconAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconSource,
} from './contracts'
import {
  DEFAULT_ICON_VIEW_BOX,
  extractSvgBodyAndViewBox,
  sanitizeViewBox,
} from './sanitizeSvg'

export type PXLocalSvgSource = string | (() => string | Promise<string>)

export interface PXLocalSvgProviderOptions {
  name?: string
  collection?: string
  icons: Record<string, PXLocalSvgSource>
  defaultViewBox?: string
  priority?: number
  sanitize?: boolean
}

export function createLocalSvgProvider(
  options: PXLocalSvgProviderOptions,
): PXIconAdapter {
  const collection =
    typeof options.collection === 'string' && options.collection.trim()
      ? options.collection.trim()
      : DEFAULT_ICON_COLLECTION
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : `local-svg:${collection}`
  const defaultViewBox = sanitizeViewBox(
    options.defaultViewBox,
    DEFAULT_ICON_VIEW_BOX,
  )
  const sanitize = options.sanitize !== false
  const entries = new Map<string, PXLocalSvgSource>()

  if (options.icons && typeof options.icons === 'object') {
    for (const key of Object.keys(options.icons)) {
      if (isUnsafeIconKey(key)) continue
      const source = options.icons[key]
      if (typeof source === 'string' || typeof source === 'function') {
        entries.set(key, source)
      }
    }
  }

  function toDefinition(
    ref: PXIconSource,
    rawSvg: string,
  ): PXIconDefinition | null {
    const extracted = extractSvgBodyAndViewBox(rawSvg, {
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
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const source = entries.get(ref.name)
      if (typeof source !== 'string') return null
      return toDefinition(ref, source)
    },
    load: async (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const source = entries.get(ref.name)
      if (typeof source === 'string') {
        return toDefinition(ref, source)
      }
      if (typeof source !== 'function') return null
      try {
        const raw = await source()
        if (typeof raw !== 'string') return null
        return toDefinition(ref, raw)
      } catch {
        return null
      }
    },
  })
}
