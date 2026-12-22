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
})
