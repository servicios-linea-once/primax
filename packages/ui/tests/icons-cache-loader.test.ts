// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createAdapterManager, defineIconAdapter } from '../src/icons/adapter'
import { createIconCache } from '../src/icons/cache'
import { DEFAULT_ICON_CONFIG } from '../src/icons/contracts'
import { createIconLoader } from '../src/icons/loader'
import { createIconRegistry } from '../src/icons/registry'

describe('createIconCache (LRU + TTL)', () => {
  it('promotes on get, evicts least recently used, honors TTL, maxEntries 0, and rejects unsafe keys', () => {
    let now = 1000
    const cache = createIconCache({ maxEntries: 2, ttlMs: 500, now: () => now })

    expect(cache.set('__proto__', { format: 'svg', body: 'x' })).toBe(false)
    expect(cache.set('constructor', { format: 'svg', body: 'x' })).toBe(false)
    expect(cache.set('   ', { format: 'svg', body: 'x' })).toBe(false)

    expect(cache.set('px:a', { format: 'svg', body: '<a/>' })).toBe(true)
    expect(cache.set('px:b', { format: 'svg', body: '<b/>' })).toBe(true)
    // Promote 'px:a' so 'px:b' becomes LRU
    expect(cache.get('px:a')?.body).toBe('<a/>')
    expect(cache.set('px:c', { format: 'svg', body: '<c/>' })).toBe(true)
    expect(cache.has('px:b')).toBe(false)
    expect(cache.has('px:a')).toBe(true)
    expect(cache.has('px:c')).toBe(true)
    expect(cache.size()).toBe(2)

    // TTL expiration
    now += 600
    expect(cache.get('px:a')).toBeNull()
    expect(cache.has('px:c')).toBe(false)
    expect(cache.size()).toBe(0)

    // maxEntries: 0 disables storage
    const zero = createIconCache({ maxEntries: 0 })
    expect(zero.set('px:a', { format: 'svg', body: '<a/>' })).toBe(false)
    expect(zero.size()).toBe(0)
  })
})

describe('createIconLoader (in-flight dedup + cache)', () => {
  it('deduplicates concurrent loads, avoids caching fallback/missing by default, supports cacheMisses and retry after rejection', async () => {
    let release!: () => void
    const loadSpy = vi.fn(async (ref: { canonical: string }) => {
      await new Promise<void>((resolve) => {
        release = resolve
      })
      if (ref.canonical === 'ext:star') {
        return { format: 'svg' as const, body: '<polygon/>' }
      }
      if (ref.canonical === 'ext:boom') {
        throw new Error('network down')
      }
      return null
    })

    const registry = createIconRegistry({
      icons: {
        fallbackIcon: { format: 'svg', body: '<circle/>' },
      },
    })
    const ctx = {
      registry,
      adapters: createAdapterManager([
        defineIconAdapter({ name: 'remote', load: loadSpy }),
      ]),
      config: { ...DEFAULT_ICON_CONFIG, fallback: 'fallbackIcon' },
    }
    const loader = createIconLoader(ctx, { maxCacheEntries: 10 })

    // Concurrent calls share one in-flight promise
    const p1 = loader.load('ext:star')
    const p2 = loader.load('ext:star')
    expect(loader.getPendingCount()).toBe(1)
    release()
    const [r1, r2] = await Promise.all([p1, p2])
    expect(loadSpy).toHaveBeenCalledTimes(1)
    expect(r1.source).toBe('adapter')
    expect(r2.source).toBe('adapter')
    expect(loader.getPendingCount()).toBe(0)

    // Cached hit does not call adapter again
    const r3 = await loader.load('ext:star')
    expect(loadSpy).toHaveBeenCalledTimes(1)
    expect(r3.source).toBe('adapter')

    // Fallback hit is NOT cached under 'ext:boom' so retry can occur
    const fbPromise = loader.load('ext:boom')
    release()
    const fbRes = await fbPromise
    expect(fbRes.source).toBe('fallback')
    expect(loader.cache.has('ext:boom')).toBe(false)
    expect(loader.getPendingCount()).toBe(0)

    // Missing with cacheMisses: true
    const missLoader = createIconLoader(
      { ...ctx, config: { ...DEFAULT_ICON_CONFIG, fallback: null } },
      { cacheMisses: true },
    )
    const m1 = missLoader.load('ext:nope')
    release()
    const miss1 = await m1
    expect(miss1.source).toBe('missing')
    const miss2 = await missLoader.load('ext:nope')
    expect(miss2.source).toBe('missing')
    expect(loadSpy).toHaveBeenCalledTimes(3) // not re-fetched on second miss

    // Invalidate & preload
    loader.invalidate('ext:star')
    expect(loader.cache.has('ext:star')).toBe(false)
    const settled = await loader.preload(['px:fallbackIcon'])
    expect(settled[0]?.status).toBe('fulfilled')
  })
})
