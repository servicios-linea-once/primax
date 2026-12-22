// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { PXNamespaceProvider } from '../src/a11y/namespace'
import { createIdGenerator, usePXId } from '../src/a11y/uniqueId'

describe('usePXId and createIdGenerator', () => {
  it('honors explicit id, trims whitespace-only id to fallback, and generates distinct prefixed ids', () => {
    const Reader = defineComponent({
      props: { id: String, prefix: String },
      setup(props) {
        const id = usePXId({
          id: () => props.id,
          prefix: () => props.prefix,
        })
        return () => h('span', id.value)
      },
    })

    const App = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(Reader, { id: '  explicit-id  ' }),
            h(Reader, { id: '   ' }),
            h(Reader, { prefix: 'Modal' }),
            h(
              PXNamespaceProvider,
              { prefix: 'Acme' },
              {
                default: () => [
                  h(Reader),
                  h(Reader),
                  h(Reader, { prefix: '   ' }),
                ],
              },
            ),
          ])
      },
    })

    const wrapper = mount(App)
    const ids = wrapper.findAll('span').map((s) => s.text())
    expect(ids[0]).toBe('explicit-id')
    expect(ids[1]).toMatch(/^px-.+/)
    expect(ids[2]).toMatch(/^modal-.+/)
    expect(ids[3]).toMatch(/^acme-.+/)
    expect(ids[4]).toMatch(/^acme-.+/)
    expect(ids[5]).toMatch(/^acme-.+/)
    expect(new Set(ids).size).toBe(6)
    wrapper.unmount()
  })

  it('generates sequential sanitized ids with createIdGenerator', () => {
    const nextAcme = createIdGenerator('Acme!')
    expect(nextAcme()).toBe('acme-1')
    expect(nextAcme()).toBe('acme-2')

    const nextInvalid = createIdGenerator('99')
    expect(nextInvalid()).toBe('px-1')
  })
})
