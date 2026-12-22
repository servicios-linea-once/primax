export type PXPlacementSide = 'top' | 'right' | 'bottom' | 'left'
export type PXPlacementAlign = 'start' | 'center' | 'end'
export type PXPlacement =
  PXPlacementSide | `${PXPlacementSide}-${'start' | 'end'}`

export interface PXPositionRect {
  x: number
  y: number
  width: number
  height: number
}

export interface PXPositionOptions {
  placement?: PXPlacement
  offset?: number
  crossOffset?: number
  flip?: boolean
  shift?: boolean
  padding?: number
  arrowSize?: number
  arrowPadding?: number
  boundary?: PXPositionRect
}

export interface PXElementPositionOptions extends Omit<
  PXPositionOptions,
  'boundary'
> {
  boundary?: Element | PXPositionRect
  apply?: boolean
}

export interface PXPositionResult {
  x: number
  y: number
  placement: PXPlacement
  side: PXPlacementSide
  align: PXPlacementAlign
  arrow?: { x?: number; y?: number }
}

const OPPOSITE_SIDE: Record<PXPlacementSide, PXPlacementSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

function sanitizeNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function parsePlacement(placement: PXPlacement): {
  side: PXPlacementSide
  align: PXPlacementAlign
} {
  const [sidePart, alignPart] = placement.split('-')
  const side: PXPlacementSide =
    sidePart === 'top' ||
    sidePart === 'right' ||
    sidePart === 'bottom' ||
    sidePart === 'left'
      ? sidePart
      : 'bottom'
  const align: PXPlacementAlign =
    alignPart === 'start' || alignPart === 'end' ? alignPart : 'center'
  return { side, align }
}

function formatPlacement(
  side: PXPlacementSide,
  align: PXPlacementAlign,
): PXPlacement {
  return align === 'center' ? side : `${side}-${align}`
}

function computeBaseCoords(
  anchor: PXPositionRect,
  floating: { width: number; height: number },
  side: PXPlacementSide,
  align: PXPlacementAlign,
  offset: number,
  crossOffset: number,
): { x: number; y: number } {
  let x: number
  let y: number

  if (side === 'top' || side === 'bottom') {
    y =
      side === 'top'
        ? anchor.y - floating.height - offset
        : anchor.y + anchor.height + offset
    if (align === 'start') x = anchor.x
    else if (align === 'end') x = anchor.x + anchor.width - floating.width
    else x = anchor.x + (anchor.width - floating.width) / 2
    x += crossOffset
  } else {
    x =
      side === 'left'
        ? anchor.x - floating.width - offset
        : anchor.x + anchor.width + offset
    if (align === 'start') y = anchor.y
    else if (align === 'end') y = anchor.y + anchor.height - floating.height
    else y = anchor.y + (anchor.height - floating.height) / 2
    y += crossOffset
  }

  return { x, y }
}

function sideOverflow(
  coords: { x: number; y: number },
  floating: { width: number; height: number },
  side: PXPlacementSide,
  boundary: PXPositionRect,
  padding: number,
): number {
  if (side === 'top') return boundary.y + padding - coords.y
  if (side === 'bottom')
    return coords.y + floating.height - (boundary.y + boundary.height - padding)
  if (side === 'left') return boundary.x + padding - coords.x
  return coords.x + floating.width - (boundary.x + boundary.width - padding)
}

function clampCross(
  value: number,
  floatingSize: number,
  boundaryStart: number,
  boundarySize: number,
  padding: number,
): number {
  const min = boundaryStart + padding
  const max = boundaryStart + boundarySize - floatingSize - padding
  if (max < min) return min
  return Math.min(Math.max(value, min), max)
}

function sanitizeRect(rect: PXPositionRect): PXPositionRect {
  return {
    x: sanitizeNumber(rect.x, 0),
    y: sanitizeNumber(rect.y, 0),
    width: Math.max(0, sanitizeNumber(rect.width, 0)),
    height: Math.max(0, sanitizeNumber(rect.height, 0)),
  }
}

export function computePositionFromRects(
  anchor: PXPositionRect,
  floating: { width: number; height: number },
  options: PXPositionOptions = {},
): PXPositionResult {
  const safeAnchor = sanitizeRect(anchor)
  const safeFloating = {
    width: Math.max(0, sanitizeNumber(floating.width, 0)),
    height: Math.max(0, sanitizeNumber(floating.height, 0)),
  }
  const parsed = parsePlacement(options.placement ?? 'bottom')
  let side = parsed.side
  const align = parsed.align
  const offset = sanitizeNumber(options.offset, 0)
  const crossOffset = sanitizeNumber(options.crossOffset, 0)
  const padding = Math.max(0, sanitizeNumber(options.padding, 8))
  const arrowSize = Math.max(0, sanitizeNumber(options.arrowSize, 0))
  const arrowPadding = Math.max(0, sanitizeNumber(options.arrowPadding, 4))
  const boundary = options.boundary ? sanitizeRect(options.boundary) : undefined

  let coords = computeBaseCoords(
    safeAnchor,
    safeFloating,
    side,
    align,
    offset,
    crossOffset,
  )

  if (options.flip !== false && boundary) {
    const currentOverflow = sideOverflow(
      coords,
      safeFloating,
      side,
      boundary,
      padding,
    )
    if (currentOverflow > 0) {
      const oppSide = OPPOSITE_SIDE[side]
      const oppCoords = computeBaseCoords(
        safeAnchor,
        safeFloating,
        oppSide,
        align,
        offset,
        crossOffset,
      )
      const oppOverflow = sideOverflow(
        oppCoords,
        safeFloating,
        oppSide,
        boundary,
        padding,
      )
      if (oppOverflow < currentOverflow) {
        side = oppSide
        coords = oppCoords
      }
    }
  }

  if (options.shift !== false && boundary) {
    if (side === 'top' || side === 'bottom') {
      coords.x = clampCross(
        coords.x,
        safeFloating.width,
        boundary.x,
        boundary.width,
        padding,
      )
    } else {
      coords.y = clampCross(
        coords.y,
        safeFloating.height,
        boundary.y,
        boundary.height,
        padding,
      )
    }
  }

  const result: PXPositionResult = {
    x: coords.x,
    y: coords.y,
    placement: formatPlacement(side, align),
    side,
    align,
  }

  if (arrowSize > 0) {
    if (side === 'top' || side === 'bottom') {
      const maxX = Math.max(
        arrowPadding,
        safeFloating.width - arrowSize - arrowPadding,
      )
      const idealX =
        safeAnchor.x + safeAnchor.width / 2 - coords.x - arrowSize / 2
      result.arrow = { x: Math.min(Math.max(idealX, arrowPadding), maxX) }
    } else {
      const maxY = Math.max(
        arrowPadding,
        safeFloating.height - arrowSize - arrowPadding,
      )
      const idealY =
        safeAnchor.y + safeAnchor.height / 2 - coords.y - arrowSize / 2
      result.arrow = { y: Math.min(Math.max(idealY, arrowPadding), maxY) }
    }
  }

  return result
}

function resolveBoundary(
  boundary: Element | PXPositionRect | undefined,
): PXPositionRect | undefined {
  if (
    boundary &&
    typeof Element !== 'undefined' &&
    boundary instanceof Element
  ) {
    const r = boundary.getBoundingClientRect()
    return { x: r.left, y: r.top, width: r.width, height: r.height }
  }
  if (boundary) {
    return boundary as PXPositionRect
  }
  if (typeof window === 'undefined') return undefined
  return { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight }
}

export function computeElementPosition(
  anchor: Element | null | undefined,
  floating: HTMLElement | null | undefined,
  options: PXElementPositionOptions = {},
): PXPositionResult | null {
  if (typeof window === 'undefined' || !anchor || !floating) return null
  const aRect = anchor.getBoundingClientRect()
  const fRect = floating.getBoundingClientRect()
  const result = computePositionFromRects(
    { x: aRect.left, y: aRect.top, width: aRect.width, height: aRect.height },
    { width: fRect.width, height: fRect.height },
    {
      ...options,
      boundary: resolveBoundary(options.boundary),
    },
  )

  if (options.apply) {
    floating.style.transform = `translate3d(${result.x}px, ${result.y}px, 0px)`
    floating.setAttribute('data-side', result.side)
    floating.setAttribute('data-align', result.align)
    if (result.arrow?.x !== undefined) {
      floating.style.setProperty('--px-arrow-x', `${result.arrow.x}px`)
    } else {
      floating.style.removeProperty('--px-arrow-x')
    }
    if (result.arrow?.y !== undefined) {
      floating.style.setProperty('--px-arrow-y', `${result.arrow.y}px`)
    } else {
      floating.style.removeProperty('--px-arrow-y')
    }
  }

  return result
}

export function autoUpdatePosition(
  anchor: Element | null | undefined,
  floating: HTMLElement | null | undefined,
  onUpdate: (result: PXPositionResult) => void,
  options: PXElementPositionOptions = {},
): () => void {
  if (typeof window === 'undefined' || !anchor || !floating) return () => {}

  let disposed = false
  let rafId: number | null = null

  function run() {
    if (disposed) return
    const result = computeElementPosition(anchor, floating, options)
    if (result) onUpdate(result)
  }

  function schedule() {
    if (disposed) return
    if (typeof window.requestAnimationFrame !== 'function') {
      run()
      return
    }
    if (rafId !== null) return
    rafId = window.requestAnimationFrame(() => {
      rafId = null
      run()
    })
  }

  run()

  window.addEventListener('resize', schedule, { passive: true })
  window.addEventListener('scroll', schedule, { passive: true, capture: true })

  let observer: ResizeObserver | null = null
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(schedule)
    observer.observe(anchor)
    observer.observe(floating)
  }

  return () => {
    disposed = true
    if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
    window.removeEventListener('resize', schedule)
    window.removeEventListener('scroll', schedule, { capture: true })
    observer?.disconnect()
  }
}
