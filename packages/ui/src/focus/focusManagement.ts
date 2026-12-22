export interface PXFocusableOptions {
  includeNegativeTabIndex?: boolean
}

const BASE_FOCUSABLE_ITEMS = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  'iframe',
  '[contenteditable]:not([contenteditable="false"])',
]

export const FOCUSABLE_SELECTOR = [
  ...BASE_FOCUSABLE_ITEMS,
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const ALL_FOCUSABLE_SELECTOR = [...BASE_FOCUSABLE_ITEMS, '[tabindex]'].join(
  ', ',
)

const INTEGER_RE = /^-?\d+$/

function isDisabledControl(el: HTMLElement): boolean {
  if ('disabled' in el && (el as HTMLButtonElement).disabled) return true
  if (el.hasAttribute('disabled')) return true
  try {
    if (el.matches(':disabled')) return true
  } catch {
    // Ignore environments without :disabled selector support.
  }
  return false
}

function isFirstDirectSummary(summary: HTMLElement): boolean {
  const parent = summary.parentElement
  if (!parent || parent.tagName !== 'DETAILS') return false
  for (const child of parent.children) {
    if (child.tagName === 'SUMMARY') return child === summary
  }
  return false
}

function isInsideClosedDetails(el: HTMLElement): boolean {
  let current: HTMLElement | null = el
  while (current) {
    const parent: HTMLElement | null = current.parentElement
    if (
      parent &&
      parent.tagName === 'DETAILS' &&
      !parent.hasAttribute('open')
    ) {
      if (
        current !== el ||
        current.tagName !== 'SUMMARY' ||
        !isFirstDirectSummary(current)
      ) {
        return true
      }
    }
    current = parent
  }
  return false
}

function isHiddenInTree(el: HTMLElement): boolean {
  if (el.closest('[inert], [hidden], [aria-hidden="true"]')) return true
  if (isInsideClosedDetails(el)) return true
  if (el.tagName === 'SUMMARY' && !isFirstDirectSummary(el)) return true
  if (typeof getComputedStyle === 'function') {
    let current: HTMLElement | null = el
    while (current) {
      const style = getComputedStyle(current)
      if (style.display === 'none' || style.visibility === 'hidden') {
        return true
      }
      current = current.parentElement
    }
  }
  return false
}

function isNativelyFocusable(el: HTMLElement): boolean {
  if (el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'hidden') {
    return false
  }
  const ce = el.getAttribute('contenteditable')
  if (ce !== null && ce.toLowerCase() === 'false') return false
  try {
    return el.matches(BASE_FOCUSABLE_ITEMS.join(', '))
  } catch {
    return false
  }
}

export function isFocusableElement(
  el: unknown,
  options?: PXFocusableOptions,
): el is HTMLElement {
  if (typeof HTMLElement === 'undefined' || !(el instanceof HTMLElement)) {
    return false
  }
  const ce = el.getAttribute('contenteditable')
  if (ce !== null && ce.toLowerCase() === 'false') return false

  const rawTabIndex = el.getAttribute('tabindex')
  const native = isNativelyFocusable(el)
  let hasValidTabIndex = false
  if (rawTabIndex !== null) {
    const trimmed = rawTabIndex.trim()
    if (INTEGER_RE.test(trimmed)) {
      hasValidTabIndex = true
      const parsed = Number.parseInt(trimmed, 10)
      if (parsed < 0 && !options?.includeNegativeTabIndex) return false
    } else if (!native) {
      return false
    }
  }
  if (!native && !hasValidTabIndex) return false
  if (isDisabledControl(el)) return false
  if (isHiddenInTree(el)) return false
  return true
}

export function getFocusableElements(
  container: ParentNode | null | undefined,
  options?: PXFocusableOptions,
): HTMLElement[] {
  if (!container || typeof HTMLElement === 'undefined') return []
  const selector = options?.includeNegativeTabIndex
    ? ALL_FOCUSABLE_SELECTOR
    : FOCUSABLE_SELECTOR
  const candidates = container.querySelectorAll(selector)
  const result: HTMLElement[] = []
  for (const node of candidates) {
    if (isFocusableElement(node, options)) result.push(node)
  }
  return result
}

export function focusElement(
  target: HTMLElement | null | undefined,
  options?: FocusOptions,
): boolean {
  if (!target || typeof document === 'undefined') return false
  if (!isFocusableElement(target, { includeNegativeTabIndex: true })) {
    return false
  }
  target.focus(options)
  return document.activeElement === target
}

export function restoreFocus(
  previous: Element | null | undefined,
  fallback?: HTMLElement | null,
): boolean {
  if (typeof document === 'undefined') return false
  if (previous instanceof HTMLElement && previous.isConnected) {
    if (focusElement(previous)) return true
  }
  if (fallback && fallback.isConnected) {
    return focusElement(fallback)
  }
  return false
}
