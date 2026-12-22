import {
  computed,
  defineComponent,
  h,
  ref,
  watch,
  type CSSProperties,
} from 'vue'
import { resolvePt } from '../internal/customization'

export const VISUALLY_HIDDEN_STYLE: Readonly<CSSProperties> = Object.freeze({
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: '0',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  borderWidth: '0',
})

export interface PXVisuallyHiddenProps {
  as?: string
  focusable?: boolean
}

const ALLOWED_TAGS = new Set(['span', 'div', 'p', 'label', 'a', 'button'])

function resolveTag(raw: string | undefined): string {
  const lower = raw?.trim().toLowerCase() ?? 'span'
  return ALLOWED_TAGS.has(lower) ? lower : 'span'
}

export const PXVisuallyHidden = defineComponent({
  name: 'PXVisuallyHidden',
  inheritAttrs: false,
  props: {
    as: {
      type: String,
      default: 'span',
    },
    focusable: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { attrs, slots }) {
    const focused = ref(false)
    const rootRef = ref<HTMLElement | null>(null)
    const tag = computed(() => resolveTag(props.as))

    watch(
      () => props.focusable,
      (isFocusable) => {
        if (!isFocusable) focused.value = false
      },
    )

    function onFocusin() {
      if (props.focusable) focused.value = true
    }

    function onFocusout(event: FocusEvent) {
      if (!props.focusable) return
      const next = event.relatedTarget
      if (
        next &&
        typeof Node !== 'undefined' &&
        next instanceof Node &&
        rootRef.value?.contains(next)
      ) {
        return
      }
      focused.value = false
    }

    return () => {
      const cleanAttrs = resolvePt(attrs)
      const hidden = !props.focusable || !focused.value
      const mergedProps: Record<string, unknown> = {
        ...cleanAttrs,
        ref: rootRef,
      }
      if (hidden) {
        mergedProps.style = cleanAttrs.style
          ? [VISUALLY_HIDDEN_STYLE, cleanAttrs.style]
          : VISUALLY_HIDDEN_STYLE
      }
      if (props.focusable) {
        const userFocusin = cleanAttrs.onFocusin
        const userFocusout = cleanAttrs.onFocusout
        mergedProps.onFocusin = (event: FocusEvent) => {
          onFocusin()
          if (typeof userFocusin === 'function') userFocusin(event)
          else if (Array.isArray(userFocusin)) {
            for (const fn of userFocusin) {
              if (typeof fn === 'function') fn(event)
            }
          }
        }
        mergedProps.onFocusout = (event: FocusEvent) => {
          onFocusout(event)
          if (typeof userFocusout === 'function') userFocusout(event)
          else if (Array.isArray(userFocusout)) {
            for (const fn of userFocusout) {
              if (typeof fn === 'function') fn(event)
            }
          }
        }
      }
      return h(tag.value, mergedProps, slots.default?.())
    }
  },
})
