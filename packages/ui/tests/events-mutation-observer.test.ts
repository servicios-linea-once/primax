// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useMutationObserver } from '../src/events/mutationObserver'

describe('useMutationObserver', () => {
  it('observes real DOM childList mutations by default and returns takeRecords', async () => {
    const root = document.createElement('div')
    const cb = vi.fn()
    const handle = useMutationObserver(root, cb)
    await nextTick()

    expect(handle.isSupported).toBe(true)
    const span = document.createElement('span')
    root.appendChild(span)
    const records = handle.takeRecords()
    expect(records.length).toBeGreaterThanOrEqual(1)
    expect(records[0]!.type).toBe('childList')

    handle.stop()
    expect(handle.takeRecords()).toEqual([])
  })

  it('normalizes conflicting or empty options without throwing', async () => {
    const el = document.createElement('div')

    // attributeFilter alone enables attributes: true
    const attrCb = vi.fn()
    const h1 = useMutationObserver(el, attrCb, {
      attributeFilter: ['data-x'],
    })
    await nextTick()
    el.setAttribute('data-x', '1')
    const r1 = h1.takeRecords()
    expect(r1.some((r) => r.type === 'attributes')).toBe(true)
    h1.stop()

    // attributeFilter with attributes: false drops conflicting fields and defaults to childList
    const h2 = useMutationObserver(el, vi.fn(), {
      attributes: false,
      attributeFilter: ['data-y'],
      attributeOldValue: true,
      characterData: false,
      characterDataOldValue: true,
    })
    await nextTick()
    el.appendChild(document.createTextNode('ok'))
    expect(h2.takeRecords().some((r) => r.type === 'childList')).toBe(true)
    h2.stop()
  })

  it('disconnects on target change, disabled toggle, and scope dispose', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const target = ref<Element | null>(a)
    const disabled = ref(false)
    const cb = vi.fn()
    const scope = effectScope()

    scope.run(() => {
      useMutationObserver(target, cb, { disabled, childList: true })
    })
    await nextTick()

    target.value = b
    await nextTick()
    a.appendChild(document.createElement('i'))
    await Promise.resolve()
    expect(cb).not.toHaveBeenCalled()

    b.appendChild(document.createElement('b'))
    await Promise.resolve()
    expect(cb).toHaveBeenCalledTimes(1)

    disabled.value = true
    await nextTick()
    b.appendChild(document.createElement('u'))
    await Promise.resolve()
    expect(cb).toHaveBeenCalledTimes(1)

    disabled.value = false
    await nextTick()
    scope.stop()
    b.appendChild(document.createElement('em'))
    await Promise.resolve()
    expect(cb).toHaveBeenCalledTimes(1)

    const origMO = globalThis.MutationObserver
    // @ts-expect-error simulating unsupported environment
    globalThis.MutationObserver = undefined
    try {
      const unsupported = useMutationObserver(b, vi.fn())
      expect(unsupported.isSupported).toBe(false)
      expect(unsupported.takeRecords()).toEqual([])
      expect(() => unsupported.stop()).not.toThrow()
    } finally {
      globalThis.MutationObserver = origMO
    }
  })

  it('disconnects observer when observe() throws mid-loop', async () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const origMO = globalThis.MutationObserver
    const disconnect = vi.fn()
    class ThrowingMO implements MutationObserver {
      private count = 0
      observe() {
        if (++this.count === 2) throw new RangeError('boom')
      }
      disconnect() {
        disconnect()
      }
      takeRecords() {
        return []
      }
    }
    globalThis.MutationObserver = ThrowingMO
    try {
      const scope = effectScope()
      expect(() =>
        scope.run(() => {
          useMutationObserver([a, b], vi.fn())
        }),
      ).toThrow('boom')
      scope.stop()
      expect(disconnect).toHaveBeenCalledTimes(1)
    } finally {
      globalThis.MutationObserver = origMO
    }
  })
})
