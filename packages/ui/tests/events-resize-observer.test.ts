// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useResizeObserver } from '../src/events/resizeObserver'

interface MockObserverInstance {
  callback: ResizeObserverCallback
  observed: Array<{ el: Element; options?: ResizeObserverOptions }>
  disconnect: ReturnType<typeof vi.fn>
}

let instances: MockObserverInstance[] = []
let observeThrowOnce = false
const originalRO = globalThis.ResizeObserver

beforeEach(() => {
  instances = []
  observeThrowOnce = false
  class MockResizeObserver implements ResizeObserver {
    record: MockObserverInstance
    constructor(callback: ResizeObserverCallback) {
      this.record = {
        callback,
        observed: [],
        disconnect: vi.fn(),
      }
      instances.push(this.record)
    }
    observe(target: Element, options?: ResizeObserverOptions) {
      if (observeThrowOnce && options?.box) {
        observeThrowOnce = false
        throw new TypeError('Unsupported box option')
      }
      this.record.observed.push({ el: target, options })
    }
    unobserve() {}
    disconnect() {
      this.record.disconnect()
    }
  }
  globalThis.ResizeObserver = MockResizeObserver
})

afterEach(() => {
  globalThis.ResizeObserver = originalRO
})

describe('useResizeObserver', () => {
  it('observes a single target and deduplicates arrays of targets', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const cb = vi.fn()

    const handle = useResizeObserver([a, null, b, a], cb, { box: 'border-box' })
    await nextTick()

    expect(handle.isSupported).toBe(true)
    expect(instances).toHaveLength(1)
    expect(instances[0]!.observed).toEqual([
      { el: a, options: { box: 'border-box' } },
      { el: b, options: { box: 'border-box' } },
    ])

    const entries = [] as ResizeObserverEntry[]
    instances[0]!.callback(entries, instances[0] as unknown as ResizeObserver)
    expect(cb).toHaveBeenCalledTimes(1)

    handle.stop()
    expect(instances[0]!.disconnect).toHaveBeenCalledTimes(1)
  })

  it('disconnects on target replacement, disabled toggle, and scope dispose', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const target = ref<Element | null>(a)
    const disabled = ref(false)
    const scope = effectScope()

    scope.run(() => {
      useResizeObserver(target, vi.fn(), { disabled })
    })
    await nextTick()
    expect(instances).toHaveLength(1)

    target.value = b
    await nextTick()
    expect(instances[0]!.disconnect).toHaveBeenCalledTimes(1)
    expect(instances).toHaveLength(2)
    expect(instances[1]!.observed[0]!.el).toBe(b)

    disabled.value = true
    await nextTick()
    expect(instances[1]!.disconnect).toHaveBeenCalledTimes(1)
    expect(instances).toHaveLength(2)

    disabled.value = false
    await nextTick()
    expect(instances).toHaveLength(3)

    scope.stop()
    expect(instances[2]!.disconnect).toHaveBeenCalledTimes(1)
  })

  it('falls back to content-box on invalid box and retries without box on TypeError', async () => {
    const el = document.createElement('div')
    useResizeObserver(el, vi.fn(), {
      box: 'invalid-box' as ResizeObserverBoxOptions,
    })
    await nextTick()
    expect(instances[0]!.observed[0]!.options).toEqual({ box: 'content-box' })

    observeThrowOnce = true
    useResizeObserver(el, vi.fn(), { box: 'device-pixel-content-box' })
    await nextTick()
    expect(instances[1]!.observed[0]).toEqual({ el, options: undefined })
  })

  it('returns isSupported: false safely when ResizeObserver is unavailable', async () => {
    // @ts-expect-error simulating unsupported environment
    globalThis.ResizeObserver = undefined
    const handle = useResizeObserver(document.createElement('div'), vi.fn())
    await nextTick()
    expect(handle.isSupported).toBe(false)
    expect(() => handle.stop()).not.toThrow()
  })

  it('disconnects observer when observe() throws a non-TypeError', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const target = ref<Element[]>([a, b])
    const origRO = globalThis.ResizeObserver
    const disconnect = vi.fn()
    class ThrowingRO implements ResizeObserver {
      private count = 0
      observe() {
        if (++this.count === 2) throw new RangeError('boom')
      }
      unobserve() {}
      disconnect() {
        disconnect()
      }
    }
    globalThis.ResizeObserver = ThrowingRO
    try {
      const scope = effectScope()
      expect(() =>
        scope.run(() => {
          useResizeObserver(target, vi.fn())
        }),
      ).toThrow('boom')
      scope.stop()
      expect(disconnect).toHaveBeenCalledTimes(1)
    } finally {
      globalThis.ResizeObserver = origRO
    }
  })
})
