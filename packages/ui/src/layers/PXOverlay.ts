import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  watchPostEffect,
} from 'vue'
import { resolvePt } from '../internal/customization'
import { resolveSafeLayerTag } from './safeTag'
import { createScrollLock } from './scrollLock'

export interface PXOverlayProps {
  open?: boolean
  as?: string
  lockScroll?: boolean
  closeOnClick?: boolean
  ariaHidden?: boolean
}

export const PXOverlay = defineComponent({
  name: 'PXOverlay',
  inheritAttrs: false,
  props: {
    open: {
      type: Boolean,
      default: true,
    },
    as: {
      type: String,
      default: 'div',
    },
    lockScroll: {
      type: Boolean,
      default: false,
    },
    closeOnClick: {
      type: Boolean,
      default: true,
    },
    ariaHidden: {
      type: Boolean,
      default: true,
    },
  },
  emits: {
    click: (event: MouseEvent) => event instanceof Event,
    dismiss: () => true,
  },
  setup(props, { attrs, emit, slots }) {
    const scrollLock = createScrollLock()
    const tag = computed(() => resolveSafeLayerTag(props.as))

    watchPostEffect(() => {
      if (props.open && props.lockScroll) {
        scrollLock.lock()
      } else {
        scrollLock.unlock()
      }
    })

    onBeforeUnmount(() => {
      scrollLock.unlock()
    })

    function handleClick(event: MouseEvent) {
      emit('click', event)
      if (props.closeOnClick && event.target === event.currentTarget) {
        emit('dismiss')
      }
    }

    return () => {
      if (!props.open) return null
      const cleanAttrs = resolvePt(attrs, ['role', 'data-state', 'aria-hidden'])
      return h(
        tag.value,
        {
          ...cleanAttrs,
          role: 'presentation',
          'data-state': 'open',
          'aria-hidden': props.ariaHidden ? 'true' : undefined,
          onClick: handleClick,
        },
        slots.default?.(),
      )
    }
  },
})
