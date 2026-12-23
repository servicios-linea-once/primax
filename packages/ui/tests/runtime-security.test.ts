// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  escapeAttr,
  escapeHtml,
  isUnsafeObjectKey,
  neutralizeFormula,
  safeJsonParse,
  safeJsonStringify,
  sanitizeUrl,
  stripUnsafeKeys,
} from '../src/runtime/securityUtils'

describe('securityUtils', () => {
  it('detects unsafe prototype keys and strips them recursively including circular refs', () => {
    expect(isUnsafeObjectKey('__proto__')).toBe(true)
    expect(isUnsafeObjectKey('constructor')).toBe(true)
    expect(isUnsafeObjectKey('prototype')).toBe(true)
    expect(isUnsafeObjectKey('name')).toBe(false)

    const dirty = JSON.parse(
      '{"ok":1,"__proto__":{"polluted":"yes"},"nested":{"constructor":"x","val":"ok"}}',
    ) as Record<string, unknown>
    dirty.self = dirty

    const clean = stripUnsafeKeys(dirty)
    expect(clean.ok).toBe(1)
    expect(Object.hasOwn(clean, '__proto__')).toBe(false)
    expect(
      Object.hasOwn(clean.nested as Record<string, unknown>, 'constructor'),
    ).toBe(false)
    expect((clean.nested as Record<string, unknown>).val).toBe('ok')
    expect(clean.self).toBe(clean)
    expect(({} as { polluted?: string }).polluted).toBeUndefined()

    const date = new Date(Date.UTC(2026, 0, 1))
    expect(stripUnsafeKeys(date)).toBe(date)
  })

  it('parses and stringifies JSON safely without prototype pollution, circular errors, or BigInt errors', () => {
    const parsed = safeJsonParse<Record<string, unknown>>(
      '{"__proto__":{"polluted":1},"a":2}',
    )
    expect(parsed).toEqual({ a: 2 })
    expect(Object.hasOwn(parsed ?? {}, '__proto__')).toBe(false)
    expect(({} as { polluted?: number }).polluted).toBeUndefined()

    expect(safeJsonParse('{bad json', { fallback: true })).toEqual({
      fallback: true,
    })
    expect(safeJsonParse(null as unknown as string, 'default')).toBe('default')

    const circular: Record<string, unknown> = {
      name: 'ok',
      big: 42n,
    }
    circular.self = circular
    Object.defineProperty(circular, 'constructor', {
      value: 'bad',
      enumerable: true,
    })
    expect(safeJsonStringify(circular)).toBe(
      '{"name":"ok","big":"42","self":"[Circular]"}',
    )
  })

  it('escapes HTML/attributes, sanitizes URLs against obfuscation and protocol-relative bypasses, and neutralizes spreadsheet formulas', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    )
    expect(escapeAttr(`"onfocus='x'<>&`)).toBe(
      '&quot;onfocus=&#39;x&#39;&lt;&gt;&amp;',
    )

    expect(sanitizeUrl('https://example.com/path')).toBe(
      'https://example.com/path',
    )
    expect(sanitizeUrl('mailto:soporte@example.com')).toBe(
      'mailto:soporte@example.com',
    )
    expect(sanitizeUrl('tel:+511234567')).toBe('tel:+511234567')
    expect(sanitizeUrl('/inicio')).toBe('/inicio')
    expect(sanitizeUrl('./doc')).toBe('./doc')
    expect(sanitizeUrl('../up')).toBe('../up')
    expect(sanitizeUrl('#sec')).toBe('#sec')
    expect(sanitizeUrl('?q=1')).toBe('?q=1')

    expect(sanitizeUrl('javascript:alert(1)')).toBeNull()
    expect(sanitizeUrl('ja\tvascript:alert(1)')).toBeNull()
    expect(sanitizeUrl('  \u0000JavaScript:alert(1)')).toBeNull()
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBeNull()
    expect(sanitizeUrl('data:text/html,<script>')).toBeNull()
    expect(sanitizeUrl('//evil.example/x')).toBeNull()
    expect(sanitizeUrl('\\\\evil.example/x')).toBeNull()
    expect(
      sanitizeUrl('//cdn.example/x', { allowProtocolRelative: true }),
    ).toBe('//cdn.example/x')
    expect(sanitizeUrl('')).toBeNull()
    expect(sanitizeUrl(123)).toBeNull()

    expect(neutralizeFormula('=SUM(A1)')).toBe("'=SUM(A1)")
    expect(neutralizeFormula('  +1')).toBe("'  +1")
    expect(neutralizeFormula('-1')).toBe("'-1")
    expect(neutralizeFormula('@cmd')).toBe("'@cmd")
    expect(neutralizeFormula('\t=1')).toBe("'\t=1")
    expect(neutralizeFormula('\r=1')).toBe("'\r=1")
    expect(neutralizeFormula('ok')).toBe('ok')
    expect(neutralizeFormula('123')).toBe('123')
  })

  it('blocks mixed slash/backslash protocol-relative URLs, strips control chars in output, and works with Array.map', () => {
    expect(sanitizeUrl('/\\evil.example/x')).toBeNull()
    expect(sanitizeUrl('\\/evil.example/x')).toBeNull()
    expect(sanitizeUrl('/\t\\evil.example/x')).toBeNull()
    expect(
      sanitizeUrl('/\\evil.example/x', { allowProtocolRelative: true }),
    ).toBeNull()
    expect(sanitizeUrl('http\u0000s://example.com')).toBe('https://example.com')
    expect(sanitizeUrl('/\u0000path')).toBe('/path')

    expect([{ a: 1 }, { b: 2 }].map(stripUnsafeKeys)).toEqual([
      { a: 1 },
      { b: 2 },
    ])
  })
})
