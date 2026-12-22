import { computed, shallowRef, watch, type WritableComputedRef } from 'vue'

export interface PXControllableStateOptions<T> {
  prop: () => T | undefined
  defaultProp: T | (() => T)
  onChange?: (value: T) => void
}

function resolveDefault<T>(defaultProp: T | (() => T)): T {
  return typeof defaultProp === 'function'
    ? (defaultProp as () => T)()
    : defaultProp
}

export function useControllableState<T>(
  options: PXControllableStateOptions<T>,
): WritableComputedRef<T> {
  const initialProp = options.prop()
  const internal = shallowRef<T>(
    initialProp !== undefined
      ? initialProp
      : resolveDefault(options.defaultProp),
  )

  watch(
    options.prop,
    (next) => {
      if (next !== undefined) internal.value = next
    },
    { flush: 'sync' },
  )

  return computed<T>({
    get() {
      const external = options.prop()
      return external !== undefined ? external : internal.value
    },
    set(next) {
      const external = options.prop()
      const current = external !== undefined ? external : internal.value
      if (Object.is(current, next)) return
      if (external === undefined) internal.value = next
      options.onChange?.(next)
    },
  })
}
