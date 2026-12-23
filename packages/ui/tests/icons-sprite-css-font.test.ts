// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { parseIconName } from '../src/icons/contracts'
import { createCssIconProvider } from '../src/icons/cssProvider'
import { createIconFontProvider } from '../src/icons/fontProvider'
import { PXIconProvider } from '../src/icons/provider'
import { createIconRegistry } from '../src/icons/registry'
import { PXIcon } from '../src/icons/renderer'
import {
  createSpriteIconProvider,
  createSvgSprite,
} from '../src/icons/spriteProvider'

describe('sprite SVG builder and provider (ICON.018)', () => {
  it('builds sanitized <symbol> sprite markup, ignores unsafe IDs, and validates hrefs', () => {
    const sprite = createSvgSprite(
      {
        check:
          '<svg viewBox="0 0 24 24"><script>bad()</script><path d="M5 12l4 4L19 6"/></svg>',
        dot: { body: '<circle cx="8" cy="8" r="3"/>', viewBox: '0 0 16 16' },
        stripped: '<script>evil()</script>',
        emptySvg: '<svg viewBox="0 0 24 24"></svg>',
        selfClosing: '<svg viewBox="0 0 24 24"/>',
        __proto__: '<path d="M0 0"/>',
        'bad"id': '<path d="M0 0"/>',
      },
      { prefix: 'px-icon-' },
    )

    expect(sprite.count).toBe(2)
    expect(sprite.ids).toEqual(['px-icon-check', 'px-icon-dot'])
    expect(sprite.markup).toContain(
      '<symbol id="px-icon-check" viewBox="0 0 24 24"><path d="M5 12l4 4L19 6"/></symbol>',
    )
    expect(sprite.markup).toContain(
      '<symbol id="px-icon-dot" viewBox="0 0 16 16"><circle cx="8" cy="8" r="3"/></symbol>',
    )
    expect(sprite.markup).not.toContain('<script')
    expect(sprite.markup).not.toContain('stripped')
    expect(sprite.markup).not.toContain('emptySvg')

    const adapter = createSpriteIconProvider({
      collection: 'sprite',
      baseHref: '/assets/icons.svg',
      prefix: 'px-icon-',
      icons: ['check', 'dot'],
    })
    expect(adapter.resolve?.(parseIconName('sprite:check'))).toEqual({
      format: 'sprite',
      collection: 'sprite',
      name: 'check',
      href: '/assets/icons.svg#px-icon-check',
      viewBox: '0 0 24 24',
    })
    expect(adapter.resolve?.(parseIconName('sprite:unknown'))).toBeNull()

    for (const badBase of [
      'javascript:alert(1)',
      '#px',
      '/assets/icons.svg#old',
    ]) {
      const unsafe = createSpriteIconProvider({
        collection: 'bad',
        baseHref: badBase,
      })
      expect(unsafe.supports?.(parseIconName('bad:check'))).toBe(false)
      expect(unsafe.resolve?.(parseIconName('bad:check'))).toBeNull()
    }
  })
})

describe('CSS icon provider (ICON.019)', () => {
  it('resolves prefix and classMap classes safely and rejects unsafe class strings', async () => {
    const adapter = createCssIconProvider({
      collection: 'css',
      prefix: 'i-px-',
      classMap: {
        star: 'i-custom-star text-yellow-500',
        evil: 'bad;color:red',
      },
    })

    expect(adapter.resolve?.(parseIconName('css:star'))).toEqual({
      format: 'css',
      collection: 'css',
      name: 'star',
      className: 'i-custom-star text-yellow-500',
    })
    expect(adapter.resolve?.(parseIconName('css:home'))).toEqual({
      format: 'css',
      collection: 'css',
      name: 'home',
      className: 'i-px-home',
    })
    expect(adapter.resolve?.(parseIconName('css:evil'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('css:__proto__'))).toBeNull()

    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXIconProvider,
            {
              registry: createIconRegistry(),
              initialAdapters: [adapter],
              config: { defaultCollection: 'css' },
            },
            { default: () => h(PXIcon, { name: 'star', label: 'Favorito' }) },
          ),
      }),
    )
    expect(html).toContain('i-custom-star text-yellow-500')
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="Favorito"')
  })
})

describe('icon font provider (ICON.020)', () => {
  it('resolves string and object glyph entries with combined classes and labels', async () => {
    const adapter = createIconFontProvider({
      collection: 'font',
      className: 'px-glyph',
      glyphs: {
        star: '★',
        alert: { glyph: '!', className: 'px-glyph-alert', label: 'Alerta' },
        unsafe: { glyph: 'x', className: 'bad{color:red}' },
      },
    })

    expect(adapter.resolve?.(parseIconName('font:star'))).toEqual({
      format: 'font',
      collection: 'font',
      name: 'star',
      glyph: '★',
      className: 'px-glyph',
    })
    expect(adapter.resolve?.(parseIconName('font:alert'))).toEqual({
      format: 'font',
      collection: 'font',
      name: 'alert',
      glyph: '!',
      className: 'px-glyph px-glyph-alert',
      label: 'Alerta',
    })
    expect(adapter.resolve?.(parseIconName('font:unsafe'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('font:__proto__'))).toBeNull()

    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXIconProvider,
            {
              registry: createIconRegistry(),
              initialAdapters: [adapter],
              config: { defaultCollection: 'font' },
            },
            { default: () => h(PXIcon, { name: 'alert' }) },
          ),
      }),
    )
    expect(html).toContain('px-glyph px-glyph-alert')
    expect(html).toContain('!')
    expect(html).toContain('aria-label="Alerta"')
  })
})
