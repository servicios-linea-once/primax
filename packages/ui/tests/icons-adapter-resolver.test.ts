// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  createAdapterManager,
  createStaticMapAdapter,
  createSvgBodyAdapter,
  defineIconAdapter,
} from '../src/icons/adapter'
import type { PXIconDefinition } from '../src/icons/contracts'
import { createIconRegistry } from '../src/icons/registry'
import { resolveIcon, resolveIconAsync } from '../src/icons/resolver'

describe('icon adapter manager', () => {
  it('validates adapter names, blocks prototype keys, orders by priority, and isolates throwing/rejecting adapters', async () => {
    expect(() => defineIconAdapter({ name: '   ' })).toThrow(TypeError)
    expect(() => defineIconAdapter({ name: '__proto__' })).toThrow(TypeError)

    const staticAdapter = createStaticMapAdapter('static', 'brand', {
      logo: { format: 'svg', body: '<rect/>' },
    })
    const svgAdapter = createSvgBodyAdapter('svg-map', 'lucide', {
      check: '<path d="M5 12l5 5L20 7"/>',
    })
    const brokenSync = defineIconAdapter({
      name: 'broken-sync',
      priority: 100,
      supports: () => {
        throw new Error('supports boom')
      },
      resolve: () => {
        throw new Error('resolve boom')
      },
    })
    const brokenAsync = defineIconAdapter({
      name: 'broken-async',
      priority: 90,
      load: async () => {
        throw new Error('load boom')
      },
    })
    const asyncHit = defineIconAdapter({
      name: 'async-hit',
      priority: 10,
      load: async (ref) =>
        ref.canonical === 'remote:star'
          ? { format: 'svg', body: '<polygon/>' }
          : null,
    })

    const manager = createAdapterManager([
      staticAdapter,
      svgAdapter,
      brokenSync,
      brokenAsync,
      asyncHit,
    ])
    expect(manager.list()[0]?.name).toBe('broken-sync')

    // Wrong collection & prototype key return null
    expect(
      manager.resolveSync({
        raw: 'other:logo',
        collection: 'other',
        name: 'logo',
        canonical: 'other:logo',
        valid: true,
      }),
    ).toBeNull()
    expect(
      manager.resolveSync({
        raw: 'brand:toString',
        collection: 'brand',
        name: 'toString',
        canonical: 'brand:toString',
        valid: true,
      }),
    ).toBeNull()

    // Broken high-priority adapter does not stop fallthrough
    const svgMatch = manager.resolveSync({
      raw: 'lucide:check',
      collection: 'lucide',
      name: 'check',
      canonical: 'lucide:check',
      valid: true,
    })
    expect(svgMatch?.adapterName).toBe('svg-map')
    expect(svgMatch?.definition).toMatchObject({
      format: 'svg',
      viewBox: '0 0 24 24',
    })

    const asyncMatch = await manager.resolveAsync({
      raw: 'remote:star',
      collection: 'remote',
      name: 'star',
      canonical: 'remote:star',
      valid: true,
    })
    expect(asyncMatch?.adapterName).toBe('async-hit')
    expect(asyncMatch?.definition.format).toBe('svg')

    const unreg = manager.register(
      defineIconAdapter({
        name: 'temp',
        priority: 50,
        resolve: () => ({ format: 'css', className: 'i-temp' }),
      }),
    )
    unreg()
    expect(manager.list().map((a) => a.name)).not.toContain('temp')
    manager.clear()
    expect(manager.list()).toEqual([])
  })
})

describe('icon resolver', () => {
  it('resolves inline, alias chains, registry before adapters, single-step fallback, and detects circular aliases', async () => {
    const registry = createIconRegistry({
      icons: {
        home: { format: 'svg', body: '<path d="M1 1"/>' },
      },
      aliases: {
        goHome: 'px:home',
        loopA: 'px:loopB',
        loopB: 'px:loopA',
      },
    })
    const adapterSpy = vi.fn(() => ({ format: 'css' as const, className: 'x' }))
    const adapters = createAdapterManager([
      defineIconAdapter({
        name: 'fallback-adapter',
        supports: (ref) => ref.collection === 'ext',
        resolve: adapterSpy,
        load: async (ref) =>
          ref.canonical === 'ext:async'
            ? { format: 'svg', body: '<circle/>' }
            : null,
      }),
      defineIconAdapter({
        name: 'failing-async',
        load: async () => {
          throw new Error('network error')
        },
      }),
    ])
    const ctx = {
      registry,
      adapters,
      config: {
        defaultCollection: 'px',
        aliases: { start: 'goHome' },
        fallback: 'missing-fallback',
        defaultSize: 'md' as const,
        defaultStrokeWidth: 2,
        decorativeByDefault: true,
      },
    }

    // Inline definition passthrough
    const inlineDef: PXIconDefinition = { format: 'font', glyph: '★' }
    expect(resolveIcon(inlineDef, ctx)).toMatchObject({
      found: true,
      source: 'inline',
      definition: inlineDef,
    })

    // Cross-config + registry alias chain -> registry hit (adapter NOT called)
    const home = resolveIcon('start', ctx)
    expect(home.found).toBe(true)
    expect(home.source).toBe('registry')
    expect(home.resolvedName).toBe('px:home')
    expect(adapterSpy).not.toHaveBeenCalled()

    // Circular alias returns cyclicAlias: true and does not loop forever
    const loop = resolveIcon('loopA', ctx)
    expect(loop.found).toBe(false)
    expect(loop.source).toBe('missing')
    expect(loop.cyclicAlias).toBe(true)

    // Missing icon with missing string fallback terminates cleanly (no infinite recursion)
    expect(resolveIcon('nope:missing', ctx)).toMatchObject({
      found: false,
      source: 'missing',
      definition: null,
    })

    // Explicit fallback string resolving to existing icon
    expect(
      resolveIcon('nope:missing', ctx, { fallback: 'home' }),
    ).toMatchObject({
      found: true,
      source: 'fallback',
      resolvedName: 'px:home',
    })

    // Async adapter hit (sync misses on ext:async only if sync resolve returns null; test dedicated async adapter)
    const asyncCtx = {
      ...ctx,
      adapters: createAdapterManager([
        defineIconAdapter({
          name: 'only-async',
          load: async (ref) =>
            ref.canonical === 'ext:async'
              ? { format: 'svg', body: '<circle/>' }
              : null,
        }),
        defineIconAdapter({
          name: 'bad-async',
          load: async () => {
            throw new Error('fail')
          },
        }),
      ]),
    }
    const asyncRes = await resolveIconAsync('ext:async', asyncCtx)
    expect(asyncRes.found).toBe(true)
    expect(asyncRes.source).toBe('adapter')
    expect(asyncRes.adapterName).toBe('only-async')
    expect((await resolveIconAsync('ext:fail', asyncCtx)).source).toBe(
      'missing',
    )
  })

  it('resolves string fallback via async-only adapter in resolveIconAsync', async () => {
    const ctx = {
      registry: createIconRegistry(),
      adapters: createAdapterManager([
        defineIconAdapter({
          name: 'async-fallback',
          load: async (ref) =>
            ref.canonical === 'ext:fallback'
              ? { format: 'svg', body: '<rect/>' }
              : null,
        }),
      ]),
      config: {
        defaultCollection: 'px',
        aliases: {},
        fallback: 'ext:fallback',
        defaultSize: 'md' as const,
        defaultStrokeWidth: 2,
        decorativeByDefault: true,
      },
    }

    const res = await resolveIconAsync('ext:missing', ctx)
    expect(res).toMatchObject({
      found: true,
      source: 'fallback',
      resolvedName: 'ext:fallback',
      adapterName: 'async-fallback',
    })
  })
})
