// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import {
  normalizeDirection,
  providePXDirection,
  PXDirectionProvider,
  usePXDirection,
} from '../src/a11y/direction'

describe('normalizeDirection', () => {
  it('normalizes valid directions and falls back to ltr', () => {
    expect(normalizeDirection('rtl')).toBe('rtl')
    expect(normalizeDirection(' RTL ')).toBe('rtl')
    expect(normalizeDirection('ltr')).toBe('ltr')
    expect(normalizeDirection('auto')).toBe('ltr')
    expect(normalizeDirection('')).toBe('ltr')
    expect(normalizeDirection(undefined)).toBe('ltr')
  })
})

describe('providePXDirection, usePXDirection and PXDirectionProvider', () => {
  it('defaults to ltr outside provider without warnings and honors explicit override', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(usePXDirection().value).toBe('ltr')
      expect(usePXDirection(() => 'rtl').value).toBe('rtl')
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      warnSpy.mockRestore()
    }
  })

  it('supports inheritance, nested override, and renderless vs applyDir wrapper', () => {
    const Reader = defineComponent({
      props: { override: String },
      setup(props) {
        const dir = usePXDirection(() => props.override)
        return () => h('span', dir.value)
      },
    })

    const App = defineComponent({
      setup() {
        providePXDirection(() => 'ltr')
        return () =>
          h('div', [
            h(Reader),
            h(Reader, { override: 'rtl' }),
            h(
              PXDirectionProvider,
              { dir: 'rtl', applyDir: false },
              { default: () => h(Reader) },
            ),
            h(
              PXDirectionProvider,
              { dir: 'rtl', applyDir: true },
              { default: () => h(Reader) },
            ),
          ])
      },
    })

    const wrapper = mount(App)
    const spans = wrapper.findAll('span')
    expect(spans.map((s) => s.text())).toEqual(['ltr', 'rtl', 'rtl', 'rtl'])
    expect(wrapper.findAll('[dir="rtl"]')).toHaveLength(1)
    wrapper.unmount()

    const tpl = mount({
      components: { PXDirectionProvider },
      template: `
        <PXDirectionProvider dir="rtl">
          <template #default="{ dir }">
            <p class="dir">{{ dir }}</p>
          </template>
        </PXDirectionProvider>
      `,
    })
    expect(tpl.find('.dir').text()).toBe('rtl')
    tpl.unmount()
  })

  it('inherits parent direction when override is empty, auto, or invalid', () => {
    const Reader = defineComponent({
      props: { override: String },
      setup(props) {
        const dir = usePXDirection(() => props.override)
        return () => h('span', dir.value)
      },
    })
    const wrapper = mount(
      defineComponent({
        setup() {
          providePXDirection(() => 'rtl')
          return () =>
            h('div', [
              h(Reader, { override: '' }),
              h(Reader, { override: '   ' }),
              h(Reader, { override: 'auto' }),
              h(Reader, { override: 'invalid' }),
              h(Reader, { override: 'ltr' }),
            ])
        },
      }),
    )
    expect(wrapper.findAll('span').map((s) => s.text())).toEqual([
      'rtl',
      'rtl',
      'rtl',
      'rtl',
      'ltr',
    ])
    wrapper.unmount()
  })
})
