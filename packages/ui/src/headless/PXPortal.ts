import {
  Teleport,
  defineComponent,
  h,
  nextTick,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue'

export interface PXPortalProps {
  to?: string | HTMLElement | null
  disabled?: boolean
  defer?: boolean
}

function resolveTarget(to: string | HTMLElement | null): HTMLElement | null {
  if (!to || typeof document === 'undefined') return null
  if (typeof to !== 'string') return to
  try {
    return document.querySelector<HTMLElement>(to)
  } catch {
    return null
  }
}

export const PXPortal = defineComponent({
  name: 'PXPortal',
  props: {
    to: {
      type: [String, Object] as PropType<string | HTMLElement | null>,
      default: 'body',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    defer: {
      type: Boolean,
      default: true,
    },
  },
  setup(props, { slots }) {
    const mounted = ref(false)
    const resolvedTarget = ref<HTMLElement | null>(null)

    const syncTarget = () => {
      resolvedTarget.value = resolveTarget(props.to)
    }

    onMounted(() => {
      mounted.value = true
      syncTarget()
      if (
        !resolvedTarget.value &&
        typeof props.to === 'string' &&
        props.defer
      ) {
        void nextTick(syncTarget)
      }
    })

    watch(
      () => props.to,
      () => {
        if (!mounted.value) return
        syncTarget()
        if (
          !resolvedTarget.value &&
          typeof props.to === 'string' &&
          props.defer
        ) {
          void nextTick(syncTarget)
        }
      },
    )

    return () => {
      const children = slots.default?.() ?? []
      const target = resolvedTarget.value
      const disabled = !mounted.value || props.disabled || !target
      // Keep a single Teleport wrapper across SSR/hydration/disabled toggles to preserve subtree state.
      return h(
        Teleport,
        { to: target ?? 'body', disabled, defer: props.defer },
        children,
      )
    }
  },
})
