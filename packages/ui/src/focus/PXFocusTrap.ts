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

export interface PXFocusTrapOptions {
  loop?: boolean | (() => boolean)
  autoFocus?: boolean | (() => boolean)
  restoreFocusOnDeactivate?: boolean | (() => boolean)
  parent?: TrapEntry
}

export interface TrapEntry {
  getContainer: () => HTMLElement | null | undefined
  parent?: TrapEntry
}

const FOCUS_TRAP_PARENT_KEY: InjectionKey<TrapEntry> = Symbol.for(
  'primaxui.focus-trap-parent.v1',
)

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

function isAncestorOf(ancestor: TrapEntry, candidate: TrapEntry): boolean {
  let current = candidate.parent
  while (current) {
    if (current === ancestor) return true
    current = current.parent
  }
  return false
}

function insertTrapEntry(entry: TrapEntry): boolean {
  let insertAt = trapStack.length
  for (let i = 0; i < trapStack.length; i++) {
    const existing = trapStack[i]
    if (existing && isAncestorOf(entry, existing)) {
      insertAt = i
      break
    }
  }
  trapStack.splice(insertAt, 0, entry)
  return insertAt === trapStack.length - 1
}

function getTabStops(container: HTMLElement): HTMLElement[] {
  const candidates = getFocusableElements(container)
  const radioGroups = new Map<string, HTMLInputElement[]>()
  for (const el of candidates) {
    if (el instanceof HTMLInputElement && el.type === 'radio' && el.name) {
      const list = radioGroups.get(el.name) ?? []
      list.push(el)
      radioGroups.set(el.name, list)
    }
  }

  const allowedRadios = new Set<HTMLInputElement>()
  for (const list of radioGroups.values()) {
    const checked = list.find((radio) => radio.checked)
    const winner = checked ?? list[0]
    if (winner) allowedRadios.add(winner)
  }

  const filtered = candidates.filter((el) => {
    if (el instanceof HTMLInputElement && el.type === 'radio' && el.name) {
      return allowedRadios.has(el)
    }
    return true
  })

  return filtered
    .map((el, index) => ({ el, index, tabIndex: Math.max(0, el.tabIndex) }))
    .sort((a, b) => {
      if (a.tabIndex > 0 && b.tabIndex > 0) {
        return a.tabIndex - b.tabIndex || a.index - b.index
      }
      if (a.tabIndex > 0) return -1
      if (b.tabIndex > 0) return 1
      return a.index - b.index
    })
    .map((item) => item.el)
}

export function createFocusTrap(
  getContainer: () => HTMLElement | null | undefined,
  options?: PXFocusTrapOptions,
) {
  const entry: TrapEntry = { getContainer, parent: options?.parent }
  let active = false
  let redirecting = false
  let previousFocus: Element | null = null
  let addedTabIndex = false

  const focusContainerOrFirst = (container: HTMLElement) => {
    const items = getTabStops(container)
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
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const container = getContainer()
    if (!container) return

    const items = getTabStops(container)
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
    const inStops =
      current instanceof HTMLElement && items.indexOf(current) !== -1

    if (event.shiftKey) {
      if (!inside || current === container || current === first || !inStops) {
        event.preventDefault()
        focusElement(loop ? last : first)
      }
      return
    }

    if (!inside || current === container || current === last || !inStops) {
      event.preventDefault()
      focusElement(loop ? first : last)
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

  const activate = (preCapturedPrevious?: Element | null) => {
    if (active || typeof document === 'undefined') return
    const container = getContainer()
    if (!container) return

    active = true
    previousFocus =
      preCapturedPrevious !== undefined
        ? preCapturedPrevious
        : document.activeElement
    const isTop = insertTrapEntry(entry)
    document.addEventListener('keydown', onKeydown, true)
    document.addEventListener('focusin', onFocusin, true)

    if (
      isTop &&
      readOption(options?.autoFocus, true) &&
      !container.contains(document.activeElement)
    ) {
      focusContainerOrFirst(container)
    }
  }

  const deactivate = () => {
    if (!active) return
    const wasTop = isTopTrap(entry)
    active = false

    const idx = trapStack.lastIndexOf(entry)
    if (idx !== -1) trapStack.splice(idx, 1)

    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', onKeydown, true)
      document.removeEventListener('focusin', onFocusin, true)
    }

    const container = getContainer()
    if (addedTabIndex) {
      container?.removeAttribute('tabindex')
      addedTabIndex = false
    }

    const prev = previousFocus
    previousFocus = null
    if (wasTop && readOption(options?.restoreFocusOnDeactivate, true)) {
      restoreFocus(prev)
    }
  }

  return {
    entry,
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
    const parent = inject(FOCUS_TRAP_PARENT_KEY, undefined)
    let capturedPrevious: Element | null = null

    const trap = createFocusTrap(() => containerRef.value, {
      loop: () => props.loop,
      autoFocus: () => props.autoFocus,
      restoreFocusOnDeactivate: () => props.restoreFocusOnDeactivate,
      parent,
    })

    provide(FOCUS_TRAP_PARENT_KEY, trap.entry)

    onBeforeMount(() => {
      if (typeof document !== 'undefined') {
        capturedPrevious = document.activeElement
      }
    })

    onMounted(() => {
      if (props.active) trap.activate(capturedPrevious)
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
