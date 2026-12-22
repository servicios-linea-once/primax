// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { h, nextTick, ref } from 'vue'
import { afterEach, expect, it } from 'vitest'
import {
  PXRovingFocusGroup,
  PXRovingFocusItem,
} from '../src/focus/PXRovingFocus'

const cleanup: Array<() => void> = []
afterEach(() => {
  while (cleanup.length > 0) cleanup.pop()?.()
})

function renderItem(value: string, disabled = false) {
  return h(
    PXRovingFocusItem,
    { value, disabled },
    {
      default: ({
        tabIndex,
        onKeydown,
        onFocus,
      }: {
        tabIndex: number
        onKeydown: (e: KeyboardEvent) => void
        onFocus: () => void
      }) =>
        h(
          'button',
          {
            id: `item-${value}`,
            tabindex: tabIndex,
            disabled: disabled || undefined,
            onKeydown,
            onFocus,
          },
          value,
        ),
    },
  )
}

function keydown(el: HTMLElement, key: string) {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  )
}

it('assigns tabindex 0 only to one enabled item and skips disabled items', async () => {
  const wrapper = mount(PXRovingFocusGroup, {
    attachTo: document.body,
    slots: {
      default: () => [
        renderItem('a', true),
        renderItem('b'),
        renderItem('c', true),
        renderItem('d'),
      ],
    },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  expect(document.getElementById('item-a')!.getAttribute('tabindex')).toBe('-1')
  expect(document.getElementById('item-b')!.getAttribute('tabindex')).toBe('0')
  expect(document.getElementById('item-c')!.getAttribute('tabindex')).toBe('-1')
  expect(document.getElementById('item-d')!.getAttribute('tabindex')).toBe('-1')

  document.getElementById('item-b')!.focus()
  keydown(document.getElementById('item-b')!, 'ArrowRight')
  await nextTick()
  expect(document.activeElement?.id).toBe('item-d')
  expect(document.getElementById('item-b')!.getAttribute('tabindex')).toBe('-1')
  expect(document.getElementById('item-d')!.getAttribute('tabindex')).toBe('0')
})

it('reverses horizontal arrows in RTL, supports vertical mode, Home/End, and loop false', async () => {
  const wrapper = mount(PXRovingFocusGroup, {
    attachTo: document.body,
    props: { orientation: 'horizontal', dir: 'rtl', loop: true },
    slots: {
      default: () => [renderItem('1'), renderItem('2'), renderItem('3')],
    },
  })
  cleanup.push(() => wrapper.unmount())
  await nextTick()

  const i1 = document.getElementById('item-1')!
  i1.focus()
  keydown(i1, 'ArrowLeft')
  await nextTick()
  expect(document.activeElement?.id).toBe('item-2')

  keydown(document.getElementById('item-2')!, 'End')
  await nextTick()
  expect(document.activeElement?.id).toBe('item-3')

  keydown(document.getElementById('item-3')!, 'Home')
  await nextTick()
  expect(document.activeElement?.id).toBe('item-1')

  await wrapper.setProps({ orientation: 'vertical', dir: 'ltr', loop: false })
  keydown(document.getElementById('item-1')!, 'ArrowUp')
  await nextTick()
  expect(document.activeElement?.id).toBe('item-1')
  keydown(document.getElementById('item-1')!, 'ArrowDown')
  await nextTick()
  expect(document.activeElement?.id).toBe('item-2')
})

it('falls back to the first enabled item when the active item unmounts or becomes disabled', async () => {
  const showSecond = ref(true)
  const disableFirst = ref(false)
  const active = ref<string | null>('b')

  const wrapper = mount(
    {
      render() {
        return h(
          PXRovingFocusGroup,
          {
            modelValue: active.value,
            'onUpdate:modelValue': (val: string | null) => {
              active.value = val
            },
          },
          {
            default: () => [
              renderItem('a', disableFirst.value),
              showSecond.value ? renderItem('b') : null,
              renderItem('c'),
            ],
          },
        )
      },
    },
    { attachTo: document.body },
  )
  cleanup.push(() => wrapper.unmount())
  await nextTick()
  expect(document.getElementById('item-b')!.getAttribute('tabindex')).toBe('0')

  showSecond.value = false
  await nextTick()
  expect(document.getElementById('item-a')!.getAttribute('tabindex')).toBe('0')

  disableFirst.value = true
  await nextTick()
  expect(document.getElementById('item-c')!.getAttribute('tabindex')).toBe('0')
})
