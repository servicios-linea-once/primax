// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useDraggable, useDropZone } from '../src/events/dragAndDrop'

function pointerEvent(
  type: string,
  init: {
    pointerId?: number
    button?: number
    clientX?: number
    clientY?: number
  } = {},
): Event {
  const Ctor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent
  const ev = new Ctor(type, {
    bubbles: true,
    cancelable: true,
    button: init.button ?? 0,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  })
  if (typeof PointerEvent === 'undefined') {
    Object.defineProperty(ev, 'pointerId', { value: init.pointerId ?? 1 })
  } else if (init.pointerId !== undefined && ev.pointerId !== init.pointerId) {
    Object.defineProperty(ev, 'pointerId', { value: init.pointerId })
  }
  return ev
}

function mockRect(
  el: Element,
  left: number,
  top: number,
  w: number,
  h: number,
) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    x: left,
    y: top,
    left,
    top,
    right: left + w,
    bottom: top + h,
    width: w,
    height: h,
    toJSON: () => ({}),
  } as DOMRect)
}

describe('useDraggable and useDropZone (pointer)', () => {
  it('respects threshold, ignores secondary button/mismatched pointerId, and clamps axis', async () => {
    const src = document.createElement('div')
    const onDragStart = vi.fn()
    const onDragMove = vi.fn()
    const onDragEnd = vi.fn()
    const scope = effectScope()

    const drag = scope.run(() =>
      useDraggable(src, {
        id: 'card-1',
        data: () => ({ label: 'Item' }),
        threshold: 5,
        axis: 'x',
        onDragStart,
        onDragMove,
        onDragEnd,
      }),
    )!
    await nextTick()

    expect(drag.dragProps.value.draggable).toBe('false')
    expect(drag.dragProps.value['data-px-dragging']).toBeUndefined()

    // Non-primary button ignored
    src.dispatchEvent(pointerEvent('pointerdown', { button: 2, clientX: 0 }))
    window.dispatchEvent(pointerEvent('pointermove', { clientX: 50 }))
    window.dispatchEvent(pointerEvent('pointerup', { clientX: 50 }))
    expect(onDragStart).not.toHaveBeenCalled()

    // Below threshold click does not start drag or fire onDragEnd
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 12, clientY: 11 }),
    )
    window.dispatchEvent(
      pointerEvent('pointerup', { pointerId: 1, clientX: 12, clientY: 11 }),
    )
    expect(onDragStart).not.toHaveBeenCalled()
    expect(onDragEnd).not.toHaveBeenCalled()

    // Exceeds threshold; mismatched pointerId ignored; y delta clamped
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 10, clientY: 20 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 2, clientX: 100, clientY: 100 }),
    )
    expect(drag.isDragging.value).toBe(false)

    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 25, clientY: 60 }),
    )
    expect(drag.isDragging.value).toBe(true)
    expect(drag.dragProps.value['data-px-dragging']).toBe('')
    expect(drag.delta.value).toEqual({ x: 15, y: 0 })
    expect(drag.position.value).toEqual({ x: 25, y: 20 })
    expect(onDragStart).toHaveBeenCalledTimes(1)
    expect(onDragMove).toHaveBeenCalledTimes(1)

    window.dispatchEvent(
      pointerEvent('pointerup', { pointerId: 1, clientX: 25, clientY: 60 }),
    )
    expect(drag.isDragging.value).toBe(false)
    expect(onDragEnd).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'card-1', data: { label: 'Item' } }),
      null,
      false,
    )
    scope.stop()
  })

  it('picks last registered overlapping zone, respects group/accept, and fires enter/leave/drop', async () => {
    const src = document.createElement('div')
    const zBack = document.createElement('div')
    const zFront = document.createElement('div')
    const zOtherGroup = document.createElement('div')
    const zReject = document.createElement('div')
    mockRect(zBack, 0, 0, 200, 200)
    mockRect(zFront, 50, 50, 100, 100)
    mockRect(zOtherGroup, 50, 50, 100, 100)
    mockRect(zReject, 50, 50, 100, 100)

    const log: string[] = []
    const scope = effectScope()
    const drag = scope.run(() => {
      const back = useDropZone(zBack, {
        id: 'back',
        group: 'tasks',
        onDragEnter: () => log.push('enter:back'),
        onDragLeave: () => log.push('leave:back'),
        onDrop: () => log.push('drop:back'),
      })
      const front = useDropZone(zFront, {
        id: 'front',
        group: 'tasks',
        onDragEnter: () => log.push('enter:front'),
        onDragLeave: () => log.push('leave:front'),
        onDrop: () => log.push('drop:front'),
      })
      useDropZone(zOtherGroup, {
        id: 'other',
        group: 'other',
        onDragEnter: () => log.push('enter:other'),
      })
      useDropZone(zReject, {
        id: 'reject',
        group: 'tasks',
        accept: () => false,
        onDragEnter: () => log.push('enter:reject'),
      })
      const d = useDraggable<{ n: number }>(src, {
        id: 't1',
        group: 'tasks',
        data: () => ({ n: 7 }),
        threshold: 0,
      })
      return { back, front, d }
    })!
    await nextTick()

    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    expect(drag.d.activeDropZoneId.value).toBe('back')
    expect(drag.back.isOver.value).toBe(true)
    expect(drag.back.dropZoneProps.value['data-px-drop-over']).toBe('')

    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 80, clientY: 80 }),
    )
    expect(drag.d.activeDropZoneId.value).toBe('front')
    expect(drag.back.isOver.value).toBe(false)
    expect(drag.front.isOver.value).toBe(true)

    window.dispatchEvent(
      pointerEvent('pointerup', { pointerId: 1, clientX: 80, clientY: 80 }),
    )
    expect(drag.front.isOver.value).toBe(false)
    expect(log).toEqual([
      'enter:back',
      'leave:back',
      'enter:front',
      'drop:front',
    ])
    scope.stop()
  })

  it('cancels on pointercancel, Escape, cancel(), and scope dispose firing leave/end once', async () => {
    const src = document.createElement('div')
    const zone = document.createElement('div')
    mockRect(zone, 0, 0, 100, 100)
    const onDragLeave = vi.fn()
    const onDragEnd = vi.fn()
    const scope = effectScope()

    const { d } = scope.run(() => {
      useDropZone(zone, { id: 'z', onDragLeave })
      return {
        d: useDraggable(src, {
          id: 'x',
          data: () => 'x',
          threshold: 0,
          onDragEnd,
        }),
      }
    })!
    await nextTick()

    // cancel() when idle is a no-op
    d.cancel()
    expect(onDragEnd).not.toHaveBeenCalled()

    // pointercancel
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 5, clientY: 5 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    window.dispatchEvent(pointerEvent('pointercancel', { pointerId: 1 }))
    expect(onDragLeave).toHaveBeenCalledTimes(1)
    expect(onDragEnd).toHaveBeenLastCalledWith(expect.anything(), null, true)

    // Escape
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 2, clientX: 5, clientY: 5 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 2, clientX: 10, clientY: 10 }),
    )
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(onDragLeave).toHaveBeenCalledTimes(2)
    expect(onDragEnd).toHaveBeenCalledTimes(2)

    // Scope unmount mid-drag
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 3, clientX: 5, clientY: 5 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 3, clientX: 10, clientY: 10 }),
    )
    scope.stop()
    expect(onDragLeave).toHaveBeenCalledTimes(3)
    expect(onDragEnd).toHaveBeenCalledTimes(3)
  })

  it('clears active drop zone when disabled or stopped mid-drag', async () => {
    const src = document.createElement('div')
    const z1 = document.createElement('div')
    const z2 = document.createElement('div')
    mockRect(z1, 0, 0, 100, 100)
    mockRect(z2, 200, 0, 100, 100)
    const z1Disabled = ref(false)
    const onLeave1 = vi.fn()
    const onLeave2 = vi.fn()
    const scope = effectScope()

    const { d, dz1, dz2 } = scope.run(() => {
      const dz1 = useDropZone(z1, {
        id: 'z1',
        disabled: z1Disabled,
        onDragLeave: onLeave1,
      })
      const dz2 = useDropZone(z2, { id: 'z2', onDragLeave: onLeave2 })
      const d = useDraggable(src, { id: 'a', data: () => 1, threshold: 0 })
      return { d, dz1, dz2 }
    })!
    await nextTick()

    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    expect(d.activeDropZoneId.value).toBe('z1')

    z1Disabled.value = true
    await nextTick()
    expect(dz1.dropZoneProps.value['data-px-drop-disabled']).toBe('')
    expect(dz1.isOver.value).toBe(false)
    expect(d.activeDropZoneId.value).toBeNull()
    expect(onLeave1).toHaveBeenCalledTimes(1)

    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 220, clientY: 10 }),
    )
    expect(d.activeDropZoneId.value).toBe('z2')
    dz2.stop()
    expect(d.activeDropZoneId.value).toBeNull()
    expect(onLeave2).toHaveBeenCalledTimes(1)

    d.cancel()
    scope.stop()
  })
})

describe('useDraggable and useDropZone (keyboard)', () => {
  it('supports Space/Enter start, arrow cycling with keyboardStep, drop, and Escape cancel', async () => {
    const src = document.createElement('div')
    const input = document.createElement('input')
    src.appendChild(input)
    const z1 = document.createElement('div')
    const z2 = document.createElement('div')
    const dropped: string[] = []
    const onDragEnd = vi.fn()
    const scope = effectScope()

    const drag = scope.run(() => {
      useDropZone(z1, { id: 'z1', onDrop: () => dropped.push('z1') })
      useDropZone(z2, { id: 'z2', onDrop: () => dropped.push('z2') })
      return useDraggable(src, {
        id: 'k1',
        data: () => 'payload',
        keyboardStep: 20,
        onDragEnd,
      })
    })!
    await nextTick()

    // Ignored when composing, modified, or inside editable child
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    )
    src.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', ctrlKey: true, bubbles: true }),
    )
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        isComposing: true,
        bubbles: true,
      }),
    )
    expect(drag.isKeyboardDragging.value).toBe(false)

    // Start via Space
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(drag.isDragging.value).toBe(true)
    expect(drag.isKeyboardDragging.value).toBe(true)
    expect(drag.activeDropZoneId.value).toBe('z1')

    // ArrowRight cycles z1 -> z2
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(drag.activeDropZoneId.value).toBe('z2')
    expect(drag.position.value).toEqual({ x: 20, y: 0 })

    // ArrowLeft wraps back to z1
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(drag.activeDropZoneId.value).toBe('z1')
    expect(drag.position.value).toEqual({ x: 0, y: 0 })

    // ArrowDown moves z1 -> z2 along y
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(drag.activeDropZoneId.value).toBe('z2')
    expect(drag.position.value).toEqual({ x: 0, y: 20 })

    // Enter drops on z2
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(drag.isDragging.value).toBe(false)
    expect(drag.isKeyboardDragging.value).toBe(false)
    expect(dropped).toEqual(['z2'])
    expect(onDragEnd).toHaveBeenCalledWith(expect.anything(), 'z2', false)

    // Escape cancels keyboard drag
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    )
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(drag.isDragging.value).toBe(false)
    expect(onDragEnd).toHaveBeenLastCalledWith(expect.anything(), null, true)
    scope.stop()
  })
})

describe('useDraggable and useDropZone (review regressions)', () => {
  it('clears state, session, and listeners when onDrop throws or calls cancel()', async () => {
    const src = document.createElement('div')
    const zThrow = document.createElement('div')
    const zReenter = document.createElement('div')
    mockRect(zThrow, 0, 0, 100, 100)
    mockRect(zReenter, 200, 0, 100, 100)
    const onDragEnd = vi.fn()
    const scope = effectScope()

    const { d, dzThrow } = scope.run(() => {
      const dzThrow = useDropZone(zThrow, {
        id: 'throw',
        onDrop: () => {
          throw new Error('drop-boom')
        },
      })
      const d = useDraggable(src, {
        id: 'item',
        data: () => 'v',
        threshold: 0,
        onDragEnd,
      })
      useDropZone(zReenter, {
        id: 'reenter',
        onDrop: () => {
          d.cancel()
        },
      })
      return { d, dzThrow }
    })!
    await nextTick()

    // onDrop throws -> session cleared, no deadlock, can start a new drag
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    expect(dzThrow.activePayload.value?.id).toBe('item')
    const captured: string[] = []
    const onErr = (ev: ErrorEvent) => {
      ev.preventDefault()
      captured.push(
        ev.error instanceof Error ? ev.error.message : String(ev.message),
      )
    }
    window.addEventListener('error', onErr)
    try {
      window.dispatchEvent(
        pointerEvent('pointerup', { pointerId: 1, clientX: 10, clientY: 10 }),
      )
    } finally {
      window.removeEventListener('error', onErr)
    }
    expect(captured).toEqual(['drop-boom'])
    expect(d.isDragging.value).toBe(false)
    expect(d.activeDropZoneId.value).toBeNull()

    // Re-entering cancel() inside onDrop must NOT double-call onDragEnd
    onDragEnd.mockClear()
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 2, clientX: 0, clientY: 0 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 2, clientX: 220, clientY: 10 }),
    )
    window.dispatchEvent(
      pointerEvent('pointerup', { pointerId: 2, clientX: 220, clientY: 10 }),
    )
    expect(onDragEnd).toHaveBeenCalledTimes(1)
    expect(onDragEnd).toHaveBeenCalledWith(expect.anything(), 'reenter', false)
    scope.stop()
  })

  it('cancels drag when draggable becomes disabled mid-drag and prevents pendingStart hijack', async () => {
    const srcA = document.createElement('div')
    const srcB = document.createElement('div')
    const disabledA = ref(false)
    const onEndA = vi.fn()
    const onStartB = vi.fn()
    const scope = effectScope()

    const { a, b } = scope.run(() => ({
      a: useDraggable(srcA, {
        id: 'a',
        data: () => 'a',
        threshold: 5,
        disabled: disabledA,
        onDragEnd: onEndA,
      }),
      b: useDraggable(srcB, {
        id: 'b',
        data: () => 'b',
        threshold: 5,
        onDragStart: onStartB,
      }),
    }))!
    await nextTick()

    // Second pointer on same element during pendingStart is ignored
    srcA.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }),
    )
    srcA.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 2, clientX: 50, clientY: 50 }),
    )
    // Concurrent pendingStart on B
    srcB.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 3, clientX: 0, clientY: 0 }),
    )

    // A crosses threshold first using pointerId 1 (not hijacked by 2)
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 10, clientY: 0 }),
    )
    expect(a.isDragging.value).toBe(true)

    // B crossing threshold second must NOT hijack activeDragSession
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 3, clientX: 10, clientY: 0 }),
    )
    expect(b.isDragging.value).toBe(false)
    expect(onStartB).not.toHaveBeenCalled()

    // Disabling A mid-drag cancels immediately
    disabledA.value = true
    await nextTick()
    expect(a.isDragging.value).toBe(false)
    expect(onEndA).toHaveBeenCalledWith(expect.anything(), null, true)
    scope.stop()
  })

  it('orders keyboard onDragStart before onDragEnter and handles re-entrant cancel() safely', async () => {
    const src = document.createElement('div')
    const zone = document.createElement('div')
    const order: string[] = []
    const onDragMove = vi.fn()
    const scope = effectScope()

    const { d } = scope.run(() => {
      const d = useDraggable(src, {
        id: 'k',
        data: () => 'v',
        onDragStart: () => order.push('start'),
        onDragMove,
      })
      useDropZone(zone, {
        id: 'z',
        onDragEnter: () => {
          order.push('enter')
          d.cancel()
        },
      })
      return { d }
    })!
    await nextTick()

    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(order).toEqual(['start', 'enter'])
    expect(d.isDragging.value).toBe(false)
    expect(d.activeDropZoneId.value).toBeNull()
    expect(onDragMove).not.toHaveBeenCalled()
    scope.stop()
  })

  it('cancels same-tick disabled/rejecting zone on drop and supports window Escape in keyboard mode', async () => {
    const src = document.createElement('div')
    const zone = document.createElement('div')
    mockRect(zone, 0, 0, 100, 100)
    const disabled = ref(false)
    const allow = ref(true)
    const onDrop = vi.fn()
    const onLeave = vi.fn()
    const onEnd = vi.fn()
    const scope = effectScope()

    const { d } = scope.run(() => {
      useDropZone(zone, {
        id: 'z',
        disabled,
        accept: () => allow.value,
        onDrop,
        onDragLeave: onLeave,
      })
      return {
        d: useDraggable(src, {
          id: 'item',
          data: () => 'v',
          threshold: 4,
          onDragEnd: onEnd,
        }),
      }
    })!
    await nextTick()

    // Escape during pendingStart does NOT call preventDefault()
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }),
    )
    const escPending = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    window.dispatchEvent(escPending)
    expect(escPending.defaultPrevented).toBe(false)

    // Same-tick accept() -> false before pointerup treats drop as leave
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 2, clientX: 0, clientY: 0 }),
    )
    // Exact threshold equality (4px) activates drag
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 2, clientX: 4, clientY: 0 }),
    )
    expect(d.isDragging.value).toBe(true)
    expect(d.activeDropZoneId.value).toBe('z')
    allow.value = false
    window.dispatchEvent(
      pointerEvent('pointerup', { pointerId: 2, clientX: 4, clientY: 0 }),
    )
    expect(onDrop).not.toHaveBeenCalled()
    expect(onLeave).toHaveBeenCalledTimes(1)
    expect(onEnd).toHaveBeenLastCalledWith(expect.anything(), null, false)

    // Window-level Escape cancels keyboard drag even when focus left target
    allow.value = true
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(d.isKeyboardDragging.value).toBe(true)
    const escKb = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    window.dispatchEvent(escKb)
    expect(escKb.defaultPrevented).toBe(true)
    expect(d.isDragging.value).toBe(false)
    expect(onEnd).toHaveBeenLastCalledWith(expect.anything(), null, true)

    // cancel() mid-drag cancels cleanly
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      }),
    )
    d.cancel()
    expect(d.isDragging.value).toBe(false)
    expect(onEnd).toHaveBeenLastCalledWith(expect.anything(), null, true)
    scope.stop()
  })

  it('removes zone from registry even if onDragLeave throws on stop()', async () => {
    const src = document.createElement('div')
    const zone = document.createElement('div')
    mockRect(zone, 0, 0, 100, 100)
    const scope = effectScope()
    const { dz, d } = scope.run(() => ({
      dz: useDropZone(zone, {
        id: 'boom',
        onDragLeave: () => {
          throw new Error('leave-boom')
        },
      }),
      d: useDraggable(src, { id: 'x', data: () => 'x', threshold: 0 }),
    }))!
    await nextTick()

    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    expect(() => dz.stop()).toThrow('leave-boom')
    expect(d.activeDropZoneId.value).toBeNull()

    // Zone must no longer be hit-tested after throwing stop()
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 20, clientY: 20 }),
    )
    expect(d.activeDropZoneId.value).toBeNull()
    d.cancel()
    scope.stop()
  })

  it('supports axis y, ArrowUp, ignores editable/modified keys and mismatched pointercancel', async () => {
    const src = document.createElement('div')
    const textarea = document.createElement('textarea')
    const select = document.createElement('select')
    const ce = document.createElement('div')
    ce.setAttribute('contenteditable', 'true')
    src.append(textarea, select, ce)
    const scope = effectScope()

    const d = scope.run(() =>
      useDraggable(src, { id: 'y', data: () => 1, axis: 'y', threshold: 0 }),
    )!
    await nextTick()

    for (const el of [textarea, select, ce]) {
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      )
    }
    src.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', metaKey: true, bubbles: true }),
    )
    src.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', altKey: true, bubbles: true }),
    )
    expect(d.isKeyboardDragging.value).toBe(false)

    // Keyboard ArrowUp moves negative y while x remains 0
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      }),
    )
    src.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(d.delta.value).toEqual({ x: 0, y: -16 })
    d.cancel()

    // Mismatched pointercancel does not cancel active pointer drag
    src.dispatchEvent(
      pointerEvent('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 }),
    )
    window.dispatchEvent(
      pointerEvent('pointermove', { pointerId: 1, clientX: 40, clientY: 25 }),
    )
    expect(d.delta.value).toEqual({ x: 0, y: 15 })
    window.dispatchEvent(pointerEvent('pointercancel', { pointerId: 99 }))
    expect(d.isDragging.value).toBe(true)
    d.cancel()
    scope.stop()
  })
})
