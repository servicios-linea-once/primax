// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  createCollection,
  PXCollection,
  PXCollectionItem,
  PXDisclosure,
  PXFormControl,
  useControllableState,
  useSelection,
  type PXDisclosureController,
  type PXFormControlContext,
} from '../src/state'

describe('@primaxui/ui/state SSR (node environment)', () => {
  it('renders PXCollection, PXFormControl and PXDisclosure cleanly without DOM globals', async () => {
    const colHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(PXCollection, null, {
            default: () => [
              h(
                PXCollectionItem,
                { value: 'first' },
                {
                  default: ({ index }: { index: number }) =>
                    h('span', `item-${index}`),
                },
              ),
              h(
                PXCollectionItem,
                { value: 'second', disabled: true },
                {
                  default: ({ index }: { index: number }) =>
                    h('span', `item-${index}`),
                },
              ),
            ],
          }),
      }),
    )
    expect(colHtml).toContain('item-0')
    expect(colHtml).toContain('item-1')

    const formHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXFormControl,
            { id: 'ssr-field', description: 'Help', error: 'Err' },
            {
              default: ({ control }: { control: PXFormControlContext }) =>
                h('input', control.controlAttrs.value),
            },
          ),
      }),
    )
    expect(formHtml).toContain('id="ssr-field"')
    expect(formHtml).toContain('aria-invalid="true"')
    expect(formHtml).toContain('ssr-field-error')

    const discHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXDisclosure,
            { id: 'ssr-disc', defaultOpen: false },
            {
              default: (api: PXDisclosureController) =>
                h('div', [
                  h('button', api.triggerProps.value, 'Open'),
                  h('div', api.contentProps.value, 'Body'),
                ]),
            },
          ),
      }),
    )
    expect(discHtml).toContain('aria-expanded="false"')
    expect(discHtml).toContain('id="ssr-disc-content"')
  })

  it('runs state composables safely in Node without DOM globals', () => {
    const controlled = useControllableState({
      prop: () => undefined,
      defaultProp: 'ok',
    })
    expect(controlled.value).toBe('ok')

    const col = createCollection()
    col.register({
      id: '1',
      value: 'a',
      disabled: false,
      getElement: () => null,
    })
    col.markMounted()
    expect(col.items.value.map((i) => i.value)).toEqual(['a'])

    const sel = useSelection({ mode: () => 'multiple', defaultValue: ['a'] })
    sel.select('b')
    expect(sel.selected.value).toEqual(['a', 'b'])
  })
})
