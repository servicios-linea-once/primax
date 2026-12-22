// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, Teleport } from 'vue'
import { PXDismissableLayer } from '../src/layers/PXDismissableLayer'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length) mounted.pop()?.unmount()
  document.body.style.pointerEvents = ''
  document.body.innerHTML = ''
})

function pressEscape(init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
    ...init,
  })
  document.dispatchEvent(event)
  return event
}

describe('PXDismissableLayer', () => {
  it('dismisses on Escape for topmost active layer and honors preventDefault on escapeKeyDown', async () => {
    const onEscape = vi.fn()
    const onDismiss = vi.fn()
    const wrapper = mount(PXDismissableLayer, {
      props: { onEscapeKeyDown: onEscape, onDismiss },
      slots: { default: () => 'Layer' },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()

    expect(wrapper.attributes('data-px-layer')).toBe('')
    expect(wrapper.attributes('data-px-layer-active')).toBe('true')

    pressEscape()
    expect(onEscape).toHaveBeenCalledTimes(1)
    expect(onDismiss).toHaveBeenCalledWith('escape')

    onEscape.mockImplementationOnce((event: KeyboardEvent) =>
      event.preventDefault(),
    )
    pressEscape()
    expect(onEscape).toHaveBeenCalledTimes(2)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('ignores Escape when isComposing or defaultPrevented is true', async () => {
    const onDismiss = vi.fn()
    const wrapper = mount(PXDismissableLayer, {
      props: { onDismiss },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()

    pressEscape({ isComposing: true })
    expect(onDismiss).not.toHaveBeenCalled()

    const preCanceled = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    })
    preCanceled.preventDefault()
    document.dispatchEvent(preCanceled)
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('stacks template-nested layers so Escape closes child first then parent', async () => {
    const events: string[] = []
    const Parent = defineComponent({
      setup() {
        return () =>
          h(
            PXDismissableLayer,
            { onDismiss: () => events.push('parent') },
            {
              default: () =>
                h(
                  PXDismissableLayer,
                  { onDismiss: () => events.push('child') },
                  { default: () => 'child' },
                ),
            },
          )
      },
    })
    const wrapper = mount(Parent, { attachTo: document.body })
    mounted.push(wrapper)
    await nextTick()

    const layers = wrapper.findAll('[data-px-layer]')
    expect(layers).toHaveLength(2)
    expect(layers[0]?.attributes('data-px-layer-active')).toBeUndefined()
    expect(layers[1]?.attributes('data-px-layer-active')).toBe('true')

    pressEscape()
    expect(events).toEqual(['child'])
  })

  it('keeps sibling topmost layer clickable when an unrelated layer disables outside pointer events', async () => {
    const first = mount(PXDismissableLayer, {
      props: { disableOutsidePointerEvents: true },
      attachTo: document.body,
    })
    mounted.push(first)
    await nextTick()

    const sibling = mount(PXDismissableLayer, {
      props: { disableOutsidePointerEvents: false },
      attachTo: document.body,
    })
    mounted.push(sibling)
    await nextTick()

    expect(document.body.style.pointerEvents).toBe('none')
    expect(sibling.attributes('data-px-layer-active')).toBe('true')
    expect((sibling.element as HTMLElement).style.pointerEvents).toBe('auto')
  })

  it('hands Escape back to parent after child unmounts, supports active toggling, teleported child Escape, cancellation and disabling ancestor', async () => {
    const events: string[] = []
    const outside = document.createElement('button')
    document.body.appendChild(outside)

    const App = defineComponent({
      props: { showChild: Boolean, parentDisables: Boolean },
      setup(props) {
        return () =>
          h(
            PXDismissableLayer,
            {
              class: 'parent',
              disableOutsidePointerEvents: props.parentDisables,
              onDismiss: (r: string) => events.push(`parent:${r}`),
            },
            {
              default: () =>
                props.showChild
                  ? h(
                      Teleport,
                      { to: 'body' },
                      h(PXDismissableLayer, {
                        class: 'teleported-child',
                        onDismiss: (r: string) => events.push(`child:${r}`),
                      }),
                    )
                  : null,
            },
          )
      },
    })

    const wrapper = mount(App, {
      props: { showChild: true, parentDisables: true },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()

    const childEl = document.body.querySelector(
      '.teleported-child',
    ) as HTMLElement
    expect(childEl.getAttribute('data-px-layer-active')).toBe('true')
    expect(childEl.style.pointerEvents).toBe('auto')

    pressEscape()
    expect(events).toEqual(['child:escape'])

    await wrapper.setProps({ showChild: false })
    await nextTick()
    pressEscape()
    expect(events).toEqual(['child:escape', 'parent:escape'])
  })

  it('supports canceling pointerDownOutside, focusOutside and interactOutside, plus dynamic active and ignore updates', async () => {
    const outside = document.createElement('button')
    const dynamicIgnored = document.createElement('button')
    document.body.append(outside, dynamicIgnored)

    const onDismiss = vi.fn()
    const wrapper = mount(PXDismissableLayer, {
      props: {
        active: true,
        ignore: [],
        onPointerDownOutside: (e: CustomEvent) => e.preventDefault(),
        onFocusOutside: (e: CustomEvent) => e.preventDefault(),
        onDismiss,
      },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(onDismiss).not.toHaveBeenCalled()

    await wrapper.setProps({
      onPointerDownOutside: undefined,
      onInteractOutside: (e: CustomEvent) => e.preventDefault(),
      ignore: [dynamicIgnored],
    })
    await nextTick()
    dynamicIgnored.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    )
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(onDismiss).not.toHaveBeenCalled()

    await wrapper.setProps({ active: false })
    await nextTick()
    expect(wrapper.attributes('data-px-layer-active')).toBeUndefined()
    await wrapper.setProps({ active: true })
    await nextTick()
    expect(wrapper.attributes('data-px-layer-active')).toBe('true')
  })

  it('sanitizes dangerous attrs and falls back safely for unsafe or void tags', () => {
    const unsafeTags = [
      'script',
      'template',
      'noscript',
      'textarea',
      'img',
      'input',
    ]
    for (const tag of unsafeTags) {
      const w = mount(PXDismissableLayer, {
        props: { as: tag },
        attachTo: document.body,
      })
      mounted.push(w)
      expect(w.element.tagName, tag).toBe('DIV')
    }

    const sanitized = mount(PXDismissableLayer, {
      attrs: {
        as: undefined,
        innerHTML: '<b>xss</b>',
        onclick: 'alert(1)',
        href: 'javascript:alert(1)',
      },
      props: { as: 'a' },
      attachTo: document.body,
    })
    mounted.push(sanitized)
    expect(sanitized.element.innerHTML).toBe('')
    expect(sanitized.attributes('onclick')).toBeUndefined()
    expect(sanitized.attributes('href')).toBeUndefined()
  })

  it('treats teleported logical child layer as inside parent and dismisses only child on outside click', async () => {
    const parentDismiss = vi.fn()
    const childDismiss = vi.fn()
    const outside = document.createElement('button')
    document.body.appendChild(outside)

    const App = defineComponent({
      setup() {
        return () =>
          h(
            PXDismissableLayer,
            { class: 'parent-layer', onDismiss: parentDismiss },
            {
              default: () => [
                h('span', 'parent'),
                h(
                  Teleport,
                  { to: 'body' },
                  h(
                    PXDismissableLayer,
                    { class: 'child-layer', onDismiss: childDismiss },
                    {
                      default: () => h('button', { class: 'child-btn' }, 'ok'),
                    },
                  ),
                ),
              ],
            },
          )
      },
    })

    const wrapper = mount(App, { attachTo: document.body })
    mounted.push(wrapper)
    await nextTick()

    const childBtn = document.body.querySelector('.child-btn')!
    childBtn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(parentDismiss).not.toHaveBeenCalled()
    expect(childDismiss).not.toHaveBeenCalled()

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(childDismiss).toHaveBeenCalledWith('pointerdown')
    expect(parentDismiss).not.toHaveBeenCalled()
  })

  it('skips inactive layers so parent stays active on Escape', async () => {
    const parentDismiss = vi.fn()
    const childDismiss = vi.fn()
    const wrapper = mount(
      defineComponent({
        props: { childActive: Boolean },
        setup(props) {
          return () =>
            h(
              PXDismissableLayer,
              { onDismiss: parentDismiss },
              {
                default: () =>
                  h(PXDismissableLayer, {
                    active: props.childActive,
                    onDismiss: childDismiss,
                  }),
              },
            )
        },
      }),
      { props: { childActive: false }, attachTo: document.body },
    )
    mounted.push(wrapper)
    await nextTick()

    pressEscape()
    expect(parentDismiss).toHaveBeenCalledWith('escape')
    expect(childDismiss).not.toHaveBeenCalled()
  })

  it('reference-counts disableOutsidePointerEvents and restores body style when last closes', async () => {
    document.body.style.pointerEvents = 'all'
    const first = mount(PXDismissableLayer, {
      props: { disableOutsidePointerEvents: true },
      attachTo: document.body,
    })
    mounted.push(first)
    await nextTick()
    expect(document.body.style.pointerEvents).toBe('none')
    expect((first.element as HTMLElement).style.pointerEvents).toBe('auto')

    const second = mount(PXDismissableLayer, {
      props: { disableOutsidePointerEvents: true },
      attachTo: document.body,
    })
    mounted.push(second)
    await nextTick()
    expect(document.body.style.pointerEvents).toBe('none')

    await second.setProps({ disableOutsidePointerEvents: false })
    await nextTick()
    expect(document.body.style.pointerEvents).toBe('none')

    first.unmount()
    mounted.shift()
    expect(document.body.style.pointerEvents).toBe('all')
  })

  it('falls back safely to div when :as is an unsafe tag', () => {
    const wrapper = mount(PXDismissableLayer, {
      props: { as: 'script' },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    expect(wrapper.element.tagName).toBe('DIV')
  })
})
