// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { PXOverlay } from '../src/layers/PXOverlay'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length) mounted.pop()?.unmount()
  document.body.style.overflow = ''
  document.body.removeAttribute('data-px-scroll-locked')
  document.body.innerHTML = ''
})

describe('PXOverlay', () => {
  it('renders nothing when open is false and exposes ARIA/state attrs when open', () => {
    const closed = mount(PXOverlay, { props: { open: false } })
    mounted.push(closed)
    expect(closed.html()).toBe('')

    const opened = mount(PXOverlay, { props: { open: true } })
    mounted.push(opened)
    expect(opened.attributes('role')).toBe('presentation')
    expect(opened.attributes('data-state')).toBe('open')
    expect(opened.attributes('aria-hidden')).toBe('true')

    const visible = mount(PXOverlay, {
      props: { open: true, ariaHidden: false },
    })
    mounted.push(visible)
    expect(visible.attributes('aria-hidden')).toBeUndefined()
  })

  it('emits dismiss only on direct overlay clicks when closeOnClick is true', async () => {
    const onClick = vi.fn()
    const onDismiss = vi.fn()
    const wrapper = mount(PXOverlay, {
      props: { open: true, onClick, onDismiss },
      slots: {
        default: () => h('div', { class: 'inner' }, 'panel'),
      },
      attachTo: document.body,
    })
    mounted.push(wrapper)

    await wrapper.find('.inner').trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onDismiss).not.toHaveBeenCalled()

    await wrapper.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(onDismiss).toHaveBeenCalledTimes(1)

    await wrapper.setProps({ closeOnClick: false })
    await wrapper.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('locks scroll when lockScroll is true and releases on close or unmount', async () => {
    const wrapper = mount(PXOverlay, {
      props: { open: true, lockScroll: true },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.getAttribute('data-px-scroll-locked')).toBe('true')

    await wrapper.setProps({ open: false })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.hasAttribute('data-px-scroll-locked')).toBe(false)

    await wrapper.setProps({ open: true })
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')

    wrapper.unmount()
    mounted.pop()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.hasAttribute('data-px-scroll-locked')).toBe(false)
  })

  it('toggles lockScroll dynamically while open', async () => {
    const wrapper = mount(PXOverlay, {
      props: { open: true, lockScroll: false },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()
    expect(document.body.style.overflow).toBe('')

    await wrapper.setProps({ lockScroll: true })
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')

    await wrapper.setProps({ lockScroll: false })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
  })

  it('sanitizes dangerous attrs and falls back safely for unsafe or void tags', () => {
    const wrapper = mount(PXOverlay, {
      props: { as: 'img' },
      attrs: {
        innerHTML: '<b>xss</b>',
        onclick: 'alert(1)',
        href: 'javascript:alert(1)',
      },
    })
    mounted.push(wrapper)
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.element.innerHTML).toBe('')
    expect(wrapper.attributes('onclick')).toBeUndefined()
    expect(wrapper.attributes('href')).toBeUndefined()
  })

  it('falls back safely to div when :as is an unsafe tag', () => {
    const wrapper = mount(PXOverlay, { props: { as: 'iframe' } })
    mounted.push(wrapper)
    expect(wrapper.element.tagName).toBe('DIV')
  })
})
