// @vitest-environment node
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it, vi } from 'vitest'
import { FALLBACK_ICONS, registerFallbackIcons } from '../src/icons/fallback'
import { PXIconProvider } from '../src/icons/provider'
import { createIconRegistry } from '../src/icons/registry'
import {
  ICON_SIZE_MAP,
  PXIcon,
  parseSvgNodes,
  resolveIconSize,
} from '../src/icons/renderer'

describe('parseSvgNodes and size helpers', () => {
  it('resolves token and numeric sizes safely', () => {
    expect(ICON_SIZE_MAP.md).toBe(20)
    expect(resolveIconSize('sm')).toBe(16)
    expect(resolveIconSize(30)).toBe(30)
    expect(resolveIconSize(-5, 'lg')).toBe(24)
    expect(resolveIconSize(Number.NaN, 'sm')).toBe(16)
  })

  it('keeps only allowlisted SVG primitives and attributes, stripping scripts, foreignObject, styles, and event handlers', () => {
    const parsed = parseSvgNodes(
      '<script>alert(1)</script><path d="M1 1" onclick="bad()" style="fill:red"/><foreignObject><div/></foreignObject><style>.x{}</style><g transform="rotate(90)"><circle cx="12" cy="12" r="5" href="javascript:alert(1)"/></g>',
    )
    expect(parsed).toEqual([
      { tag: 'path', attrs: { d: 'M1 1' }, children: [] },
      {
        tag: 'g',
        attrs: { transform: 'rotate(90)' },
        children: [
          {
            tag: 'circle',
            attrs: { cx: '12', cy: '12', r: '5' },
            children: [],
          },
        ],
      },
    ])

    // Every local fallback icon parses cleanly to >= 1 safe SVG node
    for (const [name, def] of Object.entries(FALLBACK_ICONS)) {
      const nodes = parseSvgNodes(def.body ?? '')
      expect(
        nodes.length,
        `fallback icon "${name}" should parse`,
      ).toBeGreaterThan(0)
    }
  })
})

describe('PXIcon SSR renderer', () => {
  it('renders decorative and labeled accessible icons across svg, sprite, component, css, font, and missing formats', async () => {
    const registry = createIconRegistry()
    registerFallbackIcons(registry)
    registry.register('sprite-ok', {
      format: 'sprite',
      href: '#icon-check',
    })
    registry.register('sprite-bad', {
      format: 'sprite',
      href: 'javascript:alert(1)',
    })
    registry.register('sprite-proto-rel', {
      format: 'sprite',
      href: '//evil.example/sprite.svg#x',
    })
    registry.register('css-ok', {
      format: 'css',
      className: 'i-custom-star',
    })
    registry.register('font-ok', {
      format: 'font',
      className: 'px-font-icon',
      glyph: '★',
    })
    registry.register('comp-ok', {
      format: 'component',
      component: defineComponent({
        setup: () => () => h('svg', { 'data-comp': 'yes' }),
      }),
    })

    const renderIcon = async (props: Record<string, unknown>) =>
      renderToString(
        createSSRApp({
          render: () =>
            h(
              PXIconProvider,
              { registry },
              { default: () => h(PXIcon, props as never) },
            ),
        }),
      )

    // Decorative by default -> aria-hidden="true", no role="img"
    const decorative = await renderIcon({ name: 'check', size: 'lg' })
    expect(decorative).toContain('<svg')
    expect(decorative).toContain('width="24"')
    expect(decorative).toContain('aria-hidden="true"')
    expect(decorative).not.toContain('role="img"')
    expect(decorative).toContain('<path d="M5 12.5l4.5 4.5L19 7.5">')

    // Labeled -> role="img" + aria-label, no aria-hidden
    const labeled = await renderIcon({
      name: 'close',
      label: 'Cerrar',
      size: 18,
    })
    expect(labeled).toContain('role="img"')
    expect(labeled).toContain('aria-label="Cerrar"')
    expect(labeled).not.toContain('aria-hidden')
    expect(labeled).toContain('width="18"')

    // Sprite safe vs unsafe
    const spriteOk = await renderIcon({ name: 'sprite-ok' })
    expect(spriteOk).toContain('<use href="#icon-check"></use>')
    expect(await renderIcon({ name: 'sprite-bad' })).not.toContain('<use')
    expect(await renderIcon({ name: 'sprite-proto-rel' })).not.toContain('<use')

    // CSS, font, component, missing
    expect(await renderIcon({ name: 'css-ok' })).toContain('i-custom-star')
    const fontHtml = await renderIcon({ name: 'font-ok' })
    expect(fontHtml).toContain('px-font-icon')
    expect(fontHtml).toContain('★')
    expect(await renderIcon({ name: 'comp-ok' })).toContain('data-comp="yes"')
    const missingHtml = await renderIcon({ name: 'unknown-missing' })
    expect(missingHtml).not.toContain('<svg')
    expect(missingHtml).not.toContain('<span')
    expect(missingHtml).toContain('<!---->')
  })

  it('strips dangerous/conflicting attrs on PXIcon and blocks comments, CDATA, and external url() in parseSvgNodes', async () => {
    expect(
      parseSvgNodes(
        '<!-- <script> --><path d="M1 1" fill="url(https://evil.test/x.svg#p)" stroke="url(#local-grad)"/>',
      ),
    ).toEqual([
      {
        tag: 'path',
        attrs: { d: 'M1 1', stroke: 'url(#local-grad)' },
        children: [],
      },
    ])
    expect(parseSvgNodes('<!-- <path d="M9 9"/> -->')).toEqual([])
    expect(parseSvgNodes('<![CDATA[<path d="M9 9"/>]]>')).toEqual([])

    const registry = createIconRegistry()
    registerFallbackIcons(registry)
    const renderRaw = async (props: Record<string, unknown>) =>
      renderToString(
        createSSRApp({
          render: () =>
            h(
              PXIconProvider,
              { registry },
              { default: () => h(PXIcon, props as never) },
            ),
        }),
      )

    const injected = await renderRaw({
      name: 'check',
      innerHTML: '<script>alert(1)</script>',
      textContent: 'evil',
      role: 'img',
      'aria-label': 'Bad',
    })
    expect(injected).not.toContain('<script>')
    expect(injected).not.toContain('evil')
    expect(injected).not.toContain('role="img"')
    expect(injected).not.toContain('aria-label="Bad"')
    expect(injected).toContain('aria-hidden="true"')

    const labeledConflict = await renderRaw({
      name: 'close',
      label: 'Cerrar',
      'aria-hidden': 'true',
    })
    expect(labeledConflict).toContain('role="img"')
    expect(labeledConflict).toContain('aria-label="Cerrar"')
    expect(labeledConflict).not.toContain('aria-hidden')
  })
})

it('renders a lazy fallback in Node without loading or forwarding lazy', async () => {
  const load = vi.fn(async () => FALLBACK_ICONS.check!)
  const app = createSSRApp({
    render: () =>
      h(
        PXIconProvider,
        {
          initialAdapters: [{ name: 'async', load }],
          config: { fallback: FALLBACK_ICONS.info },
        },
        {
          default: () =>
            h(PXIcon, { name: 'demo:star', lazy: true, label: 'Star' }),
        },
      ),
  })
  const html = await renderToString(app)
  expect(load).not.toHaveBeenCalled()
  expect(html).toContain('<circle')
  expect(html).toContain('aria-label="Star"')
  expect(html).not.toMatch(/\slazy[\s=>]/)
})
