// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, expect, it } from 'vitest'
import { PXFocusScope } from '../src/focus/PXFocusScope'

const cleanup: Array<() => void> = []
afterEach(() => {
  while (cleanup.length > 0) cleanup.pop()?.()
})

function createTrigger(): HTMLButtonElement {
  const trigger = document.createElement('button')
  trigger.textContent = 'Trigger'
  document.body.append(trigger)
  trigger.focus()
  cleanup.push(() => trigger.remove())
  return trigger
}

it('fires cancelable mountAutoFocus and unmountAutoFocus events', async () => {
  const trigger = createTrigger()
  const events: string[] = []
  const wrapper = mount(PXFocusScope, {
    attachTo: document.body,
    props: {
      autoFocusOnMount: true,
      restoreFocusOnUnmount: true,
      onMountAutoFocus: () => events.push('mount'),
      onUnmountAutoFocus: () => events.push('unmount'),
    },
    slots: { default: () => h('button', { id: 'scope-btn' }, 'Inside') },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(events).toEqual(['mount'])
  expect(document.activeElement?.id).toBe('scope-btn')

  wrapper.unmount()
  expect(events).toEqual(['mount', 'unmount'])
  expect(document.activeElement).toBe(trigger)
})

it('skips mount autofocus and unmount restore when handlers call preventDefault', async () => {
  const trigger = createTrigger()
  const wrapper = mount(PXFocusScope, {
    attachTo: document.body,
    props: {
      autoFocusOnMount: true,
      restoreFocusOnUnmount: true,
      onMountAutoFocus: (event: Event) => event.preventDefault(),
      onUnmountAutoFocus: (event: Event) => event.preventDefault(),
    },
    slots: { default: () => h('button', { id: 'no-auto' }, 'No Auto') },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(document.activeElement).toBe(trigger)
  document.getElementById('no-auto')!.focus()
  wrapper.unmount()
  expect(document.activeElement).not.toBe(trigger)
})

it('pauses parent scope when nested scope mounts and resumes parent on child unmount', async () => {
  createTrigger()
  const parent = mount(PXFocusScope, {
    attachTo: document.body,
    props: { trapped: true, autoFocusOnMount: true },
    slots: {
      default: () => h('button', { id: 'parent-btn' }, 'Parent'),
    },
  })
  cleanup.push(() => parent.unmount())
  await nextTick()
  expect(document.activeElement?.id).toBe('parent-btn')

  const child = mount(PXFocusScope, {
    attachTo: document.body,
    props: {
      trapped: true,
      autoFocusOnMount: true,
      restoreFocusOnUnmount: true,
    },
    slots: {
      default: () => [
        h('button', { id: 'child-1' }, 'Child 1'),
        h('button', { id: 'child-2' }, 'Child 2'),
      ],
    },
  })
  cleanup.push(() => child.unmount())
  await nextTick()
  expect(document.activeElement?.id).toBe('child-1')

  // Parent is paused, so focusing parent button is redirected back into child.
  document.getElementById('parent-btn')!.focus()
  expect(document.activeElement?.id).toBe('child-1')

  child.unmount()
  expect(document.activeElement?.id).toBe('parent-btn')
})

it('delegates Tab trapping to createFocusTrap when trapped is true', async () => {
  createTrigger()
  const wrapper = mount(PXFocusScope, {
    attachTo: document.body,
    props: { trapped: true, loop: true, autoFocusOnMount: true },
    slots: {
      default: () => [
        h('button', { id: 's-first' }, 'First'),
        h('button', { id: 's-last' }, 'Last'),
      ],
    },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  const first = document.getElementById('s-first')!
  const last = document.getElementById('s-last')!
  last.focus()
  const evt = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
  })
  last.dispatchEvent(evt)
  expect(evt.defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(first)
})

it('keeps child scope active when nested inside a parent scope in a Vue template', async () => {
  const trigger = createTrigger()
  const wrapper = mount(
    {
      render() {
        return h(
          PXFocusScope,
          {
            trapped: true,
            autoFocusOnMount: true,
            restoreFocusOnUnmount: true,
          },
          {
            default: () => [
              h('button', { id: 'ts-parent' }, 'Parent'),
              h(
                PXFocusScope,
                {
                  trapped: true,
                  autoFocusOnMount: true,
                  restoreFocusOnUnmount: true,
                },
                {
                  default: () => h('button', { id: 'ts-child' }, 'Child'),
                },
              ),
            ],
          },
        )
      },
    },
    { attachTo: document.body },
  )
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(document.activeElement?.id).toBe('ts-child')
  document.getElementById('ts-parent')!.focus()
  expect(document.activeElement?.id).toBe('ts-child')

  wrapper.unmount()
  expect(document.activeElement).toBe(trigger)
})

it('focuses container when trapped and autoFocusOnMount are true on an empty scope', async () => {
  createTrigger()
  const wrapper = mount(PXFocusScope, {
    attachTo: document.body,
    props: { trapped: true, autoFocusOnMount: true },
    slots: { default: () => h('p', 'Empty') },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(document.activeElement).toBe(wrapper.element)
})

it('does not emit unmountAutoFocus or restore focus when a non-top scope unmounts', async () => {
  const trigger = createTrigger()
  const { ref } = await import('vue')
  const showParent = ref(true)
  let parentUnmounts = 0

  const wrapper = mount(
    {
      render() {
        return [
          showParent.value
            ? h(
                PXFocusScope,
                {
                  trapped: true,
                  autoFocusOnMount: true,
                  restoreFocusOnUnmount: true,
                  onUnmountAutoFocus: () => {
                    parentUnmounts += 1
                  },
                },
                { default: () => h('button', { id: 'nt-parent' }, 'Parent') },
              )
            : null,
          h(
            PXFocusScope,
            { trapped: true, autoFocusOnMount: true },
            { default: () => h('button', { id: 'nt-child' }, 'Child') },
          ),
        ]
      },
    },
    { attachTo: document.body },
  )
  cleanup.push(() => wrapper.unmount())
  await nextTick()
  expect(document.activeElement?.id).toBe('nt-child')

  showParent.value = false
  await nextTick()
  expect(parentUnmounts).toBe(0)
  expect(document.activeElement?.id).toBe('nt-child')
  expect(document.activeElement).not.toBe(trigger)
})
