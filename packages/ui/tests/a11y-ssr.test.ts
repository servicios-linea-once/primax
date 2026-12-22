// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  createAnnouncer,
  createIdGenerator,
  PXDirectionProvider,
  PXLiveRegion,
  PXNamespaceProvider,
  PXVisuallyHidden,
  usePXId,
} from '../src/a11y'

describe('@primaxui/ui/a11y SSR (node environment)', () => {
  it('renders all a11y components safely without DOM globals', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXNamespaceProvider,
            { prefix: 'App' },
            {
              default: () =>
                h(
                  PXDirectionProvider,
                  { dir: 'rtl', applyDir: true },
                  {
                    default: () => [
                      h(PXVisuallyHidden, null, { default: () => 'SR text' }),
                      h(PXLiveRegion, {
                        message: 'Listo',
                        politeness: 'polite',
                      }),
                    ],
                  },
                ),
            },
          ),
      }),
    )

    expect(html).toContain('dir="rtl"')
    expect(html).toContain('SR text')
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('Listo')
  })

  it('keeps usePXId deterministic and createAnnouncer safe as no-op in Node', async () => {
    const renderId = () =>
      renderToString(
        createSSRApp({
          setup() {
            const id = usePXId({ prefix: () => 'Field' })
            return () => h('span', { id: id.value }, id.value)
          },
        }),
      )
    const first = await renderId()
    const second = await renderId()
    expect(first).toBe(second)
    expect(first).toContain('field-')

    const gen = createIdGenerator('Item')
    expect(gen()).toBe('item-1')

    const ann = createAnnouncer()
    expect(() => ann.announce('SSR')).not.toThrow()
    expect(() => ann.clear()).not.toThrow()
    expect(() => ann.destroy()).not.toThrow()
    expect(ann.lastMessage).toBe('')
  })
})
