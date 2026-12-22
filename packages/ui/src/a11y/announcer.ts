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
  Object.assign(el.style, VISUALLY_HIDDEN_STYLE)
}

interface RegionState {
  el: HTMLDivElement | null
  lastRawMessage: string
  useSuffix: boolean
  pendingRaf: number | null
  clearTimer: ReturnType<typeof setTimeout> | null
}

function createRegionState(): RegionState {
  return {
    el: null,
    lastRawMessage: '',
    useSuffix: false,
    pendingRaf: null,
    clearTimer: null,
  }
}

function cancelRegionPending(state: RegionState) {
  if (
    state.pendingRaf !== null &&
    typeof window !== 'undefined' &&
    typeof window.cancelAnimationFrame === 'function'
  ) {
    window.cancelAnimationFrame(state.pendingRaf)
    state.pendingRaf = null
  }
  if (state.clearTimer !== null) {
    clearTimeout(state.clearTimer)
    state.clearTimer = null
  }
}

export function createAnnouncer(
  options: PXAnnouncerOptions = {},
): PXAnnouncerController {
  const defaultPoliteness: PXAnnouncePoliteness =
    options.defaultPoliteness === 'assertive' ? 'assertive' : 'polite'
  const regions: Record<PXAnnouncePoliteness, RegionState> = {
    polite: createRegionState(),
    assertive: createRegionState(),
  }
  let latestMessage = ''
  let destroyed = false

  function ensureRegion(
    politeness: PXAnnouncePoliteness,
  ): { el: HTMLDivElement; state: RegionState } | null {
    if (typeof document === 'undefined' || !document.body || destroyed) {
      return null
    }
    const state = regions[politeness]
    if (state.el && state.el.isConnected) return { el: state.el, state }
    if (state.el) cancelRegionPending(state)

    const el = document.createElement('div')
    el.setAttribute('data-px-live', politeness)
    el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status')
    el.setAttribute('aria-live', politeness)
    el.setAttribute('aria-atomic', 'true')
    applyHiddenStyles(el)
    document.body.appendChild(el)
    state.el = el
    return { el, state }
  }

  function announce(
    message: string,
    politeness: PXAnnouncePoliteness = defaultPoliteness,
  ) {
    if (typeof document === 'undefined' || destroyed) return
    const trimmed = message.trim()
    if (!trimmed) return

    const level: PXAnnouncePoliteness =
      politeness === 'assertive' ? 'assertive' : 'polite'
    const resolved = ensureRegion(level)
    if (!resolved) return
    const { el, state } = resolved

    cancelRegionPending(state)
    const isRepeat = trimmed === state.lastRawMessage
    state.useSuffix = isRepeat ? !state.useSuffix : false
    state.lastRawMessage = trimmed
    latestMessage = trimmed
    const rendered = state.useSuffix ? `${trimmed}\u00A0` : trimmed
    el.textContent = ''

    const write = () => {
      state.pendingRaf = null
      if (destroyed || state.el !== el) return
      el.textContent = rendered
      if (options.clearDelayMs && options.clearDelayMs > 0) {
        state.clearTimer = setTimeout(() => {
          state.clearTimer = null
          if (!destroyed && state.el === el) el.textContent = ''
        }, options.clearDelayMs)
      }
    }

    if (
      typeof window !== 'undefined' &&
      typeof window.requestAnimationFrame === 'function'
    ) {
      state.pendingRaf = window.requestAnimationFrame(write)
    } else {
      write()
    }
  }

  function clear() {
    for (const state of [regions.polite, regions.assertive]) {
      cancelRegionPending(state)
      if (state.el) state.el.textContent = ''
      state.lastRawMessage = ''
      state.useSuffix = false
    }
    latestMessage = ''
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    for (const state of [regions.polite, regions.assertive]) {
      cancelRegionPending(state)
      state.el?.remove()
      state.el = null
      state.lastRawMessage = ''
      state.useSuffix = false
    }
    latestMessage = ''
  }

  return {
    announce,
    clear,
    destroy,
    get lastMessage() {
      return latestMessage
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
