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
    const dz = useDropZone(null, { id: 'zone', onDragLeave: vi.fn() })
    const dg = useDraggable(null, { id: 'item', data: () => ({}) })

    expect(ro.isSupported).toBe(false)
    expect(io.isSupported).toBe(false)
    expect(io.isIntersecting.value).toBe(false)
    expect(mo.isSupported).toBe(false)
    expect(mo.takeRecords()).toEqual([])
    expect(dz.isOver.value).toBe(false)
    expect(dz.activePayload.value).toBeNull()
    expect(dz.dropZoneProps.value['data-px-drop-over']).toBeUndefined()
    expect(dg.isDragging.value).toBe(false)
    expect(() => {
      stopEv()
      ro.stop()
      io.stop()
      mo.stop()
      dg.cancel()
    }).not.toThrow()
    // Calling stop on SSR no-op zone is also safe
    expect(() => dz.stop()).not.toThrow()
  })

  it('does not leak watchers or mutate global zone state across SSR useDropZone calls', async () => {
    const { effectScope, ref, nextTick } = await import('vue')
    const disabled = ref(false)
    const scope = effectScope()
    const onDragLeave = vi.fn()
    const dz = scope.run(() =>
      useDropZone(null, { id: 'ssr-zone', disabled, onDragLeave }),
    )!
    expect(dz.dropZoneProps.value['data-px-drop-disabled']).toBeUndefined()
    disabled.value = true
    await nextTick()
    expect(dz.dropZoneProps.value['data-px-drop-disabled']).toBe('')
    // No stop() called on dz; verify scope.effects is empty (no watch created in SSR)
    expect(scope.effects?.length ?? 0).toBe(0)
    scope.stop()
  })
})
