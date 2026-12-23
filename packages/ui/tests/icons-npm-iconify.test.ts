// @vitest-environment node
import { defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { parseIconName } from '../src/icons/contracts'
import { createIconifyProvider } from '../src/icons/iconifyProvider'
import { createNpmPackageProvider } from '../src/icons/npmPackageProvider'

describe('createNpmPackageProvider (ICON.016)', () => {
  it('resolves static definitions, Vue components, sanitized SVG strings, and blocks unsafe keys', () => {
    const StarComp = defineComponent({
      name: 'StarComp',
      setup: () => () => h('svg', { 'data-star': '1' }),
    })

    const adapter = createNpmPackageProvider({
      packageName: 'acme-icons',
      collection: 'acme',
      icons: {
        star: StarComp,
        dot: '<svg viewBox="0 0 16 16"><script>bad()</script><circle cx="8" cy="8" r="4"/></svg>',
        explicit: { format: 'css', className: 'acme-bell' },
      },
    })

    expect(adapter.name).toBe('npm:acme-icons')
    expect(adapter.resolve?.(parseIconName('acme:star'))).toMatchObject({
      format: 'component',
      collection: 'acme',
      name: 'star',
      component: StarComp,
    })
    expect(adapter.resolve?.(parseIconName('acme:dot'))).toEqual({
      format: 'svg',
      collection: 'acme',
      name: 'dot',
      viewBox: '0 0 16 16',
      body: '<circle cx="8" cy="8" r="4"/>',
    })
    expect(adapter.resolve?.(parseIconName('acme:explicit'))).toMatchObject({
      format: 'css',
      collection: 'acme',
      name: 'explicit',
      className: 'acme-bell',
    })
    expect(adapter.resolve?.(parseIconName('acme:__proto__'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('other:star'))).toBeNull()
  })

  it('supports lazy loaders, default export unwrapping, custom normalize, and error isolation', async () => {
    const LazyComp = defineComponent({
      name: 'LazyComp',
      setup: () => () => h('svg'),
    })
    const adapter = createNpmPackageProvider({
      collection: 'pkg',
      icons: {
        asyncDefault: async () => ({ default: LazyComp }),
        asyncSvg: async () => '<path d="M1 1h10"/>',
        boom: async () => {
          throw new Error('module not found')
        },
      },
    })

    expect(adapter.resolve?.(parseIconName('pkg:asyncDefault'))).toBeNull()
    expect(
      (await adapter.load?.(parseIconName('pkg:asyncDefault')))?.component,
    ).toBe(LazyComp)
    expect((await adapter.load?.(parseIconName('pkg:asyncSvg')))?.body).toBe(
      '<path d="M1 1h10"/>',
    )
    expect(await adapter.load?.(parseIconName('pkg:boom'))).toBeNull()

    const custom = createNpmPackageProvider({
      collection: 'custom',
      loader: async (name) =>
        name === 'ok' ? { rawPath: 'M2 2L4 4' } : { bad: true },
      normalize: (raw, ref) => {
        if (
          raw &&
          typeof raw === 'object' &&
          'rawPath' in raw &&
          typeof raw.rawPath === 'string'
        ) {
          return {
            format: 'svg',
            collection: ref.collection,
            name: ref.name,
            viewBox: '0 0 24 24',
            body: `<path d="${raw.rawPath}"/>`,
          }
        }
        return null
      },
    })
    expect(await custom.load?.(parseIconName('custom:ok'))).toMatchObject({
      format: 'svg',
      body: '<path d="M2 2L4 4"/>',
    })
    expect(await custom.load?.(parseIconName('custom:nope'))).toBeNull()
  })
})

describe('createIconifyProvider (ICON.017)', () => {
  it('resolves offline JSON collections, computes viewBox, follows aliases safely, and sanitizes SVG bodies', () => {
    const adapter = createIconifyProvider({
      collections: {
        lucide: {
          prefix: 'lucide',
          width: 24,
          height: 24,
          icons: {
            check: {
              body: '<script>evil()</script><path d="M5 12l4 4L19 6"/>',
            },
            mini: {
              body: '<circle cx="8" cy="8" r="3"/>',
              width: 16,
              height: 16,
            },
          },
          aliases: {
            ok: { parent: 'check' },
            loopA: { parent: 'loopB' },
            loopB: { parent: 'loopA' },
          },
        },
      },
    })

    expect(adapter.resolve?.(parseIconName('lucide:check'))).toEqual({
      format: 'svg',
      collection: 'lucide',
      name: 'check',
      viewBox: '0 0 24 24',
      body: '<path d="M5 12l4 4L19 6"/>',
    })
    expect(adapter.resolve?.(parseIconName('lucide:ok'))?.body).toBe(
      '<path d="M5 12l4 4L19 6"/>',
    )
    expect(adapter.resolve?.(parseIconName('lucide:mini'))?.viewBox).toBe(
      '0 0 16 16',
    )
    expect(adapter.resolve?.(parseIconName('lucide:loopA'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('lucide:__proto__'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('unknown:check'))).toBeNull()
  })

  it('fetches via injected fetch only when valid http/https apiUrl is configured and isolates errors', async () => {
    const mockFetch = vi.fn(async (url: string | URL | Request) => {
      const s = String(url)
      if (s.includes('fail')) {
        return new Response('nope', { status: 404 })
      }
      return new Response(
        JSON.stringify({
          prefix: 'mdi',
          width: 24,
          height: 24,
          icons: {
            home: {
              body: '<path d="M10 20v-6h4v6" onload="bad()"/>',
            },
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      )
    })

    // Unsafe apiUrl is rejected (no fetch invoked)
    const unsafe = createIconifyProvider({
      apiUrl: 'javascript:alert(1)',
      fetch: mockFetch as unknown as typeof fetch,
    })
    expect(await unsafe.load?.(parseIconName('mdi:home'))).toBeNull()
    expect(mockFetch).not.toHaveBeenCalled()

    const online = createIconifyProvider({
      apiUrl: 'https://icons.example.test',
      fetch: mockFetch as unknown as typeof fetch,
    })
    const loaded = await online.load?.(parseIconName('mdi:home'))
    expect(loaded).toEqual({
      format: 'svg',
      collection: 'mdi',
      name: 'home',
      viewBox: '0 0 24 24',
      body: '<path d="M10 20v-6h4v6"/>',
    })
    expect(mockFetch).toHaveBeenCalledTimes(1)

    // Non-200 response returns null safely
    expect(await online.load?.(parseIconName('mdi:fail'))).toBeNull()

    // Invalid prefix/name characters rejected without fetch
    expect(await online.load?.(parseIconName('mdi:../secret'))).toBeNull()
    expect(mockFetch).toHaveBeenCalledTimes(2)

    // fetch is called with redirect: 'error'
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('https://icons.example.test/mdi.json?icons=home'),
      { redirect: 'error' },
    )

    // apiUrl with userinfo, query, or hash is rejected without fetching
    for (const badUrl of [
      'https://user:pass@icons.example.test',
      'https://icons.example.test/api?token=1',
      'https://icons.example.test/api#frag',
    ]) {
      const badFetch = vi.fn()
      const badAdapter = createIconifyProvider({
        apiUrl: badUrl,
        fetch: badFetch as unknown as typeof fetch,
      })
      expect(await badAdapter.load?.(parseIconName('mdi:home'))).toBeNull()
      expect(badFetch).not.toHaveBeenCalled()
    }
  })

  it('isolates circular/throwing default exports and validates pre-shaped PXIconDefinition objects in npmPackageProvider', async () => {
    const circular: Record<string, unknown> = {}
    circular.default = circular

    const throwingMod = Object.defineProperty({}, 'default', {
      enumerable: true,
      get() {
        throw new Error('getter boom')
      },
    })

    const adapter = createNpmPackageProvider({
      collection: 'sec',
      icons: {
        circular,
        throwing: throwingMod,
        badSprite: { format: 'sprite', href: 'javascript:alert(1)' },
        badCss: { format: 'css', className: 'bad;color:red' },
        badFont: { format: 'font', glyph: '!', className: 'bad{color:red}' },
        dirtySvg: {
          format: 'svg',
          body: '<script>x()</script><path d="M1 1"/>',
          attrs: { onclick: 'evil()' },
        },
        strippedOnly: '<script>evil()</script>',
      },
    })

    expect(adapter.resolve?.(parseIconName('sec:circular'))).toBeNull()
    expect(await adapter.load?.(parseIconName('sec:circular'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('sec:throwing'))).toBeNull()
    expect(await adapter.load?.(parseIconName('sec:throwing'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('sec:badSprite'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('sec:badCss'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('sec:badFont'))).toBeNull()
    expect(adapter.resolve?.(parseIconName('sec:strippedOnly'))).toBeNull()

    const dirtySvg = adapter.resolve?.(parseIconName('sec:dirtySvg'))
    expect(dirtySvg).toEqual({
      format: 'svg',
      collection: 'sec',
      name: 'dirtySvg',
      body: '<path d="M1 1"/>',
    })
    expect(dirtySvg?.attrs).toBeUndefined()
  })
})
