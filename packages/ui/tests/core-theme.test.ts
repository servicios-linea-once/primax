// @vitest-environment jsdom
import { effectScope } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createThemeEngine, useThemeEngine } from '../src/core/themeEngine'

function mockMatchMedia(initialDark: boolean) {
  let matches = initialDark
  const listeners = new Set<(ev: MediaQueryListEvent) => void>()
  const addEventListener = vi.fn(
    (_type: string, cb: (ev: MediaQueryListEvent) => void) => {
      listeners.add(cb)
    },
  )
  const removeEventListener = vi.fn(
    (_type: string, cb: (ev: MediaQueryListEvent) => void) => {
      listeners.delete(cb)
    },
  )
  const mql = {
    get matches() {
      return matches
    },
    media: '(prefers-color-scheme: dark)',
    addEventListener,
    removeEventListener,
  }
  const orig = window.matchMedia
  window.matchMedia = vi.fn(() => mql as unknown as MediaQueryList)
  return {
    setDark(next: boolean) {
      matches = next
      for (const cb of [...listeners]) {
        cb({ matches: next } as MediaQueryListEvent)
      }
    },
    addEventListener,
    removeEventListener,
    restore() {
      window.matchMedia = orig
    },
  }
}

afterEach(() => {
  document.documentElement.removeAttribute('data-px-theme')
  document.documentElement.removeAttribute('data-px-contrast')
  document.documentElement.removeAttribute('data-px-density')
  document.documentElement.classList.remove('light', 'dark')
})

describe('createThemeEngine / useThemeEngine', () => {
  it('resolves system mode via matchMedia, reacts to changes, and cleans up on stop()', () => {
    const media = mockMatchMedia(true)
    try {
      const target = document.createElement('div')
      const engine = createThemeEngine({
        mode: 'system',
        target,
        syncClasses: true,
      })

      expect(engine.mode.value).toBe('system')
      expect(engine.resolved.value).toBe('dark')
      expect(target.getAttribute('data-px-theme')).toBe('dark')
      expect(target.classList.contains('dark')).toBe(true)

      media.setDark(false)
      expect(engine.resolved.value).toBe('light')
      expect(target.getAttribute('data-px-theme')).toBe('light')
      expect(target.classList.contains('light')).toBe(true)
      expect(target.classList.contains('dark')).toBe(false)

      engine.toggleMode()
      expect(engine.mode.value).toBe('dark')
      expect(engine.resolved.value).toBe('dark')

      engine.setContrast('high')
      engine.setDensity('compact')
      expect(target.getAttribute('data-px-contrast')).toBe('high')
      expect(target.getAttribute('data-px-density')).toBe('compact')

      // Invalid values are ignored
      engine.setMode('invalid' as 'dark')
      engine.setContrast('invalid' as 'high')
      engine.setDensity('invalid' as 'dense')
      expect(engine.mode.value).toBe('dark')
      expect(engine.contrast.value).toBe('high')
      expect(engine.density.value).toBe('compact')

      engine.stop()
      expect(media.removeEventListener).toHaveBeenCalledTimes(1)
    } finally {
      media.restore()
    }
  })

  it('auto-stops listeners when effectScope disposes and applies to custom elements', () => {
    const media = mockMatchMedia(false)
    try {
      const scope = effectScope()
      const engine = scope.run(() =>
        useThemeEngine({
          mode: 'system',
          contrast: 'normal',
          density: 'spacious',
        }),
      )!
      const other = document.createElement('section')
      engine.apply(other)
      expect(other.getAttribute('data-px-theme')).toBe('light')
      expect(other.getAttribute('data-px-density')).toBe('spacious')

      scope.stop()
      expect(media.removeEventListener).toHaveBeenCalledTimes(1)
    } finally {
      media.restore()
    }
  })
})
