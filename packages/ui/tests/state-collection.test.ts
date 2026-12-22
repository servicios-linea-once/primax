// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import {
  createCollection,
  createCollectionContext,
  PXCollection,
  PXCollectionItem,
} from '../src/state/collection'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('createCollection', () => {
  it('orders registered items by registration order, then by DOM order after markMounted', () => {
    const first = document.createElement('div')
    const second = document.createElement('div')
    const third = document.createElement('div')
    document.body.append(third, first, second)

    const col = createCollection()
    col.register({
      id: '1',
      value: 'one',
      disabled: false,
      getElement: () => first,
    })
    col.register({
      id: '2',
      value: 'two',
      disabled: true,
      getElement: () => second,
    })
    col.register({
      id: '3',
      value: 'three',
      disabled: false,
      getElement: () => third,
    })

    col.markMounted()
    expect(col.items.value.map((i) => i.value)).toEqual(['three', 'one', 'two'])
    expect(col.enabledItems.value.map((i) => i.value)).toEqual(['three', 'one'])
    expect(col.findByValue('one')?.id).toBe('1')
    expect(col.indexOf('one')).toBe(1)
    expect(col.indexOf('one', true)).toBe(1)
    expect(col.indexOf('two', true)).toBe(-1)
  })

  it('orders mixed connected and unmounted items transitively and deterministically', () => {
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    document.body.append(elB, elA)

    const col = createCollection()
    col.register({
      id: 'u1',
      value: 'u1',
      disabled: false,
      getElement: () => null,
    })
    col.register({
      id: 'a',
      value: 'a',
      disabled: false,
      getElement: () => elA,
    })
    col.register({
      id: 'u2',
      value: 'u2',
      disabled: false,
      getElement: () => null,
    })
    col.register({
      id: 'b',
      value: 'b',
      disabled: false,
      getElement: () => elB,
    })
    col.markMounted()

    // Connected nodes first in DOM order (b, a), then unmounted in registration order (u1, u2)
    expect(col.items.value.map((i) => i.value)).toEqual(['b', 'a', 'u1', 'u2'])
  })

  it('replaces duplicate ids and unregisters cleanly', () => {
    const col = createCollection()
    const stop1 = col.register({
      id: 'dup',
      value: 'old',
      disabled: false,
      getElement: () => null,
    })
    col.register({
      id: 'dup',
      value: 'new',
      disabled: true,
      getElement: () => null,
    })
    expect(col.items.value).toHaveLength(1)
    expect(col.findByValue('new')?.disabled).toBe(true)

    stop1()
    expect(col.items.value).toHaveLength(1)
  })
})

describe('createCollectionContext and PXCollection components', () => {
  it('provides and injects typed context and renders renderless scoped slots in DOM order', async () => {
    const customCtx = createCollectionContext<{ label: string }>('demo')
    const ChildReader = defineComponent({
      setup() {
        const ctx = customCtx.inject()
        return () => h('span', { class: 'ctx-state' }, ctx ? 'ok' : 'none')
      },
    })
    const standalone = mount(ChildReader)
    expect(standalone.text()).toBe('none')
    standalone.unmount()

    const Provider = defineComponent({
      setup() {
        customCtx.provide()
        return () => h(ChildReader)
      },
    })
    const provided = mount(Provider)
    expect(provided.text()).toBe('ok')
    provided.unmount()

    const App = defineComponent({
      setup() {
        return () =>
          h(PXCollection, null, {
            default: () => [
              h(
                PXCollectionItem,
                { value: 'b', disabled: false },
                {
                  default: ({
                    index,
                    setRef,
                  }: {
                    index: number
                    setRef: (el: Element | null) => void
                  }) =>
                    h(
                      'button',
                      {
                        ref: (el) => setRef(el as Element | null),
                        'data-idx': index,
                      },
                      'B',
                    ),
                },
              ),
              h(
                PXCollectionItem,
                { value: 'a', disabled: true },
                {
                  default: ({
                    index,
                    disabled,
                    setRef,
                  }: {
                    index: number
                    disabled: boolean
                    setRef: (el: Element | null) => void
                  }) =>
                    h(
                      'button',
                      {
                        ref: (el) => setRef(el as Element | null),
                        'data-idx': index,
                        disabled,
                      },
                      'A',
                    ),
                },
              ),
            ],
          })
      },
    })

    const wrapper = mount(App, { attachTo: document.body })
    await nextTick()
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(2)
    expect(buttons[0]?.attributes('data-idx')).toBe('0')
    expect(buttons[1]?.attributes('data-idx')).toBe('1')
    expect(buttons[1]?.attributes('disabled')).toBe('')
    wrapper.unmount()
  })
})
