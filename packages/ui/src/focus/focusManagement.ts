export interface PXFocusableOptions {
  includeNegativeTabIndex?: boolean
}

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  'iframe',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(', ')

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

function isHiddenInTree(el: HTMLElement): boolean {
  if (el.closest('[inert], [hidden], [aria-hidden="true"]')) return true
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

function matchesFocusableKind(el: HTMLElement): boolean {
  if (el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'hidden') {
    return false
  }
  const ce = el.getAttribute('contenteditable')
  if (ce === 'false') return false
  try {
    return el.matches(FOCUSABLE_SELECTOR)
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
  if (!matchesFocusableKind(el)) return false
  if (isDisabledControl(el)) return false
  if (isHiddenInTree(el)) return false

  const rawTabIndex = el.getAttribute('tabindex')
  if (rawTabIndex !== null) {
    const parsed = Number.parseInt(rawTabIndex, 10)
    if (
      !Number.isNaN(parsed) &&
      parsed < 0 &&
      !options?.includeNegativeTabIndex
    ) {
      return false
    }
  }
  return true
}

export function getFocusableElements(
  container: ParentNode | null | undefined,
  options?: PXFocusableOptions,
): HTMLElement[] {
  if (!container || typeof HTMLElement === 'undefined') return []
  const candidates = container.querySelectorAll(FOCUSABLE_SELECTOR)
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
