import {
  getCurrentScope,
  onScopeDispose,
  toValue,
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
} from 'vue'

export type PXEngineTarget =
  Element | ComponentPublicInstance | null | undefined

export function resolveDomElement(
  source: MaybeRefOrGetter<PXEngineTarget>,
): Element | null {
  if (typeof Element === 'undefined') return null
  const value = toValue(source)
  if (!value) return null
  if (value instanceof Element) return value
  const el = (value as ComponentPublicInstance).$el
  return el instanceof Element ? el : null
}

export function registerCleanup(fn: () => void): void {
  if (getCurrentScope()) onScopeDispose(fn)
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}
