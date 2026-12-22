import { renderToString } from '@vue/server-renderer'
import { createSSRApp, h } from 'vue'
import { expect, test } from 'vitest'
import { PXButton, PXDialog, PXInput, PXTable } from '../src/index'

test('renders the four public components without a browser or Motion', async () => {
  expect(typeof window).toBe('undefined')
  const app = createSSRApp({
    render: () =>
      h('main', [
        h(PXButton, { href: '#form' }, () => 'Ir al formulario'),
        h(PXInput, {
          label: 'Nombre',
          id: 'form',
          modelValue: '',
          error: 'Completa el nombre',
        }),
        h(PXDialog, { title: 'Confirmar', modelValue: false }),
        h(PXTable<'id', { id: number; name: string }>, {
          caption: 'Participantes',
          columns: [{ key: 'name', label: 'Nombre' }],
          rows: [{ id: 1, name: 'Elena' }],
          rowKey: 'id',
        }),
      ]),
  })

  const html = await renderToString(app)
  expect(html).toContain('href="#form"')
  expect(html).toContain('aria-describedby="form-error"')
  expect(html).toContain('id="form-error"')
  expect(html).toMatch(/<dialog\s+aria-labelledby="/)
  expect(html).toContain('<caption')
  expect(html).toContain('Elena')
})
