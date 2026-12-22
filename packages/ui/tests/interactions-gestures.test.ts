// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useGestures } from '../src/interactions/gestures'

function pointerEv(
  type: string,
  clientX: number,
  clientY: number,
  pointerId = 1,
): Event {
  const Ctor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent
  const ev = new Ctor(type, {
    bubbles: true,
    cancelable: true,
    clientX,
    clientY,
  })
  Object.defineProperty(ev, 'pointerId', { value: pointerId })
  Object.defineProperty(ev, 'isPrimary', { value: true })
  Object.defineProperty(ev, 'pointerType', { value: 'touch' })
  return ev
}

function touchEv(
  type: string,
  touches: Array<{ identifier: number; clientX: number; clientY: number }>,
): Event {
  const ev = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(ev, 'touches', { value: touches })
  return ev
}

afterEach(() => {
  vi.useRealTimers()
})

describe('useGestures', () => {
  it('detects tap and doubleTap within doubleTapDelayMs and resets after doubleTap', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
    })
    const el = document.createElement('div')
    const onTap = vi.fn()
    const onDoubleTap = vi.fn()
    const scope = effectScope()

    scope.run(() =>
      useGestures(el, { doubleTapDelayMs: 300, onTap, onDoubleTap }),
    )
    await nextTick()

    // 1st tap
    vi.setSystemTime(1000)
    el.dispatchEvent(pointerEv('pointerdown', 10, 10))
    window.dispatchEvent(pointerEv('pointerup', 12, 11))
    expect(onTap).toHaveBeenCalledTimes(1)
    expect(onDoubleTap).not.toHaveBeenCalled()

    // 2nd tap within 300ms -> doubleTap
    vi.setSystemTime(1200)
    el.dispatchEvent(pointerEv('pointerdown', 10, 10))
    window.dispatchEvent(pointerEv('pointerup', 10, 10))
    expect(onTap).toHaveBeenCalledTimes(2)
    expect(onDoubleTap).toHaveBeenCalledTimes(1)

    // 3rd tap immediately after resets pair (does NOT trigger another doubleTap)
    vi.setSystemTime(1250)
    el.dispatchEvent(pointerEv('pointerdown', 10, 10))
    window.dispatchEvent(pointerEv('pointerup', 10, 10))
    expect(onTap).toHaveBeenCalledTimes(3)
    expect(onDoubleTap).toHaveBeenCalledTimes(1)
    scope.stop()
  })

  it('fires longPress, suppresses tap/swipe on release, and clears timer on move or disable', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
    })
    const el = document.createElement('div')
    const disabled = ref(false)
    const onLongPress = vi.fn()
    const onTap = vi.fn()
    const onSwipe = vi.fn()
    const scope = effectScope()

    scope.run(() =>
      useGestures(el, {
        disabled,
        longPressDelayMs: 400,
        tapThreshold: 10,
        onLongPress,
        onTap,
        onSwipe,
      }),
    )
    await nextTick()

    // Fires long press -> suppresses tap
    el.dispatchEvent(pointerEv('pointerdown', 20, 20))
    vi.advanceTimersByTime(400)
    expect(onLongPress).toHaveBeenCalledTimes(1)
    window.dispatchEvent(pointerEv('pointerup', 20, 20))
    expect(onTap).not.toHaveBeenCalled()
    expect(onSwipe).not.toHaveBeenCalled()

    // Movement past tapThreshold cancels pending long press
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointermove', 25, 0))
    vi.advanceTimersByTime(500)
    expect(onLongPress).toHaveBeenCalledTimes(1)
    window.dispatchEvent(pointerEv('pointerup', 25, 0))

    // Disabling cancels pending long press
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    disabled.value = true
    await nextTick()
    vi.advanceTimersByTime(500)
    expect(onLongPress).toHaveBeenCalledTimes(1)
    scope.stop()
  })

  it('emits pan lifecycle and swipe in all 4 directions respecting threshold/velocity', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
    })
    const el = document.createElement('div')
    const onPanStart = vi.fn()
    const onPan = vi.fn()
    const onPanEnd = vi.fn()
    const onTap = vi.fn()
    const directions: string[] = []
    const scope = effectScope()

    const g = scope.run(() =>
      useGestures(el, {
        tapThreshold: 10,
        swipeThreshold: 40,
        swipeVelocity: 0.25,
        onPanStart,
        onPan,
        onPanEnd,
        onTap,
        onSwipe: (ev) => directions.push(ev.direction),
      }),
    )!
    await nextTick()

    const cases: Array<[number, number]> = [
      [80, 0],
      [-80, 0],
      [0, 80],
      [0, -80],
    ]
    for (const [dx, dy] of cases) {
      el.dispatchEvent(pointerEv('pointerdown', 100, 100))
      vi.advanceTimersByTime(50)
      window.dispatchEvent(pointerEv('pointermove', 100 + dx, 100 + dy))
      expect(g.isPanning.value).toBe(true)
      vi.advanceTimersByTime(50)
      window.dispatchEvent(pointerEv('pointerup', 100 + dx, 100 + dy))
      expect(g.isPanning.value).toBe(false)
      vi.advanceTimersByTime(400)
    }
    expect(directions).toEqual(['right', 'left', 'down', 'up'])
    expect(onPanStart).toHaveBeenCalledTimes(4)
    expect(onPan).toHaveBeenCalledTimes(4)
    expect(onPanEnd).toHaveBeenCalledTimes(4)
    expect(onTap).not.toHaveBeenCalled()

    // Too slow swipe does not emit onSwipe (50px / 1000ms = 0.05 < 0.25)
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    vi.advanceTimersByTime(1000)
    window.dispatchEvent(pointerEv('pointerup', 50, 0))
    expect(directions).toHaveLength(4)
    scope.stop()
  })

  it('suppresses longPress, tap, and swipe when pinch occurs', async () => {
    vi.useFakeTimers()
    const el = document.createElement('div')
    const onPinch = vi.fn()
    const onLongPress = vi.fn()
    const onTap = vi.fn()
    const onSwipe = vi.fn()
    const scope = effectScope()

    const g = scope.run(() =>
      useGestures(el, {
        longPressDelayMs: 400,
        tapThreshold: -5,
        swipeThreshold: Number.NaN,
        onPinch,
        onLongPress,
        onTap,
        onSwipe,
      }),
    )!
    await nextTick()

    el.dispatchEvent(pointerEv('pointerdown', 10, 10))
    el.dispatchEvent(
      touchEv('touchmove', [
        { identifier: 1, clientX: 0, clientY: 0 },
        { identifier: 2, clientX: 100, clientY: 0 },
      ]),
    )
    expect(g.isPinching.value).toBe(true)
    expect(onPinch).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(600)
    expect(onLongPress).not.toHaveBeenCalled()

    window.dispatchEvent(pointerEv('pointerup', 10, 10))
    expect(onTap).not.toHaveBeenCalled()
    expect(onSwipe).not.toHaveBeenCalled()

    el.dispatchEvent(touchEv('touchend', []))
    expect(g.isPinching.value).toBe(false)
    scope.stop()
  })

  it('emits onPanEnd when pinch interrupts an active pan and clears lastTapAt/pinched cleanly', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
    })
    const el = document.createElement('div')
    const disabled = ref(false)
    const onPanStart = vi.fn()
    const onPanEnd = vi.fn()
    const onTap = vi.fn()
    const onDoubleTap = vi.fn()
    const onLongPress = vi.fn()
    const onPinch = vi.fn()
    const scope = effectScope()

    const g = scope.run(() =>
      useGestures(el, {
        disabled,
        doubleTapDelayMs: 300,
        longPressDelayMs: 400,
        tapThreshold: -5,
        swipeThreshold: Number.NaN,
        onPanStart,
        onPanEnd,
        onTap,
        onDoubleTap,
        onLongPress,
        onPinch,
      }),
    )!
    await nextTick()

    // Fallback tapThreshold (-5 -> 10): move 5px still counts as tap
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointerup', 5, 0))
    expect(onTap).toHaveBeenCalledTimes(1)
    expect(onPanStart).not.toHaveBeenCalled()

    // Pan clears lastTapAt so subsequent tap does NOT emit doubleTap
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointermove', 25, 0))
    expect(g.isPanning.value).toBe(true)

    // Pinch interrupts active pan -> must emit onPanEnd once
    el.dispatchEvent(
      touchEv('touchmove', [
        { identifier: 1, clientX: 0, clientY: 0 },
        { identifier: 2, clientX: 100, clientY: 0 },
      ]),
    )
    expect(g.isPanning.value).toBe(false)
    expect(g.isPinching.value).toBe(true)
    expect(onPanEnd).toHaveBeenCalledTimes(1)
    window.dispatchEvent(pointerEv('pointerup', 25, 0))
    expect(onPanEnd).toHaveBeenCalledTimes(1)

    // Pointer down while isPinching === true must preserve pinched flag
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointerup', 0, 0))
    expect(onTap).toHaveBeenCalledTimes(1)

    el.dispatchEvent(touchEv('touchend', []))
    expect(g.isPinching.value).toBe(false)

    // Tap right after pinch must NOT double-tap with tap before pan/pinch
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointerup', 0, 0))
    expect(onTap).toHaveBeenCalledTimes(2)
    expect(onDoubleTap).not.toHaveBeenCalled()

    // Sync disabled = true before post-flush suppresses firing longPress timer
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    disabled.value = true
    vi.advanceTimersByTime(450)
    expect(onLongPress).not.toHaveBeenCalled()
    scope.stop()
  })

  it('handles onTap calling stop() without overwriting lastTapAt or firing doubleTap, and supports durationMs === 0 swipe', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
    })
    const el = document.createElement('div')
    const onDoubleTap = vi.fn()
    const onSwipe = vi.fn()
    let stopRef: (() => void) | null = null
    const scope = effectScope()

    scope.run(() => {
      const g = useGestures(el, {
        doubleTapDelayMs: 300,
        swipeThreshold: 40,
        onTap: () => stopRef?.(),
        onDoubleTap,
        onSwipe,
      })
      stopRef = g.stop
    })
    await nextTick()

    // Fast 0ms swipe fires onSwipe
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointerup', 60, 0))
    expect(onSwipe).toHaveBeenCalledTimes(1)

    // onTap calling stop() must NOT emit onDoubleTap or leave stale state
    el.dispatchEvent(pointerEv('pointerdown', 0, 0))
    window.dispatchEvent(pointerEv('pointerup', 0, 0))
    expect(onDoubleTap).not.toHaveBeenCalled()
    scope.stop()
  })
})
