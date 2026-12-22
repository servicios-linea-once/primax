// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { computeTouchMetrics, useTouch } from '../src/interactions/touch'

function makeTouchEvent(
  type: string,
  touches: Array<{ identifier: number; clientX: number; clientY: number }>,
): Event {
  const ev = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(ev, 'touches', { value: touches })
  return ev
}

describe('computeTouchMetrics', () => {
  it('computes distance, angle in degrees, and center point', () => {
    const metrics = computeTouchMetrics(
      { id: 1, x: 0, y: 0 },
      { id: 2, x: 0, y: 100 },
    )
    expect(metrics.distance).toBe(100)
    expect(metrics.angle).toBeCloseTo(90, 5)
    expect(metrics.centerX).toBe(0)
    expect(metrics.centerY).toBe(50)
  })
})

describe('useTouch', () => {
  it('tracks single touch without pinch and computes multi-touch scale/rotation', async () => {
    const el = document.createElement('div')
    const onStart = vi.fn()
    const onMove = vi.fn()
    const onEnd = vi.fn()
    const scope = effectScope()

    const touch = scope.run(() => useTouch(el, { onStart, onMove, onEnd }))!
    await nextTick()

    el.dispatchEvent(
      makeTouchEvent('touchstart', [
        { identifier: 1, clientX: 10, clientY: 20 },
      ]),
    )
    expect(touch.isTouching.value).toBe(true)
    expect(touch.pinch.value).toBeNull()
    expect(onStart).toHaveBeenCalledTimes(1)

    el.dispatchEvent(
      makeTouchEvent('touchmove', [
        { identifier: 1, clientX: 15, clientY: 25 },
      ]),
    )
    expect(touch.pinch.value).toBeNull()
    expect(onMove).toHaveBeenLastCalledWith(
      [{ id: 1, x: 15, y: 25 }],
      null,
      expect.anything(),
    )

    // Two touches start pinch baseline (distance 100, angle 0)
    el.dispatchEvent(
      makeTouchEvent('touchstart', [
        { identifier: 1, clientX: 0, clientY: 0 },
        { identifier: 2, clientX: 100, clientY: 0 },
      ]),
    )
    expect(touch.pinch.value?.scale).toBe(1)
    expect(touch.pinch.value?.rotation).toBe(0)

    // Move to distance 200, angle 90
    el.dispatchEvent(
      makeTouchEvent('touchmove', [
        { identifier: 1, clientX: 0, clientY: 0 },
        { identifier: 2, clientX: 0, clientY: 200 },
      ]),
    )
    expect(touch.pinch.value?.scale).toBeCloseTo(2, 5)
    expect(touch.pinch.value?.rotation).toBeCloseTo(90, 5)

    // Drop to 1 touch -> resets baseline
    el.dispatchEvent(
      makeTouchEvent('touchend', [{ identifier: 1, clientX: 0, clientY: 0 }]),
    )
    expect(touch.pinch.value).toBeNull()

    // New 2-touch pinch starts at scale 1 (not 2) with zero-distance safety
    el.dispatchEvent(
      makeTouchEvent('touchstart', [
        { identifier: 1, clientX: 50, clientY: 50 },
        { identifier: 2, clientX: 50, clientY: 50 },
      ]),
    )
    expect(touch.pinch.value?.scale).toBe(1)

    el.dispatchEvent(makeTouchEvent('touchend', []))
    expect(touch.isTouching.value).toBe(false)
    expect(onEnd).toHaveBeenCalledTimes(2)
    scope.stop()
  })

  it('cancels on touchcancel, disabled toggle, and scope dispose', async () => {
    const el = document.createElement('div')
    const disabled = ref(false)
    const onCancel = vi.fn()
    const scope = effectScope()

    const touch = scope.run(() => useTouch(el, { disabled, onCancel }))!
    await nextTick()

    el.dispatchEvent(
      makeTouchEvent('touchstart', [{ identifier: 1, clientX: 0, clientY: 0 }]),
    )
    el.dispatchEvent(makeTouchEvent('touchcancel', []))
    expect(touch.isTouching.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(1)

    el.dispatchEvent(
      makeTouchEvent('touchstart', [{ identifier: 2, clientX: 5, clientY: 5 }]),
    )
    disabled.value = true
    await nextTick()
    expect(touch.isTouching.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(2)

    disabled.value = false
    await nextTick()
    el.dispatchEvent(
      makeTouchEvent('touchstart', [{ identifier: 3, clientX: 9, clientY: 9 }]),
    )
    scope.stop()
    expect(touch.isTouching.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(3)
  })

  it('cancels on target swap, resets baseline on finger identity change, guards sync disabled touchend, and honors passive: false', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const addSpy = vi.spyOn(a, 'addEventListener')
    const target = ref<Element | null>(a)
    const disabled = ref(false)
    const onCancel = vi.fn()
    const onEnd = vi.fn()
    const scope = effectScope()

    const touch = scope.run(() =>
      useTouch(target, { disabled, passive: false, onCancel, onEnd }),
    )!
    await nextTick()
    expect(addSpy).toHaveBeenCalledWith(
      'touchstart',
      expect.any(Function),
      expect.objectContaining({ passive: false }),
    )

    // Cancel snapshot & target swap
    a.dispatchEvent(
      makeTouchEvent('touchstart', [
        { identifier: 10, clientX: 7, clientY: 8 },
      ]),
    )
    target.value = b
    await nextTick()
    expect(touch.isTouching.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onCancel).toHaveBeenLastCalledWith(
      [{ id: 10, x: 7, y: 8 }],
      expect.anything(),
    )

    // 3 fingers -> lifting finger 1 changes pair (1,2) -> (2,3), resets baseline to scale 1
    b.dispatchEvent(
      makeTouchEvent('touchstart', [
        { identifier: 1, clientX: 0, clientY: 0 },
        { identifier: 2, clientX: 50, clientY: 0 },
        { identifier: 3, clientX: 200, clientY: 0 },
      ]),
    )
    b.dispatchEvent(
      makeTouchEvent('touchmove', [
        { identifier: 2, clientX: 50, clientY: 0 },
        { identifier: 3, clientX: 200, clientY: 0 },
      ]),
    )
    expect(touch.pinch.value?.scale).toBe(1)
    expect(touch.pinch.value?.rotation).toBe(0)

    // Non-zero baseline scaling from 150 -> 300 gives scale 2
    b.dispatchEvent(
      makeTouchEvent('touchmove', [
        { identifier: 2, clientX: 50, clientY: 0 },
        { identifier: 3, clientX: 350, clientY: 0 },
      ]),
    )
    expect(touch.pinch.value?.scale).toBeCloseTo(2, 5)

    // Sync disabled = true before touchend suppresses onEnd and cancels once
    onCancel.mockClear()
    disabled.value = true
    b.dispatchEvent(makeTouchEvent('touchend', []))
    expect(onEnd).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
    await nextTick()
    expect(onCancel).toHaveBeenCalledTimes(1)
    scope.stop()
  })
})
