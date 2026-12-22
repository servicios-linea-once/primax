import {
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  type PropType,
} from 'vue'
import { resolvePt } from '../internal/customization'
import { VISUALLY_HIDDEN_STYLE } from './PXVisuallyHidden'

export type PXAnnouncePoliteness = 'polite' | 'assertive'

export interface PXAnnouncerOptions {
  defaultPoliteness?: PXAnnouncePoliteness
  clearDelayMs?: number
}

export interface PXAnnouncerController {
  announce: (message: string, politeness?: PXAnnouncePoliteness) => void
  clear: () => void
  destroy: () => void
  readonly lastMessage: string
}

function applyHiddenStyles(el: HTMLElement) {
  for (const [key, value] of Object.entries(VISUALLY_HIDDEN_STYLE)) {
    if (value !== undefined) {
      el.style[key as keyof CSSStyleDeclaration] = String(value) as never
    }
  }
}

export function createAnnouncer(
  options: PXAnnouncerOptions = {},
): PXAnnouncerController {
  const defaultPoliteness: PXAnnouncePoliteness =
    options.defaultPoliteness ?? 'polite'
  let politeEl: HTMLDivElement | null = null
  let assertiveEl: HTMLDivElement | null = null
  let lastRawMessage = ''
  let useSuffix = false
  let pendingRaf: number | null = null
  let clearTimer: ReturnType<typeof setTimeout> | null = null
  let destroyed = false

  function ensureRegion(politeness: PXAnnouncePoliteness): HTMLDivElement | null {
    if (typeof document === 'undefined' || destroyed) return null
    const existing = politeness === 'assertive' ? assertiveEl : politeEl
    if (existing && existing.isConnected) return existing

    const el = document.createElement('div')
    el.setAttribute('data-px-live', politeness)
    el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status')
    el.setAttribute('aria-live', politeness)
    el.setAttribute('aria-atomic', 'true')
    applyHiddenStyles(el)
    document.body.appendChild(el)

    if (politeness === 'assertive') assertiveEl = el
    else politeEl = el
    return el
  }

  function cancelPending() {
    if (
      pendingRaf !== null &&
      typeof window !== 'undefined' &&
      typeof window.cancelAnimationFrame === 'function'
    ) {
      window.cancelAnimationFrame(pendingRaf)
      pendingRaf = null
    }
    if (clearTimer !== null) {
      clearTimeout(clearTimer)
      clearTimer = null
    }
  }

  function announce(
    message: string,
    politeness: PXAnnouncePoliteness = defaultPoliteness,
  ) {
    if (typeof document === 'undefined' || destroyed) return
    const trimmed = message.trim()
    if (!trimmed) return

    const el = ensureRegion(politeness)
    if (!el) return

    cancelPending()
    const isRepeat = trimmed === lastRawMessage
    useSuffix = isRepeat ? !useSuffix : false
    lastRawMessage = trimmed
    const rendered = useSuffix ? `${trimmed}\u00A0` : trimmed
    el.textContent = ''

    const write = () => {
      pendingRaf = null
      if (destroyed) return
      el.textContent = rendered
      if (options.clearDelayMs && options.clearDelayMs > 0) {
        clearTimer = setTimeout(() => {
          clearTimer = null
          if (!destroyed) el.textContent = ''
        }, options.clearDelayMs)
      }
    }

    if (
      typeof window !== 'undefined' &&
      typeof window.requestAnimationFrame === 'function'
    ) {
      pendingRaf = window.requestAnimationFrame(write)
    } else {
      write()
    }
  }

  function clear() {
    cancelPending()
    if (politeEl) politeEl.textContent = ''
    if (assertiveEl) assertiveEl.textContent = ''
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    cancelPending()
    politeEl?.remove()
    assertiveEl?.remove()
    politeEl = null
    assertiveEl = null
  }

  return {
    announce,
    clear,
    destroy,
    get lastMessage() {
      return lastRawMessage
    },
  }
}

export function useAnnouncer(
  options: PXAnnouncerOptions = {},
): PXAnnouncerController {
  const controller = createAnnouncer(options)
  if (getCurrentInstance()) {
    onBeforeUnmount(() => controller.destroy())
  }
  return controller
}

export const PXLiveRegion = defineComponent({
  name: 'PXLiveRegion',
  inheritAttrs: false,
  props: {
    message: {
      type: String,
      default: '',
    },
    politeness: {
      type: String as PropType<PXAnnouncePoliteness>,
      default: 'polite',
    },
    atomic: {
      type: Boolean,
      default: true,
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const cleanAttrs = resolvePt(attrs, ['role', 'aria-live', 'aria-atomic'])
      const level: PXAnnouncePoliteness =
        props.politeness === 'assertive' ? 'assertive' : 'polite'
      return h(
        'div',
        {
          ...cleanAttrs,
          role: level === 'assertive' ? 'alert' : 'status',
          'aria-live': level,
          'aria-atomic': props.atomic ? 'true' : 'false',
          style: cleanAttrs.style
            ? [VISUALLY_HIDDEN_STYLE, cleanAttrs.style]
            : VISUALLY_HIDDEN_STYLE,
        },
        props.message || slots.default?.(),
      )
    }
  },
})
