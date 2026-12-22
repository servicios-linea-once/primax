// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import {
  computeVirtualRange,
  useVirtualList,
} from '../src/interactions/virtualization'

const originalRO = globalThis.ResizeObserver
let roDisconnect = vi.fn()
let roCallback: ResizeObserverCallback | null = null

beforeEach(() => {
  roDisconnect = vi.fn()
  roCallback = null
  class MockResizeObserver implements ResizeObserver {
    constructor(cb: ResizeObserverCallback) {
      roCallback = cb
    }
    observe() {}
    unobserve() {}
    disconnect() {
      roDisconnect()
    }
  }
  globalThis.ResizeObserver = MockResizeObserver
})

afterEach(() => {
  globalThis.ResizeObserver = originalRO
})

function mockSize(el: Element, width: number, height: number) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    width,
    height,
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: width,
    bottom: height,
    toJSON: () => ({}),
  } as DOMRect)
}

describe('computeVirtualRange', () => {
  it('computes fixed-size O(1) virtual range with overscan', () => {
    const res = computeVirtualRange({
      count: 100,
      viewportSize: 200,
      scrollOffset: 400,
      estimateSize: 40,
      overscan: 2,
    })
    // Visible: indices 10..14 (400..600), overscan 2 => 8..16
    expect(res.totalSize).toBe(4000)
    expect(res.startIndex).toBe(8)
    expect(res.endIndex).toBe(16)
    expect(res.offsetStart).toBe(320)
    expect(res.items).toHaveLength(9)
    expect(res.items[0]).toEqual({ index: 8, start: 320, size: 40, end: 360 })
  })

  it('supports variable size function and measuredSizes overrides', () => {
    const measured = new Map<number, number>([[1, 100]])
    const res = computeVirtualRange({
      count: 5,
      viewportSize: 120,
      scrollOffset: 60,
      estimateSize: (i) => (i % 2 === 0 ? 50 : 30),
      measuredSizes: measured,
      overscan: 0,
    })
    // Sizes: [50, 100, 50, 30, 50] => total 280
    // Offsets: [0..50, 50..150, 150..200, 200..230, 230..280]
    // Viewport 60..180 hits indices 1 and 2
    expect(res.totalSize).toBe(280)
    expect(res.startIndex).toBe(1)
    expect(res.endIndex).toBe(2)
    expect(res.offsetStart).toBe(50)
  })

  it('sanitizes empty, negative, NaN, and Infinity inputs safely', () => {
    expect(
      computeVirtualRange({
        count: 0,
        viewportSize: 200,
        scrollOffset: 0,
        estimateSize: 40,
      }),
    ).toEqual({
      startIndex: 0,
      endIndex: -1,
      totalSize: 0,
      offsetStart: 0,
      items: [],
    })

    expect(
      computeVirtualRange({
        count: Number.NaN,
        viewportSize: 200,
        scrollOffset: 0,
        estimateSize: 40,
      }).items,
    ).toEqual([])

    const res = computeVirtualRange({
      count: 10,
      viewportSize: Number.POSITIVE_INFINITY,
      scrollOffset: -100,
      estimateSize: -5,
      overscan: -3,
    })
    expect(res.totalSize).toBe(400) // invalid numeric estimateSize falls back to 40
    expect(res.startIndex).toBe(0)
    expect(res.endIndex).toBe(0)
  })
})

describe('useVirtualList', () => {
  it('supports vertical & horizontal layout, measureElement threshold, scrollToIndex, and reactive items', async () => {
    const items = ref(Array.from({ length: 20 }, (_, i) => `row-${i}`))
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientHeight', {
      value: 100,
      configurable: true,
    })
    Object.defineProperty(container, 'scrollTop', {
      value: 0,
      writable: true,
      configurable: true,
    })

    const scope = effectScope()
    const list = scope.run(() =>
      useVirtualList(items, {
        estimateSize: 50,
        overscan: 1,
        initialViewportSize: 100,
      }),
    )!
    list.containerRef.value = container
    await nextTick()

    expect(list.totalSize.value).toBe(1000)
    expect(list.wrapperProps.value.height).toBe('1000px')
    expect(list.virtualItems.value.map((i) => i.index)).toEqual([0, 1, 2])

    // Trigger resize callback -> viewport becomes 150
    mockSize(container, 300, 150)
    roCallback?.(
      [{ contentRect: { height: 150, width: 300 } } as ResizeObserverEntry],
      {} as ResizeObserver,
    )
    expect(list.viewportSize.value).toBe(150)

    // measureElement ignores delta < 0.5px, updates on >= 0.5px
    const row0 = document.createElement('div')
    mockSize(row0, 300, 50.3)
    list.measureElement(0, row0)
    expect(list.totalSize.value).toBe(1000)

    mockSize(row0, 300, 80)
    list.measureElement(0, row0)
    expect(list.totalSize.value).toBe(1030)

    // resetMeasurements clears measured overrides
    list.resetMeasurements()
    expect(list.totalSize.value).toBe(1000)

    // scrollToIndex align modes + clamping
    list.scrollToIndex(5, 'start')
    expect(container.scrollTop).toBe(250)
    list.scrollToIndex(999, 'end')
    expect(container.scrollTop).toBe(850) // 1000 - 150
    list.scrollToIndex(2, 'center')
    expect(container.scrollTop).toBe(50) // 100 - (150-50)/2

    // Scroll event updates scrollOffset reactively
    container.scrollTop = 200
    container.dispatchEvent(new Event('scroll'))
    expect(list.scrollOffset.value).toBe(200)

    // Horizontal orientation uses width and scrollLeft
    const hList = scope.run(() =>
      useVirtualList(items, {
        estimateSize: 100,
        orientation: 'horizontal',
        initialViewportSize: 250,
      }),
    )!
    expect(hList.wrapperProps.value.width).toBe('2000px')

    scope.stop()
    expect(roDisconnect).toHaveBeenCalled()
  })

  it('syncs scrollOffset on container mount/swap, validates measureElement indices, and covers horizontal/reactive/edge cases', async () => {
    const items = ref(['a', 'b', 'c', 'd', 'e'])
    const c1 = document.createElement('div')
    Object.defineProperty(c1, 'clientHeight', {
      value: 100,
      configurable: true,
    })
    Object.defineProperty(c1, 'scrollTop', {
      value: 120,
      writable: true,
      configurable: true,
    })
    const c2 = document.createElement('div')
    Object.defineProperty(c2, 'clientHeight', {
      value: 100,
      configurable: true,
    })
    Object.defineProperty(c2, 'scrollTop', {
      value: 0,
      writable: true,
      configurable: true,
    })

    const scope = effectScope()
    const list = scope.run(() =>
      useVirtualList(items, { estimateSize: 50, overscan: 0 }),
    )!
    list.containerRef.value = c1
    await nextTick()
    expect(list.scrollOffset.value).toBe(120)

    list.containerRef.value = c2
    await nextTick()
    expect(list.scrollOffset.value).toBe(0)

    // Invalid fractional or out-of-range indices are ignored by measureElement
    const row = document.createElement('div')
    mockSize(row, 200, 120)
    list.measureElement(1.5, row)
    list.measureElement(99, row)
    expect(list.totalSize.value).toBe(250)

    // Valid measurement then re-measure within < 0.5px stays stable
    list.measureElement(0, row)
    expect(list.totalSize.value).toBe(320)
    mockSize(row, 200, 120.3)
    list.measureElement(0, row)
    expect(list.totalSize.value).toBe(320)

    // scrollToIndex('auto') scrolls down only when out of view
    list.scrollToIndex(0, 'auto')
    expect(c2.scrollTop).toBe(0)
    list.scrollToIndex(4, 'auto')
    expect(c2.scrollTop).toBe(220)

    // Reactive items update
    items.value = ['a', 'b']
    await nextTick()
    expect(list.totalSize.value).toBe(170) // 120 + 50

    // Mounted horizontal container reads clientWidth and writes scrollLeft
    const hContainer = document.createElement('div')
    Object.defineProperty(hContainer, 'clientWidth', {
      value: 200,
      configurable: true,
    })
    Object.defineProperty(hContainer, 'scrollLeft', {
      value: 50,
      writable: true,
      configurable: true,
    })
    const hList = scope.run(() =>
      useVirtualList(['x', 'y', 'z', 'w'], {
        estimateSize: 100,
        orientation: 'horizontal',
      }),
    )!
    hList.containerRef.value = hContainer
    await nextTick()
    expect(hList.scrollOffset.value).toBe(50)
    hList.scrollToIndex(3, 'end')
    expect(hContainer.scrollLeft).toBe(200)

    // Edge cases in computeVirtualRange
    const fnRes = computeVirtualRange({
      count: 4,
      viewportSize: 500, // viewportSize > totalSize
      scrollOffset: 999, // scrollOffset > totalSize
      estimateSize: (i) =>
        [Number.NaN, -1, 0, Number.POSITIVE_INFINITY][i] ?? 1,
      overscan: 0,
    })
    expect(fnRes.totalSize).toBe(4)
    scope.stop()
  })

  it('registers ResizeObserver onCleanup before observe() loop throws', async () => {
    const disconnect = vi.fn()
    class ThrowingRO implements ResizeObserver {
      observe() {
        throw new RangeError('ro-boom')
      }
      unobserve() {}
      disconnect() {
        disconnect()
      }
    }
    const orig = globalThis.ResizeObserver
    globalThis.ResizeObserver = ThrowingRO
    const scope = effectScope()
    try {
      const container = document.createElement('div')
      let list!: ReturnType<typeof useVirtualList<string>>
      expect(() =>
        scope.run(() => {
          list = useVirtualList(['a'], { estimateSize: 40 })
        }),
      ).not.toThrow()
      list.containerRef.value = container
      await expect(nextTick()).rejects.toThrow('ro-boom')
      scope.stop()
      expect(disconnect).toHaveBeenCalledTimes(1)
    } finally {
      scope.stop()
      globalThis.ResizeObserver = orig
    }
  })
})
