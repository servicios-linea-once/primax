import {
  computed,
  ref,
  shallowRef,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
  type ShallowRef,
} from 'vue'
import {
  registerCleanup,
  resolveDomElement,
  type PXInteractionTarget,
} from './dom'

export type PXPointerKind = 'mouse' | 'touch' | 'pen' | 'unknown'

export interface PXPointerSample {
  pointerId: number
  pointerType: PXPointerKind
  button: number
  buttons: number
  x: number
  y: number
  startX: number
  startY: number
  deltaX: number
  deltaY: number
  velocityX: number
  velocityY: number
  pressure: number
  isPrimary: boolean
  timestamp: number
}

export interface PXPointerOptions {
  disabled?: MaybeRefOrGetter<boolean>
  capture?: boolean
  primaryOnly?: boolean
  onDown?: (sample: PXPointerSample, event: PointerEvent) => void
  onMove?: (sample: PXPointerSample, event: PointerEvent) => void
  onUp?: (sample: PXPointerSample, event: PointerEvent) => void
  onCancel?: (sample: PXPointerSample, event: PointerEvent) => void
}

export interface PXPointerReturn {
  isDown: Ref<boolean>
  pointerType: Ref<PXPointerKind>
  current: ShallowRef<PXPointerSample | null>
  activePointers: ShallowRef<readonly PXPointerSample[]>
  stop: () => void
}

export function normalizePointerType(raw: string | undefined): PXPointerKind {
  if (typeof raw !== 'string') return 'unknown'
  const normalized = raw.trim().toLowerCase()
  if (
    normalized === 'mouse' ||
    normalized === 'touch' ||
    normalized === 'pen'
  ) {
    return normalized
  }
  return 'unknown'
}

function nowMs(): number {
  return typeof performance !== 'undefined' &&
    typeof performance.now === 'function'
    ? performance.now()
    : Date.now()
}

function readPointerId(ev: Event): number {
  if (
    'pointerId' in ev &&
    typeof ev.pointerId === 'number' &&
    Number.isFinite(ev.pointerId)
  ) {
    return ev.pointerId
  }
  return -1
}

function readNumber(ev: Event, key: string, fallback: number): number {
  const value = (ev as unknown as Record<string, unknown>)[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function safeCapture(el: Element, pointerId: number) {
  if (typeof el.setPointerCapture !== 'function') return
  try {
    el.setPointerCapture(pointerId)
  } catch {
    // Synthetic or already-released pointers throw NotFoundError/InvalidStateError
  }
}

function safeRelease(el: Element, pointerId: number) {
  if (typeof el.releasePointerCapture !== 'function') return
  try {
    el.releasePointerCapture(pointerId)
  } catch {
    // Ignore already-released capture errors
  }
}

export function usePointer(
  target: MaybeRefOrGetter<PXInteractionTarget>,
  options: PXPointerOptions = {},
): PXPointerReturn {
  const isDown = ref(false)
  const pointerType = ref<PXPointerKind>('unknown')
  const current = shallowRef<PXPointerSample | null>(null)
  const activePointers = shallowRef<readonly PXPointerSample[]>([])

  if (typeof document === 'undefined') {
    return {
      isDown,
      pointerType,
      current,
      activePointers,
      stop: () => {},
    }
  }

  const primaryOnly = options.primaryOnly !== false
  const isDisabled = computed(() => Boolean(toValue(options.disabled)))
  const pointers = new Map<number, PXPointerSample>()
  const captured = new Map<number, Element>()
  let windowCleanup: (() => void) | null = null

  function syncRefs(last: PXPointerSample | null) {
    const list = Array.from(pointers.values())
    activePointers.value = list
    isDown.value = list.length > 0
    current.value = last ?? list[list.length - 1] ?? null
    if (current.value) {
      pointerType.value = current.value.pointerType
    }
  }

  function detachWindow() {
    windowCleanup?.()
    windowCleanup = null
  }

  function cancelAll(event?: PointerEvent) {
    if (pointers.size === 0) {
      detachWindow()
      return
    }
    const snapshot = Array.from(pointers.values())
    const capturedSnapshot = Array.from(captured.entries())
    pointers.clear()
    captured.clear()
    detachWindow()
    for (const [id, el] of capturedSnapshot) safeRelease(el, id)
    syncRefs(null)
    const fallbackEvent = event ?? (new Event('pointercancel') as PointerEvent)
    for (const sample of snapshot) {
      options.onCancel?.(sample, fallbackEvent)
    }
  }

  function onPointerMove(ev: Event) {
    const id = readPointerId(ev)
    const prev = pointers.get(id)
    if (!prev) return
    const pe = ev as PointerEvent
    const x = readNumber(pe, 'clientX', prev.x)
    const y = readNumber(pe, 'clientY', prev.y)
    const t = nowMs()
    const dt = t - prev.timestamp
    const vx = dt > 0 ? (x - prev.x) / dt : 0
    const vy = dt > 0 ? (y - prev.y) / dt : 0
    const sample: PXPointerSample = {
      pointerId: id,
      pointerType: normalizePointerType(pe.pointerType),
      button: readNumber(pe, 'button', prev.button),
      buttons: readNumber(pe, 'buttons', prev.buttons),
      x,
      y,
      startX: prev.startX,
      startY: prev.startY,
      deltaX: x - prev.startX,
      deltaY: y - prev.startY,
      velocityX: Number.isFinite(vx) ? vx : 0,
      velocityY: Number.isFinite(vy) ? vy : 0,
      pressure: readNumber(pe, 'pressure', prev.pressure),
      isPrimary:
        'isPrimary' in pe && typeof pe.isPrimary === 'boolean'
          ? pe.isPrimary
          : prev.isPrimary,
      timestamp: t,
    }
    pointers.set(id, sample)
    syncRefs(sample)
    options.onMove?.(sample, pe)
  }

  function endPointer(ev: Event, cancelled: boolean) {
    const id = readPointerId(ev)
    const prev = pointers.get(id)
    if (!prev) return
    const pe = ev as PointerEvent
    const x = readNumber(pe, 'clientX', prev.x)
    const y = readNumber(pe, 'clientY', prev.y)
    const t = nowMs()
    const dt = t - prev.timestamp
    const vx = dt > 0 ? (x - prev.x) / dt : 0
    const vy = dt > 0 ? (y - prev.y) / dt : 0
    const sample: PXPointerSample = {
      ...prev,
      x,
      y,
      deltaX: x - prev.startX,
      deltaY: y - prev.startY,
      velocityX: Number.isFinite(vx) ? vx : 0,
      velocityY: Number.isFinite(vy) ? vy : 0,
      buttons: readNumber(pe, 'buttons', 0),
      timestamp: t,
    }
    const capturedEl = captured.get(id)
    pointers.delete(id)
    captured.delete(id)
    if (pointers.size === 0) detachWindow()
    if (capturedEl) safeRelease(capturedEl, id)
    syncRefs(null)
    if (cancelled) options.onCancel?.(sample, pe)
    else options.onUp?.(sample, pe)
  }

  const onPointerUp = (ev: Event) => endPointer(ev, false)
  const onPointerCancel = (ev: Event) => endPointer(ev, true)

  function attachWindow() {
    if (windowCleanup || typeof window === 'undefined') return
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    windowCleanup = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
    }
  }

  function onPointerDown(ev: Event) {
    if (isDisabled.value) return
    const pe = ev as PointerEvent
    const isPrimary =
      'isPrimary' in pe && typeof pe.isPrimary === 'boolean'
        ? pe.isPrimary
        : true
    if (primaryOnly && !isPrimary) return
    const id = readPointerId(pe)
    const x = readNumber(pe, 'clientX', 0)
    const y = readNumber(pe, 'clientY', 0)
    const sample: PXPointerSample = {
      pointerId: id,
      pointerType: normalizePointerType(pe.pointerType),
      button: readNumber(pe, 'button', 0),
      buttons: readNumber(pe, 'buttons', 0),
      x,
      y,
      startX: x,
      startY: y,
      deltaX: 0,
      deltaY: 0,
      velocityX: 0,
      velocityY: 0,
      pressure: readNumber(pe, 'pressure', 0),
      isPrimary,
      timestamp: nowMs(),
    }
    const el = resolveDomElement(target)
    pointers.set(id, sample)
    if (options.capture && el) {
      captured.set(id, el)
      safeCapture(el, id)
    }
    attachWindow()
    syncRefs(sample)
    options.onDown?.(sample, pe)
  }

  const stopWatch = watch(
    () => [resolveDomElement(target), isDisabled.value] as const,
    ([el, disabled], _old, onCleanup) => {
      if (disabled) {
        cancelAll()
        return
      }
      if (!el) return
      el.addEventListener('pointerdown', onPointerDown)
      onCleanup(() => {
        el.removeEventListener('pointerdown', onPointerDown)
      })
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    cancelAll()
  }

  registerCleanup(stop)

  return {
    isDown,
    pointerType,
    current,
    activePointers,
    stop,
  }
}
