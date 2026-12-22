// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import {
  createAnnouncer,
  PXLiveRegion,
  useAnnouncer,
} from '../src/a11y/announcer'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('createAnnouncer', () => {
  it('lazily creates polite and assertive live regions and re-announces identical messages', () => {
    const rafCallbacks: FrameRequestCallback[] = []
    const origRaf = window.requestAnimationFrame
    const origCancelRaf = window.cancelAnimationFrame
    window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })
    window.cancelAnimationFrame = vi.fn()

    try {
      const ann = createAnnouncer()
      expect(document.querySelectorAll('[data-px-live]')).toHaveLength(0)

      ann.announce('Guardado')
      const polite = document.querySelector('[data-px-live="polite"]')!
      expect(polite.getAttribute('role')).toBe('status')
      expect(polite.getAttribute('aria-live')).toBe('polite')
      expect(polite.getAttribute('aria-atomic')).toBe('true')
      expect((polite as HTMLElement).style.position).toBe('absolute')
      expect(polite.textContent).toBe('')

      rafCallbacks.shift()?.(0)
      expect(polite.textContent).toBe('Guardado')
      expect(ann.lastMessage).toBe('Guardado')

      // Repeat identical message -> clears then writes again
      ann.announce('Guardado')
      expect(polite.textContent).toBe('')
      rafCallbacks.shift()?.(16)
      expect(polite.textContent).toBe('Guardado\u00A0')

      // Assertive region
      ann.announce('Error fatal', 'assertive')
      const assertive = document.querySelector('[data-px-live="assertive"]')!
      expect(assertive.getAttribute('role')).toBe('alert')
      expect(assertive.getAttribute('aria-live')).toBe('assertive')
      rafCallbacks.shift()?.(32)
      expect(assertive.textContent).toBe('Error fatal')

      ann.clear()
      expect(polite.textContent).toBe('')
      expect(assertive.textContent).toBe('')

      // Pending RAF canceled on destroy and DOM nodes removed
      ann.announce('Pendiente')
      ann.destroy()
      expect(window.cancelAnimationFrame).toHaveBeenCalled()
      expect(document.querySelectorAll('[data-px-live]')).toHaveLength(0)
    } finally {
      window.requestAnimationFrame = origRaf
      window.cancelAnimationFrame = origCancelRaf
    }
  })

  it('falls back synchronously when requestAnimationFrame is unavailable and ignores empty messages', () => {
    const origRaf = window.requestAnimationFrame
    // @ts-expect-error simulating missing RAF
    window.requestAnimationFrame = undefined
    try {
      const ann = createAnnouncer()
      ann.announce('   ')
      expect(document.querySelectorAll('[data-px-live]')).toHaveLength(0)

      ann.announce('Listo')
      const polite = document.querySelector('[data-px-live="polite"]')!
      expect(polite.textContent).toBe('Listo')

      ann.announce('Listo')
      expect(polite.textContent).toBe('Listo\u00A0')

      ann.destroy()
      expect(document.querySelectorAll('[data-px-live]')).toHaveLength(0)
    } finally {
      window.requestAnimationFrame = origRaf
    }
  })

  it('keeps polite and assertive RAF, timers, and repeat tracking independent', () => {
    vi.useFakeTimers()
    const rafCallbacks: FrameRequestCallback[] = []
    const origRaf = window.requestAnimationFrame
    const origCancelRaf = window.cancelAnimationFrame
    window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })
    window.cancelAnimationFrame = vi.fn()

    try {
      const ann = createAnnouncer({ clearDelayMs: 100 })
      ann.announce('Guardado', 'polite')
      ann.announce('Error critico', 'assertive')
      expect(rafCallbacks).toHaveLength(2)

      while (rafCallbacks.length) rafCallbacks.shift()?.(0)
      const polite = document.querySelector('[data-px-live="polite"]')!
      const assertive = document.querySelector('[data-px-live="assertive"]')!
      expect(polite.textContent).toBe('Guardado')
      expect(assertive.textContent).toBe('Error critico')

      // Same text on assertive right after polite must NOT append NBSP on first assertive write
      ann.announce('Listo', 'polite')
      ann.announce('Listo', 'assertive')
      while (rafCallbacks.length) rafCallbacks.shift()?.(16)
      expect(polite.textContent).toBe('Listo')
      expect(assertive.textContent).toBe('Listo')

      vi.advanceTimersByTime(100)
      expect(polite.textContent).toBe('')
      expect(assertive.textContent).toBe('')

      ann.destroy()
    } finally {
      window.requestAnimationFrame = origRaf
      window.cancelAnimationFrame = origCancelRaf
      vi.useRealTimers()
    }
  })
})

describe('useAnnouncer and PXLiveRegion', () => {
  it('cleans up live regions on unmount in useAnnouncer without warnings outside setup', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const outside = useAnnouncer()
      outside.destroy()
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      warnSpy.mockRestore()
    }

    const wrapper = mount(
      defineComponent({
        setup() {
          const ann = useAnnouncer()
          ann.announce('Hola')
          return () => h('div', 'ok')
        },
      }),
    )
    expect(document.querySelectorAll('[data-px-live="polite"]')).toHaveLength(1)
    wrapper.unmount()
    expect(document.querySelectorAll('[data-px-live]')).toHaveLength(0)
  })

  it('renders PXLiveRegion with role, aria-live, aria-atomic, inline styles and resolvePt sanitization', () => {
    const wrapper = mount(PXLiveRegion, {
      props: { message: '3 filas', politeness: 'assertive', atomic: false },
      attrs: {
        innerHTML: '<b>xss</b>',
        onclick: 'alert(1)',
      },
    })
    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.attributes('aria-live')).toBe('assertive')
    expect(wrapper.attributes('aria-atomic')).toBe('false')
    expect(wrapper.attributes('onclick')).toBeUndefined()
    expect((wrapper.element as HTMLElement).style.position).toBe('absolute')
    expect(wrapper.text()).toBe('3 filas')
    wrapper.unmount()
  })
})
