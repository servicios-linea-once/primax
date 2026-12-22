import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type SlotsType,
} from 'vue'

export type PXDirection = 'ltr' | 'rtl'

const DIRECTION_KEY: InjectionKey<ComputedRef<PXDirection>> =
  Symbol.for('PXDirectionContext')

export function normalizeDirection(value: unknown): PXDirection {
  if (typeof value === 'string' && value.trim().toLowerCase() === 'rtl') {
    return 'rtl'
  }
  return 'ltr'
}

const DEFAULT_DIRECTION = computed<PXDirection>(() => 'ltr')

export function providePXDirection(
  dir: () => PXDirection | string | undefined = () => 'ltr',
): ComputedRef<PXDirection> {
  const resolved = computed<PXDirection>(() => normalizeDirection(dir()))
  if (getCurrentInstance()) {
    provide(DIRECTION_KEY, resolved)
  }
  return resolved
}

export function usePXDirection(
  override?: () => PXDirection | string | undefined,
): ComputedRef<PXDirection> {
  const injected = getCurrentInstance()
    ? inject(DIRECTION_KEY, DEFAULT_DIRECTION)
    : DEFAULT_DIRECTION
  if (!override) return injected
  return computed<PXDirection>(() => {
    const raw = override()
    if (typeof raw === 'string') {
      const normalized = raw.trim().toLowerCase()
      if (normalized === 'ltr' || normalized === 'rtl') {
        return normalized
      }
    }
    return injected.value
  })
}

export const PXDirectionProvider = defineComponent({
  name: 'PXDirectionProvider',
  props: {
    dir: {
      type: String,
      default: 'ltr',
    },
    applyDir: {
      type: Boolean,
      default: false,
    },
  },
  slots: Object as SlotsType<{
    default: { dir: PXDirection }
  }>,
  setup(props, { slots }) {
    const dir = providePXDirection(() => props.dir)
    return () => {
      const nodes = slots.default?.({ dir: dir.value })
      if (props.applyDir) {
        return h('div', { dir: dir.value }, nodes)
      }
      return nodes?.length === 1 ? nodes[0] : nodes
    }
  },
})
