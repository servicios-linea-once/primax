// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_BREAKPOINTS,
  createMediaMatcher,
  isBreakpointAtLeast,
  resolveBreakpoint,
  resolveResponsiveClasses,
  resolveResponsiveValue,
} from '../src/runtime/responsiveEngine'

describe('responsiveEngine', () => {
  it('resolves Tailwind v4 breakpoints with safe fallbacks for invalid widths', () => {
    expect(DEFAULT_BREAKPOINTS).toEqual({
      base: 0,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      '2xl': 1536,
    })

    expect(resolveBreakpoint(0)).toBe('base')
    expect(resolveBreakpoint(639)).toBe('base')
    expect(resolveBreakpoint(640)).toBe('sm')
    expect(resolveBreakpoint(768)).toBe('md')
    expect(resolveBreakpoint(1024)).toBe('lg')
    expect(resolveBreakpoint(1280)).toBe('xl')
    expect(resolveBreakpoint(1536)).toBe('2xl')
    expect(resolveBreakpoint(2400)).toBe('2xl')
    expect(resolveBreakpoint(Number.NaN)).toBe('base')
    expect(resolveBreakpoint(-10)).toBe('base')
    expect(resolveBreakpoint(Number.POSITIVE_INFINITY)).toBe('base')

    expect(isBreakpointAtLeast('lg', 'md')).toBe(true)
    expect(isBreakpointAtLeast('sm', 'xl')).toBe(false)
    expect(isBreakpointAtLeast('md', 'md')).toBe(true)
  })

  it('cascades responsive values mobile-first preserving falsy values and guards prototype keys in class maps', () => {
    expect(
      resolveResponsiveValue<number | boolean>({ base: 0, lg: false }, 'md'),
    ).toBe(0)
    expect(
      resolveResponsiveValue<number | boolean>({ base: 0, lg: false }, 'xl'),
    ).toBe(false)
    expect(resolveResponsiveValue('', 'lg')).toBe('')
    expect(resolveResponsiveValue({ sm: 'a' }, 'base')).toBeUndefined()

    const map = { sm: 'text-sm px-2', lg: 'text-lg px-4' }
    expect(resolveResponsiveClasses({ base: 'sm', lg: 'lg' }, map, 'sm')).toBe(
      'text-sm px-2 lg:text-lg lg:px-4',
    )
    expect(resolveResponsiveClasses('toString' as 'sm', map, 'sm')).toBe(
      'text-sm px-2',
    )
  })

  it('creates an SSR-safe media matcher without implicitly touching window', () => {
    const ssrMatcher = createMediaMatcher('(min-width: 768px)')
    expect(ssrMatcher.matches()).toBe(false)
    const unsubSsr = ssrMatcher.subscribe(() => {})
    expect(() => unsubSsr()).not.toThrow()
    expect(() => ssrMatcher.dispose()).not.toThrow()

    let changeCb: ((e: { matches: boolean }) => void) | null = null
    const removeSpy = vi.fn()
    const mql = {
      matches: false,
      addEventListener: vi.fn(
        (_type: 'change', cb: (e: { matches: boolean }) => void) => {
          changeCb = cb
        },
      ),
      removeEventListener: removeSpy,
    }
    const matcher = createMediaMatcher('(min-width: 768px)', {
      matchMedia: () => mql,
    })
    const seen: boolean[] = []
    const unsub = matcher.subscribe((m) => seen.push(m))
    expect(matcher.matches()).toBe(false)
    changeCb!({ matches: true })
    expect(seen).toEqual([true])
    unsub()
    expect(removeSpy).toHaveBeenCalledTimes(1)
  })
})
