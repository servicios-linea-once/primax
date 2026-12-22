// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useIntersectionObserver } from '../src/events/intersectionObserver'

interface MockIOInstance {
  callback: IntersectionObserverCallback
  init?: IntersectionObserverInit
  observed: Element[]
  unobserved: Element[]
  disconnect: ReturnType<typeof vi.fn>
  trigger: (entries: IntersectionObserverEntry[]) => void
}

let instances: MockIOInstance[] = []
let throwSyntaxForMargin = false
const originalIO = globalThis.IntersectionObserver

beforeEach(() => {
  instances = []
  throwSyntaxForMargin = false
  class MockIntersectionObserver implements IntersectionObserver {
    readonly root: Element | Document | null
    readonly rootMargin: string
    readonly thresholds: ReadonlyArray<number>
    record: MockIOInstance

    constructor(
      callback: IntersectionObserverCallback,
      init?: IntersectionObserverInit,
    ) {
      if (throwSyntaxForMargin && init?.rootMargin) {
        throwSyntaxForMargin = false
        throw new SyntaxError('Invalid rootMargin')
      }
      this.root = init?.root ?? null
      this.rootMargin = init?.rootMargin ?? '0px'
      this.thresholds = Array.isArray(init?.threshold)
        ? init.threshold
        : [init?.threshold ?? 0]
      this.record = {
        callback,
        init,
        observed: [],
        unobserved: [],
        disconnect: vi.fn(),
        trigger: (entries) => callback(entries, this),
      }
      instances.push(this.record)
    }

    observe(target: Element) {
      this.record.observed.push(target)
    }
    unobserve(target: Element) {
      this.record.unobserved.push(target)
    }
    disconnect() {
      this.record.disconnect()
    }
    takeRecords(): IntersectionObserverEntry[] {
      return []
    }
  }
  globalThis.IntersectionObserver = MockIntersectionObserver
})

afterEach(() => {
  globalThis.IntersectionObserver = originalIO
})

function makeEntry(
  target: Element,
  isIntersecting: boolean,
): IntersectionObserverEntry {
  return {
    target,
    isIntersecting,
  } as IntersectionObserverEntry
}

describe('useIntersectionObserver', () => {
  it('observes targets, updates isIntersecting, and supports once per target', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const cb = vi.fn()

    const handle = useIntersectionObserver([a, null, b, a], cb, { once: true })
    await nextTick()

    expect(handle.isSupported).toBe(true)
    expect(handle.isIntersecting.value).toBe(false)
    expect(instances).toHaveLength(1)
    expect(instances[0]!.observed).toEqual([a, b])

    instances[0]!.trigger([makeEntry(a, true), makeEntry(b, false)])
    expect(cb).toHaveBeenCalledTimes(1)
    expect(handle.isIntersecting.value).toBe(true)
    expect(instances[0]!.unobserved).toEqual([a])
    expect(instances[0]!.disconnect).not.toHaveBeenCalled()

    instances[0]!.trigger([makeEntry(b, true)])
    expect(instances[0]!.unobserved).toEqual([a, b])
    expect(instances[0]!.disconnect).toHaveBeenCalledTimes(1)
  })

  it('sanitizes invalid thresholds and retries omitting malformed rootMargin', async () => {
    const el = document.createElement('div')
    useIntersectionObserver(el, vi.fn(), {
      threshold: [Number.NaN, -0.5, 0.5, 2],
    })
    await nextTick()
    expect(instances[0]!.init?.threshold).toEqual([0, 0.5, 1])

    useIntersectionObserver(el, vi.fn(), { threshold: Number.NaN })
    await nextTick()
    expect(instances[1]!.init?.threshold).toBe(0)

    throwSyntaxForMargin = true
    useIntersectionObserver(el, vi.fn(), { rootMargin: 'bad-margin' })
    await nextTick()
    expect(instances[2]!.init?.rootMargin).toBeUndefined()
  })

  it('recovers from DOMException SyntaxError on malformed rootMargin', async () => {
    const el = document.createElement('div')
    const origIO = globalThis.IntersectionObserver
    let seenMargin: string | undefined = 'initial'
    class DomExcIO implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = '0px'
      readonly thresholds = [0]
      constructor(
        _cb: IntersectionObserverCallback,
        init?: IntersectionObserverInit,
      ) {
        if (init?.rootMargin) {
          throw new DOMException('Invalid rootMargin', 'SyntaxError')
        }
        seenMargin = init?.rootMargin
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    }
    globalThis.IntersectionObserver = DomExcIO
    try {
      const handle = useIntersectionObserver(el, vi.fn(), {
        rootMargin: 'bad',
      })
      await nextTick()
      expect(seenMargin).toBeUndefined()
      handle.stop()
    } finally {
      globalThis.IntersectionObserver = origIO
    }
  })

  it('tracks multi-target isIntersecting accurately across partial entry batches', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const handle = useIntersectionObserver([a, b], vi.fn())
    await nextTick()

    instances[0]!.trigger([makeEntry(a, true)])
    expect(handle.isIntersecting.value).toBe(true)

    instances[0]!.trigger([makeEntry(b, false)])
    expect(handle.isIntersecting.value).toBe(true)

    instances[0]!.trigger([makeEntry(a, false)])
    expect(handle.isIntersecting.value).toBe(false)
    handle.stop()
  })

  it('reconnects on root/target/disabled changes, disconnects active scope, and handles unsupported env', async () => {
    const rootA = document.createElement('div')
    const rootB = document.createElement('div')
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    const rootRef = ref<Element | null>(rootA)
    const targetRef = ref<Element | null>(elA)
    const disabled = ref(false)
    const scope = effectScope()

    scope.run(() => {
      useIntersectionObserver(targetRef, vi.fn(), { root: rootRef, disabled })
    })
    await nextTick()
    expect(instances[0]!.init?.root).toBe(rootA)

    rootRef.value = rootB
    await nextTick()
    expect(instances[0]!.disconnect).toHaveBeenCalledTimes(1)
    expect(instances[1]!.init?.root).toBe(rootB)

    targetRef.value = elB
    await nextTick()
    expect(instances[1]!.disconnect).toHaveBeenCalledTimes(1)
    expect(instances[2]!.observed).toEqual([elB])

    disabled.value = true
    await nextTick()
    expect(instances[2]!.disconnect).toHaveBeenCalledTimes(1)

    disabled.value = false
    await nextTick()
    expect(instances).toHaveLength(4)

    scope.stop()
    expect(instances[3]!.disconnect).toHaveBeenCalledTimes(1)

    // @ts-expect-error simulating unsupported environment
    globalThis.IntersectionObserver = undefined
    const unsupported = useIntersectionObserver(elA, vi.fn())
    expect(unsupported.isSupported).toBe(false)
    expect(unsupported.isIntersecting.value).toBe(false)
    expect(() => unsupported.stop()).not.toThrow()
  })

  it('disconnects observer when observe() throws mid-loop', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const origIO = globalThis.IntersectionObserver
    const disconnect = vi.fn()
    class ThrowingIO implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = '0px'
      readonly thresholds = [0]
      private count = 0
      observe() {
        if (++this.count === 2) throw new RangeError('boom')
      }
      unobserve() {}
      disconnect() {
        disconnect()
      }
      takeRecords() {
        return []
      }
    }
    globalThis.IntersectionObserver = ThrowingIO
    try {
      const scope = effectScope()
      expect(() =>
        scope.run(() => {
          useIntersectionObserver([a, b], vi.fn())
        }),
      ).toThrow('boom')
      scope.stop()
      expect(disconnect).toHaveBeenCalledTimes(1)
    } finally {
      globalThis.IntersectionObserver = origIO
    }
  })
})
