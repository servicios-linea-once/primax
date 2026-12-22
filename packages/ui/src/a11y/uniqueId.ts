import { computed, useId, type ComputedRef } from 'vue'
import { sanitizeNamespacePrefix, usePXNamespace } from './namespace'

export interface PXUniqueIdOptions {
  id?: () => string | undefined
  prefix?: () => string | undefined
}

export function usePXId(options: PXUniqueIdOptions = {}): ComputedRef<string> {
  const ns = usePXNamespace()
  const rawId = useId()
  return computed(() => {
    const explicit = options.id?.()?.trim()
    if (explicit) return explicit
    const rawPrefix = options.prefix?.()?.trim()
    const prefix = rawPrefix
      ? sanitizeNamespacePrefix(rawPrefix)
      : ns.prefix.value
    return `${prefix}-${rawId}`
  })
}

export function createIdGenerator(prefix = 'px'): () => string {
  const safePrefix = sanitizeNamespacePrefix(prefix)
  let seq = 0
  return () => `${safePrefix}-${(seq += 1)}`
}
