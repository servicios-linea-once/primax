// @vitest-environment jsdom
import { renderToString } from '@vue/server-renderer'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { PXTable } from '../src'

const props = {
  caption: 'Personas',
  rowKey: 'id',
  columns: [
    { key: 'id', label: 'Código', sortable: true },
    { key: 'name', label: 'Nombre', sortable: true },
  ],
  rows: [
    { id: 10, name: 'Bruno' },
    { id: 3, name: 'Ángela' },
    { id: 2, name: 'Carlos' },
  ],
  pageSize: 2,
} as const

describe('PXTable', () => {
  it('selects all pages and tracks partial selection by key across paging and sorting', async () => {
    const wrapper = mount(PXTable, { props: { ...props, selectable: true } })
    const all = wrapper.get('thead input')
    await all.setValue(true)
    expect(wrapper.emitted('update:selected')?.[0]).toEqual([[10, 3, 2]])
    await wrapper.get('nav button:last-child').trigger('click')
    expect(wrapper.get('tbody input').element.checked).toBe(true)
    await wrapper.get('tbody input').setValue(false)
    expect(all.element.indeterminate).toBe(true)
    await wrapper.get('th button').trigger('click')
    expect(wrapper.get('tbody input').element.checked).toBe(false)
    await all.setValue(true)
    await all.setValue(false)
    expect(wrapper.emitted('update:selected')?.at(-1)).toEqual([[]])
    expect(all.element.indeterminate).toBe(false)
  })

  it('respects the parent selection when controlled', async () => {
    const wrapper = mount(PXTable, {
      props: {
        ...props,
        selectable: true,
        selected: [2],
        'onUpdate:selected': () => {},
      },
    })
    expect(wrapper.get('thead input').element.indeterminate).toBe(true)
    await wrapper.get('tbody input').setValue(true)
    expect(wrapper.emitted('update:selected')?.[0]).toEqual([[2, 10]])
    await wrapper.setProps({ selected: [3] })
    expect(
      wrapper.findAll('tbody input').map((input) => input.element.checked),
    ).toEqual([false, true])
  })

  it('sorts the entire dataset before slicing, resetting the page and preserving source order', async () => {
    const wrapper = mount(PXTable, { props })
    const names = () =>
      wrapper.findAll('tbody td:last-child').map((cell) => cell.text())
    expect(names()).toEqual(['Bruno', 'Ángela'])
    await wrapper.get('nav button:last-child').trigger('click')
    expect(names()).toEqual(['Carlos'])
    const [code, name] = wrapper.findAll('th button')
    await code.trigger('click')
    expect(names()).toEqual(['Carlos', 'Ángela'])
    expect(wrapper.get('[aria-sort]').attributes('aria-sort')).toBe('ascending')
    await code.trigger('click')
    expect(names()).toEqual(['Bruno', 'Ángela'])
    expect(wrapper.get('[aria-sort]').attributes('aria-sort')).toBe(
      'descending',
    )
    await name.trigger('click')
    expect(names()).toEqual(['Ángela', 'Bruno'])
    expect(wrapper.findAll('[aria-sort]')).toHaveLength(1)
    expect(props.rows.map((row) => row.id)).toEqual([10, 3, 2])
  })

  it('keeps a valid page after the last row disappears and handles invalid page sizes', async () => {
    const wrapper = mount(PXTable, { props })
    await wrapper.get('nav button:last-child').trigger('click')
    await wrapper.setProps({ rows: props.rows.slice(0, 2) })
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    expect(wrapper.find('nav').exists()).toBe(false)
    await wrapper.setProps({ rows: props.rows, pageSize: 0 })
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
  })

  it('hides stale records and controls while loading or showing an error', async () => {
    const wrapper = mount(PXTable, {
      props: { ...props, selectable: true, loading: true },
    })
    expect(wrapper.get('table').attributes('aria-busy')).toBe('true')
    expect(wrapper.get('[role=status]').text()).toContain('Cargando')
    expect(wrapper.get('td').attributes('colspan')).toBe('3')
    expect(wrapper.find('nav').exists()).toBe(false)
    expect(wrapper.find('tbody input').exists()).toBe(false)
    await wrapper.setProps({ loading: false, error: 'Datos no disponibles' })
    expect(wrapper.get('[role=alert]').text()).toBe('Datos no disponibles')
    expect(wrapper.text()).not.toContain('Bruno')
    await wrapper.setProps({ error: '' })
    expect(wrapper.text()).toContain('Bruno')
  })

  it('renders only the initial page on the server', async () => {
    const html = await renderToString(h(PXTable, props))
    expect(html).toContain('Ángela')
    expect(html).not.toContain('Carlos')
  })

  it('hydrates a partial selection without losing keyboard activation targets', async () => {
    const render = () =>
      h(PXTable, { ...props, selectable: true, selected: [3] })
    const container = document.createElement('div')
    container.innerHTML = await renderToString(createSSRApp({ render }))
    const header = container.querySelector<HTMLInputElement>('thead input')!
    const app = createSSRApp({ render })
    app.mount(container)
    await nextTick()
    expect(container.querySelector('thead input')).toBe(header)
    expect(header.indeterminate).toBe(true)
    expect(container.querySelectorAll('tbody input:checked')).toHaveLength(1)
    app.unmount()
  })
})
