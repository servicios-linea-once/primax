import { defineIconAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  type PXIconAdapter,
} from './contracts'
import {
  DEFAULT_ICON_VIEW_BOX,
  extractSvgBodyAndViewBox,
  isSafeSpriteHref,
  sanitizeViewBox,
} from './sanitizeSvg'

export interface PXSpriteSymbolEntry {
  id: string
  viewBox?: string
  body: string
}

export interface PXSvgSpriteOptions {
  prefix?: string
  defaultViewBox?: string
  sanitize?: boolean
}

export interface PXSvgSpriteResult {
  markup: string
  ids: string[]
  count: number
}

export interface PXSpriteIconProviderOptions {
  name?: string
  collection?: string
  baseHref?: string
  prefix?: string
  defaultViewBox?: string
  icons?: readonly string[] | Record<string, string>
  priority?: number
}

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/

export function createSvgSprite(
  icons: Record<string, string | { body: string; viewBox?: string }>,
  options: PXSvgSpriteOptions = {},
): PXSvgSpriteResult {
  const prefix =
    typeof options.prefix === 'string' &&
    (!options.prefix || SAFE_ID_RE.test(options.prefix))
      ? options.prefix
      : ''
  const defaultViewBox = sanitizeViewBox(
    options.defaultViewBox,
    DEFAULT_ICON_VIEW_BOX,
  )
  const sanitize = options.sanitize !== false
  const symbols: string[] = []
  const ids: string[] = []

  if (icons && typeof icons === 'object') {
    for (const key of Object.keys(icons)) {
      if (isUnsafeIconKey(key) || !SAFE_ID_RE.test(key)) continue
      const raw = icons[key]
      const rawSvg = typeof raw === 'string' ? raw : raw?.body
      if (typeof rawSvg !== 'string') continue
      const extracted = extractSvgBodyAndViewBox(rawSvg, {
        defaultViewBox:
          typeof raw === 'object' && raw?.viewBox
            ? raw.viewBox
            : defaultViewBox,
        sanitize,
      })
      if (!extracted) continue
      const id = `${prefix}${key}`
      if (!SAFE_ID_RE.test(id)) continue
      ids.push(id)
      symbols.push(
        `<symbol id="${id}" viewBox="${extracted.viewBox}">${extracted.body}</symbol>`,
      )
    }
  }

  return {
    markup: `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols.join('')}</svg>`,
    ids,
    count: ids.length,
  }
}

export function createSpriteIconProvider(
  options: PXSpriteIconProviderOptions = {},
): PXIconAdapter {
  const collection =
    typeof options.collection === 'string' && options.collection.trim()
      ? options.collection.trim()
      : DEFAULT_ICON_COLLECTION
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : `sprite:${collection}`
  const prefix =
    typeof options.prefix === 'string' &&
    (!options.prefix || SAFE_ID_RE.test(options.prefix))
      ? options.prefix
      : ''
  const defaultViewBox = sanitizeViewBox(
    options.defaultViewBox,
    DEFAULT_ICON_VIEW_BOX,
  )
  const baseHref =
    typeof options.baseHref === 'string' ? options.baseHref.trim() : ''
  const allowedIds = new Map<string, string>()

  const rawIcons = options.icons
  if (Array.isArray(rawIcons)) {
    for (const key of rawIcons) {
      if (
        typeof key === 'string' &&
        !isUnsafeIconKey(key) &&
        SAFE_ID_RE.test(key)
      ) {
        allowedIds.set(key, `${prefix}${key}`)
      }
    }
  } else if (rawIcons && typeof rawIcons === 'object') {
    const iconMap = rawIcons as Record<string, string>
    for (const key of Object.keys(iconMap)) {
      const target = iconMap[key]
      if (
        !isUnsafeIconKey(key) &&
        SAFE_ID_RE.test(key) &&
        typeof target === 'string' &&
        SAFE_ID_RE.test(target)
      ) {
        allowedIds.set(key, target)
      }
    }
  }

  const hasExplicitIcons = options.icons !== undefined

  return defineIconAdapter({
    name: adapterName,
    priority: options.priority ?? 0,
    supports: (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name) ||
        !SAFE_ID_RE.test(ref.name)
      ) {
        return false
      }
      if (hasExplicitIcons && !allowedIds.has(ref.name)) return false
      return true
    },
    resolve: (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name) ||
        !SAFE_ID_RE.test(ref.name)
      ) {
        return null
      }
      const symbolId = hasExplicitIcons
        ? allowedIds.get(ref.name)
        : `${prefix}${ref.name}`
      if (!symbolId || !SAFE_ID_RE.test(symbolId)) return null
      const safeHref = isSafeSpriteHref(`${baseHref}#${symbolId}`)
      if (!safeHref) return null
      return {
        format: 'sprite',
        collection: ref.collection,
        name: ref.name,
        href: safeHref,
        viewBox: defaultViewBox,
      }
    },
  })
}
