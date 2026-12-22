// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import {
  PXVisuallyHidden,
  VISUALLY_HIDDEN_STYLE,
} from '../src/a11y/PXVisuallyHidden'

describe('PXVisuallyHidden', () => {
  it('renders CSS-free inline sr-only styles by default and validates allowlisted tags', () => {
    const span = mount(PXVisuallyHidden, {
      slots: { default: () => 'Screen reader text' },
    })
    expect(span.element.tagName).toBe('SPAN')
    expect((span.element as HTMLElement).style.position).toBe('absolute')
    expect((span.element as HTMLElement).style.width).toBe('1px')
    expect((span.element as HTMLElement).style.overflow).toBe('hidden')
    expect(VISUALLY_HIDDEN_STYLE.whiteSpace).toBe('nowrap')
    span.unmount()

    for (const allowed of ['div', 'p', 'label', 'a', 'button']) {
      const w = mount(PXVisuallyHidden, { props: { as: allowed } })
      expect(w.element.tagName).toBe(allowed.toUpperCase())
      w.unmount()
    }

    for (const disallowed of ['script', 'img', 'iframe', 'template']) {
      const w = mount(PXVisuallyHidden, { props: { as: disallowed } })
      expect(w.element.tagName).toBe('SPAN')
      w.unmount()
    }
  })

  it('sanitizes dangerous attrs with resolvePt', () => {
    const w = mount(PXVisuallyHidden, {
      props: { as: 'a' },
      attrs: {
        innerHTML: '<b>xss</b>',
        onclick: 'alert(1)',
        href: 'javascript:alert(1)',
      },
    })
    expect(w.element.innerHTML).toBe('')
    expect(w.attributes('onclick')).toBeUndefined()
    expect(w.attributes('href')).toBeUndefined()
    w.unmount()
  })

  it('reveals on focusin, stays visible on internal focus move, and re-hides on external focusout when focusable is true', async () => {
    const wrapper = mount(PXVisuallyHidden, {
      props: { as: 'div', focusable: true },
      slots: {
        default: () => [
          h('a', { class: 'skip-1', href: '#main' }, 'Skip'),
          h('button', { class: 'skip-2' }, 'Help'),
        ],
      },
      attachTo: document.body,
    })

    const el = wrapper.element as HTMLElement
    const skip1 = wrapper.find('.skip-1').element as HTMLElement
    const skip2 = wrapper.find('.skip-2').element as HTMLElement

    expect(el.style.position).toBe('absolute')

    skip1.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
    expect(el.style.position).toBe('')

    // Moving focus between descendants stays visible
    skip1.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: skip2 }),
    )
    await nextTick()
    expect(el.style.position).toBe('')

    // Moving focus outside re-hides
    skip2.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    )
    await nextTick()
    expect(el.style.position).toBe('absolute')
    wrapper.unmount()
  })

  it('resets focused state when focusable toggles true → false → true', async () => {
    const wrapper = mount(PXVisuallyHidden, {
      props: { as: 'div', focusable: true },
      slots: {
        default: () => h('button', { class: 'inner' }, 'Skip'),
      },
      attachTo: document.body,
    })

    const el = wrapper.element as HTMLElement
    const inner = wrapper.find('.inner').element as HTMLElement
    inner.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
    expect(el.style.position).toBe('')

    await wrapper.setProps({ focusable: false })
    await nextTick()
    expect(el.style.position).toBe('absolute')

    await wrapper.setProps({ focusable: true })
    await nextTick()
    expect(el.style.position).toBe('absolute')
    wrapper.unmount()
  })
})
