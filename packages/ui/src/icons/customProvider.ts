import { defineIconAdapter } from './adapter'
import {
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconSource,
} from './contracts'
import { sanitizeDefinition } from './npmPackageProvider'

export interface PXCustomIconProviderOptions extends PXIconAdapter {
  collections?: readonly string[]
  transform?: (
    def: PXIconDefinition,
    ref: PXIconSource,
  ) => PXIconDefinition | null
  sanitize?: boolean
}

export function createCustomIconProvider(
  options: PXCustomIconProviderOptions,
): PXIconAdapter {
  function supports(ref: PXIconSource) {
    try {
      return (
        ref.valid &&
        !isUnsafeIconKey(ref.collection) &&
        !isUnsafeIconKey(ref.name) &&
        (!options.collections ||
          options.collections.includes(ref.collection)) &&
        (!options.supports || options.supports(ref))
      )
    } catch {
      return false
    }
  }

  function normalize(
    def: PXIconDefinition | null | undefined,
    ref: PXIconSource,
  ) {
    if (def && options.transform) def = options.transform(def, ref)
    return def ? sanitizeDefinition(def, ref, options.sanitize !== false) : null
  }

  return defineIconAdapter({
    name: options.name,
    priority: options.priority ?? 0,
    supports,
    resolve(ref) {
      try {
        return supports(ref) ? normalize(options.resolve?.(ref), ref) : null
      } catch {
        return null
      }
    },
    async load(ref) {
      try {
        return supports(ref) ? normalize(await options.load?.(ref), ref) : null
      } catch {
        return null
      }
    },
  })
}
