// @vitest-environment jsdom
import { renderToString } from '@vue/server-renderer'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import { PXDialog, PXTable } from '../src'

it('syncs native closure and ignores a delayed close after reopening', async () => {
  const wrapper = mount(PXDialog, {
    props: { title: 'Confirmar', modelValue: false },
  })
  const dialog = wrapper.get('dialog')
  const element = dialog.element
  // jsdom lacks the modal methods. Simulate only the open attribute.
  element.showModal = () => {
    element.open = true
  }
  element.close = () => {
    element.open = false
  }
  await wrapper.setProps({ modelValue: true })
  expect(element.open).toBe(true)
  await dialog.trigger('cancel')
  expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  await wrapper.setProps({ modelValue: false })
  expect(element.open).toBe(false)
  await wrapper.setProps({ modelValue: true })
  await dialog.trigger('close')
  expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  element.close()
  await dialog.trigger('close')
  expect(wrapper.emitted('update:modelValue')).toEqual([[false], [false]])
  wrapper.unmount()
})

it('renders a labelled dialog closed until hydration', async () => {
  const html = await renderToString(
    h(PXDialog, { title: 'Confirmar', modelValue: true }),
  )
  const page = new DOMParser().parseFromString(html, 'text/html')
  const dialog = page.querySelector('dialog')!
  expect(dialog.open).toBe(false)
  expect(
    page.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent,
  ).toBe('Confirmar')
})

it('replaces the empty message with ordered column values and custom cells', async () => {
  const wrapper = mount(PXTable, {
    props: {
      caption: 'Lista',
      rowKey: 'id',
      rows: [],
      columns: [
        { key: 'name', label: 'Nombre' },
        { key: 'id', label: 'Código' },
      ],
    },
    slots: { cell: ({ value }) => String(value).toUpperCase() },
  })
  expect(wrapper.get('caption').text()).toBe('Lista')
  expect(wrapper.get('td').attributes('colspan')).toBe('2')
  expect(wrapper.findAll('th[scope=col]')).toHaveLength(2)
  await wrapper.setProps({ rows: [{ id: 1, name: 'Ana' }] })
  expect(wrapper.findAll('td').map((cell) => cell.text())).toEqual(['ANA', '1'])
})
