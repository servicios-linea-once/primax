import { defineIconAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  type PXIconAdapter,
} from './contracts'

export interface PXCssIconProviderOptions {
  name?: string
  collection?: string
  prefix?: string
  classMap?: Record<string, string>
  priority?: number
}

const SAFE_CLASS_RE = /^[a-zA-Z0-9_:\- ]+$/
const SAFE_NAME_RE = /^[a-zA-Z0-9_-]+$/

export function isSafeClassName(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return Boolean(trimmed) && SAFE_CLASS_RE.test(trimmed)
}

export function createCssIconProvider(
  options: PXCssIconProviderOptions = {},
): PXIconAdapter {
  const collection =
    typeof options.collection === 'string' && options.collection.trim()
      ? options.collection.trim()
      : DEFAULT_ICON_COLLECTION
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : `css:${collection}`
  const prefix =
    typeof options.prefix === 'string' &&
    (!options.prefix || SAFE_CLASS_RE.test(options.prefix))
      ? options.prefix
      : ''
  const classMap = new Map<string, string>()

  if (options.classMap && typeof options.classMap === 'object') {
    for (const key of Object.keys(options.classMap)) {
      if (isUnsafeIconKey(key)) continue
      const cls = options.classMap[key]
      if (typeof cls === 'string') {
        classMap.set(key, cls)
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
      (classMap.has(ref.name) ||
        (Boolean(prefix) && SAFE_NAME_RE.test(ref.name))),
    resolve: (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const mapped = classMap.get(ref.name)
      if (mapped !== undefined) {
        if (!isSafeClassName(mapped)) return null
        return {
          format: 'css',
          collection: ref.collection,
          name: ref.name,
          className: mapped.trim(),
        }
      }
      if (!prefix || !SAFE_NAME_RE.test(ref.name)) return null
      const candidate = `${prefix}${ref.name}`
      if (!isSafeClassName(candidate)) return null
      return {
        format: 'css',
        collection: ref.collection,
        name: ref.name,
        className: candidate.trim(),
      }
    },
  })
}
