// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createLocaleEngine } from '../src/utils/localeEngine'

describe('createLocaleEngine', () => {
  it('resolves messages with fallback, interpolates own params safely, and blocks prototype keys', () => {
    const engine = createLocaleEngine({
      locale: 'es-PE',
      fallbackLocale: 'en',
      messages: {
        'es-PE': {
          greeting: 'Hola {name}',
        },
        en: {
          greeting: 'Hello {name}',
          close: 'Close',
        },
      },
    })

    expect(engine.getLocale()).toBe('es-PE')
    expect(engine.t('greeting', { name: 'Ana' })).toBe('Hola Ana')
    expect(engine.t('close')).toBe('Close') // fallback locale
    expect(engine.t('missing.key')).toBe('missing.key')

    // Prototype keys are ignored during lookup, interpolation, and registration
    expect(engine.t('toString')).toBe('toString')
    expect(engine.t('greeting', { name: 'Ana' })).toBe('Hola Ana')
    expect(
      createLocaleEngine({
        locale: 'es',
        messages: { es: { test: '{constructor}' } },
      }).t('test', { constructor: 'bad' }),
    ).toBe('{constructor}')

    const evil = JSON.parse('{"__proto__":{"polluted":"yes"},"ok":"Listo"}')
    engine.registerMessages('es-PE', evil)
    expect(engine.t('ok')).toBe('Listo')
    expect(({} as { polluted?: string }).polluted).toBeUndefined()

    engine.registerMessages('__proto__', { bad: '1' })
    engine.setLocale('   ')
    expect(engine.getLocale()).toBe('es-PE')
    engine.setLocale('en')
    expect(engine.getLocale()).toBe('en')
    expect(engine.t('greeting', { name: 'Leo' })).toBe('Hello Leo')
  })

  it('formats numbers, currencies, dates, and compares strings with safe fallbacks for invalid Intl args', () => {
    const engine = createLocaleEngine({ locale: 'en-US' })
    expect(engine.formatNumber(1234.5)).toContain('1,234.5')
    expect(engine.formatCurrency(99.5, 'USD')).toContain('99.50')
    expect(
      engine.formatDate(new Date(Date.UTC(2026, 0, 15)), { timeZone: 'UTC' }),
    ).toContain('2026')
    expect(engine.compareStrings('a', 'b')).toBeLessThan(0)

    // Invalid currency/locale/date must not throw
    expect(engine.formatCurrency(42, 'NOT_A_CODE')).toBe('42')
    expect(() => engine.formatDate(new Date(NaN))).not.toThrow()
    expect(engine.formatDate(new Date(NaN))).toBe('Invalid Date')
    const bad = createLocaleEngine({ locale: 'invalid_locale_tag___' })
    expect(bad.formatNumber(10.5)).toBe('10.5')
    expect(() => bad.formatDate(new Date(Date.UTC(2026, 0, 1)))).not.toThrow()
    expect(bad.compareStrings('a', 'b')).toBeLessThan(0)
  })
})
