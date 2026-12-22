// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, expect, it } from 'vitest'
import { PXFocusTrap } from '../src/focus/PXFocusTrap'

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

function dispatchTab(target: EventTarget, shiftKey = false): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    bubbles: true,
    cancelable: true,
  })
  target.dispatchEvent(event)
  return event
}

it('auto-focuses first focusable element on mount and restores focus on unmount', async () => {
  const trigger = createTrigger()
  const wrapper = mount(PXFocusTrap, {
    attachTo: document.body,
    slots: {
      default: () => [
        h('button', { id: 'first' }, 'First'),
        h('button', { id: 'last' }, 'Last'),
      ],
    },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(document.activeElement?.id).toBe('first')
  wrapper.unmount()
  expect(document.activeElement).toBe(trigger)
})

it('wraps Tab and Shift+Tab when loop is true and prevents wrapping when loop is false', async () => {
  createTrigger()
  const wrapper = mount(PXFocusTrap, {
    attachTo: document.body,
    props: { loop: true },
    slots: {
      default: () => [
        h('button', { id: 'first' }, 'First'),
        h('button', { id: 'last' }, 'Last'),
      ],
    },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  const first = document.getElementById('first')!
  const last = document.getElementById('last')!

  last.focus()
  const forward = dispatchTab(last, false)
  expect(forward.defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(first)

  const backward = dispatchTab(first, true)
  expect(backward.defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(last)

  await wrapper.setProps({ loop: false })
  last.focus()
  const nonLoop = dispatchTab(last, false)
  expect(nonLoop.defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(last)
})

it('keeps focus inside an empty trap and pulls external focusin back inside', async () => {
  const trigger = createTrigger()
  const outside = document.createElement('button')
  document.body.append(outside)
  cleanup.push(() => outside.remove())

  const wrapper = mount(PXFocusTrap, {
    attachTo: document.body,
    slots: { default: () => h('p', 'No controls') },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  const container = wrapper.element as HTMLElement
  expect(document.activeElement).toBe(container)

  const tabEvt = dispatchTab(container, false)
  expect(tabEvt.defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(container)

  outside.focus()
  expect(document.activeElement).toBe(container)

  wrapper.unmount()
  expect(document.activeElement).toBe(trigger)
})

it('only the topmost nested trap intercepts Tab and focusin', async () => {
  createTrigger()
  const outer = mount(PXFocusTrap, {
    attachTo: document.body,
    slots: {
      default: () => h('button', { id: 'outer-btn' }, 'Outer'),
    },
  })
  cleanup.push(() => outer.unmount())
  await nextTick()
  expect(document.activeElement?.id).toBe('outer-btn')

  const inner = mount(PXFocusTrap, {
    attachTo: document.body,
    slots: {
      default: () => [
        h('button', { id: 'inner-a' }, 'Inner A'),
        h('button', { id: 'inner-b' }, 'Inner B'),
      ],
    },
  })
  cleanup.push(() => inner.unmount())
  await nextTick()
  expect(document.activeElement?.id).toBe('inner-a')

  // Attempting to focus outer button while inner trap is active pulls focus into inner.
  document.getElementById('outer-btn')!.focus()
  expect(document.activeElement?.id).toBe('inner-a')

  inner.unmount()
  expect(document.activeElement?.id).toBe('outer-btn')
})

it('respects autoFocus false and restoreFocusOnDeactivate false', async () => {
  const trigger = createTrigger()
  const wrapper = mount(PXFocusTrap, {
    attachTo: document.body,
    props: { autoFocus: false, restoreFocusOnDeactivate: false },
    slots: { default: () => h('button', { id: 'opt-btn' }, 'Opt') },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(document.activeElement).toBe(trigger)
  document.getElementById('opt-btn')!.focus()
  wrapper.unmount()
  expect(document.activeElement).not.toBe(trigger)
})

it('preserves child precedence when traps are nested in a Vue template', async () => {
  const trigger = createTrigger()
  const wrapper = mount(
    {
      render() {
        return h(
          PXFocusTrap,
          { id: 'tpl-outer' },
          {
            default: () => [
              h('button', { id: 'tpl-outer-btn' }, 'Outer'),
              h(
                PXFocusTrap,
                { id: 'tpl-inner' },
                {
                  default: () => [
                    h('button', { id: 'tpl-inner-btn' }, 'Inner'),
                  ],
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

  // Child must stay on top and hold focus even though Vue runs child onMounted before parent onMounted.
  expect(document.activeElement?.id).toBe('tpl-inner-btn')
  document.getElementById('tpl-outer-btn')!.focus()
  expect(document.activeElement?.id).toBe('tpl-inner-btn')

  wrapper.unmount()
  expect(document.activeElement).toBe(trigger)
})

it('ignores Ctrl+Tab, keeps Shift+Tab from container inside, and handles positive tabindex and radio groups', async () => {
  createTrigger()
  const wrapper = mount(PXFocusTrap, {
    attachTo: document.body,
    props: { loop: true },
    slots: {
      default: () => [
        h('button', { id: 't-zero', tabindex: 0 }, 'Zero'),
        h('input', {
          id: 'r-1',
          type: 'radio',
          name: 'grp',
          checked: false,
        }),
        h('input', {
          id: 'r-2',
          type: 'radio',
          name: 'grp',
          checked: true,
        }),
        h('button', { id: 't-pos', tabindex: 2 }, 'Pos'),
      ],
    },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  const container = wrapper.element as HTMLElement
  const ctrlTab = new KeyboardEvent('keydown', {
    key: 'Tab',
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
  })
  container.dispatchEvent(ctrlTab)
  expect(ctrlTab.defaultPrevented).toBe(false)

  // Shift+Tab from container itself wraps inside to last tab stop (r-2).
  container.setAttribute('tabindex', '-1')
  container.focus()
  const shiftFromContainer = dispatchTab(container, true)
  expect(shiftFromContainer.defaultPrevented).toBe(true)
  expect(document.activeElement?.id).toBe('r-2')

  // Forward Tab from last tab stop (r-2) wraps to first tab stop (t-pos, tabindex=2).
  const wrapForward = dispatchTab(document.getElementById('r-2')!, false)
  expect(wrapForward.defaultPrevented).toBe(true)
  expect(document.activeElement?.id).toBe('t-pos')
})

it('does not restore focus when a non-top trap is deactivated out of order', async () => {
  const trigger = createTrigger()
  const outerActive = await import('vue').then((m) => m.ref(true))
  const wrapper = mount(
    {
      render() {
        return [
          h(
            PXFocusTrap,
            { active: outerActive.value },
            { default: () => h('button', { id: 'o-btn' }, 'Outer') },
          ),
          h(
            PXFocusTrap,
            { active: true },
            { default: () => h('button', { id: 'i-btn' }, 'Inner') },
          ),
        ]
      },
    },
    { attachTo: document.body },
  )
  cleanup.push(() => wrapper.unmount())
  await nextTick()
  expect(document.activeElement?.id).toBe('i-btn')

  outerActive.value = false
  await nextTick()
  expect(document.activeElement?.id).toBe('i-btn')
  expect(document.activeElement).not.toBe(trigger)
})
