import {
  DEFAULT_ICON_COLLECTION,
  parseIconName,
  type PXIconDefinition,
} from './contracts'
import { sanitizeDefinition } from './npmPackageProvider'

export function validCollection(value?: string): value is string {
  return (
    typeof value === 'string' &&
    !value.includes(':') &&
    parseIconName(value).valid
  )
}

export function resolveDefaultCollection(
  available: readonly string[],
  preferred?: string,
  fallback?: string,
): string {
  for (const id of [preferred, fallback]) {
    if (validCollection(id) && available.includes(id)) return id.trim()
  }
  return available.find(validCollection)?.trim() ?? DEFAULT_ICON_COLLECTION
}

type Icon = PXIconDefinition | string | null
export function resolveDefaultIcon(
  candidates: readonly (Icon | undefined)[],
  fallback?: Icon,
): Icon {
  for (const icon of candidates) {
    if (typeof icon === 'string') {
      if (parseIconName(icon).valid) return icon
    } else if (icon && sanitizeDefinition(icon, undefined, true)) {
      return icon
    }
  }
  return fallback ?? null
}
