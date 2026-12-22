import {
  Teleport,
  defineComponent,
  h,
  onMounted,
  ref,
  type PropType,
} from 'vue'

export interface PXPortalProps {
  to?: string | HTMLElement | null
  disabled?: boolean
  defer?: boolean
}

function resolveTarget(
  to: string | HTMLElement | null,
): string | HTMLElement | null {
  if (!to) return null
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
    onMounted(() => {
      mounted.value = true
    })

    return () => {
      const children = slots.default?.() ?? []
      const inline = children.length === 1 ? children[0] : children
      if (!mounted.value || props.disabled || typeof document === 'undefined') {
        return inline
      }
      const target = resolveTarget(props.to)
      if (!target) {
        return inline
      }
      return h(Teleport, { to: target, defer: props.defer }, children)
    }
  },
})
