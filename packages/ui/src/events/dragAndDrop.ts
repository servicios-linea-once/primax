import {
  computed,
  ref,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  type ShallowRef,
} from 'vue'
import { useEventListener } from './eventManagement'
import {
  registerScopeCleanup,
  resolveElement,
  type PXMaybeElement,
} from './target'

export type PXDragAxis = 'both' | 'x' | 'y'

export interface PXDragPosition {
  x: number
  y: number
}

export interface PXDragPayload<T = unknown> {
  id: string
  group: string
  data: T
  source: Element | null
}

export interface PXDraggableOptions<T = unknown> {
  id: MaybeRefOrGetter<string>
  data: MaybeRefOrGetter<T>
  group?: string
  disabled?: MaybeRefOrGetter<boolean>
  threshold?: number
  axis?: PXDragAxis
  keyboardStep?: number
  onDragStart?: (payload: PXDragPayload<T>) => void
  onDragMove?: (
    payload: PXDragPayload<T>,
    position: PXDragPosition,
    delta: PXDragPosition,
  ) => void
  onDragEnd?: (
    payload: PXDragPayload<T>,
    dropZoneId: string | null,
    cancelled: boolean,
  ) => void
}

export interface PXDraggableProps {
  draggable: 'false'
  'data-px-dragging': '' | undefined
  'data-px-drag-disabled': '' | undefined
  'aria-disabled': 'true' | undefined
}

export interface PXDraggableReturn {
  isDragging: Ref<boolean>
  isKeyboardDragging: Ref<boolean>
  position: ShallowRef<PXDragPosition>
  delta: ShallowRef<PXDragPosition>
  activeDropZoneId: Ref<string | null>
  dragProps: ComputedRef<PXDraggableProps>
  cancel: () => void
}

export interface PXDropZoneOptions<T = unknown> {
  id: MaybeRefOrGetter<string>
  group?: string
  disabled?: MaybeRefOrGetter<boolean>
  accept?: (payload: PXDragPayload<T>) => boolean
  onDragEnter?: (payload: PXDragPayload<T>) => void
  onDragLeave?: (payload: PXDragPayload<T>) => void
  onDrop?: (payload: PXDragPayload<T>, position: PXDragPosition) => void
}

export interface PXDropZoneProps {
  'data-px-drop-over': '' | undefined
  'data-px-drop-disabled': '' | undefined
}

export interface PXDropZoneReturn<T = unknown> {
  isOver: Ref<boolean>
  activePayload: ShallowRef<PXDragPayload<T> | null>
  dropZoneProps: ComputedRef<PXDropZoneProps>
  stop: () => void
}

interface InternalDropZone {
  getId: () => string
  group: string
  getElement: () => Element | null
  isDisabled: () => boolean
  accept: (payload: PXDragPayload<unknown>) => boolean
  enter: (payload: PXDragPayload<unknown>) => void
  leave: (payload: PXDragPayload<unknown>) => void
  drop: (payload: PXDragPayload<unknown>, position: PXDragPosition) => void
}

interface ActiveDragSession {
  clearZone: (zone: InternalDropZone) => void
}

const activeDropZones = new Set<InternalDropZone>()
let activeDragSession: ActiveDragSession | null = null

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

function isEditableTarget(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) {
    return false
  }
  return target.closest(EDITABLE_SELECTOR) !== null
}

function getCompatibleZones(
  payload: PXDragPayload<unknown>,
): InternalDropZone[] {
  const result: InternalDropZone[] = []
  for (const zone of activeDropZones) {
    if (
      zone.group === payload.group &&
      !zone.isDisabled() &&
      zone.accept(payload)
    ) {
      result.push(zone)
    }
  }
  return result
}

function findZoneAtPoint(
  x: number,
  y: number,
  payload: PXDragPayload<unknown>,
): InternalDropZone | null {
  const zones = Array.from(activeDropZones).reverse()
  for (const zone of zones) {
    if (
      zone.group !== payload.group ||
      zone.isDisabled() ||
      !zone.accept(payload)
    ) {
      continue
    }
    const el = zone.getElement()
    if (!el) continue
    const rect = el.getBoundingClientRect()
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      x >= rect.left &&
      x <= rect.right &&
      y >= rect.top &&
      y <= rect.bottom
    ) {
      return zone
    }
  }
  return null
}

function clampAxis(dx: number, dy: number, axis: PXDragAxis): PXDragPosition {
  return {
    x: axis === 'y' ? 0 : dx,
    y: axis === 'x' ? 0 : dy,
  }
}

export function useDropZone<T = unknown>(
  target: MaybeRefOrGetter<PXMaybeElement>,
  options: PXDropZoneOptions<T>,
): PXDropZoneReturn<T> {
  const isOver = ref(false)
  const activePayload = shallowRef<PXDragPayload<T> | null>(null)
  const isDisabled = computed(() => Boolean(toValue(options.disabled)))

  const zone: InternalDropZone = {
    getId: () => toValue(options.id),
    group: options.group ?? 'default',
    getElement: () => resolveElement(target),
    isDisabled: () => isDisabled.value,
    accept: (payload) =>
      options.accept ? options.accept(payload as PXDragPayload<T>) : true,
    enter: (payload) => {
      isOver.value = true
      activePayload.value = payload as PXDragPayload<T>
      options.onDragEnter?.(payload as PXDragPayload<T>)
    },
    leave: (payload) => {
      isOver.value = false
      activePayload.value = null
      options.onDragLeave?.(payload as PXDragPayload<T>)
    },
    drop: (payload, position) => {
      isOver.value = false
      activePayload.value = null
      options.onDrop?.(payload as PXDragPayload<T>, position)
    },
  }

  const dropZoneProps = computed<PXDropZoneProps>(() => ({
    'data-px-drop-over': isOver.value ? '' : undefined,
    'data-px-drop-disabled': isDisabled.value ? '' : undefined,
  }))

  if (typeof document === 'undefined') {
    return {
      isOver,
      activePayload,
      dropZoneProps,
      stop: () => {},
    }
  }

  activeDropZones.add(zone)

  const stopWatch = watch(isDisabled, (disabled) => {
    if (disabled && isOver.value) {
      activeDragSession?.clearZone(zone)
    }
  })

  const stop = () => {
    stopWatch()
    activeDropZones.delete(zone)
    if (isOver.value) {
      activeDragSession?.clearZone(zone)
    }
  }

  registerScopeCleanup(stop)

  return {
    isOver,
    activePayload,
    dropZoneProps,
    stop,
  }
}

export function useDraggable<T = unknown>(
  target: MaybeRefOrGetter<PXMaybeElement>,
  options: PXDraggableOptions<T>,
): PXDraggableReturn {
  const isDragging = ref(false)
  const isKeyboardDragging = ref(false)
  const position = shallowRef<PXDragPosition>({ x: 0, y: 0 })
  const delta = shallowRef<PXDragPosition>({ x: 0, y: 0 })
  const activeDropZoneId = ref<string | null>(null)
  const isDisabled = computed(() => Boolean(toValue(options.disabled)))

  const group = options.group ?? 'default'
  const threshold = options.threshold ?? 4
  const axis: PXDragAxis = options.axis ?? 'both'
  const keyboardStep = options.keyboardStep ?? 16

  let pointerId: number | null = null
  let pendingStart = false
  let startX = 0
  let startY = 0
  let currentPayload: PXDragPayload<T> | null = null
  let activeZone: InternalDropZone | null = null
  let windowCleanup: (() => void) | null = null

  const session: ActiveDragSession = {
    clearZone(zone) {
      if (activeZone !== zone || !currentPayload) return
      const payload = currentPayload
      activeZone = null
      activeDropZoneId.value = null
      zone.leave(payload as PXDragPayload<unknown>)
    },
  }

  function makePayload(): PXDragPayload<T> {
    return {
      id: toValue(options.id),
      group,
      data: toValue(options.data),
      source: resolveElement(target),
    }
  }

  function setHoverZone(nextZone: InternalDropZone | null) {
    if (nextZone === activeZone || !currentPayload) return
    const payload = currentPayload
    const prevZone = activeZone
    activeZone = nextZone
    activeDropZoneId.value = nextZone ? nextZone.getId() : null
    if (prevZone) {
      prevZone.leave(payload as PXDragPayload<unknown>)
    }
    if (
      !nextZone ||
      !isDragging.value ||
      !currentPayload ||
      activeZone !== nextZone
    ) {
      return
    }
    nextZone.enter(payload as PXDragPayload<unknown>)
  }

  function detachWindowListeners() {
    windowCleanup?.()
    windowCleanup = null
  }

  function resetState() {
    detachWindowListeners()
    pointerId = null
    pendingStart = false
    currentPayload = null
    activeZone = null
    isDragging.value = false
    isKeyboardDragging.value = false
    activeDropZoneId.value = null
    if (activeDragSession === session) {
      activeDragSession = null
    }
  }

  function finishDrag(cancelled: boolean) {
    if (!isDragging.value || !currentPayload) {
      resetState()
      return
    }
    const payload = currentPayload
    const zone = activeZone
    const pos = position.value
    const canDrop =
      !cancelled &&
      zone !== null &&
      !zone.isDisabled() &&
      zone.accept(payload as PXDragPayload<unknown>)
    const dropZoneId = canDrop && zone ? zone.getId() : null

    resetState()

    if (zone) {
      if (canDrop) {
        zone.drop(payload as PXDragPayload<unknown>, pos)
      } else {
        zone.leave(payload as PXDragPayload<unknown>)
      }
    }

    options.onDragEnd?.(payload, dropZoneId, cancelled)
  }

  function cancel() {
    if (isDragging.value || pendingStart) {
      finishDrag(true)
    }
  }

  function readPointerId(ev: Event): number {
    return 'pointerId' in ev && typeof ev.pointerId === 'number'
      ? ev.pointerId
      : 1
  }

  function handlePointerMove(ev: Event) {
    if ((!pendingStart && !isDragging.value) || pointerId === null) return
    if (readPointerId(ev) !== pointerId) return
    const pe = ev as PointerEvent
    const rawDx = pe.clientX - startX
    const rawDy = pe.clientY - startY

    if (pendingStart && !isDragging.value) {
      if (activeDragSession !== null) {
        resetState()
        return
      }
      const dist = Math.hypot(rawDx, rawDy)
      if (threshold > 0 && dist < threshold) return
      const payload = currentPayload
      if (!payload) {
        resetState()
        return
      }
      pendingStart = false
      isDragging.value = true
      activeDragSession = session
      options.onDragStart?.(payload)
      if (!isDragging.value || !currentPayload) return
    }

    const payload = currentPayload
    if (!payload) return
    const clamped = clampAxis(rawDx, rawDy, axis)
    const nextPos: PXDragPosition = {
      x: startX + clamped.x,
      y: startY + clamped.y,
    }
    delta.value = clamped
    position.value = nextPos
    setHoverZone(
      findZoneAtPoint(
        pe.clientX,
        pe.clientY,
        payload as PXDragPayload<unknown>,
      ),
    )
    if (!isDragging.value || !currentPayload) return
    options.onDragMove?.(payload, nextPos, clamped)
  }

  function handlePointerUp(ev: Event) {
    if (pointerId === null || readPointerId(ev) !== pointerId) return
    if (isDragging.value) {
      finishDrag(false)
    } else {
      resetState()
    }
  }

  function handlePointerCancel(ev: Event) {
    if (pointerId === null || readPointerId(ev) !== pointerId) return
    finishDrag(true)
  }

  function handleWindowKeydown(ev: Event) {
    const ke = ev as KeyboardEvent
    if (ke.key !== 'Escape') return
    if (isDragging.value) {
      ke.preventDefault()
      finishDrag(true)
    } else if (pendingStart) {
      resetState()
    }
  }

  function attachWindowListeners() {
    if (typeof window === 'undefined') return
    detachWindowListeners()
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerCancel)
    window.addEventListener('keydown', handleWindowKeydown)
    windowCleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerCancel)
      window.removeEventListener('keydown', handleWindowKeydown)
    }
  }

  function onPointerDown(ev: Event) {
    if (
      isDisabled.value ||
      pendingStart ||
      isDragging.value ||
      activeDragSession !== null
    ) {
      return
    }
    const pe = ev as PointerEvent
    if (pe.button !== 0) return
    pointerId = readPointerId(pe)
    pendingStart = true
    startX = pe.clientX
    startY = pe.clientY
    currentPayload = makePayload()
    position.value = { x: startX, y: startY }
    delta.value = { x: 0, y: 0 }
    attachWindowListeners()
  }

  function onKeydown(ev: Event) {
    const ke = ev as KeyboardEvent
    if (isDisabled.value || ke.isComposing) return
    if (ke.ctrlKey || ke.metaKey || ke.altKey) return
    if (isEditableTarget(ke.target)) return

    const isToggleKey = ke.key === ' ' || ke.key === 'Enter'
    if (!isKeyboardDragging.value) {
      if (!isToggleKey || pendingStart || activeDragSession !== null) return
      ke.preventDefault()
      const payload = makePayload()
      currentPayload = payload
      startX = 0
      startY = 0
      position.value = { x: 0, y: 0 }
      delta.value = { x: 0, y: 0 }
      isDragging.value = true
      isKeyboardDragging.value = true
      activeDragSession = session
      attachWindowListeners()
      options.onDragStart?.(payload)
      if (!isDragging.value || !currentPayload) return
      const zones = getCompatibleZones(payload as PXDragPayload<unknown>)
      setHoverZone(zones[0] ?? null)
      return
    }

    if (ke.key === 'Escape') {
      ke.preventDefault()
      finishDrag(true)
      return
    }

    if (isToggleKey) {
      ke.preventDefault()
      finishDrag(false)
      return
    }

    let stepIdx: number
    let dx = 0
    let dy = 0
    if (ke.key === 'ArrowRight') {
      stepIdx = 1
      dx = keyboardStep
    } else if (ke.key === 'ArrowLeft') {
      stepIdx = -1
      dx = -keyboardStep
    } else if (ke.key === 'ArrowDown') {
      stepIdx = 1
      dy = keyboardStep
    } else if (ke.key === 'ArrowUp') {
      stepIdx = -1
      dy = -keyboardStep
    } else {
      return
    }

    const payload = currentPayload
    if (!payload) return
    ke.preventDefault()
    const clamped = clampAxis(delta.value.x + dx, delta.value.y + dy, axis)
    delta.value = clamped
    position.value = { x: clamped.x, y: clamped.y }

    const zones = getCompatibleZones(payload as PXDragPayload<unknown>)
    if (zones.length > 0) {
      const idx = activeZone ? zones.indexOf(activeZone) : -1
      const nextIdx =
        idx < 0
          ? stepIdx > 0
            ? 0
            : zones.length - 1
          : (idx + stepIdx + zones.length) % zones.length
      setHoverZone(zones[nextIdx] ?? null)
    }
    if (!isDragging.value || !currentPayload) return
    options.onDragMove?.(payload, position.value, clamped)
  }

  const stopDisabledWatch = watch(isDisabled, (disabled) => {
    if (disabled && (isDragging.value || pendingStart)) {
      finishDrag(true)
    }
  })

  const stopPointerDown = useEventListener(target, 'pointerdown', onPointerDown)
  const stopKeydown = useEventListener(target, 'keydown', onKeydown)

  registerScopeCleanup(() => {
    stopDisabledWatch()
    cancel()
    stopPointerDown()
    stopKeydown()
  })

  const dragProps = computed<PXDraggableProps>(() => ({
    draggable: 'false',
    'data-px-dragging': isDragging.value ? '' : undefined,
    'data-px-drag-disabled': isDisabled.value ? '' : undefined,
    'aria-disabled': isDisabled.value ? 'true' : undefined,
  }))

  return {
    isDragging,
    isKeyboardDragging,
    position,
    delta,
    activeDropZoneId,
    dragProps,
    cancel,
  }
}
