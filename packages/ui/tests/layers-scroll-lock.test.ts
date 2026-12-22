// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import PXDialog from '../src/components/dialog/PXDialog.vue'
import { createScrollLock } from '../src/layers/scrollLock'

function resetBodyStyles() {
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
  document.body.removeAttribute('data-px-scroll-locked')
}

afterEach(() => {
  resetBodyStyles()
  document.body.innerHTML = ''
})

describe('createScrollLock', () => {
  it('locks document.body and restores exact prior inline styles and attribute', () => {
    document.body.style.overflow = 'auto'
    document.body.style.paddingRight = '4px'

    const ctrl = createScrollLock()
    expect(ctrl.locked).toBe(false)

    ctrl.lock()
    expect(ctrl.locked).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.getAttribute('data-px-scroll-locked')).toBe('true')

    ctrl.unlock()
    expect(ctrl.locked).toBe(false)
    expect(document.body.style.overflow).toBe('auto')
    expect(document.body.style.paddingRight).toBe('4px')
    expect(document.body.hasAttribute('data-px-scroll-locked')).toBe(false)
  })

  it('compensates scrollbar gap and honors reserveScrollbarGap: false', () => {
    const container = document.createElement('div')
    container.style.paddingRight = '10px'
    Object.defineProperty(container, 'offsetWidth', { value: 215 })
    Object.defineProperty(container, 'clientWidth', { value: 200 })
    document.body.appendChild(container)

    const withGap = createScrollLock(() => container)
    withGap.lock()
    expect(container.style.paddingRight).toBe('25px')
    withGap.unlock()
    expect(container.style.paddingRight).toBe('10px')

    const noGap = createScrollLock(() => container, {
      reserveScrollbarGap: false,
    })
    noGap.lock()
    expect(container.style.paddingRight).toBe('10px')
    noGap.unlock()
  })

  it('reference-counts overlapping locks on the same element', () => {
    document.body.style.overflow = 'scroll'
    const first = createScrollLock()
    const second = createScrollLock()

    first.lock()
    second.lock()
    expect(document.body.style.overflow).toBe('hidden')

    first.unlock()
    expect(first.locked).toBe(false)
    expect(second.locked).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.getAttribute('data-px-scroll-locked')).toBe('true')

    second.unlock()
    expect(second.locked).toBe(false)
    expect(document.body.style.overflow).toBe('scroll')
    expect(document.body.hasAttribute('data-px-scroll-locked')).toBe(false)
  })

  it('makes repeated lock and extra unlock calls idempotent', () => {
    document.body.style.overflow = 'auto'
    const first = createScrollLock()
    const second = createScrollLock()

    first.unlock()
    first.lock()
    first.lock()
    second.lock()

    first.unlock()
    expect(document.body.style.overflow).toBe('hidden')

    first.unlock()
    expect(document.body.style.overflow).toBe('hidden')

    second.unlock()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('restores prior data-px-scroll-locked value if element already had one', () => {
    document.body.setAttribute('data-px-scroll-locked', 'custom')
    const ctrl = createScrollLock()
    ctrl.lock()
    ctrl.unlock()
    expect(document.body.getAttribute('data-px-scroll-locked')).toBe('custom')
  })

  it('subtracts horizontal borders from custom-container scrollbar gap', () => {
    const container = document.createElement('div')
    container.style.borderLeftWidth = '4px'
    container.style.borderRightWidth = '6px'
    container.style.borderLeftStyle = 'solid'
    container.style.borderRightStyle = 'solid'
    container.style.paddingRight = '10px'
    Object.defineProperty(container, 'offsetWidth', { value: 210 })
    Object.defineProperty(container, 'clientWidth', { value: 200 })
    document.body.appendChild(container)

    const ctrl = createScrollLock(() => container)
    ctrl.lock()
    expect(container.style.paddingRight).toBe('10px')
    ctrl.unlock()
  })
})

describe('PXDialog scroll lock integration', () => {
  it('locks body scroll when open, unlocks on close, and unlocks on unmount', async () => {
    if (!HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function () {
        this.setAttribute('open', '')
      }
      HTMLDialogElement.prototype.close = function () {
        this.removeAttribute('open')
      }
    }

    const wrapper = mount(PXDialog, {
      props: { title: 'Confirmar', modelValue: true },
      attachTo: document.body,
    })
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.getAttribute('data-px-scroll-locked')).toBe('true')

    await wrapper.setProps({ modelValue: false })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.hasAttribute('data-px-scroll-locked')).toBe(false)

    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')

    wrapper.unmount()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.hasAttribute('data-px-scroll-locked')).toBe(false)
  })
})
