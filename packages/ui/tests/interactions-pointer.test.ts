// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { normalizePointerType, usePointer } from '../src/interactions/pointer'

function makePointerEvent(
  type: string,
  init: {
    pointerId?: number
    omitPointerId?: boolean
    pointerType?: string
    button?: number
    buttons?: number
    clientX?: number
    clientY?: number
    pressure?: number
    isPrimary?: boolean
  } = {},
): Event {
  const Ctor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent
  const ev = new Ctor(type, {
    bubbles: true,
    cancelable: true,
    button: init.button ?? 0,
    buttons: init.buttons ?? 1,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  })
  if (!init.omitPointerId) {
    Object.defineProperty(ev, 'pointerId', {
      value: init.pointerId ?? 1,
      configurable: true,
    })
  } else if ('pointerId' in ev) {
    Object.defineProperty(ev, 'pointerId', {
      value: undefined,
      configurable: true,
    })
  }
  Object.defineProperty(ev, 'pointerType', {
    value: init.pointerType ?? 'mouse',
    configurable: true,
  })
  Object.defineProperty(ev, 'pressure', {
    value: init.pressure ?? 0.5,
    configurable: true,
  })
  Object.defineProperty(ev, 'isPrimary', {
    value: init.isPrimary ?? true,
    configurable: true,
  })
  return ev
}

describe('normalizePointerType', () => {
  it('normalizes known pointer types and falls back to unknown', () => {
    expect(normalizePointerType('mouse')).toBe('mouse')
    expect(normalizePointerType(' TOUCH ')).toBe('touch')
    expect(normalizePointerType('Pen')).toBe('pen')
    expect(normalizePointerType('stylus')).toBe('unknown')
    expect(normalizePointerType(undefined)).toBe('unknown')
  })
})

describe('usePointer', () => {
  it('tracks down/move/up deltas, velocity, and primaryOnly filtering', async () => {
    const el = document.createElement('div')
    const nowSpy = vi.spyOn(performance, 'now')
    const onDown = vi.fn()
    const onMove = vi.fn()
    const onUp = vi.fn()
    const scope = effectScope()

    const ptr = scope.run(() => usePointer(el, { onDown, onMove, onUp }))!
    await nextTick()

    // Non-primary ignored by default
    el.dispatchEvent(
      makePointerEvent('pointerdown', { pointerId: 2, isPrimary: false }),
    )
    expect(ptr.isDown.value).toBe(false)

    nowSpy.mockReturnValue(100)
    el.dispatchEvent(
      makePointerEvent('pointerdown', {
        pointerId: 1,
        pointerType: 'pen',
        clientX: 10,
        clientY: 20,
      }),
    )
    expect(ptr.isDown.value).toBe(true)
    expect(ptr.pointerType.value).toBe('pen')
    expect(ptr.activePointers.value).toHaveLength(1)
    expect(onDown).toHaveBeenCalledTimes(1)

    // Same timestamp (dt === 0) produces zero velocity (never NaN/Infinity)
    nowSpy.mockReturnValue(100)
    window.dispatchEvent(
      makePointerEvent('pointermove', {
        pointerId: 1,
        pointerType: 'pen',
        clientX: 30,
        clientY: 50,
      }),
    )
    expect(ptr.current.value?.deltaX).toBe(20)
    expect(ptr.current.value?.deltaY).toBe(30)
    expect(ptr.current.value?.velocityX).toBe(0)
    expect(ptr.current.value?.velocityY).toBe(0)

    nowSpy.mockReturnValue(120)
    window.dispatchEvent(
      makePointerEvent('pointermove', {
        pointerId: 1,
        pointerType: 'pen',
        clientX: 50,
        clientY: 90,
      }),
    )
    expect(ptr.current.value?.velocityX).toBeCloseTo(1, 5)
    expect(ptr.current.value?.velocityY).toBeCloseTo(2, 5)

    window.dispatchEvent(
      makePointerEvent('pointerup', { pointerId: 1, clientX: 50, clientY: 90 }),
    )
    expect(ptr.isDown.value).toBe(false)
    expect(ptr.activePointers.value).toHaveLength(0)
    expect(onUp).toHaveBeenCalledTimes(1)

    nowSpy.mockRestore()
    scope.stop()
  })

  it('uses sentinel -1 for missing pointerId without colliding with pointerId 1', async () => {
    const el = document.createElement('div')
    const scope = effectScope()
    const ptr = scope.run(() => usePointer(el, { primaryOnly: false }))!
    await nextTick()

    el.dispatchEvent(
      makePointerEvent('pointerdown', { pointerId: 1, clientX: 0 }),
    )
    el.dispatchEvent(
      makePointerEvent('pointerdown', { omitPointerId: true, clientX: 100 }),
    )
    expect(ptr.activePointers.value).toHaveLength(2)
    expect(ptr.activePointers.value.map((p) => p.pointerId)).toEqual([1, -1])

    window.dispatchEvent(
      makePointerEvent('pointerup', { omitPointerId: true, clientX: 100 }),
    )
    expect(ptr.activePointers.value.map((p) => p.pointerId)).toEqual([1])
    scope.stop()
  })

  it('swallows capture DOMException errors and keeps flow working', async () => {
    const el = document.createElement('div')
    el.setPointerCapture = vi.fn(() => {
      throw new DOMException('Not found', 'NotFoundError')
    })
    el.releasePointerCapture = vi.fn(() => {
      throw new DOMException('Invalid state', 'InvalidStateError')
    })
    const onDown = vi.fn()
    const onUp = vi.fn()
    const scope = effectScope()
    scope.run(() => usePointer(el, { capture: true, onDown, onUp }))
    await nextTick()

    el.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 7 }))
    window.dispatchEvent(makePointerEvent('pointerup', { pointerId: 7 }))
    expect(el.setPointerCapture).toHaveBeenCalledWith(7)
    expect(el.releasePointerCapture).toHaveBeenCalledWith(7)
    expect(onDown).toHaveBeenCalledTimes(1)
    expect(onUp).toHaveBeenCalledTimes(1)
    scope.stop()
  })

  it('cancels active pointers on disable, pointercancel, re-entrant stop(), and scope dispose', async () => {
    const el = document.createElement('div')
    const disabled = ref(false)
    const onCancel = vi.fn()
    const scope = effectScope()
    const ptr = scope.run(() => usePointer(el, { disabled, onCancel }))!
    await nextTick()

    // pointercancel
    el.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 1 }))
    window.dispatchEvent(makePointerEvent('pointercancel', { pointerId: 1 }))
    expect(ptr.isDown.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(1)

    // disabled toggle mid-pointer
    el.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 2 }))
    disabled.value = true
    await nextTick()
    expect(ptr.isDown.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(2)

    // scope dispose while active
    disabled.value = false
    await nextTick()
    el.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 3 }))
    scope.stop()
    expect(ptr.isDown.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(3)
  })

  it('cancels active pointer on target swap, releases duplicate capture, and guards sync disabled and re-entrant stop()', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const releaseA = vi.fn()
    a.setPointerCapture = vi.fn()
    a.releasePointerCapture = releaseA
    b.setPointerCapture = vi.fn()
    b.releasePointerCapture = vi.fn()

    const target = ref<Element | null>(a)
    const disabled = ref(false)
    const onCancel = vi.fn()
    const onMove = vi.fn()
    const onUp = vi.fn()
    const scope = effectScope()
    const ptr = scope.run(() =>
      usePointer(target, {
        disabled,
        capture: true,
        primaryOnly: false,
        onCancel,
        onMove,
        onUp,
      }),
    )!
    await nextTick()

    // Duplicate pointerId on new target releases previous element capture after swap
    a.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 10 }))
    target.value = b
    await nextTick()
    expect(ptr.isDown.value).toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(releaseA).toHaveBeenCalledWith(10)

    // Sync disabled = true before nextTick prevents move/up callbacks and cancels immediately
    b.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 11 }))
    disabled.value = true
    window.dispatchEvent(makePointerEvent('pointermove', { pointerId: 11 }))
    window.dispatchEvent(makePointerEvent('pointerup', { pointerId: 11 }))
    expect(onMove).not.toHaveBeenCalled()
    expect(onUp).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(2)
    scope.stop()

    // Re-entrant stop() inside onDown cancels cleanly without leaving listeners
    const el2 = document.createElement('div')
    const onCancel2 = vi.fn()
    const onMove2 = vi.fn()
    const scope2 = effectScope()
    let stopRef: (() => void) | null = null
    scope2.run(() => {
      const p2 = usePointer(el2, {
        onDown: () => stopRef?.(),
        onMove: onMove2,
        onCancel: onCancel2,
      })
      stopRef = p2.stop
    })
    await nextTick()
    el2.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 5 }))
    window.dispatchEvent(makePointerEvent('pointermove', { pointerId: 5 }))
    expect(onCancel2).toHaveBeenCalledTimes(1)
    expect(onMove2).not.toHaveBeenCalled()
    scope2.stop()
  })

  it('releases previous element capture if same pointerId re-enters onPointerDown on a different element', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const releaseA = vi.fn()
    a.setPointerCapture = vi.fn()
    a.releasePointerCapture = releaseA
    b.setPointerCapture = vi.fn()
    b.releasePointerCapture = vi.fn()
    const target = ref<Element | null>(a)
    const scope = effectScope()
    scope.run(() => usePointer(target, { capture: true }))
    await nextTick()
    a.dispatchEvent(makePointerEvent('pointerdown', { pointerId: 4 }))
    // Swap clears A immediately, so releaseA is called cleanly
    target.value = b
    await nextTick()
    expect(releaseA).toHaveBeenCalledWith(4)
    scope.stop()
  })
})
