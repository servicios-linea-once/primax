import { defineComponent, h, type Component, type PropType } from 'vue'
import { resolvePt } from '../internal/customization'
import { PXSlot } from './PXSlot'

export interface PXPrimitiveProps {
  as?: string | Component
  asChild?: boolean
}

const VALID_TAG_RE = /^[a-z][a-z0-9-]*$/

const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

function resolveAs(
  asProp: string | Component | null | undefined,
): string | Component {
  if (asProp == null) return 'div'
  if (typeof asProp !== 'string') return asProp
  return VALID_TAG_RE.test(asProp) ? asProp : 'div'
}

export const PXPrimitive = defineComponent({
  name: 'PXPrimitive',
  inheritAttrs: false,
  props: {
    as: {
      type: [String, Object, Function] as PropType<string | Component>,
      default: 'div',
    },
    asChild: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      if (props.asChild) {
        return h(PXSlot, attrs, slots)
      }
      const safeAttrs = resolvePt(attrs as Record<string, unknown>)
      const target = resolveAs(props.as)
      if (typeof target !== 'string') {
        return h(target, safeAttrs, slots)
      }
      return h(
        target,
        safeAttrs,
        VOID_ELEMENTS.has(target) ? undefined : slots.default?.(),
      )
    }
  },
})
