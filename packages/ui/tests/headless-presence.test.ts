// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, it } from 'vitest'
import {
  PXPresence,
  type PXPresenceSlotProps,
} from '../src/headless/PXPresence'

it('renders nothing when initially not present and forceMount is false (client and SSR)', async () => {
  const wrapper = mount(PXPresence, {
    props: { present: false },
    slots: { default: () => h('div', { class: 'panel' }, 'Hidden') },
  })
  expect(wrapper.find('.panel').exists()).toBe(false)

  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          PXPresence,
          { present: false },
          { default: () => h('div', { class: 'panel' }, 'Hidden') },
        ),
    }),
  )
  expect(html).toBe('<!---->')
})

it('renders immediately with present true and leaving false', () => {
  let latest: PXPresenceSlotProps | undefined
  const wrapper = mount(PXPresence, {
    props: { present: true },
    slots: {
      default: (props: PXPresenceSlotProps) => {
        latest = props
        return h('div', { class: 'panel' }, 'Open')
      },
    },
  })
  expect(wrapper.find('.panel').text()).toBe('Open')
  expect(latest?.present).toBe(true)
  expect(latest?.leaving).toBe(false)
})

it('stays mounted while leaving and emits afterLeave once when complete is called twice', async () => {
  let latest: PXPresenceSlotProps | undefined
  const wrapper = mount(PXPresence, {
    props: { present: true },
    slots: {
      default: (props: PXPresenceSlotProps) => {
        latest = props
        return h('div', { class: 'panel' }, 'Closing')
      },
    },
  })

  await wrapper.setProps({ present: false })
  await nextTick()
  expect(wrapper.find('.panel').exists()).toBe(true)
  expect(latest?.present).toBe(false)
  expect(latest?.leaving).toBe(true)

  const complete = latest!.complete
  complete()
  complete()
  await nextTick()

  expect(wrapper.find('.panel').exists()).toBe(false)
  expect(wrapper.emitted('afterLeave')).toHaveLength(1)
})

it('ignores a stale complete callback after rapid reopen', async () => {
  let latest: PXPresenceSlotProps | undefined
  const wrapper = mount(PXPresence, {
    props: { present: true },
    slots: {
      default: (props: PXPresenceSlotProps) => {
        latest = props
        return h('div', { class: 'panel' }, 'Modal')
      },
    },
  })

  await wrapper.setProps({ present: false })
  await nextTick()
  const staleComplete = latest!.complete

  await wrapper.setProps({ present: true })
  await nextTick()
  staleComplete()
  await nextTick()

  expect(wrapper.find('.panel').exists()).toBe(true)
  expect(latest?.present).toBe(true)
  expect(latest?.leaving).toBe(false)
  expect(wrapper.emitted('afterLeave')).toBeUndefined()
})

it('keeps node mounted with forceMount while still emitting afterLeave once', async () => {
  let latest: PXPresenceSlotProps | undefined
  const wrapper = mount(PXPresence, {
    props: { present: false, forceMount: true },
    slots: {
      default: (props: PXPresenceSlotProps) => {
        latest = props
        return h('div', { class: 'forced' }, String(props.present))
      },
    },
  })
  expect(wrapper.find('.forced').exists()).toBe(true)

  await wrapper.setProps({ present: true })
  await nextTick()
  await wrapper.setProps({ present: false })
  await nextTick()
  expect(latest?.leaving).toBe(true)

  latest!.complete()
  latest!.complete()
  await nextTick()
  expect(wrapper.find('.forced').exists()).toBe(true)
  expect(latest?.leaving).toBe(false)
  expect(wrapper.emitted('afterLeave')).toHaveLength(1)
})
