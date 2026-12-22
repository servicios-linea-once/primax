import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  focusElement,
  getFocusableElements,
  restoreFocus,
} from './focusManagement'
import { createFocusTrap } from './PXFocusTrap'

export interface PXFocusScopeProps {
  trapped?: boolean
  loop?: boolean
  autoFocusOnMount?: boolean
  restoreFocusOnUnmount?: boolean
}

interface ScopeEntry {
  pause: () => void
  resume: () => void
}

const scopeStack: ScopeEntry[] = []

export const PXFocusScope = defineComponent({
  name: 'PXFocusScope',
  inheritAttrs: false,
  props: {
    trapped: {
      type: Boolean,
      default: false,
    },
    loop: {
      type: Boolean,
      default: true,
    },
    autoFocusOnMount: {
      type: Boolean,
      default: false,
    },
    restoreFocusOnUnmount: {
      type: Boolean,
      default: false,
    },
  },
  emits: {
    mountAutoFocus: (event: CustomEvent) => event instanceof Event,
    unmountAutoFocus: (event: CustomEvent) => event instanceof Event,
  },
  setup(props, { attrs, emit, expose, slots }) {
    const containerRef = ref<HTMLElement | null>(null)
    let paused = false
    let previousFocus: Element | null = null

    const trap = createFocusTrap(() => containerRef.value, {
      loop: () => props.loop,
      autoFocus: false,
      restoreFocusOnDeactivate: false,
    })

    const entry: ScopeEntry = {
      pause() {
        paused = true
        trap.deactivate()
      },
      resume() {
        paused = false
        if (props.trapped) trap.activate()
      },
    }

    const focusFirst = () => {
      const container = containerRef.value
      if (!container) return
      const first = getFocusableElements(container)[0]
      if (first) focusElement(first)
    }

    onMounted(() => {
      if (typeof document === 'undefined') return
      previousFocus = document.activeElement

      const prevTop = scopeStack[scopeStack.length - 1]
      prevTop?.pause()
      scopeStack.push(entry)

      if (props.trapped && !paused) trap.activate()

      if (props.autoFocusOnMount) {
        const event = new CustomEvent('mountAutoFocus', { cancelable: true })
        emit('mountAutoFocus', event)
        if (!event.defaultPrevented) {
          focusFirst()
        }
      }
    })

    watch(
      () => props.trapped,
      (trapped) => {
        if (paused) return
        if (trapped) trap.activate()
        else trap.deactivate()
      },
    )

    onBeforeUnmount(() => {
      trap.deactivate()

      const idx = scopeStack.lastIndexOf(entry)
      if (idx !== -1) scopeStack.splice(idx, 1)

      if (typeof document !== 'undefined' && props.restoreFocusOnUnmount) {
        const event = new CustomEvent('unmountAutoFocus', { cancelable: true })
        emit('unmountAutoFocus', event)
        if (!event.defaultPrevented) {
          restoreFocus(previousFocus)
        }
      }

      previousFocus = null
      const nextTop = scopeStack[scopeStack.length - 1]
      nextTop?.resume()
    })

    expose({ containerRef })

    return () => h('div', { ...attrs, ref: containerRef }, slots.default?.())
  },
})
