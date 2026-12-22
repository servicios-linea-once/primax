// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, it, vi } from 'vitest'
import { PXPrimitive } from '../src/headless/PXPrimitive'

it('renders a div by default and forwards attributes and slot content', () => {
  const wrapper = mount(PXPrimitive, {
    attrs: { id: 'root-box', 'data-test': 'primitive' },
    slots: { default: 'Hello' },
  })
  expect(wrapper.element.tagName).toBe('DIV')
  expect(wrapper.attributes('id')).toBe('root-box')
  expect(wrapper.attributes('data-test')).toBe('primitive')
  expect(wrapper.text()).toBe('Hello')
})

it('renders custom HTML tags and Vue components via the as prop', () => {
  const link = mount(PXPrimitive, {
    props: { as: 'a' },
    attrs: { href: '/docs' },
    slots: { default: 'Docs' },
  })
  expect(link.element.tagName).toBe('A')
  expect(link.attributes('href')).toBe('/docs')

  const Custom = defineComponent({
    name: 'CustomBox',
    setup(_, { slots }) {
      return () => h('section', { 'data-custom': 'true' }, slots.default?.())
    },
  })
  const comp = mount(PXPrimitive, {
    props: { as: Custom },
    slots: { default: 'Inside' },
  })
  expect(comp.element.tagName).toBe('SECTION')
  expect(comp.attributes('data-custom')).toBe('true')
  expect(comp.text()).toBe('Inside')
})

it.each(['', 'div onclick=x', '123', 'DIV'])(
  'falls back safely to div for invalid tag name %j',
  (badTag) => {
    const wrapper = mount(PXPrimitive, {
      props: { as: badTag },
      slots: { default: 'Safe' },
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.text()).toBe('Safe')
  },
)

it('does not pass children when rendering void elements', () => {
  const wrapper = mount(PXPrimitive, {
    props: { as: 'input' },
    attrs: { type: 'text', value: 'abc' },
    slots: { default: 'ignored child' },
  })
  expect(wrapper.element.tagName).toBe('INPUT')
  expect(wrapper.attributes('type')).toBe('text')
  expect(wrapper.element.childNodes.length).toBe(0)
})

it('delegates to PXSlot when asChild is true and merges classes and handlers', async () => {
  const order: string[] = []
  const parentClick = vi.fn(() => order.push('slot'))
  const childClick = vi.fn(() => order.push('child'))
  const wrapper = mount({
    render() {
      return h(
        PXPrimitive,
        { asChild: true, class: 'prim-cls', onClick: parentClick },
        {
          default: () =>
            h('button', { class: 'btn-cls', onClick: childClick }, 'Click me'),
        },
      )
    },
  })
  const btn = wrapper.get('button')
  expect(btn.classes()).toEqual(['prim-cls', 'btn-cls'])
  await btn.trigger('click')
  expect(order).toEqual(['slot', 'child'])
})

it('renders cleanly in SSR without accessing DOM globals', async () => {
  const app = createSSRApp({
    render() {
      return h(
        PXPrimitive,
        { as: 'article', 'data-ssr': '1' },
        { default: () => 'Server text' },
      )
    },
  })
  const html = await renderToString(app)
  expect(html).toBe('<article data-ssr="1">Server text</article>')
})

it('falls back to div when as is null and strips unsafe attrs', () => {
  const wrapper = mount(PXPrimitive, {
    props: { as: null as unknown as string },
    attrs: {
      onclick: 'alert(1)',
      innerHTML: '<b>bad</b>',
      href: 'javascript:alert(1)',
      'data-ok': 'yes',
    },
    slots: { default: 'Clean' },
  })
  expect(wrapper.element.tagName).toBe('DIV')
  expect(wrapper.attributes('onclick')).toBeUndefined()
  expect(wrapper.attributes('innerhtml')).toBeUndefined()
  expect(wrapper.attributes('href')).toBeUndefined()
  expect(wrapper.attributes('data-ok')).toBe('yes')
})

it('forwards safe attrs to custom component targets', () => {
  const Custom = defineComponent({
    name: 'ForwardedBox',
    setup(_, { slots }) {
      return () => h('section', slots.default?.())
    },
  })
  const wrapper = mount(PXPrimitive, {
    props: { as: Custom },
    attrs: { 'data-role': 'panel', id: 'fwd' },
    slots: { default: 'Body' },
  })
  expect(wrapper.attributes('data-role')).toBe('panel')
  expect(wrapper.attributes('id')).toBe('fwd')
})
