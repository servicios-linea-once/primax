// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { PXButton, PXDialog, PXInput, PXTable } from '../src'

function service() {
  const runs: {
    el: HTMLElement
    effect: string
    enter: boolean
    done: () => void
    cancel: () => void
  }[] = []
  const run = (
    el: HTMLElement,
    effect: string,
    enter: boolean,
    done: () => void,
  ) => {
    const cancel = vi.fn(done)
    runs.push({ el, effect, enter, done, cancel })
    return { cancel, finish: done }
  }
  return {
    runs,
    global: {
      provide: {
        [Symbol.for('primaxui.motion.v1')]: { run, setReduced: vi.fn() },
      },
    },
  }
}

it('responds to activation while preserving disabled and link semantics', async () => {
  const { global, runs } = service()
  const wrapper = mount(PXButton, { global, props: { disabled: true } })
  await wrapper.trigger('click')
  expect(runs).toHaveLength(0)
  await wrapper.setProps({ disabled: false, href: '#here' })
  await wrapper.trigger('click')
  expect(wrapper.attributes('href')).toBe('#here')
  expect(runs[0]).toMatchObject({ effect: 'scale', enter: false })
  wrapper.unmount()
  expect(runs[0].cancel).toHaveBeenCalledOnce()
})

it('fades the actual alert and removes it immediately after correction', async () => {
  const { global, runs } = service()
  const field = mount(PXInput, {
    global,
    props: { label: 'Nombre', modelValue: '' },
  })
  await field.setProps({ error: 'Falta el nombre' })
  expect(runs[0]?.el).toBe(field.get('[role=alert]').element)
  expect(runs[0].effect).toBe('fade')
  await field.setProps({ error: '' })
  expect(field.find('[role=alert]').exists()).toBe(false)
  expect(runs[0].cancel).toHaveBeenCalledOnce()
})

it('animates only inserted row IDs, never the initial render, replacement or pagination', async () => {
  const { global, runs } = service()
  const rows = [{ id: 1 }, { id: 2 }]
  const table = mount(PXTable, {
    global,
    props: {
      caption: 'IDs',
      columns: [{ key: 'id', label: 'ID' }],
      rowKey: 'id',
      rows,
      pageSize: 1,
    },
  })
  await table.setProps({ rows: rows.map((row) => ({ ...row })) })
  await table.get('nav button:last-child').trigger('click')
  const fades = () => runs.filter((run) => run.effect === 'fade')
  expect(fades()).toHaveLength(0)
  await table.setProps({ rows: [{ id: 1 }, { id: 3 }] })
  expect(fades()[0]?.el).toBe(table.get('tbody tr').element)
  table.unmount()
  expect(fades()[0].cancel).toHaveBeenCalledOnce()
})

it('cancels entry on Escape and ignores an old completion after reopening', async () => {
  const { global, runs } = service()
  const wrapper = mount(PXDialog, {
    global,
    props: { modelValue: false, title: 'Test' },
    attachTo: document.body,
  })
  const dialog = wrapper.get('dialog').element
  dialog.showModal = () => {
    dialog.open = true
    dialog.querySelector('button')?.focus()
  }
  dialog.close = vi.fn(() => {
    dialog.open = false
  })
  await wrapper.setProps({ modelValue: true })
  await wrapper.get('dialog').trigger('cancel')
  expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  await wrapper.setProps({ modelValue: false })
  expect(runs[0]?.cancel).toHaveBeenCalledOnce()
  expect(dialog.open).toBe(false)
  expect(dialog.hasAttribute('inert')).toBe(true)
  await wrapper.setProps({ modelValue: true })
  expect(dialog.hasAttribute('inert')).toBe(false)
  runs[1].done()
  expect(dialog.open).toBe(true)
  expect(dialog.contains(document.activeElement)).toBe(true)
  expect(dialog.close).toHaveBeenCalledOnce()
  await wrapper.setProps({ modelValue: false })
  runs[3].done()
  runs[3].done()
  expect(dialog.close).toHaveBeenCalledTimes(2)
  await wrapper.setProps({ modelValue: true })
  wrapper.unmount()
  expect(runs[4].cancel).toHaveBeenCalledOnce()
  expect(dialog.close).toHaveBeenCalledTimes(3)
})
