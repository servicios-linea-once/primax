// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  autoUpdatePosition,
  computeElementPosition,
  computePositionFromRects,
  createOutsideInteraction,
  createScrollLock,
  isEventInside,
  PXDismissableLayer,
  PXOverlay,
} from '../src/layers'

describe('@primaxui/ui/layers SSR (node environment)', () => {
  it('renders PXDismissableLayer and PXOverlay without DOM globals', async () => {
    const layerHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(PXDismissableLayer, null, { default: () => 'Layer content' }),
      }),
    )
    expect(layerHtml).toContain('data-px-layer')
    expect(layerHtml).toContain('Layer content')

    const overlayOpenHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXOverlay,
            { open: true, lockScroll: true },
            { default: () => 'x' },
          ),
      }),
    )
    expect(overlayOpenHtml).toContain('role="presentation"')
    expect(overlayOpenHtml).toContain('data-state="open"')
    expect(overlayOpenHtml).toContain('aria-hidden="true"')

    const overlayClosedHtml = await renderToString(
      createSSRApp({
        render: () => h(PXOverlay, { open: false, lockScroll: true }),
      }),
    )
    expect(overlayClosedHtml).toBe('<!---->')
  })

  it('keeps utilities safe without window, document, Node or ResizeObserver', () => {
    const fakeEvent = new Event('click')
    expect(isEventInside(fakeEvent, [null, undefined])).toBe(false)

    const outside = createOutsideInteraction(() => null)
    outside.start()
    expect(outside.active).toBe(false)
    outside.stop()

    const lock = createScrollLock()
    lock.lock()
    expect(lock.locked).toBe(false)
    lock.unlock()

    const pos = computePositionFromRects(
      { x: 10, y: 20, width: 40, height: 20 },
      { width: 80, height: 40 },
      {
        placement: 'bottom-start',
        offset: 4,
        boundary: { x: 0, y: 0, width: 320, height: 240 },
      },
    )
    expect(pos.x).toBe(10)
    expect(pos.y).toBe(44)

    expect(computeElementPosition(null, null)).toBeNull()
    const stop = autoUpdatePosition(null, null, () => {})
    expect(() => stop()).not.toThrow()
  })
})
