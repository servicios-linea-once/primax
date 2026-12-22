// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { renderToString } from '@vue/server-renderer'
import { h } from 'vue'
import PXInput from '../src/components/input/PXInput.vue'

describe('PXInput', () => {
  it('links the label, keeps external hints and clears resolved errors', async () => {
    const wrapper = mount(PXInput, {
      props: { label: 'Nombre', modelValue: '', error: 'Escribe tu nombre' },
      attrs: { 'aria-describedby': 'hint', name: 'name' },
    })
    const field = wrapper.get('input')
    expect(wrapper.get('label').attributes('for')).toBe(field.element.id)
    expect(field.attributes('name')).toBe('name')
    expect(field.attributes('aria-invalid')).toBe('true')
    expect(field.attributes('aria-describedby')).toBe(
      'hint ' + wrapper.get('[role=alert]').attributes('id'),
    )
    await field.setValue('Ana')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Ana']])
    await wrapper.setProps({ error: '' })
    expect(field.attributes('aria-describedby')).toBe('hint')
    expect(field.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
  })

  it('preserves explicit IDs and disabled state on the server', async () => {
    const html = await renderToString(
      h(PXInput, {
        label: 'Nombre',
        modelValue: 'Ana',
        id: 'name',
        disabled: true,
      }),
    )
    const page = new DOMParser().parseFromString(html, 'text/html')
    const input = page.querySelector<HTMLInputElement>('#name')
    expect(input?.disabled).toBe(true)
    expect(input?.value).toBe('Ana')
    expect(input?.labels?.[0].textContent).toBe('Nombre')
  })
})
