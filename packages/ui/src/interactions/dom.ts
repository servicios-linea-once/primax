import {
  getCurrentScope,
  onScopeDispose,
  toValue,
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
} from 'vue'

export type PXInteractionTarget =
  | Element
  | ComponentPublicInstance
  | null
  | undefined

export function resolveDomElement(
  source: MaybeRefOrGetter<PXInteractionTarget>,
): Element | null {
  if (typeof Element === 'undefined') return null
  const raw = toValue(source)
  if (raw !== null && typeof raw === 'object' && '$el' in raw) {
    const el = (raw as ComponentPublicInstance).$el
    return el instanceof Element ? el : null
  }
  return raw instanceof Element ? raw : null
}

export function registerCleanup(fn: () => void): void {
  if (getCurrentScope()) {
    onScopeDispose(fn)
  }
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}
