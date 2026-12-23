// @vitest-environment node
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { parseIconName } from '../src/icons/contracts'
import { createLocalSvgProvider } from '../src/icons/localSvgProvider'
import { PXIconProvider } from '../src/icons/provider'
import { createIconRegistry } from '../src/icons/registry'
import { PXIcon } from '../src/icons/renderer'
import {
  createVueIconProvider,
  isVueComponentObject,
} from '../src/icons/vueProvider'

describe('createLocalSvgProvider (ICON.014)', () => {
  it('resolves sync SVG strings and full SVG documents, sanitizing by default and isolating unsafe keys', () => {
    const adapter = createLocalSvgProvider({
      name: 'brand-local',
      collection: 'brand',
      icons: {
        star: '<svg viewBox="0 0 32 32" onload="evil()"><script>alert(1)</script><path d="M16 2l4 10h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z" onclick="bad()"/></svg>',
        dot: '<circle cx="12" cy="12" r="4"/>',
        unsafeRaw: '<path d="M1 1"/><script>x</script>',
      },
    })

    expect(adapter.name).toBe('brand-local')
    expect(adapter.supports?.(parseIconName('brand:star'))).toBe(true)
    expect(adapter.supports?.(parseIconName('other:star'))).toBe(false)

    const star = adapter.resolve?.(parseIconName('brand:star'))
    expect(star).toEqual({
      format: 'svg',
      collection: 'brand',
      name: 'star',
      viewBox: '0 0 32 32',
      body: '<path d="M16 2l4 10h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z"/>',
    })

    const dot = adapter.resolve?.(parseIconName('brand:dot'))
    expect(dot?.viewBox).toBe('0 0 24 24')
    expect(dot?.body).toBe('<circle cx="12" cy="12" r="4"/>')

    expect(adapter.resolve?.(parseIconName('brand:__proto__'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('brand:missing'))).toBeNull()

    const unsanitized = createLocalSvgProvider({
      collection: 'raw',
      sanitize: false,
      icons: {
        keep: '<svg viewBox="0 0 16 16"><path d="M0 0h16"/></svg>',
      },
    })
    expect(unsanitized.resolve?.(parseIconName('raw:keep'))?.viewBox).toBe(
      '0 0 16 16',
    )
  })

  it('loads lazy sync/async SVG loaders and isolates thrown errors or rejections', async () => {
    const adapter = createLocalSvgProvider({
      collection: 'lazy-svg',
      icons: {
        asyncOk: async () =>
          '<svg viewBox="0 0 20 20"><script>bad()</script><rect x="2" y="2" width="16" height="16"/></svg>',
        syncFn: () => '<path d="M2 2h16"/>',
        boom: async () => {
          throw new Error('network error')
        },
        syncBoom: () => {
          throw new Error('sync fail')
        },
        invalid: async () => '' as string,
      },
    })

    // Lazy functions do not execute during sync resolve()
    expect(adapter.resolve?.(parseIconName('lazy-svg:asyncOk'))).toBeNull()

    const loaded = await adapter.load?.(parseIconName('lazy-svg:asyncOk'))
    expect(loaded).toEqual({
      format: 'svg',
      collection: 'lazy-svg',
      name: 'asyncOk',
      viewBox: '0 0 20 20',
      body: '<rect x="2" y="2" width="16" height="16"/>',
    })

    const syncLoaded = await adapter.load?.(parseIconName('lazy-svg:syncFn'))
    expect(syncLoaded?.body).toBe('<path d="M2 2h16"/>')

    expect(await adapter.load?.(parseIconName('lazy-svg:boom'))).toBeNull()
    expect(await adapter.load?.(parseIconName('lazy-svg:syncBoom'))).toBeNull()
    expect(await adapter.load?.(parseIconName('lazy-svg:invalid'))).toBeNull()
  })
})

describe('createVueIconProvider (ICON.015)', () => {
  it('resolves sync Vue component objects, loads async lazy loaders (including default export), and isolates errors', async () => {
    const BadgeIcon = defineComponent({
      name: 'BadgeIcon',
      setup: () => () => h('svg', { 'data-vue-icon': 'badge' }),
    })
    const AsyncIcon = defineComponent({
      name: 'AsyncIcon',
      setup: () => () => h('svg', { 'data-vue-icon': 'async' }),
    })

    expect(isVueComponentObject(BadgeIcon)).toBe(true)
    expect(isVueComponentObject(() => null)).toBe(false)
    expect(isVueComponentObject({})).toBe(false)
    expect(isVueComponentObject(null)).toBe(false)

    const adapter = createVueIconProvider({
      name: 'vue-kit',
      collection: 'vue',
      icons: {
        badge: BadgeIcon,
        lazyDirect: async () => AsyncIcon,
        lazyDefault: async () => ({ default: AsyncIcon }),
        broken: async () => {
          throw new Error('chunk failed')
        },
        invalid: async () => ({}) as never,
      },
    })

    expect(adapter.name).toBe('vue-kit')
    const syncDef = adapter.resolve?.(parseIconName('vue:badge'))
    expect(syncDef).toMatchObject({
      format: 'component',
      collection: 'vue',
      name: 'badge',
      component: BadgeIcon,
    })

    // Lazy loader not called synchronously
    expect(adapter.resolve?.(parseIconName('vue:lazyDirect'))).toBeNull()

    const loadedDirect = await adapter.load?.(parseIconName('vue:lazyDirect'))
    expect(loadedDirect?.component).toBe(AsyncIcon)

    const loadedDefault = await adapter.load?.(parseIconName('vue:lazyDefault'))
    expect(loadedDefault?.component).toBe(AsyncIcon)

    expect(await adapter.load?.(parseIconName('vue:broken'))).toBeNull()
    expect(await adapter.load?.(parseIconName('vue:invalid'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('vue:__proto__'))).toBeNull()

    // SSR integration with PXIconProvider + PXIcon
    const registry = createIconRegistry()
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            PXIconProvider,
            {
              registry,
              initialAdapters: [adapter],
              config: { defaultCollection: 'vue' },
            },
            { default: () => h(PXIcon, { name: 'badge', label: 'Insignia' }) },
          ),
      }),
    )
    expect(html).toContain('data-vue-icon="badge"')
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="Insignia"')
  })
})
