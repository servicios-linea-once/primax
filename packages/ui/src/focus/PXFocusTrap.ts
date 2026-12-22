import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  focusElement,
  getFocusableElements,
  restoreFocus,
} from './focusManagement'

export interface PXFocusTrapOptions {
  loop?: boolean | (() => boolean)
  autoFocus?: boolean | (() => boolean)
  restoreFocusOnDeactivate?: boolean | (() => boolean)
}

interface TrapEntry {
  getContainer: () => HTMLElement | null | undefined
}

const trapStack: TrapEntry[] = []

function readOption(
  value: boolean | (() => boolean) | undefined,
  fallback: boolean,
): boolean {
  if (typeof value === 'function') return value()
  return value ?? fallback
}

function isTopTrap(entry: TrapEntry): boolean {
  return trapStack[trapStack.length - 1] === entry
}

export function createFocusTrap(
  getContainer: () => HTMLElement | null | undefined,
  options?: PXFocusTrapOptions,
) {
  const entry: TrapEntry = { getContainer }
  let active = false
  let redirecting = false
  let previousFocus: Element | null = null
  let addedTabIndex = false

  const focusContainerOrFirst = (container: HTMLElement) => {
    const items = getFocusableElements(container)
    const first = items[0]
    if (first) {
      focusElement(first)
      return
    }
    if (!container.hasAttribute('tabindex')) {
      container.setAttribute('tabindex', '-1')
      addedTabIndex = true
    }
    focusElement(container)
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (!active || !isTopTrap(entry) || event.key !== 'Tab') return
    const container = getContainer()
    if (!container) return

    const items = getFocusableElements(container)
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) {
      event.preventDefault()
      focusContainerOrFirst(container)
      return
    }

    const loop = readOption(options?.loop, true)
    const current = document.activeElement
    const inside = current instanceof Node && container.contains(current)

    if (event.shiftKey) {
      if (!inside || current === first) {
        event.preventDefault()
        if (loop) focusElement(last)
        else focusElement(first)
      }
      return
    }

    if (!inside || current === last) {
      event.preventDefault()
      if (loop) focusElement(first)
      else focusElement(last)
    }
  }

  const onFocusin = (event: FocusEvent) => {
    if (!active || redirecting || !isTopTrap(entry)) return
    const container = getContainer()
    if (!container) return
    const target = event.target
    if (target instanceof Node && container.contains(target)) return

    redirecting = true
    try {
      focusContainerOrFirst(container)
    } finally {
      redirecting = false
    }
  }

  const activate = () => {
    if (active || typeof document === 'undefined') return
    const container = getContainer()
    if (!container) return

    active = true
    previousFocus = document.activeElement
    trapStack.push(entry)
    document.addEventListener('keydown', onKeydown, true)
    document.addEventListener('focusin', onFocusin, true)

    if (
      readOption(options?.autoFocus, true) &&
      !container.contains(document.activeElement)
    ) {
      focusContainerOrFirst(container)
    }
  }

  const deactivate = () => {
    if (!active) return
    active = false

    const idx = trapStack.lastIndexOf(entry)
    if (idx !== -1) trapStack.splice(idx, 1)

    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', onKeydown, true)
      document.removeEventListener('focusin', onFocusin, true)
    }

    const container = getContainer()
    if (addedTabIndex && container) {
      container.removeAttribute('tabindex')
      addedTabIndex = false
    }

    const prev = previousFocus
    previousFocus = null
    if (readOption(options?.restoreFocusOnDeactivate, true)) {
      restoreFocus(prev)
    }
  }

  return {
    activate,
    deactivate,
    isActive: () => active,
  }
}

export const PXFocusTrap = defineComponent({
  name: 'PXFocusTrap',
  inheritAttrs: false,
  props: {
    active: {
      type: Boolean,
      default: true,
    },
    loop: {
      type: Boolean,
      default: true,
    },
    autoFocus: {
      type: Boolean,
      default: true,
    },
    restoreFocusOnDeactivate: {
      type: Boolean,
      default: true,
    },
  },
  setup(props, { attrs, expose, slots }) {
    const containerRef = ref<HTMLElement | null>(null)
    const trap = createFocusTrap(() => containerRef.value, {
      loop: () => props.loop,
      autoFocus: () => props.autoFocus,
      restoreFocusOnDeactivate: () => props.restoreFocusOnDeactivate,
    })

    onMounted(() => {
      if (props.active) trap.activate()
    })

    watch(
      () => props.active,
      (isActive) => {
        if (isActive) trap.activate()
        else trap.deactivate()
      },
    )

    onBeforeUnmount(() => {
      trap.deactivate()
    })

    expose({
      activate: trap.activate,
      deactivate: trap.deactivate,
      containerRef,
    })

    return () => h('div', { ...attrs, ref: containerRef }, slots.default?.())
  },
})
