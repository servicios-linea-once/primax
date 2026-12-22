// @vitest-environment jsdom
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CORE_CONFIG,
  createPrimaxConfig,
  cx,
  deepMerge,
  isPlainObject,
  isUnsafeKey,
  providePrimaxConfig,
  usePrimaxConfig,
} from '../src/core/core'

describe('core helpers and config', () => {
  it('identifies plain objects and unsafe prototype keys', () => {
    expect(isUnsafeKey('__proto__')).toBe(true)
    expect(isUnsafeKey('constructor')).toBe(true)
    expect(isUnsafeKey('prototype')).toBe(true)
    expect(isUnsafeKey('primary')).toBe(false)

    expect(isPlainObject({})).toBe(true)
    expect(isPlainObject(Object.create(null))).toBe(true)
    expect(isPlainObject([])).toBe(false)
    expect(isPlainObject(null)).toBe(false)
    expect(isPlainObject(new Date())).toBe(false)
  })

  it('deepMerge merges immutably, skips undefined, and blocks prototype pollution', () => {
    const base = { a: 1, nested: { x: 1, y: 2 } }
    const malicious = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"constructor":{"bad":1},"nested":{"y":9,"z":3},"a":null}',
    ) as Record<string, unknown>

    const merged = deepMerge(base, {
      ...malicious,
      nested: { y: 9, z: 3, x: undefined },
    } as Partial<typeof base>)

    expect(merged).toEqual({
      a: null,
      nested: { x: 1, y: 9, z: 3 },
    })
    const overrideExtra = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"x":1}',
    ) as Record<string, unknown>
    const withNewObj = deepMerge(base, { extra: overrideExtra })
    overrideExtra.x = 99
    expect((withNewObj as Record<string, unknown>).extra).toEqual({ x: 1 })
    expect(
      Object.hasOwn(
        (withNewObj as Record<string, unknown>).extra as object,
        '__proto__',
      ),
    ).toBe(false)
    expect(({} as { polluted?: string }).polluted).toBeUndefined()
  })

  it('createPrimaxConfig normalizes invalid values and supports provide/inject', () => {
    expect(DEFAULT_CORE_CONFIG).toEqual({
      prefix: 'px',
      locale: 'es',
      dir: 'ltr',
      theme: 'system',
      contrast: 'normal',
      density: 'default',
    })

    const cfg = createPrimaxConfig({
      prefix: '  MyApp  ',
      locale: '   ',
      dir: 'auto' as 'ltr',
      theme: 'neon' as 'dark',
      contrast: 'ultra' as 'high',
      density: 'tiny' as 'compact',
    })
    expect(cfg).toEqual({
      prefix: 'MyApp',
      locale: 'es',
      dir: 'ltr',
      theme: 'system',
      contrast: 'normal',
      density: 'default',
    })
    expect(Object.isFrozen(cfg)).toBe(true)

    const valid = createPrimaxConfig({
      prefix: 'acme',
      locale: 'en',
      dir: 'rtl',
      theme: 'dark',
      contrast: 'high',
      density: 'compact',
    })

    let received!: ReturnType<typeof usePrimaxConfig>
    const Child = defineComponent({
      setup() {
        received = usePrimaxConfig()
        return () => h('div')
      },
    })
    const Parent = defineComponent({
      setup() {
        providePrimaxConfig(valid)
        return () => h(Child)
      },
    })
    mount(Parent)
    expect(received).toBe(valid)
  })

  it('cx combines strings, nested arrays, and boolean maps', () => {
    expect(
      cx('px-btn', ['px-md', false, null, undefined, 0, ['', ['nested']]], {
        active: true,
        disabled: false,
      }),
    ).toBe('px-btn px-md nested active')
  })
})
