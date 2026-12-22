// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, it } from 'vitest'
import {
  PXPortal,
  PXPresence,
  PXPrimitive,
  PXSlot,
} from '../src/headless/index'

it('renders headless primitives on Node SSR without document or window globals', async () => {
  expect(typeof document).toBe('undefined')
  expect(typeof window).toBe('undefined')

  const primitiveHtml = await renderToString(
    createSSRApp({
      render: () => h(PXPrimitive, { as: 'input', type: 'text', value: 'ssr' }),
    }),
  )
  expect(primitiveHtml).toBe('<input type="text" value="ssr">')

  const slotHtml = await renderToString(
    createSSRApp({
      render: () =>
        h(
          PXSlot,
          { class: 's', onclick: 'alert(1)', href: 'javascript:alert(1)' },
          { default: () => h('a', { href: '/ok' }, 'Safe') },
        ),
    }),
  )
  expect(slotHtml).toBe('<a class="s" href="/ok">Safe</a>')

  const portalHtml = await renderToString(
    createSSRApp({
      render: () =>
        h(
          PXPortal,
          { to: '#nowhere' },
          { default: () => h('div', { class: 'p' }, 'Portal SSR') },
        ),
    }),
  )
  expect(portalHtml).toContain('<div class="p">Portal SSR</div>')

  const presenceOpen = await renderToString(
    createSSRApp({
      render: () =>
        h(
          PXPresence,
          { present: true },
          { default: () => h('section', 'Visible') },
        ),
    }),
  )
  expect(presenceOpen).toBe('<section>Visible</section>')

  const presenceClosed = await renderToString(
    createSSRApp({
      render: () =>
        h(
          PXPresence,
          { present: false },
          { default: () => h('section', 'Hidden') },
        ),
    }),
  )
  expect(presenceClosed).toBe('<!---->')
})
