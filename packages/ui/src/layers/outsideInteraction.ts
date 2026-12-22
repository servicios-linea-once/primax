export interface PXOutsideInteractionOptions {
  enabled?: () => boolean
  ignore?: () => ReadonlyArray<Element | null | undefined>
  event?: 'pointerdown' | 'click'
  detectFocusOutside?: boolean
  onPointerDownOutside?: (
    event: CustomEvent<{ originalEvent: PointerEvent | MouseEvent }>,
  ) => void
  onFocusOutside?: (event: CustomEvent<{ originalEvent: FocusEvent }>) => void
  onInteractOutside?: (event: CustomEvent<{ originalEvent: Event }>) => void
}

export interface PXOutsideInteractionController {
  start: () => void
  stop: () => void
  readonly active: boolean
}

export function isEventInside(
  event: Event,
  roots: ReadonlyArray<Element | null | undefined>,
): boolean {
  if (typeof Node === 'undefined') return false
  const validRoots = roots.filter((el): el is Element => Boolean(el))
  if (validRoots.length === 0) return false

  const path =
    typeof event.composedPath === 'function' ? event.composedPath() : []
  if (path.length > 0) {
    for (const root of validRoots) {
      if (path.includes(root)) return true
    }
  }

  const target = event.target
  if (target instanceof Node) {
    for (const root of validRoots) {
      if (root.contains(target)) return true
    }
  }

  return false
}

function makeOutsideEvent<T extends Event>(
  type: string,
  originalEvent: T,
): CustomEvent<{ originalEvent: T }> | null {
  if (typeof CustomEvent === 'undefined') return null
  return new CustomEvent(type, {
    bubbles: false,
    cancelable: true,
    detail: { originalEvent },
  })
}

export function createOutsideInteraction(
  getContainer: () => Element | null | undefined,
  options: PXOutsideInteractionOptions = {},
): PXOutsideInteractionController {
  let isActive = false
  let pointerStartedInside = false

  function getRoots(): Element[] {
    const roots: Element[] = []
    const container = getContainer()
    if (container) roots.push(container)
    if (options.ignore) {
      for (const el of options.ignore()) {
        if (el) roots.push(el)
      }
    }
    return roots
  }

  function isEnabled(): boolean {
    if (!isActive || !getContainer()) return false
    return options.enabled ? options.enabled() : true
  }

  function dispatchPointerOutside(event: PointerEvent | MouseEvent) {
    const subEvent = makeOutsideEvent('pointerDownOutside', event)
    if (!subEvent) return
    options.onPointerDownOutside?.(subEvent)
    if (!subEvent.defaultPrevented && options.onInteractOutside) {
      const interactEvent = makeOutsideEvent<Event>('interactOutside', event)
      if (interactEvent) options.onInteractOutside(interactEvent)
    }
  }

  function handlePointerDownCapture(event: Event) {
    if (!isEnabled()) return
    const mouseEvent = event as PointerEvent | MouseEvent
    const inside = isEventInside(mouseEvent, getRoots())
    pointerStartedInside = inside
    if ((options.event ?? 'pointerdown') === 'pointerdown' && !inside) {
      dispatchPointerOutside(mouseEvent)
    }
  }

  function handlePointerCancel() {
    pointerStartedInside = false
  }

  function handleClick(event: Event) {
    const startedInside = pointerStartedInside
    pointerStartedInside = false
    if (!isEnabled() || options.event !== 'click') return
    const mouseEvent = event as MouseEvent
    if (startedInside && mouseEvent.detail !== 0) return
    if (!isEventInside(mouseEvent, getRoots())) {
      dispatchPointerOutside(mouseEvent)
    }
  }

  function handleFocusIn(event: Event) {
    if (!isEnabled() || options.detectFocusOutside === false) return
    const focusEvent = event as FocusEvent
    if (isEventInside(focusEvent, getRoots())) return
    const subEvent = makeOutsideEvent('focusOutside', focusEvent)
    if (!subEvent) return
    options.onFocusOutside?.(subEvent)
    if (!subEvent.defaultPrevented && options.onInteractOutside) {
      const interactEvent = makeOutsideEvent<Event>(
        'interactOutside',
        focusEvent,
      )
      if (interactEvent) options.onInteractOutside(interactEvent)
    }
  }

  function start() {
    if (isActive || typeof document === 'undefined') return
    isActive = true
    pointerStartedInside = false
    document.addEventListener('pointerdown', handlePointerDownCapture, true)
    if (options.event === 'click') {
      document.addEventListener('pointercancel', handlePointerCancel, true)
      document.addEventListener('click', handleClick, true)
    }
    if (options.detectFocusOutside !== false) {
      document.addEventListener('focusin', handleFocusIn, true)
    }
  }

  function stop() {
    if (!isActive) return
    isActive = false
    pointerStartedInside = false
    if (typeof document === 'undefined') return
    document.removeEventListener('pointerdown', handlePointerDownCapture, true)
    document.removeEventListener('pointercancel', handlePointerCancel, true)
    document.removeEventListener('click', handleClick, true)
    document.removeEventListener('focusin', handleFocusIn, true)
  }

  return {
    start,
    stop,
    get active() {
      return isActive
    },
  }
}
