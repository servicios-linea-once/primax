import { describe, expect, it } from 'vitest'
import { createTokenEngine } from '../src/core/tokenEngine'

describe('createTokenEngine', () => {
  it('flattens, reads, updates, and blocks unsafe prototype keys', () => {
    const tokens = JSON.parse(
      '{"color":{"primary":"#ff0000","text":"{color.primary}"},"__proto__":{"evil":"bad"}}',
    )
    const engine = createTokenEngine({ tokens })
    expect(engine.flatten()).toEqual({
      'color.primary': '#ff0000',
      'color.text': '{color.primary}',
    })
    expect(engine.get('color.primary')).toBe('#ff0000')
    expect(engine.get('__proto__.evil')).toBeUndefined()
    expect(engine.get('constructor.name')).toBeUndefined()
    expect(({} as { evil?: string }).evil).toBeUndefined()

    engine.set('__proto__.polluted', 'yes')
    engine.set('   ', 'ignored')
    engine.set('spacing.md', 16)
    expect(engine.get('spacing.md')).toBe('16')
    expect(({} as { polluted?: string }).polluted).toBeUndefined()
  })

  it('resolves nested references and safely handles direct, mutual, and missing cycles', () => {
    const engine = createTokenEngine({
      tokens: {
        base: { brand: 'oklch(0.6 0.2 250)' },
        color: {
          primary: '{base.brand}',
          border: '1px solid {color.primary}',
          missing: '{does.not.exist}',
          self: '{color.self}',
          a: '{color.b}',
          b: '{color.a}',
        },
      },
    })

    expect(engine.resolve('color.primary')).toBe('oklch(0.6 0.2 250)')
    expect(engine.resolve('color.border')).toBe('1px solid oklch(0.6 0.2 250)')
    expect(engine.resolve('color.missing')).toBe('{does.not.exist}')
    expect(engine.resolve('color.self')).toBe('{color.self}')
    expect(engine.resolve('color.a')).toBe('{color.a}')
    expect(engine.resolve('use {base.brand}')).toBe('use oklch(0.6 0.2 250)')
    expect(engine.resolveAll()['color.border']).toBe(
      '1px solid oklch(0.6 0.2 250)',
    )
  })

  it('emits kebab-case CSS custom properties and CSS blocks', () => {
    const engine = createTokenEngine({
      prefix: 'Acme UI',
      tokens: {
        color: {
          surfacePrimary: '#ffffff',
          onPrimary: '{color.surfacePrimary}',
        },
      },
    })
    expect(engine.toCssVars()).toEqual({
      '--acme-ui-color-surface-primary': '#ffffff',
      '--acme-ui-color-on-primary': '#ffffff',
    })
    const block = engine.toCssBlock(':host')
    expect(block).toContain(':host {')
    expect(block).toContain('--acme-ui-color-surface-primary: #ffffff;')
    expect(block).toContain('--acme-ui-color-on-primary: #ffffff;')
  })

  it('rejects whitespace-padded unsafe segments, trims resolve(), sanitizes CSS blocks, and caps diamond expansion', () => {
    const engine = createTokenEngine({
      tokens: {
        color: {
          primary: '#0055ff',
          ' __proto__ ': 'bad',
        },
        unsafe: 'red; } body { display: none',
        d0: 'x',
        d1: '{d0}{d0}',
        d2: '{d1}{d1}',
        d3: '{d2}{d2}',
      },
    })
    engine.set('color. __proto__ ', 'evil')
    engine.set('color. .bar', 'evil')
    expect(engine.get('color. __proto__ ')).toBeUndefined()
    expect(engine.get('color. .bar')).toBeUndefined()
    expect(engine.flatten()['color. __proto__ ']).toBeUndefined()
    expect(engine.resolve(' color.primary ')).toBe('#0055ff')
    expect(engine.resolve('d3')).toBe('xxxxxxxx')

    const block = engine.toCssBlock(':root { } evil')
    expect(block.match(/\{/g)).toHaveLength(1)
    expect(block.match(/\}/g)).toHaveLength(1)
    expect(block).not.toContain('red; }')
    expect(block).not.toContain('; }')
  })
})
