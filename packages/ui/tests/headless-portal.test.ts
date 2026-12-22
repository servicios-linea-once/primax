// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, it } from 'vitest'
import { PXPortal } from '../src/headless/PXPortal'

it('teleports content into document.body by default after mount', async () => {
  const wrapper = mount(PXPortal, {
    slots: { default: () => h('div', { id: 'default-portal' }, 'Body') },
  })
  await nextTick()
  expect(wrapper.find('#default-portal').exists()).toBe(false)
  const target = document.body.querySelector('#default-portal')
  expect(target?.textContent).toBe('Body')
  wrapper.unmount()
  expect(document.body.querySelector('#default-portal')).toBeNull()
})

it('teleports content to a selector target and an HTMLElement target', async () => {
  const selTarget = document.createElement('div')
  selTarget.id = 'portal-target'
  const elTarget = document.createElement('section')
  document.body.append(selTarget, elTarget)

  const bySelector = mount(PXPortal, {
    props: { to: '#portal-target' },
    slots: { default: () => h('span', 'Selector') },
  })
  const byElement = mount(PXPortal, {
    props: { to: elTarget },
    slots: { default: () => h('em', 'Element') },
  })
  await nextTick()

  expect(selTarget.textContent).toBe('Selector')
  expect(elTarget.textContent).toBe('Element')

  bySelector.unmount()
  byElement.unmount()
  selTarget.remove()
  elTarget.remove()
})

it('renders inline when disabled or when to is null', async () => {
  const disabled = mount(PXPortal, {
    props: { disabled: true },
    slots: { default: () => h('span', { class: 'inline-a' }, 'Inline A') },
  })
  const nullTarget = mount(PXPortal, {
    props: { to: null },
    slots: { default: () => h('span', { class: 'inline-b' }, 'Inline B') },
  })
  await nextTick()

  expect(disabled.find('.inline-a').text()).toBe('Inline A')
  expect(nullTarget.find('.inline-b').text()).toBe('Inline B')
  disabled.unmount()
  nullTarget.unmount()
})

it('falls back inline safely when selector is missing or malformed', async () => {
  const missing = mount(PXPortal, {
    props: { to: '#does-not-exist' },
    slots: { default: () => h('p', { class: 'fallback' }, 'Safe inline') },
  })
  const malformed = mount(PXPortal, {
    props: { to: '::invalid' },
    slots: { default: () => h('p', { class: 'fallback-bad' }, 'Still safe') },
  })
  await nextTick()
  expect(missing.find('.fallback').text()).toBe('Safe inline')
  expect(malformed.find('.fallback-bad').text()).toBe('Still safe')
  missing.unmount()
  malformed.unmount()
})

it('renders inline in SSR without errors', async () => {
  const app = createSSRApp({
    render() {
      return h(
        PXPortal,
        { to: '#missing-ssr' },
        { default: () => h('div', { class: 'ssr' }, 'Server portal') },
      )
    },
  })
  const html = await renderToString(app)
  expect(html).toContain('<div class="ssr">Server portal</div>')
  expect(html).toContain('teleport')
})

it('preserves child component instance and state across mount and disabled toggles', async () => {
  let setupCalls = 0
  const Stateful = {
    setup() {
      setupCalls += 1
      return () => h('input', { class: 'keep-me' })
    },
  }
  const wrapper = mount(PXPortal, {
    props: { disabled: true },
    slots: { default: () => h(Stateful) },
  })
  await nextTick()
  const input = wrapper.get('input').element as HTMLInputElement
  input.value = 'typed'
  await wrapper.setProps({ disabled: false })
  await nextTick()
  const teleported = document.body.querySelector('.keep-me') as HTMLInputElement
  expect(teleported).toBe(input)
  expect(teleported.value).toBe('typed')
  expect(setupCalls).toBe(1)
  wrapper.unmount()
})

it('resolves a string target mounted later in the same app flush', async () => {
  const wrapper = mount(
    {
      render() {
        return [
          h(
            PXPortal,
            { to: '#late-portal-host' },
            { default: () => h('span', { id: 'late-child' }, 'Deferred') },
          ),
          h('div', { id: 'late-portal-host' }),
        ]
      },
    },
    { attachTo: document.body },
  )
  await nextTick()
  await nextTick()
  expect(wrapper.find('#late-portal-host #late-child').text()).toBe('Deferred')
  wrapper.unmount()
})
