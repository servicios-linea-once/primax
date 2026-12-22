import { ref, type MaybeRefOrGetter, type Ref } from 'vue'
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

  const pointer = usePointer(target, {
    disabled: options.disabled,
    primaryOnly: true,
    onDown(sample) {
      resetGesture()
      downTimestamp = sample.timestamp
      if (options.onLongPress) {
        const point: PXGesturePoint = { x: sample.x, y: sample.y }
        longPressTimer = setTimeout(() => {
          longPressTimer = null
          if (moved || pinched) return
          longPressed = true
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
        options.onTap?.(point)
        if (
          lastTapAt !== null &&
          sample.timestamp - lastTapAt <= doubleTapDelayMs
        ) {
          lastTapAt = null
          options.onDoubleTap?.(point)
        } else {
          lastTapAt = sample.timestamp
        }
      }
    },
    onCancel(sample) {
      const wasPanning = isPanning.value
      resetGesture()
      if (wasPanning) {
        options.onPanEnd?.(toPanEvent(sample))
      }
    },
  })

  const touch = useTouch(target, {
    disabled: options.disabled,
    onStart(points) {
      if (points.length >= 2) {
        pinched = true
        isPinching.value = true
        clearLongPress()
      }
    },
    onMove(points, pinchState) {
      if (points.length >= 2 && pinchState) {
        pinched = true
        isPinching.value = true
        clearLongPress()
        if (isPanning.value) isPanning.value = false
        options.onPinch?.(pinchState)
      }
    },
    onEnd(points) {
      if (points.length < 2) {
        isPinching.value = false
      }
    },
    onCancel() {
      isPinching.value = false
      clearLongPress()
    },
  })

  const stop = () => {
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
