// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ICON_COLLECTION,
  DEFAULT_ICON_CONFIG,
  isUnsafeIconKey,
  parseIconName,
  type PXIconDefinition,
} from '../src/icons/contracts'
import { createIconRegistry } from '../src/icons/registry'

describe('icon contracts', () => {
  it('parses valid names with explicit or default collection and rejects invalid or unsafe keys', () => {
    expect(DEFAULT_ICON_COLLECTION).toBe('px')
    expect(DEFAULT_ICON_CONFIG.defaultCollection).toBe('px')
    expect(isUnsafeIconKey('__proto__')).toBe(true)
    expect(isUnsafeIconKey('constructor')).toBe(true)
    expect(isUnsafeIconKey('prototype')).toBe(true)
    expect(isUnsafeIconKey('check')).toBe(false)

    expect(parseIconName('  lucide:check  ')).toEqual({
      raw: 'lucide:check',
      collection: 'lucide',
      name: 'check',
      canonical: 'lucide:check',
      valid: true,
    })
    expect(parseIconName('home')).toEqual({
      raw: 'home',
      collection: 'px',
      name: 'home',
      canonical: 'px:home',
      valid: true,
    })
    expect(parseIconName('home', 'custom')).toEqual({
      raw: 'home',
      collection: 'custom',
      name: 'home',
      canonical: 'custom:home',
      valid: true,
    })

    for (const bad of [
      '__proto__:x',
      'lucide:__proto__',
      'constructor:a',
      'lucide:prototype',
      ':check',
      'lucide:',
      '   ',
      'a:b:c',
    ]) {
      expect(parseIconName(bad).valid).toBe(false)
    }
  })
})

describe('createIconRegistry', () => {
  it('registers, retrieves, unregisters, lists icons safely and blocks prototype keys', () => {
    const checkDef: PXIconDefinition = {
      format: 'svg',
      body: '<path d="M5 12l5 5L20 7" />',
      viewBox: '0 0 24 24',
    }
    const registry = createIconRegistry()

    expect(registry.register('check', checkDef)).toBe(true)
    expect(registry.has('check')).toBe(true)
    expect(registry.has('px:check')).toBe(true)
    expect(registry.get('check')).toEqual({
      ...checkDef,
      collection: 'px',
      name: 'check',
    })
    expect(registry.get('toString')).toBeNull()
    expect(registry.register('__proto__', checkDef)).toBe(false)
    expect(registry.register('ok', checkDef, 'constructor')).toBe(false)

    const evilCollection = JSON.parse(
      '{"__proto__":{"format":"svg","body":"bad"},"ok":{"format":"svg","body":"<circle/>"}}',
    ) as Record<string, PXIconDefinition>
    expect(registry.registerCollection('lucide', evilCollection)).toBe(1)
    expect(registry.has('lucide:ok')).toBe(true)
    expect(registry.has('lucide:__proto__')).toBe(false)
    expect(({} as { format?: string }).format).toBeUndefined()

    expect(registry.listCollections().sort()).toEqual(['lucide', 'px'])
    expect(registry.listNames('lucide')).toEqual(['lucide:ok'])
    expect(registry.list('lucide')).toHaveLength(1)

    expect(registry.unregister('px:check')).toBe(true)
    expect(registry.has('check')).toBe(false)
    registry.clear()
    expect(registry.listCollections()).toEqual([])
  })

  it('resolves multi-hop aliases, detects cycles, and enforces maxHops', () => {
    const registry = createIconRegistry({
      aliases: {
        confirm: 'lucide:check',
        ok: 'confirm',
        a: 'b',
        b: 'a',
        h1: 'h2',
        h2: 'h3',
        h3: 'h4',
      },
    })

    expect(registry.resolveAlias('ok')).toEqual({
      canonical: 'lucide:check',
      cyclic: false,
      hops: 2,
    })
    expect(registry.resolveAlias('a')).toEqual({
      canonical: null,
      cyclic: true,
      hops: 2,
    })
    expect(registry.resolveAlias('h1', 2)).toEqual({
      canonical: null,
      cyclic: true,
      hops: 2,
    })
    expect(registry.registerAlias('__proto__', 'lucide:check')).toBe(false)
    expect(registry.registerAlias('self', 'px:self')).toBe(true)
    expect(registry.resolveAlias('self')).toEqual({
      canonical: null,
      cyclic: true,
      hops: 1,
    })
    expect(registry.registerAlias('cross', 'lucide:cross')).toBe(true)
    expect(registry.resolveAlias('cross')).toEqual({
      canonical: 'lucide:cross',
      cyclic: false,
      hops: 1,
    })
  })
})
