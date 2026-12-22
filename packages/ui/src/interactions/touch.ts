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

export interface PXTouchPoint {
  id: number
  x: number
  y: number
}

export interface PXPinchState {
  distance: number
  angle: number
  centerX: number
  centerY: number
  scale: number
  rotation: number
}

export interface PXTouchOptions {
  disabled?: MaybeRefOrGetter<boolean>
  passive?: boolean
  onStart?: (points: readonly PXTouchPoint[], event: TouchEvent) => void
  onMove?: (
    points: readonly PXTouchPoint[],
    pinch: PXPinchState | null,
    event: TouchEvent,
  ) => void
  onEnd?: (points: readonly PXTouchPoint[], event: TouchEvent) => void
  onCancel?: (points: readonly PXTouchPoint[], event: TouchEvent) => void
}

export interface PXTouchReturn {
  touches: ShallowRef<readonly PXTouchPoint[]>
  pinch: ShallowRef<PXPinchState | null>
  isTouching: Ref<boolean>
  stop: () => void
}

export function computeTouchMetrics(
  a: PXTouchPoint,
  b: PXTouchPoint,
): { distance: number; angle: number; centerX: number; centerY: number } {
  const dx = b.x - a.x
  const dy = b.y - a.y
  return {
    distance: Math.hypot(dx, dy),
    angle: (Math.atan2(dy, dx) * 180) / Math.PI,
    centerX: (a.x + b.x) / 2,
    centerY: (a.y + b.y) / 2,
  }
}

function readTouches(ev: Event): PXTouchPoint[] {
  if (!('touches' in ev) || !ev.touches) return []
  const list = ev.touches as ArrayLike<Touch>
  const result: PXTouchPoint[] = []
  for (let i = 0; i < list.length; i++) {
    const t = list[i]
    if (!t) continue
    result.push({
      id: t.identifier,
      x: Number.isFinite(t.clientX) ? t.clientX : 0,
      y: Number.isFinite(t.clientY) ? t.clientY : 0,
    })
  }
  return result
}

export function useTouch(
  target: MaybeRefOrGetter<PXInteractionTarget>,
  options: PXTouchOptions = {},
): PXTouchReturn {
  const touches = shallowRef<readonly PXTouchPoint[]>([])
  const pinch = shallowRef<PXPinchState | null>(null)
  const isTouching = ref(false)

  if (typeof document === 'undefined') {
    return {
      touches,
      pinch,
      isTouching,
      stop: () => {},
    }
  }

  const passive = options.passive !== false
  const isDisabled = computed(() => Boolean(toValue(options.disabled)))
  let baseIds: [number, number] | null = null
  let baseDistance: number | null = null
  let baseAngle: number | null = null

  function updatePinch(points: readonly PXTouchPoint[]): PXPinchState | null {
    if (points.length < 2) {
      baseIds = null
      baseDistance = null
      baseAngle = null
      pinch.value = null
      return null
    }
    const a = points[0]!
    const b = points[1]!
    const metrics = computeTouchMetrics(a, b)
    if (
      !baseIds ||
      baseDistance === null ||
      baseAngle === null ||
      baseIds[0] !== a.id ||
      baseIds[1] !== b.id
    ) {
      baseIds = [a.id, b.id]
      baseDistance = metrics.distance
      baseAngle = metrics.angle
    }
    const scale = baseDistance > 0 ? metrics.distance / baseDistance : 1
    const state: PXPinchState = {
      ...metrics,
      scale: Number.isFinite(scale) ? scale : 1,
      rotation: metrics.angle - baseAngle,
    }
    pinch.value = state
    return state
  }

  function resetAndCancel(event?: TouchEvent) {
    if (!isTouching.value && touches.value.length === 0) return
    const snapshot = touches.value
    touches.value = []
    baseIds = null
    baseDistance = null
    baseAngle = null
    pinch.value = null
    isTouching.value = false
    options.onCancel?.(
      snapshot,
      event ?? (new Event('touchcancel') as TouchEvent),
    )
  }

  function onTouchStart(ev: Event) {
    if (isDisabled.value) return
    const points = readTouches(ev)
    touches.value = points
    isTouching.value = points.length > 0
    updatePinch(points)
    options.onStart?.(points, ev as TouchEvent)
  }

  function onTouchMove(ev: Event) {
    if (isDisabled.value) return
    const points = readTouches(ev)
    touches.value = points
    isTouching.value = points.length > 0
    const nextPinch = updatePinch(points)
    options.onMove?.(points, nextPinch, ev as TouchEvent)
  }

  function onTouchEnd(ev: Event) {
    if (isDisabled.value) {
      resetAndCancel(ev as TouchEvent)
      return
    }
    const points = readTouches(ev)
    touches.value = points
    isTouching.value = points.length > 0
    updatePinch(points)
    options.onEnd?.(points, ev as TouchEvent)
  }

  function onTouchCancel(ev: Event) {
    resetAndCancel(ev as TouchEvent)
  }

  const stopWatch = watch(
    () => [resolveDomElement(target), isDisabled.value] as const,
    ([el, disabled], _old, onCleanup) => {
      if (disabled) {
        resetAndCancel()
        return
      }
      if (!el) return
      const opts: AddEventListenerOptions = { passive }
      el.addEventListener('touchstart', onTouchStart, opts)
      el.addEventListener('touchmove', onTouchMove, opts)
      el.addEventListener('touchend', onTouchEnd, opts)
      el.addEventListener('touchcancel', onTouchCancel, opts)
      onCleanup(() => {
        el.removeEventListener('touchstart', onTouchStart)
        el.removeEventListener('touchmove', onTouchMove)
        el.removeEventListener('touchend', onTouchEnd)
        el.removeEventListener('touchcancel', onTouchCancel)
        resetAndCancel()
      })
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    resetAndCancel()
  }

  registerCleanup(stop)

  return {
    touches,
    pinch,
    isTouching,
    stop,
  }
}
