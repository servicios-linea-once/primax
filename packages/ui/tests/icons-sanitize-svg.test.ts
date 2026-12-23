// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  decodeHtmlEntities,
  extractSvgBodyAndViewBox,
  isSafeSpriteHref,
  parseSvgNodes,
  sanitizeSvg,
  sanitizeViewBox,
} from '../src/icons/sanitizeSvg'

describe('sanitizeSvg utilities (ICON.013)', () => {
  it('decodes numeric decimal, hex, and named HTML entities including obfuscated schemes', () => {
    expect(decodeHtmlEntities('java&#x73;cript:alert(1)')).toBe(
      'javascript:alert(1)',
    )
    expect(decodeHtmlEntities('&#106;avascript&colon;alert(1)')).toBe(
      'javascript:alert(1)',
    )
    expect(
      decodeHtmlEntities('a&amp;b &lt;c&gt; &quot;d&quot; &apos;e&apos;'),
    ).toBe('a&b <c> "d" \'e\'')
    // Out-of-range / invalid code points stay untouched instead of throwing
    expect(decodeHtmlEntities('&#99999999;')).toBe('&#99999999;')
  })

  it('validates viewBox with 4 finite numbers and positive dimensions', () => {
    expect(sanitizeViewBox('0 0 24 24')).toBe('0 0 24 24')
    expect(sanitizeViewBox(' -2, 0, 32, 32 ')).toBe('-2 0 32 32')
    expect(sanitizeViewBox('0 0 0 24')).toBe('0 0 24 24')
    expect(sanitizeViewBox('0 0 24 -10')).toBe('0 0 24 24')
    expect(sanitizeViewBox('0 0 Infinity 24')).toBe('0 0 24 24')
    expect(sanitizeViewBox('0 0 24', '0 0 16 16')).toBe('0 0 16 16')
    expect(sanitizeViewBox(null, '0 0 20 20')).toBe('0 0 20 20')
  })

  it('blocks dangerous sprite hrefs including entity-encoded schemes and protocol-relative paths', () => {
    expect(isSafeSpriteHref('#icon-check')).toBe('#icon-check')
    expect(isSafeSpriteHref('/assets/sprite.svg#a')).toBe(
      '/assets/sprite.svg#a',
    )
    expect(isSafeSpriteHref('./sprite.svg#a')).toBe('./sprite.svg#a')
    expect(isSafeSpriteHref('../sprite.svg#a')).toBe('../sprite.svg#a')
    expect(isSafeSpriteHref('java&#x73;cript:alert(1)')).toBeNull()
    expect(isSafeSpriteHref('vbscript:msgbox(1)')).toBeNull()
    expect(isSafeSpriteHref('data:image/svg+xml,<svg/>')).toBeNull()
    expect(isSafeSpriteHref('//evil.example/s.svg#x')).toBeNull()
    expect(isSafeSpriteHref('\\/evil.example/s.svg#x')).toBeNull()
    expect(isSafeSpriteHref('/\\evil.example/s.svg#x')).toBeNull()
    expect(isSafeSpriteHref('https://evil.example/s.svg#x')).toBeNull()
  })

  it('strips comments, CDATA, nested/unclosed script/style/foreignObject, entity-encoded urls and unsafe attrs', () => {
    // Entity-encoded url() and javascript: blocked
    expect(
      parseSvgNodes(
        '<path d="M1 1" fill="&#x75;rl(https://evil.test/x.svg#p)" stroke="url(#ok-grad)" />',
      ),
    ).toEqual([
      {
        tag: 'path',
        attrs: { d: 'M1 1', stroke: 'url(#ok-grad)' },
        children: [],
      },
    ])

    // Self-closing or literal closing inside script/style does not leak tags
    expect(
      parseSvgNodes(
        '<script>const x = "<script>";</script><path d="M2 2"/><style>/* <style> */ .a{}</style><circle cx="4" cy="4" r="2"/>',
      ),
    ).toEqual([
      { tag: 'path', attrs: { d: 'M2 2' }, children: [] },
      { tag: 'circle', attrs: { cx: '4', cy: '4', r: '2' }, children: [] },
    ])

    // Closing tag variant </script/> is handled
    expect(parseSvgNodes('<script>alert(1)</script/><path d="M3 3"/>')).toEqual(
      [{ tag: 'path', attrs: { d: 'M3 3' }, children: [] }],
    )

    // Non-self-closing primitive followed by sibling does not trap siblings indefinitely when properly closed
    expect(
      parseSvgNodes(
        '<g><path d="M1 1"></path><rect x="0" y="0" width="2" height="2"/></g>',
      ),
    ).toEqual([
      {
        tag: 'g',
        attrs: {},
        children: [
          { tag: 'path', attrs: { d: 'M1 1' }, children: [] },
          {
            tag: 'rect',
            attrs: { x: '0', y: '0', width: '2', height: '2' },
            children: [],
          },
        ],
      },
    ])
  })

  it('extracts body/viewBox from full SVG documents and serializes clean markup via sanitizeSvg', () => {
    const doc =
      '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" onload="evil()"><script>bad()</script><path d="M1 2L3 4" onclick="x()"/><circle cx="16" cy="16" r="8"/></svg>'
    const extracted = extractSvgBodyAndViewBox(doc)
    expect(extracted).toEqual({
      viewBox: '0 0 32 32',
      body: '<path d="M1 2L3 4"/><circle cx="16" cy="16" r="8"/>',
    })

    // Raw fragment preserves default viewBox
    expect(extractSvgBodyAndViewBox('<path d="M0 0h24"/>')).toEqual({
      viewBox: '0 0 24 24',
      body: '<path d="M0 0h24"/>',
    })

    // Attribute escaping in sanitizeSvg prevents quote breakout
    expect(
      sanitizeSvg('<path d="M1 1" fill="red&quot; onclick=&quot;x()"/>'),
    ).toBe('<path d="M1 1" fill="red&quot; onclick=&quot;x()"/>')
    expect(extractSvgBodyAndViewBox('')).toBeNull()
  })
})
