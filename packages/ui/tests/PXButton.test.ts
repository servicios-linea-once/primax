// @vitest-environment jsdom

import { renderToString } from '@vue/server-renderer'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import PXButton from '../src/components/button/PXButton.vue'

describe('PXButton', () => {
  it.each([
    'solid',
    'outline',
    'soft',
    'subtle',
    'ghost',
    'link',
    'gradient',
  ] as const)(
    'keeps %s actions native for every semantic color',
    async (variant) => {
      const wrapper = mount(PXButton, {
        props: { variant },
        slots: { default: 'Acción' },
      })
      for (const color of [
        'primary',
        'neutral',
        'secondary',
        'success',
        'info',
        'warning',
        'error',
      ] as const) {
        await wrapper.setProps({ color })
        expect(wrapper.element.tagName).toBe('BUTTON')
        expect(wrapper.attributes('type')).toBe('button')
        expect(wrapper.classes()).toContain('px-button-' + variant)
        expect(wrapper.classes()).toContain('px-color-' + color)
        expect(wrapper.text()).toBe('Acción')
      }
    },
  )

  it('switches from action to native link and back without submitting', async () => {
    const wrapper = mount(PXButton, {
      props: { variant: 'link' },
      attrs: { target: '_self' },
    })
    expect(wrapper.element.tagName).toBe('BUTTON')
    await wrapper.setProps({ href: '#lista' })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('#lista')
    expect(wrapper.attributes('target')).toBe('_self')
    expect(wrapper.attributes('type')).toBeUndefined()
    await wrapper.setProps({ href: undefined })
    expect(wrapper.element.tagName).toBe('BUTTON')
  })

  it.each(['disabled', 'loading'] as const)(
    'blocks navigation and activation while %s',
    async (state) => {
      const click = vi.fn((event: Event) => event.preventDefault())
      const wrapper = mount(PXButton, {
        props: { href: '/cuenta', [state]: true },
        attrs: { onClick: click },
      })
      expect(wrapper.attributes('aria-disabled')).toBe('true')
      expect(wrapper.attributes('href')).toBeUndefined()
      expect(wrapper.attributes('tabindex')).toBe('-1')
      wrapper.element.click()
      expect(click).not.toHaveBeenCalled()
      await wrapper.setProps({ [state]: false })
      expect(wrapper.attributes('href')).toBe('/cuenta')
      wrapper.element.click()
      expect(click).toHaveBeenCalledOnce()
    },
  )

  it('renders only supported destinations in server HTML', async () => {
    const html = await renderToString(
      h(PXButton, { href: 'https://example.org', color: 'info' }, () => 'Ver'),
    )
    expect(html).toContain('<a ')
    expect(html).toContain('href="https://example.org"')
    const unsupported = await renderToString(
      h(PXButton, { href: 'unsupported:demo' }),
    )
    expect(unsupported).not.toContain('href=')
    expect(unsupported).toContain('aria-disabled="true"')
  })

  it('does not submit a form unless explicitly configured to submit', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const wrapper = mount(
      {
        render: () =>
          h('form', { onSubmit: submit }, [
            h(PXButton, {}, () => 'Vista previa'),
            h(PXButton, { type: 'submit' }, () => 'Guardar'),
          ]),
      },
      { attachTo: document.body },
    )
    const [preview, save] = wrapper.findAll('button')

    preview.element.click()
    expect(submit).not.toHaveBeenCalled()

    save.element.click()
    expect(submit).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('blocks native activation while disabled or loading and keeps its label', async () => {
    const click = vi.fn()
    const wrapper = mount(PXButton, {
      attrs: { onClick: click },
      props: { disabled: true },
      slots: { default: 'Guardar' },
    })

    expect(wrapper.element.disabled).toBe(true)
    wrapper.element.click()
    expect(click).not.toHaveBeenCalled()

    await wrapper.setProps({ disabled: false, loading: true })
    expect(wrapper.element.disabled).toBe(true)
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.text()).toBe('Guardar')
    wrapper.element.click()
    expect(click).not.toHaveBeenCalled()

    await wrapper.setProps({ loading: false })
    expect(wrapper.attributes('aria-busy')).toBeUndefined()
    wrapper.element.click()
    expect(click).toHaveBeenCalledOnce()
  })

  it('renders a native button with the selected variant on the server', async () => {
    const app = createSSRApp({
      render: () => h(PXButton, { variant: 'outline' }, () => 'Cancelar'),
    })

    const html = await renderToString(app)

    expect(html).toContain('<button type="button"')
    expect(html).toContain('border-(--px-border)')
    const page = new DOMParser().parseFromString(html, 'text/html')
    expect(page.querySelector('button')?.textContent).toBe('Cancelar')
  })
})
