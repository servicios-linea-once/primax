import {
  computed,
  ref,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import { isFiniteNumber, registerCleanup } from './dom'

export type PXVirtualOrientation = 'vertical' | 'horizontal'

export type PXVirtualAlign = 'auto' | 'start' | 'center' | 'end'

export interface PXVirtualItem {
  index: number
  start: number
  size: number
  end: number
}

export interface PXVirtualRangeInput {
  count: number
  viewportSize: number
  scrollOffset: number
  estimateSize: number | ((index: number) => number)
  overscan?: number
  measuredSizes?: ReadonlyMap<number, number>
}

export interface PXVirtualRangeResult {
  startIndex: number
  endIndex: number
  totalSize: number
  offsetStart: number
  items: PXVirtualItem[]
}

export interface PXVirtualListOptions {
  estimateSize: number | ((index: number) => number)
  orientation?: PXVirtualOrientation
  overscan?: number
  initialViewportSize?: number
}

export interface PXVirtualListReturn<T> {
  containerRef: Ref<Element | null>
  virtualItems: ComputedRef<Array<PXVirtualItem & { data: T }>>
  totalSize: ComputedRef<number>
  offsetStart: ComputedRef<number>
  scrollOffset: Ref<number>
  viewportSize: Ref<number>
  measureElement: (index: number, el: Element | null | undefined) => void
  scrollToIndex: (index: number, align?: PXVirtualAlign) => void
  resetMeasurements: () => void
  containerProps: ComputedRef<Record<string, string>>
  wrapperProps: ComputedRef<Record<string, string>>
  stop: () => void
}

const DEFAULT_ESTIMATE = 40

function nonNegFinite(value: number | undefined, fallback = 0): number {
  return isFiniteNumber(value) && value >= 0 ? value : fallback
}

function resolveBaseSize(
  estimate: number | ((index: number) => number),
  index: number,
): number {
  if (typeof estimate === 'number') {
    return isFiniteNumber(estimate) && estimate > 0
      ? estimate
      : DEFAULT_ESTIMATE
  }
  const value = estimate(index)
  return isFiniteNumber(value) && value > 0 ? value : 1
}

function itemSizeAt(
  index: number,
  estimate: number | ((index: number) => number),
  measured?: ReadonlyMap<number, number>,
): number {
  const override = measured?.get(index)
  if (isFiniteNumber(override) && override > 0) return override
  return resolveBaseSize(estimate, index)
}

export function computeVirtualRange(
  input: PXVirtualRangeInput,
): PXVirtualRangeResult {
  const count = isFiniteNumber(input.count) ? Math.floor(input.count) : 0
  if (count <= 0) {
    return {
      startIndex: 0,
      endIndex: -1,
      totalSize: 0,
      offsetStart: 0,
      items: [],
    }
  }

  const viewportSize = nonNegFinite(input.viewportSize, 0)
  const scrollOffset = nonNegFinite(input.scrollOffset, 0)
  const overscan = isFiniteNumber(input.overscan)
    ? Math.max(0, Math.floor(input.overscan))
    : 3
  const measured = input.measuredSizes

  // Fast O(1) path for fixed numeric estimate without measurements
  if (
    typeof input.estimateSize === 'number' &&
    (!measured || measured.size === 0)
  ) {
    const size = resolveBaseSize(input.estimateSize, 0)
    const totalSize = count * size
    const rawStart = Math.min(count - 1, Math.floor(scrollOffset / size))
    const rawEnd =
      viewportSize === 0
        ? rawStart
        : Math.min(
            count - 1,
            Math.max(
              rawStart,
              Math.ceil((scrollOffset + viewportSize) / size) - 1,
            ),
          )
    const startIndex = Math.max(0, rawStart - overscan)
    const endIndex = Math.min(count - 1, rawEnd + overscan)
    const items: PXVirtualItem[] = []
    for (let i = startIndex; i <= endIndex; i++) {
      const start = i * size
      items.push({ index: i, start, size, end: start + size })
    }
    return {
      startIndex,
      endIndex,
      totalSize,
      offsetStart: startIndex * size,
      items,
    }
  }

  const starts: number[] = new Array<number>(count)
  const sizes: number[] = new Array<number>(count)
  let totalSize = 0
  let rawStart = count - 1
  let foundStart = false
  let rawEnd = 0
  const viewportEnd = scrollOffset + viewportSize

  for (let i = 0; i < count; i++) {
    const size = itemSizeAt(i, input.estimateSize, measured)
    const start = totalSize
    const end = start + size
    starts[i] = start
    sizes[i] = size
    totalSize = end

    if (!foundStart && end > scrollOffset) {
      rawStart = i
      foundStart = true
    }
    if (viewportSize === 0) {
      rawEnd = rawStart
    } else if (start < viewportEnd) {
      rawEnd = i
    }
  }

  const startIndex = Math.max(0, rawStart - overscan)
  const endIndex = Math.min(count - 1, Math.max(rawStart, rawEnd) + overscan)
  const items: PXVirtualItem[] = []
  for (let i = startIndex; i <= endIndex; i++) {
    const start = starts[i] ?? 0
    const size = sizes[i] ?? 0
    items.push({ index: i, start, size, end: start + size })
  }

  return {
    startIndex,
    endIndex,
    totalSize,
    offsetStart: starts[startIndex] ?? 0,
    items,
  }
}

export function useVirtualList<T>(
  items: MaybeRefOrGetter<readonly T[]>,
  options: PXVirtualListOptions,
): PXVirtualListReturn<T> {
  const orientation: PXVirtualOrientation = options.orientation ?? 'vertical'
  const isHorizontal = orientation === 'horizontal'
  const overscan = options.overscan ?? 3

  const containerRef = ref<Element | null>(null)
  const scrollOffset = ref(0)
  const viewportSize = ref(nonNegFinite(options.initialViewportSize, 0))
  const measuredSizes = shallowRef<Map<number, number>>(new Map())

  const range = computed(() =>
    computeVirtualRange({
      count: toValue(items).length,
      viewportSize: viewportSize.value,
      scrollOffset: scrollOffset.value,
      estimateSize: options.estimateSize,
      overscan,
      measuredSizes: measuredSizes.value,
    }),
  )

  const totalSize = computed(() => range.value.totalSize)
  const offsetStart = computed(() => range.value.offsetStart)
  const virtualItems = computed(() => {
    const list = toValue(items)
    const result: Array<PXVirtualItem & { data: T }> = []
    for (const item of range.value.items) {
      if (item.index < list.length) {
        result.push({ ...item, data: list[item.index] as T })
      }
    }
    return result
  })

  const containerProps = computed<Record<string, string>>(() => ({
    overflow: 'auto',
    position: 'relative',
  }))

  const wrapperProps = computed<Record<string, string>>(() =>
    isHorizontal
      ? { position: 'relative', width: `${totalSize.value}px`, height: '100%' }
      : { position: 'relative', height: `${totalSize.value}px`, width: '100%' },
  )

  function measureElement(index: number, el: Element | null | undefined) {
    if (
      !el ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= toValue(items).length
    ) {
      return
    }
    const rect = el.getBoundingClientRect()
    const nextSize = isHorizontal ? rect.width : rect.height
    if (!isFiniteNumber(nextSize) || nextSize <= 0) return
    const currentMap = measuredSizes.value
    const baseline =
      currentMap.get(index) ?? resolveBaseSize(options.estimateSize, index)
    if (Math.abs(nextSize - baseline) < 0.5) return
    const nextMap = new Map(currentMap)
    nextMap.set(index, nextSize)
    measuredSizes.value = nextMap
  }

  function resetMeasurements() {
    if (measuredSizes.value.size === 0) return
    measuredSizes.value = new Map()
  }

  function scrollToIndex(index: number, align: PXVirtualAlign = 'auto') {
    const list = toValue(items)
    if (list.length === 0 || !isFiniteNumber(index)) return
    const clampedIndex = Math.min(
      list.length - 1,
      Math.max(0, Math.floor(index)),
    )
    let start = 0
    for (let i = 0; i < clampedIndex; i++) {
      start += itemSizeAt(i, options.estimateSize, measuredSizes.value)
    }
    const size = itemSizeAt(
      clampedIndex,
      options.estimateSize,
      measuredSizes.value,
    )
    const vp = viewportSize.value
    const maxScroll = Math.max(0, totalSize.value - vp)

    let nextOffset = scrollOffset.value
    if (align === 'start') {
      nextOffset = start
    } else if (align === 'end') {
      nextOffset = start + size - vp
    } else if (align === 'center') {
      nextOffset = start - (vp - size) / 2
    } else {
      if (start < scrollOffset.value) nextOffset = start
      else if (start + size > scrollOffset.value + vp) {
        nextOffset = size > vp ? start : start + size - vp
      }
    }

    const finalOffset = Math.min(maxScroll, Math.max(0, nextOffset))
    scrollOffset.value = finalOffset
    const el = containerRef.value
    if (el) {
      if (isHorizontal) el.scrollLeft = finalOffset
      else el.scrollTop = finalOffset
    }
  }

  if (typeof document === 'undefined') {
    return {
      containerRef,
      virtualItems,
      totalSize,
      offsetStart,
      scrollOffset,
      viewportSize,
      measureElement,
      scrollToIndex,
      resetMeasurements,
      containerProps,
      wrapperProps,
      stop: () => {},
    }
  }

  const stopWatch = watch(
    containerRef,
    (el, _old, onCleanup) => {
      if (!el) return

      const updateViewport = () => {
        const size = isHorizontal ? el.clientWidth : el.clientHeight
        if (isFiniteNumber(size) && size >= 0) viewportSize.value = size
      }
      const onScroll = () => {
        const offset = isHorizontal ? el.scrollLeft : el.scrollTop
        scrollOffset.value = nonNegFinite(offset, 0)
      }

      updateViewport()
      onScroll()
      el.addEventListener('scroll', onScroll, { passive: true })

      let ro: ResizeObserver | null = null
      onCleanup(() => {
        el.removeEventListener('scroll', onScroll)
        ro?.disconnect()
        ro = null
      })

      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver((entries) => {
          const entry = entries[0]
          if (entry?.contentRect) {
            const next = isHorizontal
              ? entry.contentRect.width
              : entry.contentRect.height
            if (isFiniteNumber(next) && next >= 0) viewportSize.value = next
          } else {
            updateViewport()
          }
        })
        ro.observe(el)
      }
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
  }

  registerCleanup(stop)

  return {
    containerRef,
    virtualItems,
    totalSize,
    offsetStart,
    scrollOffset,
    viewportSize,
    measureElement,
    scrollToIndex,
    resetMeasurements,
    containerProps,
    wrapperProps,
    stop,
  }
}
