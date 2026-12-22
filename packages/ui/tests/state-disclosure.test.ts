// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import {
  PXDisclosure,
  type PXDisclosureController,
} from '../src/state/disclosure'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('useDisclosure and PXDisclosure', () => {
  it('supports uncontrolled defaultOpen, open, close, toggle and ARIA linkage', async () => {
    const onOpenChange = vi.fn()
    let api!: PXDisclosureController

    const wrapper = mount(PXDisclosure, {
      props: {
        id: 'faq-1',
        defaultOpen: false,
        onOpenChange,
      },
      slots: {
        default: (slotApi: PXDisclosureController) => {
          api = slotApi
          return h('div', [
            h('button', slotApi.triggerProps.value, 'Toggle'),
            h('div', slotApi.contentProps.value, 'Details'),
          ])
        },
      },
      attachTo: document.body,
    })

    const trigger = wrapper.find('button')
    const content = wrapper.find('[role="region"]')
    expect(trigger.attributes('id')).toBe('faq-1-trigger')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-controls')).toBe('faq-1-content')
    expect(trigger.attributes('data-state')).toBe('closed')
    expect(content.attributes('id')).toBe('faq-1-content')
    expect(content.attributes('aria-labelledby')).toBe('faq-1-trigger')
    expect(content.attributes('hidden')).toBe('')

    await trigger.trigger('click')
    expect(api.isOpen.value).toBe(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(content.attributes('hidden')).toBeUndefined()

    api.close()
    await nextTick()
    expect(api.isOpen.value).toBe(false)

    api.open()
    await nextTick()
    expect(api.isOpen.value).toBe(true)
    wrapper.unmount()
  })

  it('respects controlled open prop and blocks mutations when disabled', async () => {
    const onOpenChange = vi.fn()
    const wrapper = mount(PXDisclosure, {
      props: { open: false, disabled: true, onOpenChange },
      slots: {
        default: (api: PXDisclosureController) =>
          h('button', api.triggerProps.value, 'Toggle'),
      },
    })

    await wrapper.find('button').trigger('click')
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(wrapper.find('button').attributes('disabled')).toBe('')

    await wrapper.setProps({ disabled: false })
    await wrapper.find('button').trigger('click')
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false')

    await wrapper.setProps({ open: true })
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('avoids double-toggle on native button Enter/Space while toggling non-button triggers', async () => {
    const buttonOpen = vi.fn()
    const btnWrapper = mount(PXDisclosure, {
      props: { onOpenChange: buttonOpen },
      slots: {
        default: (api: PXDisclosureController) =>
          h('button', api.triggerProps.value, 'Native'),
      },
    })
    await btnWrapper.find('button').trigger('keydown', { key: 'Enter' })
    await btnWrapper.find('button').trigger('keydown', { key: ' ' })
    expect(buttonOpen).not.toHaveBeenCalled()
    btnWrapper.unmount()

    const divOpen = vi.fn()
    const divWrapper = mount(PXDisclosure, {
      props: { onOpenChange: divOpen },
      slots: {
        default: (api: PXDisclosureController) =>
          h('div', { role: 'button', ...api.triggerProps.value }, 'Custom'),
      },
    })
    await divWrapper.find('div').trigger('keydown', { key: 'Enter' })
    expect(divOpen).toHaveBeenCalledWith(true)
    await divWrapper.find('div').trigger('keydown', { key: ' ' })
    expect(divOpen).toHaveBeenCalledWith(false)
    divWrapper.unmount()
  })

  it('closes on Escape inside content, focuses trigger, and respects closeOnEscape: false', async () => {
    const wrapper = mount(PXDisclosure, {
      props: { id: 'esc-demo', defaultOpen: true },
      slots: {
        default: (api: PXDisclosureController) =>
          h('div', [
            h('button', api.triggerProps.value, 'Toggle'),
            h('div', api.contentProps.value, [
              h('button', { class: 'inside' }, 'Inside'),
            ]),
          ]),
      },
      attachTo: document.body,
    })

    const inside = wrapper.find('.inside')
    ;(inside.element as HTMLElement).focus()
    await inside.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(wrapper.find('button').element)

    await wrapper.setProps({ closeOnEscape: false })
    await wrapper.find('button').trigger('click')
    await inside.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })
})
