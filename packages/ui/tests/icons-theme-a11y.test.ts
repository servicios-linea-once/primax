// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { createIconTitleId, resolveIconA11y } from '../src/icons/a11y'
import { registerFallbackIcons } from '../src/icons/fallback'
import { PXIconProvider } from '../src/icons/provider'
import { createIconRegistry } from '../src/icons/registry'
import { PXIcon } from '../src/icons/renderer'
import {
  DEFAULT_ICON_THEME,
  createIconTheme,
  mergeIconThemes,
  resolveIconThemeStyle,
  resolveIconThemeVars,
} from '../src/icons/theme'

describe('icon theme helpers (ICON.011)', () => {
  it('returns safe defaults and falls back on invalid sizes, stroke widths, colors, or vars', () => {
    expect(DEFAULT_ICON_THEME.size).toBe('md')
    expect(DEFAULT_ICON_THEME.strokeWidth).toBe(2)
    expect(DEFAULT_ICON_THEME.color).toBe('currentColor')

    const valid = createIconTheme({
      size: 'lg',
      strokeWidth: 1.5,
      color: '#1d4ed8',
      className: 'px-icon-brand',
      vars: {
        '--px-icon-gap': '4px',
        '--not-icon': 'red',
        '--px-icon-evil': 'url(https://evil.test/x)',
        '--px-icon-ctrl': 'red\nblue',
      },
    })
    expect(valid.size).toBe('lg')
    expect(valid.strokeWidth).toBe(1.5)
    expect(valid.color).toBe('#1d4ed8')
    expect(valid.className).toBe('px-icon-brand')
    expect(valid.vars).toEqual({ '--px-icon-gap': '4px' })

    const invalid = createIconTheme({
      size: -4,
      strokeWidth: Number.NaN,
      color: 'javascript:alert(1)',
    })
    expect(invalid.size).toBe('md')
    expect(invalid.strokeWidth).toBe(2)
    expect(invalid.color).toBe('currentColor')
  })

  it('builds CSS variable maps, inline styles, and merges themes cleanly', () => {
    const base = createIconTheme({
      size: 'sm',
      strokeWidth: 1.75,
      color: 'currentColor',
      vars: { '--px-icon-opacity': '0.9' },
    })
    const merged = mergeIconThemes(base, {
      size: 28,
      className: 'accent',
      vars: { '--px-icon-gap': '6px' },
    })
    expect(merged.size).toBe(28)
    expect(merged.strokeWidth).toBe(1.75)
    expect(merged.className).toBe('accent')
    expect(resolveIconThemeVars(merged)).toEqual({
      '--px-icon-size': '28px',
      '--px-icon-stroke-width': '1.75',
      '--px-icon-color': 'currentColor',
      '--px-icon-opacity': '0.9',
      '--px-icon-gap': '6px',
    })
    expect(resolveIconThemeStyle(merged)).toMatchObject({
      width: '28px',
      height: '28px',
      color: 'currentColor',
      '--px-icon-stroke-width': '1.75',
    })
  })
})

describe('icon accessibility helpers (ICON.012)', () => {
  it('resolves decorative, labeled, titleId, and focusable attributes deterministically', () => {
    const decorative = resolveIconA11y({})
    expect(decorative).toEqual({
      isDecorative: true,
      title: null,
      attrs: { 'aria-hidden': 'true', focusable: 'false' },
    })

    const forcedDecorative = resolveIconA11y({
      label: 'Cerrar',
      decorative: true,
    })
    expect(forcedDecorative.isDecorative).toBe(true)
    expect(forcedDecorative.attrs).toEqual({
      'aria-hidden': 'true',
      focusable: 'false',
    })

    const labeled = resolveIconA11y({ label: '  Guardar  ' })
    expect(labeled).toEqual({
      isDecorative: false,
      title: 'Guardar',
      attrs: { role: 'img', 'aria-label': 'Guardar', focusable: 'false' },
    })

    const withTitleId = resolveIconA11y({
      title: 'Alerta',
      titleId: 'icon-alert-1',
      focusable: true,
    })
    expect(withTitleId).toEqual({
      isDecorative: false,
      title: 'Alerta',
      attrs: { role: 'img', 'aria-labelledby': 'icon-alert-1' },
    })

    // Unsafe titleId falls back to aria-label
    const unsafeTitleId = resolveIconA11y({
      title: 'Info',
      titleId: 'bad id" onclick=1',
    })
    expect(unsafeTitleId.attrs).toEqual({
      role: 'img',
      'aria-label': 'Info',
      focusable: 'false',
    })

    const id1 = createIconTitleId()
    const id2 = createIconTitleId('custom')
    expect(id1).toMatch(/^px-icon-title-\d+$/)
    expect(id2).toMatch(/^custom-\d+$/)
    expect(id1).not.toBe(id2)
  })

  it('integrates resolveIconA11y in PXIcon SSR output including <title> when titleId is set', async () => {
    const registry = createIconRegistry()
    registerFallbackIcons(registry)
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXIconProvider,
            { registry },
            {
              default: () =>
                h(PXIcon, {
                  name: 'info',
                  title: 'Información',
                  titleId: 'px-info-title',
                }),
            },
          ),
      }),
    )
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-labelledby="px-info-title"')
    expect(html).toContain('focusable="false"')
    expect(html).toContain('<title id="px-info-title">Información</title>')
    expect(html).not.toContain('aria-hidden')
  })
})
