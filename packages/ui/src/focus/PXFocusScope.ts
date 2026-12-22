import {
  defineComponent,
  h,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type InjectionKey,
} from 'vue'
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
  parent?: ScopeEntry
}

const FOCUS_SCOPE_PARENT_KEY: InjectionKey<ScopeEntry> = Symbol.for(
  'primaxui.focus-scope-parent.v1',
)

const scopeStack: ScopeEntry[] = []

function isDescendantScope(
  ancestor: ScopeEntry,
  candidate: ScopeEntry,
): boolean {
  let current = candidate.parent
  while (current) {
    if (current === ancestor) return true
    current = current.parent
  }
  return false
}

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
    const parent = inject(FOCUS_SCOPE_PARENT_KEY, undefined)
    let paused = false
    let previousFocus: Element | null = null
    let addedTabIndex = false

    const trap = createFocusTrap(() => containerRef.value, {
      loop: () => props.loop,
      autoFocus: false,
      restoreFocusOnDeactivate: false,
    })

    const entry: ScopeEntry = {
      parent,
      pause() {
        paused = true
        trap.deactivate()
      },
      resume() {
        paused = false
        if (props.trapped) trap.activate()
      },
    }

    provide(FOCUS_SCOPE_PARENT_KEY, entry)

    const focusFirst = () => {
      const container = containerRef.value
      if (!container) return
      const first = getFocusableElements(container)[0]
      if (first) {
        focusElement(first)
        return
      }
      if (props.trapped) {
        if (!container.hasAttribute('tabindex')) {
          container.setAttribute('tabindex', '-1')
          addedTabIndex = true
        }
        focusElement(container)
      }
    }

    onBeforeMount(() => {
      if (typeof document !== 'undefined') {
        previousFocus = document.activeElement
      }
    })

    onMounted(() => {
      if (typeof document === 'undefined') return

      let insertAt = scopeStack.length
      for (let i = 0; i < scopeStack.length; i++) {
        const existing = scopeStack[i]
        if (existing && isDescendantScope(entry, existing)) {
          insertAt = i
          break
        }
      }
      const isTop = insertAt === scopeStack.length
      if (isTop) {
        scopeStack[scopeStack.length - 1]?.pause()
      } else {
        paused = true
      }
      scopeStack.splice(insertAt, 0, entry)

      if (!isTop) return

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
      const wasTop = scopeStack[scopeStack.length - 1] === entry
      trap.deactivate()

      if (addedTabIndex) {
        containerRef.value?.removeAttribute('tabindex')
        addedTabIndex = false
      }

      const idx = scopeStack.lastIndexOf(entry)
      if (idx !== -1) scopeStack.splice(idx, 1)

      if (
        wasTop &&
        typeof document !== 'undefined' &&
        props.restoreFocusOnUnmount
      ) {
        const event = new CustomEvent('unmountAutoFocus', { cancelable: true })
        emit('unmountAutoFocus', event)
        if (!event.defaultPrevented) {
          restoreFocus(previousFocus)
        }
      }

      previousFocus = null
      if (wasTop) {
        scopeStack[scopeStack.length - 1]?.resume()
      }
    })

    expose({ containerRef })

    return () => h('div', { ...attrs, ref: containerRef }, slots.default?.())
  },
})
