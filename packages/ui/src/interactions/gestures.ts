import { ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import {
  isFiniteNumber,
  registerCleanup,
  type PXInteractionTarget,
} from './dom'
import { usePointer, type PXPointerSample } from './pointer'
import { useTouch, type PXPinchState } from './touch'

export type PXSwipeDirection = 'left' | 'right' | 'up' | 'down'

export interface PXGesturePoint {
  x: number
  y: number
}

export interface PXSwipeEvent {
  direction: PXSwipeDirection
  deltaX: number
  deltaY: number
  velocity: number
  durationMs: number
}

export interface PXPanEvent {
  x: number
  y: number
  deltaX: number
  deltaY: number
  velocityX: number
  velocityY: number
}

export interface PXGesturesOptions {
  disabled?: MaybeRefOrGetter<boolean>
  tapThreshold?: number
  doubleTapDelayMs?: number
  longPressDelayMs?: number
  swipeThreshold?: number
  swipeVelocity?: number
  onTap?: (point: PXGesturePoint) => void
  onDoubleTap?: (point: PXGesturePoint) => void
  onLongPress?: (point: PXGesturePoint) => void
  onPanStart?: (event: PXPanEvent) => void
  onPan?: (event: PXPanEvent) => void
  onPanEnd?: (event: PXPanEvent) => void
  onSwipe?: (event: PXSwipeEvent) => void
  onPinch?: (state: PXPinchState) => void
}

export interface PXGesturesReturn {
  isPanning: Ref<boolean>
  isPinching: Ref<boolean>
  stop: () => void
}

function nonNegative(value: number | undefined, fallback: number): number {
  return isFiniteNumber(value) && value >= 0 ? value : fallback
}

function toPanEvent(sample: PXPointerSample): PXPanEvent {
  return {
    x: sample.x,
    y: sample.y,
    deltaX: sample.deltaX,
    deltaY: sample.deltaY,
    velocityX: sample.velocityX,
    velocityY: sample.velocityY,
  }
}

function resolveSwipeDirection(dx: number, dy: number): PXSwipeDirection {
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left'
  }
  return dy >= 0 ? 'down' : 'up'
}

export function useGestures(
  target: MaybeRefOrGetter<PXInteractionTarget>,
  options: PXGesturesOptions = {},
): PXGesturesReturn {
  const isPanning = ref(false)
  const isPinching = ref(false)

  if (typeof document === 'undefined') {
    return {
      isPanning,
      isPinching,
      stop: () => {},
    }
  }

  const tapThreshold = nonNegative(options.tapThreshold, 10)
  const doubleTapDelayMs = nonNegative(options.doubleTapDelayMs, 300)
  const longPressDelayMs = nonNegative(options.longPressDelayMs, 500)
  const swipeThreshold = nonNegative(options.swipeThreshold, 40)
  const swipeVelocity = nonNegative(options.swipeVelocity, 0.25)

  let downTimestamp = 0
  let longPressTimer: ReturnType<typeof setTimeout> | null = null
  let longPressed = false
  let moved = false
  let pinched = false
  let lastTapAt: number | null = null
  let gen = 0

  function clearLongPress() {
    if (longPressTimer !== null) {
      clearTimeout(longPressTimer)
      longPressTimer = null
    }
  }

  function resetGesture() {
    clearLongPress()
    longPressed = false
    moved = false
    pinched = false
    isPanning.value = false
  }

  function endPan() {
    if (!isPanning.value) return
    isPanning.value = false
    const sample = pointer.current.value
    if (sample) options.onPanEnd?.(toPanEvent(sample))
  }

  function startPinch() {
    pinched = true
    isPinching.value = true
    lastTapAt = null
    clearLongPress()
    endPan()
  }

  const pointer = usePointer(target, {
    disabled: options.disabled,
    primaryOnly: true,
    onDown(sample) {
      resetGesture()
      pinched = isPinching.value
      downTimestamp = sample.timestamp
      if (options.onLongPress && !pinched) {
        const point: PXGesturePoint = { x: sample.x, y: sample.y }
        longPressTimer = setTimeout(() => {
          longPressTimer = null
          if (moved || pinched || toValue(options.disabled)) return
          longPressed = true
          lastTapAt = null
          options.onLongPress?.(point)
        }, longPressDelayMs)
      }
    },
    onMove(sample) {
      if (pinched) return
      const dist = Math.hypot(sample.deltaX, sample.deltaY)
      const panEv = toPanEvent(sample)
      if (!moved && dist > tapThreshold) {
        moved = true
        lastTapAt = null
        clearLongPress()
        if (!longPressed) {
          isPanning.value = true
          options.onPanStart?.(panEv)
        }
      }
      if (isPanning.value) {
        options.onPan?.(panEv)
      }
    },
    onUp(sample) {
      const wasLongPressed = longPressed
      const wasMoved = moved
      const wasPinched = pinched
      const wasPanning = isPanning.value
      const startTime = downTimestamp
      resetGesture()

      if (wasPanning) {
        options.onPanEnd?.(toPanEvent(sample))
      }
      if (wasPinched || wasLongPressed) return

      const dist = Math.hypot(sample.deltaX, sample.deltaY)
      const durationMs = Math.max(0, sample.timestamp - startTime)
      const velocity = durationMs > 0 ? dist / durationMs : 0

      if (
        dist >= swipeThreshold &&
        (durationMs === 0 || velocity >= swipeVelocity)
      ) {
        lastTapAt = null
        options.onSwipe?.({
          direction: resolveSwipeDirection(sample.deltaX, sample.deltaY),
          deltaX: sample.deltaX,
          deltaY: sample.deltaY,
          velocity,
          durationMs,
        })
        return
      }

      if (!wasMoved && dist <= tapThreshold) {
        const point: PXGesturePoint = { x: sample.x, y: sample.y }
        const isDoubleTap =
          lastTapAt !== null && sample.timestamp - lastTapAt <= doubleTapDelayMs
        const currentGen = gen
        lastTapAt = isDoubleTap ? null : sample.timestamp
        options.onTap?.(point)
        if (isDoubleTap && currentGen === gen && !toValue(options.disabled)) {
          options.onDoubleTap?.(point)
        }
      }
    },
    onCancel(sample) {
      const wasPanning = isPanning.value
      lastTapAt = null
      resetGesture()
      if (wasPanning) {
        options.onPanEnd?.(toPanEvent(sample))
      }
    },
  })

  const touch = useTouch(target, {
    disabled: options.disabled,
    onStart(points) {
      if (points.length >= 2) startPinch()
    },
    onMove(points, pinchState) {
      if (points.length >= 2 && pinchState) {
        startPinch()
        options.onPinch?.(pinchState)
      }
    },
    onEnd(points) {
      if (points.length < 2) isPinching.value = false
    },
    onCancel() {
      isPinching.value = false
      lastTapAt = null
      clearLongPress()
    },
  })

  const stopWatch = watch(
    () => Boolean(toValue(options.disabled)),
    (disabled) => {
      if (disabled) {
        clearLongPress()
        lastTapAt = null
        isPinching.value = false
        isPanning.value = false
      }
    },
  )

  const stop = () => {
    gen++
    stopWatch()
    clearLongPress()
    pointer.stop()
    touch.stop()
    resetGesture()
    isPinching.value = false
    lastTapAt = null
  }

  registerCleanup(stop)

  return {
    isPanning,
    isPinching,
    stop,
  }
}
