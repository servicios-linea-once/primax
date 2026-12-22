// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { Comment, Fragment, Text, h } from 'vue'
import { expect, it, vi } from 'vitest'
import { PXSlot } from '../src/headless/PXSlot'

it('merges class strings, arrays, and objects from slot and child', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { class: ['slot-a', { 'slot-b': true, 'slot-off': false }] },
        {
          default: () =>
            h('button', { class: 'child-a', type: 'button' }, 'Save'),
        },
      )
    },
  })
  const btn = wrapper.get('button')
  expect(btn.classes()).toEqual(['slot-a', 'slot-b', 'child-a'])
  expect(btn.attributes('type')).toBe('button')
})

it('merges style strings and objects so child properties win on conflict', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { style: 'color: red; padding: 4px' },
        {
          default: () =>
            h('div', { style: { color: 'blue', margin: '2px' } }, 'Box'),
        },
      )
    },
  })
  const el = wrapper.get('div').element as HTMLElement
  expect(el.style.color).toBe('blue')
  expect(el.style.padding).toBe('4px')
  expect(el.style.margin).toBe('2px')
})

it('chains onClick handlers in slot then child order and ignores non-function handlers', async () => {
  const calls: string[] = []
  const slotClick = vi.fn(() => calls.push('slot'))
  const childClick = vi.fn(() => calls.push('child'))
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { onClick: slotClick, onFocus: 'alert(1)' },
        {
          default: () =>
            h('button', { onClick: childClick, onBlur: 'alert(2)' }, 'Go'),
        },
      )
    },
  })
  const btn = wrapper.get('button')
  expect(btn.attributes('onfocus')).toBeUndefined()
  expect(btn.attributes('onblur')).toBeUndefined()
  await btn.trigger('click')
  expect(calls).toEqual(['slot', 'child'])
  expect(slotClick).toHaveBeenCalledOnce()
  expect(childClick).toHaveBeenCalledOnce()
})

it('lets child attributes win when defined and falls back to slot attributes', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { id: 'slot-id', 'data-source': 'slot', 'aria-label': 'Slot label' },
        {
          default: () =>
            h('button', { id: 'child-id', 'aria-label': undefined }, 'Action'),
        },
      )
    },
  })
  const btn = wrapper.get('button')
  expect(btn.attributes('id')).toBe('child-id')
  expect(btn.attributes('data-source')).toBe('slot')
  expect(btn.attributes('aria-label')).toBe('Slot label')
})

it('skips comment and whitespace nodes and unwraps single-child fragments', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { 'data-slot': 'yes' },
        {
          default: () => [
            h(Comment, 'leading comment'),
            h(Text, '   \n  '),
            h(Fragment, null, [h('span', { class: 'inner' }, 'Ready')]),
          ],
        },
      )
    },
  })
  const span = wrapper.get('span')
  expect(span.attributes('data-slot')).toBe('yes')
  expect(span.text()).toBe('Ready')
})

it('preserves sibling nodes while cloning only the first meaningful child', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { 'data-slot': 'first' },
        {
          default: () => [h('span', 'One'), h('em', 'Two')],
        },
      )
    },
  })
  const span = wrapper.get('span')
  const em = wrapper.get('em')
  expect(span.attributes('data-slot')).toBe('first')
  expect(em.attributes('data-slot')).toBeUndefined()
  expect(em.text()).toBe('Two')
})

it('renders empty output when default slot has no valid child VNode', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        { 'data-slot': 'empty' },
        {
          default: () => [h(Comment, 'only comment'), h(Text, '   ')],
        },
      )
    },
  })
  expect(wrapper.html()).toBe('')
})

it('sanitizes lowercase onclick, innerHTML, and javascript: href attributes', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        {
          onclick: 'alert(1)',
          innerHTML: '<img src=x>',
          href: 'javascript:alert(1)',
        },
        {
          default: () =>
            h(
              'a',
              {
                onclick: 'alert(2)',
                href: 'javascript:void(0)',
                'data-safe': 'ok',
              },
              'Link',
            ),
        },
      )
    },
  })
  const anchor = wrapper.get('a')
  expect(anchor.attributes('onclick')).toBeUndefined()
  expect(anchor.attributes('innerhtml')).toBeUndefined()
  expect(anchor.attributes('href')).toBeUndefined()
  expect(anchor.attributes('data-safe')).toBe('ok')
  expect(anchor.text()).toBe('Link')
})

it('chains on:custom and on-kebab Vue event listeners in slot then child order', () => {
  const calls: string[] = []
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        {
          'on:custom': () => calls.push('slot'),
          'on-kebab': () => calls.push('slot-k'),
        },
        {
          default: () =>
            h(
              'div',
              {
                'on:custom': () => calls.push('child'),
                'on-kebab': () => calls.push('child-k'),
              },
              'Evt',
            ),
        },
      )
    },
  })
  const vnode = wrapper.findComponent(PXSlot).vm.$.subTree
  const props = vnode.props as Record<string, () => void>
  props['on:custom']?.()
  props['on-kebab']?.()
  expect(calls).toEqual(['slot', 'child', 'slot-k', 'child-k'])
})

it('updates cloned VNode patchFlag and preserves key when merging slot props', () => {
  const child = h('span', { key: 'child-key', class: 'c' }, 'Text')
  child.patchFlag = 1
  const wrapper = mount({
    render() {
      return h(PXSlot, { 'aria-expanded': 'true' }, { default: () => child })
    },
  })
  const cloned = wrapper.findComponent(PXSlot).vm.$.subTree
  expect(cloned.patchFlag & 16).toBe(16)
  expect(cloned.key).toBe('child-key')
})

it('preserves data-URI semicolons, ignores undefined child styles, and deduplicates camel/kebab keys', () => {
  const wrapper = mount({
    render() {
      return h(
        PXSlot,
        {
          style: [
            'background-image: url("data:image/svg+xml;utf8,<svg/>")',
            { color: 'red', backgroundColor: 'red' },
          ],
        },
        {
          default: () =>
            h(
              'div',
              {
                style: [{ color: undefined }, 'background-color: blue'],
              },
              'Styled',
            ),
        },
      )
    },
  })
  const html = wrapper.html()
  expect(html).toContain('data:image/svg+xml;utf8')
  expect(html).toContain('color: red')
  expect(html).toContain('background-color: blue')
  expect(html).not.toContain('background-color: red')
})
