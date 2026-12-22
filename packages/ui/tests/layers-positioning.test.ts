// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  autoUpdatePosition,
  computeElementPosition,
  computePositionFromRects,
  type PXPlacement,
} from '../src/layers/positioning'

const anchorRect = { x: 100, y: 100, width: 80, height: 40 }
const floatingSize = { width: 120, height: 60 }
const viewport = { x: 0, y: 0, width: 800, height: 600 }

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('computePositionFromRects', () => {
  it('computes all 12 placements with offset and crossOffset', () => {
    const cases: Array<[PXPlacement, number, number, string, string]> = [
      ['top', 80, 32, 'top', 'center'],
      ['top-start', 100, 32, 'top', 'start'],
      ['top-end', 60, 32, 'top', 'end'],
      ['right', 188, 90, 'right', 'center'],
      ['right-start', 188, 100, 'right', 'start'],
      ['right-end', 188, 80, 'right', 'end'],
      ['bottom', 80, 148, 'bottom', 'center'],
      ['bottom-start', 100, 148, 'bottom', 'start'],
      ['bottom-end', 60, 148, 'bottom', 'end'],
      ['left', -28, 90, 'left', 'center'],
      ['left-start', -28, 100, 'left', 'start'],
      ['left-end', -28, 80, 'left', 'end'],
    ]

    for (const [placement, expectedX, expectedY, side, align] of cases) {
      const result = computePositionFromRects(anchorRect, floatingSize, {
        placement,
        offset: 8,
        flip: false,
        shift: false,
        boundary: viewport,
      })
      expect(result.x, placement).toBe(expectedX)
      expect(result.y, placement).toBe(expectedY)
      expect(result.side, placement).toBe(side)
      expect(result.align, placement).toBe(align)
      expect(result.placement, placement).toBe(placement)
    }

    const withCross = computePositionFromRects(anchorRect, floatingSize, {
      placement: 'bottom-start',
      offset: 4,
      crossOffset: 10,
      shift: false,
      boundary: viewport,
    })
    expect(withCross.x).toBe(110)
    expect(withCross.y).toBe(144)
  })

  it('flips side preserving alignment when overflowing boundary and respects flip: false', () => {
    const lowAnchor = { x: 100, y: 540, width: 80, height: 40 }
    const flipped = computePositionFromRects(lowAnchor, floatingSize, {
      placement: 'bottom-start',
      offset: 8,
      boundary: viewport,
      padding: 8,
    })
    expect(flipped.side).toBe('top')
    expect(flipped.align).toBe('start')
    expect(flipped.placement).toBe('top-start')
    expect(flipped.y).toBe(472)

    const unflipped = computePositionFromRects(lowAnchor, floatingSize, {
      placement: 'bottom-start',
      offset: 8,
      flip: false,
      boundary: viewport,
      padding: 8,
    })
    expect(unflipped.side).toBe('bottom')
    expect(unflipped.placement).toBe('bottom-start')
  })

  it('shifts cross-axis within boundary padding and avoids NaN or inversion when floating exceeds boundary', () => {
    const edgeAnchor = { x: 2, y: 100, width: 20, height: 30 }
    const shifted = computePositionFromRects(edgeAnchor, floatingSize, {
      placement: 'bottom',
      boundary: viewport,
      padding: 8,
    })
    expect(shifted.x).toBe(8)

    const smallViewport = { x: 0, y: 0, width: 100, height: 100 }
    const hugeFloating = { width: 240, height: 200 }
    const clamped = computePositionFromRects(
      { x: 40, y: 20, width: 20, height: 20 },
      hugeFloating,
      {
        placement: 'bottom',
        boundary: smallViewport,
        padding: 8,
      },
    )
    expect(Number.isFinite(clamped.x)).toBe(true)
    expect(clamped.x).toBe(8)
  })

  it('computes clamped arrow offset along the cross axis', () => {
    const centered = computePositionFromRects(
      { x: 200, y: 200, width: 40, height: 30 },
      { width: 120, height: 60 },
      {
        placement: 'bottom',
        boundary: viewport,
        arrowSize: 10,
        arrowPadding: 4,
      },
    )
    expect(centered.arrow?.x).toBe(55)
    expect(centered.arrow?.y).toBeUndefined()

    const edgeClamped = computePositionFromRects(
      { x: 0, y: 200, width: 10, height: 30 },
      { width: 120, height: 60 },
      {
        placement: 'bottom-start',
        boundary: viewport,
        padding: 8,
        arrowSize: 10,
        arrowPadding: 6,
      },
    )
    expect(edgeClamped.arrow?.x).toBe(6)

    const sideArrow = computePositionFromRects(
      { x: 200, y: 200, width: 40, height: 30 },
      { width: 120, height: 60 },
      {
        placement: 'right',
        boundary: viewport,
        arrowSize: 8,
        arrowPadding: 4,
      },
    )
    expect(sideArrow.arrow?.y).toBe(26)
  })

  it('sanitizes non-finite numeric options to safe defaults', () => {
    const result = computePositionFromRects(anchorRect, floatingSize, {
      placement: 'bottom',
      offset: Number.NaN,
      crossOffset: Number.POSITIVE_INFINITY,
      padding: Number.NEGATIVE_INFINITY,
      arrowSize: Number.NaN,
      arrowPadding: Number.POSITIVE_INFINITY,
      boundary: viewport,
    })
    expect(Number.isFinite(result.x)).toBe(true)
    expect(Number.isFinite(result.y)).toBe(true)
    expect(result.y).toBe(140)
    expect(result.arrow).toBeUndefined()
  })
})

describe('computeElementPosition and autoUpdatePosition', () => {
  it('applies transform, data-side, data-align and arrow CSS vars when apply: true', () => {
    const anchor = document.createElement('button')
    const floating = document.createElement('div')
    document.body.append(anchor, floating)

    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
      x: 200,
      y: 100,
      left: 200,
      top: 100,
      right: 280,
      bottom: 140,
      width: 80,
      height: 40,
      toJSON: () => ({}),
    })
    vi.spyOn(floating, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 120,
      bottom: 60,
      width: 120,
      height: 60,
      toJSON: () => ({}),
    })

    const pos = computeElementPosition(anchor, floating, {
      placement: 'bottom',
      offset: 8,
      arrowSize: 10,
      apply: true,
      boundary: viewport,
    })
    expect(pos).not.toBeNull()
    expect(floating.style.transform).toBe('translate3d(180px, 148px, 0px)')
    expect(floating.getAttribute('data-side')).toBe('bottom')
    expect(floating.getAttribute('data-align')).toBe('center')
    expect(floating.style.getPropertyValue('--px-arrow-x')).toBe('55px')
  })

  it('runs immediately, coalesces resize/scroll via RAF, observes resize and cleans up', () => {
    const anchor = document.createElement('button')
    const floating = document.createElement('div')
    document.body.append(anchor, floating)

    const rafCallbacks: FrameRequestCallback[] = []
    const origRaf = window.requestAnimationFrame
    const origCancelRaf = window.cancelAnimationFrame
    const origRO = globalThis.ResizeObserver

    const disconnect = vi.fn()
    const observe = vi.fn()
    let roCallback: (() => void) | null = null
    class FakeResizeObserver {
      constructor(cb: () => void) {
        roCallback = cb
      }
      observe = observe
      disconnect = disconnect
      unobserve() {}
    }
    globalThis.ResizeObserver =
      FakeResizeObserver as unknown as typeof ResizeObserver
    window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })
    window.cancelAnimationFrame = vi.fn()

    try {
      const onUpdate = vi.fn()
      const cleanup = autoUpdatePosition(anchor, floating, onUpdate, {
        boundary: viewport,
      })

      expect(onUpdate).toHaveBeenCalledTimes(1)
      expect(observe).toHaveBeenCalledWith(anchor)
      expect(observe).toHaveBeenCalledWith(floating)

      window.dispatchEvent(new Event('resize'))
      window.dispatchEvent(new Event('scroll'))
      expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1)
      rafCallbacks.shift()?.(0)
      expect(onUpdate).toHaveBeenCalledTimes(2)

      roCallback?.()
      rafCallbacks.shift()?.(16)
      expect(onUpdate).toHaveBeenCalledTimes(3)

      cleanup()
      expect(disconnect).toHaveBeenCalledTimes(1)
      window.dispatchEvent(new Event('resize'))
      expect(window.requestAnimationFrame).toHaveBeenCalledTimes(2)
    } finally {
      window.requestAnimationFrame = origRaf
      window.cancelAnimationFrame = origCancelRaf
      globalThis.ResizeObserver = origRO
    }
  })

  it('removes stale arrow CSS custom properties when orientation changes or arrowSize is 0', () => {
    const anchor = document.createElement('button')
    const floating = document.createElement('div')
    document.body.append(anchor, floating)

    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
      x: 200,
      y: 100,
      left: 200,
      top: 100,
      right: 280,
      bottom: 140,
      width: 80,
      height: 40,
      toJSON: () => ({}),
    })
    vi.spyOn(floating, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 120,
      bottom: 60,
      width: 120,
      height: 60,
      toJSON: () => ({}),
    })

    computeElementPosition(anchor, floating, {
      placement: 'bottom',
      arrowSize: 10,
      apply: true,
      boundary: viewport,
    })
    expect(floating.style.getPropertyValue('--px-arrow-x')).toBe('55px')

    computeElementPosition(anchor, floating, {
      placement: 'right',
      arrowSize: 10,
      apply: true,
      boundary: viewport,
    })
    expect(floating.style.getPropertyValue('--px-arrow-x')).toBe('')
    expect(floating.style.getPropertyValue('--px-arrow-y')).toBe('25px')

    computeElementPosition(anchor, floating, {
      placement: 'right',
      arrowSize: 0,
      apply: true,
      boundary: viewport,
    })
    expect(floating.style.getPropertyValue('--px-arrow-y')).toBe('')
  })

  it('sanitizes non-finite anchor, floating and boundary rects and handles Element boundary and flip/arrow edge cases', () => {
    const sanitized = computePositionFromRects(
      {
        x: Number.NaN,
        y: Number.POSITIVE_INFINITY,
        width: -10,
        height: Number.NaN,
      },
      { width: Number.NaN, height: Number.POSITIVE_INFINITY },
      {
        placement: 'bottom',
        boundary: { x: Number.NaN, y: 0, width: 400, height: 300 },
      },
    )
    expect(Number.isFinite(sanitized.x)).toBe(true)
    expect(Number.isFinite(sanitized.y)).toBe(true)

    // Non-zero boundary + flip when opposite side also overflows (keeps original when opposite overflows more)
    const tightFlip = computePositionFromRects(
      { x: 50, y: 20, width: 40, height: 40 },
      { width: 80, height: 90 },
      { placement: 'top', boundary: { x: 40, y: 10, width: 200, height: 100 } },
    )
    expect(tightFlip.side).toBe('bottom')

    // Arrow max-edge clamping
    const maxClamped = computePositionFromRects(
      { x: 790, y: 200, width: 10, height: 30 },
      { width: 120, height: 60 },
      {
        placement: 'bottom-end',
        boundary: viewport,
        padding: 8,
        arrowSize: 10,
        arrowPadding: 6,
      },
    )
    expect(maxClamped.arrow?.x).toBe(104)

    // Element boundary
    const anchor = document.createElement('button')
    const floating = document.createElement('div')
    const boundaryEl = document.createElement('div')
    document.body.append(boundaryEl, anchor, floating)
    vi.spyOn(boundaryEl, 'getBoundingClientRect').mockReturnValue({
      x: 40,
      y: 40,
      left: 40,
      top: 40,
      right: 340,
      bottom: 240,
      width: 300,
      height: 200,
      toJSON: () => ({}),
    })
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
      x: 42,
      y: 100,
      left: 42,
      top: 100,
      right: 82,
      bottom: 130,
      width: 40,
      height: 30,
      toJSON: () => ({}),
    })
    vi.spyOn(floating, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 120,
      bottom: 60,
      width: 120,
      height: 60,
      toJSON: () => ({}),
    })
    const elBounded = computeElementPosition(anchor, floating, {
      placement: 'bottom',
      boundary: boundaryEl,
      padding: 8,
    })
    expect(elBounded?.x).toBe(48)
  })

  it('cancels pending RAF, removes capture scroll listener, stops RO callback and falls back synchronously without RAF', () => {
    const anchor = document.createElement('button')
    const floating = document.createElement('div')
    document.body.append(anchor, floating)

    const origRaf = window.requestAnimationFrame
    const origCancelRaf = window.cancelAnimationFrame
    const origRO = globalThis.ResizeObserver

    let roCallback: (() => void) | null = null
    class FakeResizeObserver {
      constructor(cb: () => void) {
        roCallback = cb
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    const cancelSpy = vi.fn()
    globalThis.ResizeObserver =
      FakeResizeObserver as unknown as typeof ResizeObserver
    window.requestAnimationFrame = vi.fn(() => 77)
    window.cancelAnimationFrame = cancelSpy

    try {
      const onUpdate = vi.fn()
      const cleanup = autoUpdatePosition(anchor, floating, onUpdate, {
        boundary: viewport,
      })
      window.dispatchEvent(new Event('scroll'))
      expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1)

      cleanup()
      expect(cancelSpy).toHaveBeenCalledWith(77)

      window.dispatchEvent(new Event('scroll'))
      roCallback?.()
      expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1)

      // Synchronous fallback when requestAnimationFrame is unavailable
      // @ts-expect-error simulating missing RAF
      window.requestAnimationFrame = undefined
      const syncUpdate = vi.fn()
      const stopSync = autoUpdatePosition(anchor, floating, syncUpdate, {
        boundary: viewport,
      })
      window.dispatchEvent(new Event('resize'))
      expect(syncUpdate).toHaveBeenCalledTimes(2)
      stopSync()
    } finally {
      window.requestAnimationFrame = origRaf
      window.cancelAnimationFrame = origCancelRaf
      globalThis.ResizeObserver = origRO
    }
  })
})
