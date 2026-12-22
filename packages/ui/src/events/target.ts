import {
  getCurrentScope,
  onScopeDispose,
  toValue,
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
} from 'vue'

export type PXMaybeElement = Element | ComponentPublicInstance | null | undefined

export type PXMaybeEventTarget =
  | EventTarget
  | ComponentPublicInstance
  | null
  | undefined

function unwrapInstance(value: unknown): unknown {
  if (
    value !== null &&
    typeof value === 'object' &&
    '$el' in value &&
    (value as ComponentPublicInstance).$el !== undefined
  ) {
    return (value as ComponentPublicInstance).$el
  }
  return value
}

export function resolveEventTarget(
  source: MaybeRefOrGetter<PXMaybeEventTarget>,
): EventTarget | null {
  const value = unwrapInstance(toValue(source))
  if (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as EventTarget).addEventListener === 'function' &&
    typeof (value as EventTarget).removeEventListener === 'function'
  ) {
    return value as EventTarget
  }
  return null
}

export function resolveElement(
  source: MaybeRefOrGetter<PXMaybeElement>,
): Element | null {
  if (typeof Element === 'undefined') return null
  const value = unwrapInstance(toValue(source))
  return value instanceof Element ? value : null
}

export function registerScopeCleanup(fn: () => void): void {
  if (getCurrentScope()) {
    onScopeDispose(fn)
  }
}
