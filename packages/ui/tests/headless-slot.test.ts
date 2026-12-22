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
