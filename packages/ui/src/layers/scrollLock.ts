export interface PXScrollLockOptions {
  reserveScrollbarGap?: boolean
}

export interface PXScrollLockController {
  lock: () => void
  unlock: () => void
  readonly locked: boolean
}

interface LockRecord {
  count: number
  overflow: string
  paddingRight: string
  hadAttr: boolean
  prevAttr: string | null
}

const scrollLocks = new WeakMap<HTMLElement, LockRecord>()

function measureScrollbarGap(el: HTMLElement): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0
  if (el === document.body) {
    return Math.max(0, window.innerWidth - document.documentElement.clientWidth)
  }
  const style = window.getComputedStyle(el)
  const borderX =
    (Number.parseFloat(style.borderLeftWidth) || 0) +
    (Number.parseFloat(style.borderRightWidth) || 0)
  return Math.max(0, el.offsetWidth - el.clientWidth - borderX)
}

export function createScrollLock(
  target?: () => HTMLElement | null | undefined,
  options: PXScrollLockOptions = {},
): PXScrollLockController {
  let lockedElement: HTMLElement | null = null

  function resolveTarget(): HTMLElement | null {
    if (typeof document === 'undefined') return null
    if (target) return target() ?? null
    return document.body
  }

  function lock() {
    if (lockedElement || typeof document === 'undefined') return
    const el = resolveTarget()
    if (!el) return
    const existing = scrollLocks.get(el)
    if (existing) {
      existing.count += 1
      lockedElement = el
      return
    }

    const record: LockRecord = {
      count: 1,
      overflow: el.style.overflow,
      paddingRight: el.style.paddingRight,
      hadAttr: el.hasAttribute('data-px-scroll-locked'),
      prevAttr: el.getAttribute('data-px-scroll-locked'),
    }
    scrollLocks.set(el, record)

    if (options.reserveScrollbarGap !== false) {
      const gap = measureScrollbarGap(el)
      if (gap > 0) {
        const currentPadding =
          typeof window !== 'undefined'
            ? Number.parseFloat(window.getComputedStyle(el).paddingRight) || 0
            : Number.parseFloat(el.style.paddingRight) || 0
        el.style.paddingRight = `${currentPadding + gap}px`
      }
    }

    el.style.overflow = 'hidden'
    el.setAttribute('data-px-scroll-locked', 'true')
    lockedElement = el
  }

  function unlock() {
    if (!lockedElement) return
    const el = lockedElement
    lockedElement = null
    const record = scrollLocks.get(el)
    if (!record) return
    record.count -= 1
    if (record.count > 0) return

    scrollLocks.delete(el)
    el.style.overflow = record.overflow
    el.style.paddingRight = record.paddingRight
    if (record.hadAttr && record.prevAttr !== null) {
      el.setAttribute('data-px-scroll-locked', record.prevAttr)
    } else {
      el.removeAttribute('data-px-scroll-locked')
    }
  }

  return {
    lock,
    unlock,
    get locked() {
      return lockedElement !== null
    },
  }
}
