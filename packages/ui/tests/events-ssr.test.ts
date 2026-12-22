// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  composeEventHandlers,
  createEventBus,
  useDraggable,
  useDropZone,
  useEventListener,
  useIntersectionObserver,
  useMutationObserver,
  useResizeObserver,
} from '../src/events/index'

describe('@primaxui/ui/events SSR (node)', () => {
  it('runs pure utilities normally in Node', () => {
    const calls: string[] = []
    const composed = composeEventHandlers<Event>(
      () => calls.push('a'),
      () => calls.push('b'),
    )
    composed(new Event('custom'))
    expect(calls).toEqual(['a', 'b'])

    const bus = createEventBus<{ ready: boolean }>()
    const onReady = vi.fn()
    bus.once('ready', onReady)
    bus.emit('ready', true)
    bus.emit('ready', false)
    expect(onReady).toHaveBeenCalledTimes(1)
    expect(onReady).toHaveBeenCalledWith(true)
  })

  it('keeps DOM composables SSR-safe without document or window', () => {
    expect(typeof document).toBe('undefined')
    const stopEv = useEventListener(null, 'click', () => {})
    const ro = useResizeObserver(null, () => {})
    const io = useIntersectionObserver(null, () => {})
    const mo = useMutationObserver(null, () => {})
    const dz = useDropZone(null, { id: 'zone' })
    const dg = useDraggable(null, { id: 'item', data: () => ({}) })

    expect(ro.isSupported).toBe(false)
    expect(io.isSupported).toBe(false)
    expect(io.isIntersecting.value).toBe(false)
    expect(mo.isSupported).toBe(false)
    expect(mo.takeRecords()).toEqual([])
    expect(dz.isOver.value).toBe(false)
    expect(dg.isDragging.value).toBe(false)
    expect(() => {
      stopEv()
      ro.stop()
      io.stop()
      mo.stop()
      dz.stop()
      dg.cancel()
    }).not.toThrow()
  })
})
