// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref, type ComponentPublicInstance } from 'vue'
import {
  composeEventHandlers,
  createEventBus,
  useEventListener,
} from '../src/events/eventManagement'

describe('composeEventHandlers', () => {
  it('runs originalHandler then ourHandler when not prevented', () => {
    const order: string[] = []
    const handler = composeEventHandlers<MouseEvent>(
      () => order.push('original'),
      () => order.push('ours'),
    )
    handler(new MouseEvent('click', { cancelable: true }))
    expect(order).toEqual(['original', 'ours'])
  })

  it('skips ourHandler when originalHandler prevents default', () => {
    const ours = vi.fn()
    const handler = composeEventHandlers<MouseEvent>((e) => {
      e.preventDefault()
    }, ours)
    handler(new MouseEvent('click', { cancelable: true }))
    expect(ours).not.toHaveBeenCalled()
  })

  it('runs ourHandler when checkForDefaultPrevented is false', () => {
    const ours = vi.fn()
    const handler = composeEventHandlers<MouseEvent>(
      (e) => e.preventDefault(),
      ours,
      { checkForDefaultPrevented: false },
    )
    handler(new MouseEvent('click', { cancelable: true }))
    expect(ours).toHaveBeenCalledTimes(1)
  })
})

describe('createEventBus', () => {
  type TestEvents = {
    ping: number
    msg: string
  }

  it('subscribes, emits, unsubscribes, clears, and counts listeners', () => {
    const bus = createEventBus<TestEvents>()
    const values: number[] = []
    const stop = bus.on('ping', (n) => values.push(n))
    expect(bus.listenerCount('ping')).toBe(1)

    bus.emit('ping', 1)
    bus.emit('ping', 2)
    stop()
    stop()
    bus.emit('ping', 3)
    expect(values).toEqual([1, 2])
    expect(bus.listenerCount('ping')).toBe(0)

    const onMsg = vi.fn()
    bus.on('msg', onMsg)
    bus.clear('msg')
    bus.emit('msg', 'ignored')
    expect(onMsg).not.toHaveBeenCalled()
  })

  it('supports once() and cancelling once() via off(event, handler)', () => {
    const bus = createEventBus<TestEvents>()
    const calls: number[] = []
    const fn = (n: number) => calls.push(n)

    bus.once('ping', fn)
    expect(bus.listenerCount('ping')).toBe(1)
    bus.off('ping', fn)
    expect(bus.listenerCount('ping')).toBe(0)
    bus.emit('ping', 9)
    expect(calls).toEqual([])

    const stopOnce = bus.once('ping', fn)
    bus.emit('ping', 42)
    bus.emit('ping', 43)
    stopOnce()
    expect(calls).toEqual([42])
    expect(bus.listenerCount('ping')).toBe(0)
  })

  it('keeps emit safe under mutations and throwing once handlers', () => {
    const bus = createEventBus<TestEvents>()
    const seen: string[] = []

    const first = () => {
      seen.push('first')
      bus.off('msg', first)
      bus.on('msg', () => seen.push('added-during-emit'))
    }
    const second = () => seen.push('second')

    bus.on('msg', first)
    bus.on('msg', second)
    bus.emit('msg', 'go')
    expect(seen).toEqual(['first', 'second'])
    expect(bus.listenerCount('msg')).toBe(2)

    bus.once('ping', () => {
      throw new Error('boom')
    })
    expect(() => bus.emit('ping', 1)).toThrow('boom')
    expect(bus.listenerCount('ping')).toBe(0)
  })
})

describe('useEventListener', () => {
  it('attaches to window, elements, and Vue component instances', async () => {
    const onWin = vi.fn()
    const onEl = vi.fn()
    const div = document.createElement('div')
    const comp = ref<ComponentPublicInstance | null>({
      $el: div,
    } as ComponentPublicInstance)

    const scope = effectScope()
    scope.run(() => {
      useEventListener(window, 'resize', onWin)
      useEventListener(comp, 'click', onEl)
    })
    await nextTick()

    window.dispatchEvent(new Event('resize'))
    div.dispatchEvent(new MouseEvent('click'))
    expect(onWin).toHaveBeenCalledTimes(1)
    expect(onEl).toHaveBeenCalledTimes(1)

    scope.stop()
    window.dispatchEvent(new Event('resize'))
    div.dispatchEvent(new MouseEvent('click'))
    expect(onWin).toHaveBeenCalledTimes(1)
    expect(onEl).toHaveBeenCalledTimes(1)
  })

  it('removes previous listener with matching capture when reactive inputs change', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const child = document.createElement('button')
    b.appendChild(child)
    const target = ref<HTMLElement | null>(a)
    const eventName = ref('click')
    const capture = ref(true)
    const handler = vi.fn()

    const stop = useEventListener(target, eventName, handler, () => ({
      capture: capture.value,
    }))
    await nextTick()

    a.dispatchEvent(new MouseEvent('click'))
    expect(handler).toHaveBeenCalledTimes(1)

    target.value = b
    await nextTick()
    a.dispatchEvent(new MouseEvent('click'))
    expect(handler).toHaveBeenCalledTimes(1)
    child.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).toHaveBeenCalledTimes(2)

    // Switch capture true -> false: old capture listener must be removed cleanly
    const phases: number[] = []
    const phaseHandler = (e: Event) => phases.push(e.eventPhase)
    const capFlag = ref(true)
    const stopPhase = useEventListener(b, 'custom-ev', phaseHandler, () => ({
      capture: capFlag.value,
    }))
    await nextTick()
    child.dispatchEvent(new Event('custom-ev', { bubbles: true }))
    expect(phases).toEqual([Event.CAPTURING_PHASE])

    capFlag.value = false
    await nextTick()
    child.dispatchEvent(new Event('custom-ev', { bubbles: true }))
    expect(phases).toEqual([Event.CAPTURING_PHASE, Event.BUBBLING_PHASE])

    eventName.value = 'keydown'
    await nextTick()
    child.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).toHaveBeenCalledTimes(2)
    b.dispatchEvent(new KeyboardEvent('keydown'))
    expect(handler).toHaveBeenCalledTimes(3)

    stop()
    stopPhase()
    b.dispatchEvent(new KeyboardEvent('keydown'))
    expect(handler).toHaveBeenCalledTimes(3)
  })

  it('ignores null or invalid targets safely', async () => {
    const stopNull = useEventListener(null, 'click', () => {})
    const stopBad = useEventListener(
      {} as unknown as EventTarget,
      'click',
      () => {},
    )
    await nextTick()
    expect(() => {
      stopNull()
      stopBad()
    }).not.toThrow()
  })

  it('does not attach if stopped synchronously before post-flush', async () => {
    const el = document.createElement('div')
    const handler = vi.fn()
    const stop = useEventListener(el, 'click', handler)
    stop()
    await nextTick()
    el.dispatchEvent(new MouseEvent('click'))
    expect(handler).not.toHaveBeenCalled()
  })
})

describe('createEventBus stale cleanup after clear', () => {
  it('does not delete a new listener set when stale unsub or once runs after clear()', () => {
    const bus = createEventBus<{ x: number }>()
    const calls: string[] = []
    const unsub1 = bus.on('x', () => calls.push('old'))
    bus.clear('x')
    bus.on('x', () => calls.push('new'))
    unsub1()
    expect(bus.listenerCount('x')).toBe(1)
    bus.emit('x', 1)
    expect(calls).toEqual(['new'])

    bus.clear('x')
    bus.on('x', () => {
      bus.clear('x')
      bus.on('x', () => calls.push('fresh'))
    })
    bus.once('x', () => calls.push('stale-once'))
    bus.emit('x', 2)
    expect(bus.listenerCount('x')).toBe(1)
    calls.length = 0
    bus.emit('x', 3)
    expect(calls).toEqual(['fresh'])
  })

  it('handles duplicate registration cleanly', () => {
    const bus = createEventBus<{ x: number }>()
    const fn = vi.fn()
    bus.on('x', fn)
    bus.on('x', fn)
    expect(bus.listenerCount('x')).toBe(2)
    bus.off('x', fn)
    expect(bus.listenerCount('x')).toBe(0)
  })
})
