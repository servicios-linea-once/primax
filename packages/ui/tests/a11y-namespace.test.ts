// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import {
  providePXNamespace,
  PXNamespaceProvider,
  sanitizeNamespacePrefix,
  usePXNamespace,
} from '../src/a11y/namespace'

describe('sanitizeNamespacePrefix', () => {
  it('sanitizes valid prefixes and falls back to px for empty, numeric, or invalid inputs', () => {
    expect(sanitizeNamespacePrefix('MyApp')).toBe('myapp')
    expect(sanitizeNamespacePrefix('My App/UI_2-kit')).toBe('myappui_2-kit')
    expect(sanitizeNamespacePrefix('')).toBe('px')
    expect(sanitizeNamespacePrefix('   123!!  ')).toBe('px')
    expect(sanitizeNamespacePrefix('-leading')).toBe('px')
    expect(sanitizeNamespacePrefix(undefined)).toBe('px')
  })
})

describe('providePXNamespace, usePXNamespace and PXNamespaceProvider', () => {
  it('provides default px context outside provider without warnings and formats cls/id', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const ctx = usePXNamespace()
      expect(ctx.prefix.value).toBe('px')
      expect(ctx.cls('button')).toBe('px-button')
      expect(ctx.cls('button', 'icon')).toBe('px-button__icon')
      expect(ctx.cls('button', undefined, 'lg')).toBe('px-button--lg')
      expect(ctx.cls('button', 'icon', 'lg')).toBe('px-button__icon--lg')
      expect(ctx.id('dialog-title')).toBe('px-dialog-title')
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      warnSpy.mockRestore()
    }
  })

  it('supports nested overrides and unwrapped compiled Vue template slot props', () => {
    const Reader = defineComponent({
      setup() {
        const ns = usePXNamespace()
        return () =>
          h('span', { class: ns.cls('card', 'title') }, ns.prefix.value)
      },
    })

    const Nested = defineComponent({
      setup() {
        providePXNamespace(() => 'Acme')
        return () =>
          h('div', [
            h(Reader),
            h(
              PXNamespaceProvider,
              { prefix: 'Sub_UI' },
              { default: () => h(Reader) },
            ),
          ])
      },
    })

    const wrapper = mount(Nested)
    const spans = wrapper.findAll('span')
    expect(spans[0]?.text()).toBe('acme')
    expect(spans[0]?.classes()).toContain('acme-card__title')
    expect(spans[1]?.text()).toBe('sub_ui')
    expect(spans[1]?.classes()).toContain('sub_ui-card__title')
    wrapper.unmount()

    const tpl = mount({
      components: { PXNamespaceProvider },
      template: `
        <PXNamespaceProvider prefix="App">
          <template #default="{ namespace }">
            <span class="ns">{{ namespace }}</span>
          </template>
        </PXNamespaceProvider>
      `,
    })
    expect(tpl.find('.ns').text()).toBe('app')
    tpl.unmount()
  })
})
