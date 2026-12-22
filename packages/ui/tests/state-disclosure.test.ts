// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import {
  PXDisclosure,
  type PXDisclosureSlotProps,
} from '../src/state/disclosure'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('useDisclosure and PXDisclosure', () => {
  it('supports uncontrolled defaultOpen, open, close, toggle and ARIA linkage', async () => {
    const onOpenChange = vi.fn()
    let api!: PXDisclosureSlotProps

    const wrapper = mount(PXDisclosure, {
      props: {
        id: 'faq-1',
        defaultOpen: false,
        onOpenChange,
      },
      slots: {
        default: (slotApi: PXDisclosureSlotProps) => {
          api = slotApi
          return h('div', [
            h('button', slotApi.triggerProps, 'Toggle'),
            h('div', slotApi.contentProps, 'Details'),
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
    expect(api.isOpen).toBe(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(content.attributes('hidden')).toBeUndefined()

    api.close()
    await nextTick()
    expect(api.isOpen).toBe(false)

    api.open()
    await nextTick()
    expect(api.isOpen).toBe(true)
    wrapper.unmount()
  })

  it('respects controlled open prop and blocks mutations when disabled', async () => {
    const onOpenChange = vi.fn()
    const wrapper = mount(PXDisclosure, {
      props: { open: false, disabled: true, onOpenChange },
      slots: {
        default: (api: PXDisclosureSlotProps) =>
          h('button', api.triggerProps, 'Toggle'),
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
        default: (api: PXDisclosureSlotProps) =>
          h('button', api.triggerProps, 'Native'),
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
        default: (api: PXDisclosureSlotProps) =>
          h('div', { role: 'button', ...api.triggerProps }, 'Custom'),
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
        default: (api: PXDisclosureSlotProps) =>
          h('div', [
            h('button', api.triggerProps, 'Toggle'),
            h('div', api.contentProps, [
              h('button', { class: 'inside' }, 'Inside'),
            ]),
          ]),
      },
      attachTo: document.body,
    })

    const inside = wrapper.find('.inside')
    ;(inside.element as HTMLElement).focus()
    await inside.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(wrapper.find('button').element)

    await wrapper.setProps({ closeOnEscape: false })
    await wrapper.find('button').trigger('click')
    await inside.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('unwraps slot props for compiled Vue templates (v-bind without __v_isref)', async () => {
    const wrapper = mount({
      components: { PXDisclosure },
      template: `
        <PXDisclosure id="tpl-disc" :default-open="false">
          <template #default="{ triggerProps, contentProps, isOpen }">
            <div>
              <button v-bind="triggerProps">Toggle {{ isOpen }}</button>
              <div v-bind="contentProps">Panel</div>
            </div>
          </template>
        </PXDisclosure>
      `,
    })

    const button = wrapper.find('button')
    const panel = wrapper.find('[role="region"]')
    expect(button.attributes('__v_isref')).toBeUndefined()
    expect(button.attributes('id')).toBe('tpl-disc-trigger')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(button.attributes('aria-controls')).toBe('tpl-disc-content')
    expect(panel.attributes('id')).toBe('tpl-disc-content')
    expect(panel.attributes('hidden')).toBe('')

    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(button.text()).toBe('Toggle true')
    expect(panel.attributes('hidden')).toBeUndefined()
    wrapper.unmount()
  })

  it('does not move focus to trigger on Escape when controlled open prop rejects closing', async () => {
    const onOpenChange = vi.fn()
    const wrapper = mount(PXDisclosure, {
      props: { id: 'ctrl-esc', open: true, onOpenChange },
      slots: {
        default: (api: PXDisclosureSlotProps) =>
          h('div', [
            h('button', api.triggerProps, 'Toggle'),
            h('div', api.contentProps, [
              h('button', { class: 'inside' }, 'Inside'),
            ]),
          ]),
      },
      attachTo: document.body,
    })

    const inside = wrapper.find('.inside')
    ;(inside.element as HTMLElement).focus()
    await inside.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(document.activeElement).toBe(inside.element)
    wrapper.unmount()
  })
})
