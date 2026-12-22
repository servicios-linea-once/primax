// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { effectScope } from 'vue'
import {
  computeTouchMetrics,
  computeVirtualRange,
  normalizePointerType,
  useGestures,
  usePointer,
  useTouch,
  useVirtualList,
} from '../src/interactions/index'

describe('@primaxui/ui/interactions SSR (node)', () => {
  it('runs pure helpers normally in Node', () => {
    expect(normalizePointerType('TOUCH')).toBe('touch')
    expect(
      computeTouchMetrics({ id: 1, x: 0, y: 0 }, { id: 2, x: 3, y: 4 })
        .distance,
    ).toBe(5)
    expect(
      computeVirtualRange({
        count: 50,
        viewportSize: 120,
        scrollOffset: 0,
        estimateSize: 40,
        overscan: 1,
      }).endIndex,
    ).toBe(3)
  })

  it('keeps composables SSR-safe with zero watcher leaks and honors initialViewportSize', () => {
    expect(typeof document).toBe('undefined')
    const scope = effectScope()
    const out = scope.run(() => {
      const p = usePointer(null)
      const t = useTouch(null)
      const g = useGestures(null)
      const v = useVirtualList(['a', 'b', 'c', 'd', 'e'], {
        estimateSize: 40,
        overscan: 0,
        initialViewportSize: 80,
      })
      return { p, t, g, v }
    })!

    expect(out.p.isDown.value).toBe(false)
    expect(out.t.isTouching.value).toBe(false)
    expect(out.g.isPanning.value).toBe(false)
    expect(out.g.isPinching.value).toBe(false)
    expect(out.v.virtualItems.value.map((i) => i.data)).toEqual(['a', 'b'])
    expect(out.v.totalSize.value).toBe(200)
    // No DOM watchers should be registered in Node SSR
    expect(scope.effects?.length ?? 0).toBe(0)
    expect(() => {
      out.p.stop()
      out.t.stop()
      out.g.stop()
      out.v.stop()
      out.v.scrollToIndex(2, 'start')
    }).not.toThrow()
    scope.stop()
  })
})
