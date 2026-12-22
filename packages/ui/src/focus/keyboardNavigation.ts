export type PXNavOrientation = 'horizontal' | 'vertical' | 'both'
export type PXNavDirection = 'ltr' | 'rtl'

export interface PXNavigationContext {
  currentIndex: number
  count: number
  orientation?: PXNavOrientation
  dir?: PXNavDirection
  loop?: boolean
  pageSize?: number
}

export interface PXTypeaheadKeyEvent {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
}

export interface PXTypeaheadOptions {
  timeoutMs?: number
}

function stepIndex(
  current: number,
  delta: number,
  count: number,
  loop: boolean,
): number {
  const next = current + delta
  if (loop) return ((next % count) + count) % count
  return Math.max(0, Math.min(count - 1, next))
}

export function resolveNavigationIndex(
  key: string,
  context: PXNavigationContext,
): number | null {
  const {
    currentIndex,
    count,
    orientation = 'horizontal',
    dir = 'ltr',
    loop = true,
    pageSize = 10,
  } = context

  if (count <= 0 || Number.isNaN(count)) return null
  const safeCurrent =
    currentIndex >= 0 && currentIndex < count ? currentIndex : 0
  const allowH = orientation === 'horizontal' || orientation === 'both'
  const allowV = orientation === 'vertical' || orientation === 'both'
  const isRtl = dir === 'rtl'

  switch (key) {
    case 'ArrowRight':
      if (!allowH) return null
      return stepIndex(safeCurrent, isRtl ? -1 : 1, count, loop)
    case 'ArrowLeft':
      if (!allowH) return null
      return stepIndex(safeCurrent, isRtl ? 1 : -1, count, loop)
    case 'ArrowDown':
      if (!allowV) return null
      return stepIndex(safeCurrent, 1, count, loop)
    case 'ArrowUp':
      if (!allowV) return null
      return stepIndex(safeCurrent, -1, count, loop)
    case 'Home':
      return 0
    case 'End':
      return count - 1
    case 'PageDown':
      return Math.min(count - 1, safeCurrent + Math.max(1, pageSize))
    case 'PageUp':
      return Math.max(0, safeCurrent - Math.max(1, pageSize))
    default:
      return null
  }
}

export function matchTypeahead(
  labels: readonly string[],
  query: string,
  startIndex = 0,
): number {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed || labels.length === 0) return -1

  const chars = Array.from(trimmed)
  const firstChar = chars[0] ?? ''
  const repeated = chars.every((ch) => ch === firstChar)
  const needle = repeated ? firstChar : trimmed
  const len = labels.length
  const offset = repeated
    ? (((startIndex + 1) % len) + len) % len
    : ((startIndex % len) + len) % len

  for (let i = 0; i < len; i++) {
    const idx = (offset + i) % len
    const label = labels[idx]?.trim().toLowerCase() ?? ''
    if (label.startsWith(needle)) return idx
  }
  return -1
}

export function createTypeahead(options?: PXTypeaheadOptions) {
  const timeoutMs = options?.timeoutMs ?? 500
  let query = ''
  let timer: ReturnType<typeof setTimeout> | undefined

  const reset = () => {
    query = ''
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  const match = (
    event: PXTypeaheadKeyEvent,
    labels: readonly string[],
    startIndex = 0,
  ): number => {
    if (event.ctrlKey || event.metaKey || event.altKey) return -1
    if (event.key.length !== 1) return -1
    if (event.key === ' ' && query.length === 0) return -1

    if (timer !== undefined) clearTimeout(timer)
    query += event.key
    timer = setTimeout(reset, timeoutMs)

    return matchTypeahead(labels, query, startIndex)
  }

  return {
    match,
    reset,
    getQuery: () => query,
  }
}

export function isActivationKey(key: string): boolean {
  return key === 'Enter' || key === ' '
}

export function isEscapeKey(key: string): boolean {
  return key === 'Escape'
}
