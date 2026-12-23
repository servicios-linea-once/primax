// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { parseIconName, type PXIconDefinition } from '../src/icons/contracts'
import { createRemoteIconProvider } from '../src/icons/remoteProvider'
import { createCustomIconProvider } from '../src/icons/customProvider'

const ref = parseIconName('demo:star')
const baseUrl = 'https://icons.example/v1'
const svg =
  '<svg viewBox="0 0 16 16"><script>x</script><path onclick="x" d="M1 2"/></svg>'
const fail = (): never => {
  throw new Error('unavailable')
}

describe('remote opt-in', () => {
  it('never falls back to global fetch', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error())
    try {
      const provider = createRemoteIconProvider({ baseUrl })
      expect(provider.supports?.(ref)).toBe(false)
      expect(await provider.load?.(ref)).toBeNull()
      expect(spy).not.toHaveBeenCalled()
    } finally {
      spy.mockRestore()
    }
  })
  it('validates the base and the final URL before fetching', async () => {
    const fetch = vi.fn(async () => new Response(svg))
    for (const url of [
      '',
      'relative',
      'ftp://icons.example',
      'http://icons.example',
      'https://a:b@icons.example',
      'https://@icons.example',
      baseUrl + '?q',
      baseUrl + '#',
      baseUrl + '?',
      baseUrl + '#x',
      'https:icons.example',
    ]) {
      expect(
        await createRemoteIconProvider({ baseUrl: url, fetch }).load?.(ref),
      ).toBeNull()
      expect(
        await createRemoteIconProvider({
          baseUrl,
          fetch,
          buildUrl: () => url,
        }).load?.(ref),
      ).toBeNull()
    }
    for (const options of [
      { allowedOrigins: [] },
      { allowedOrigins: ['https://other.example'] },
      { buildUrl: () => 'https://other.example/a.svg' },
      {
        allowedOrigins: ['https://icons.example'],
        buildUrl: () => 'https://other.example',
      },
      { buildUrl: fail },
      { collection: 'other' },
    ]) {
      expect(
        await createRemoteIconProvider({ baseUrl, fetch, ...options }).load?.(
          ref,
        ),
      ).toBeNull()
    }
    for (const name of [
      '',
      'constructor',
      '..',
      '../escape',
      'a/b',
      '%2e%2e',
      '..:star',
    ]) {
      expect(
        await createRemoteIconProvider({ baseUrl, fetch }).load?.(
          parseIconName(name),
        ),
      ).toBeNull()
    }
    expect(fetch).not.toHaveBeenCalled()
  })
  it('requests one sanitized SVG without following redirects', async () => {
    const fetch = vi.fn(async () => new Response(svg))
    const provider = createRemoteIconProvider({
      baseUrl: baseUrl + '/',
      fetch,
      collection: 'demo',
    })
    expect(fetch).not.toHaveBeenCalled()
    expect(await provider.load?.(ref)).toEqual({
      format: 'svg',
      collection: 'demo',
      name: 'star',
      body: '<path d="M1 2"/>',
      viewBox: '0 0 16 16',
    })
    expect(fetch).toHaveBeenCalledWith(
      baseUrl + '/demo/star.svg',
      expect.objectContaining({ redirect: 'error' }),
    )
  })
  it('allows explicit HTTP and additional origins', async () => {
    const fetch = vi.fn(async () => new Response('<path/>'))
    const provider = createRemoteIconProvider({
      baseUrl: 'http://local.test',
      allowHttp: true,
      allowedOrigins: ['http://local.test', 'https://cdn.example'],
      fetch,
      buildUrl: (r) => 'https://cdn.example/' + r.name,
      defaultViewBox: '0 0 32 32',
    })
    expect((await provider.load?.(ref))?.viewBox).toBe('0 0 32 32')
    expect(fetch).toHaveBeenCalledWith(
      'https://cdn.example/star',
      expect.anything(),
    )
  })
  it('rejects errors, redirects, empty SVGs and oversized UTF-8 bodies', async () => {
    for (const response of [
      new Response(svg, { status: 404 }),
      Object.defineProperty(new Response(svg), 'redirected', { value: true }),
      new Response('<svg><script/></svg>'),
      new Response('<path/>é'),
      new Response('<path/>', { headers: { 'content-length': '100' } }),
    ]) {
      expect(
        await createRemoteIconProvider({
          baseUrl,
          fetch: async () => response,
          maxBytes: response.ok && !response.redirected ? 8 : 0,
        }).load?.(ref),
      ).toBeNull()
    }
    expect(
      await createRemoteIconProvider({ baseUrl, fetch: fail }).load?.(ref),
    ).toBeNull()
    expect(
      await createRemoteIconProvider({
        baseUrl,
        fetch: async () => new Response('<path/>'),
        maxBytes: 7,
      }).load?.(ref),
    ).toBeTruthy()
  })
  it('aborts even when the injected transport ignores the signal', async () => {
    let signal: AbortSignal | null | undefined
    const provider = createRemoteIconProvider({
      baseUrl,
      timeoutMs: 10,
      fetch: (_, init) => {
        signal = init?.signal
        return new Promise(() => {})
      },
    })
    expect(await provider.load?.(ref)).toBeNull()
    expect(signal?.aborted).toBe(true)
  })
})

describe('custom provider', () => {
  const icon: PXIconDefinition = { format: 'svg', body: '<path/>' }
  it('filters both direct hooks and sanitizes after transforming', async () => {
    const resolve = vi.fn(() => icon)
    const provider = createCustomIconProvider({
      name: 'custom',
      collections: ['demo'],
      supports: (r) => r.name === 'star',
      resolve,
      load: async () => icon,
      transform: (def) => ({
        ...def,
        body: '<script/><path onclick="bad"/>',
        attrs: { onclick: 'bad' },
      }),
    })
    for (const other of ['other:star', 'demo:sun', 'constructor']) {
      expect(provider.resolve?.(parseIconName(other))).toBeNull()
      expect(await provider.load?.(parseIconName(other))).toBeNull()
    }
    expect(resolve).not.toHaveBeenCalled()
    const result = provider.resolve?.(ref)
    expect(result?.body).toBe('<path/>')
    expect(result).not.toHaveProperty('attrs')
    expect(await provider.load?.(ref)).toEqual(result)
  })
  it('returns null for hook failures, rejections and transform vetoes', async () => {
    for (const hooks of [
      { supports: fail },
      { resolve: fail, load: async () => fail() },
      { transform: fail },
      { transform: () => null },
    ]) {
      const provider = createCustomIconProvider({
        name: 'custom',
        resolve: () => icon,
        load: async () => icon,
        ...hooks,
      })
      expect(provider.resolve?.(ref)).toBeNull()
      expect(await provider.load?.(ref)).toBeNull()
    }
  })
  it('validates each format and only skips SVG sanitation by explicit opt-out', () => {
    const resolve = (def: PXIconDefinition, sanitize = true) =>
      createCustomIconProvider({
        name: 'safe',
        resolve: () => def,
        sanitize,
      }).resolve?.(ref)
    expect(resolve({ ...icon, body: '<script/>' })).toBeNull()
    expect(resolve({ ...icon, body: '<custom/>' }, false)?.body).toBe(
      '<custom/>',
    )
    expect(
      resolve({ format: 'sprite', href: 'javascript:x' }, false),
    ).toBeNull()
    expect(resolve({ format: 'sprite', href: '#star' })?.href).toBe('#star')
    for (const format of ['css', 'font'] as const) {
      expect(resolve({ format, className: 'a<b', glyph: 'x' })).toBeNull()
      expect(
        resolve({ format, className: 'i-star', glyph: 'x' })?.className,
      ).toBe('i-star')
    }
  })
})
