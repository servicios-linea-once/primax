// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createMultiCollectionManager } from '../src/icons/collections'
import { createGlobalIconConfig, resolveIconOptions } from '../src/icons/config'
import {
  resolveDefaultCollection,
  resolveDefaultIcon,
} from '../src/icons/defaults'
import {
  DEFAULT_ICON_CONFIG,
  parseIconName,
  type PXIconDefinition,
} from '../src/icons/contracts'

const star: PXIconDefinition = { format: 'svg', body: '<path/>' }
const alt: PXIconDefinition = { format: 'css', className: 'i-alt' }
const ref = parseIconName('star')
const fail = (): never => {
  throw new Error('broken')
}

describe('multiple collections', () => {
  it('uses priority for unqualified names, respecting explicit collections and local aliases', async () => {
    const manager = createMultiCollectionManager([
      {
        id: 'b',
        priority: 2,
        aliases: { star: 'moon', sun: 'star' },
        icons: { moon: alt },
      },
      { id: 'a', icons: { star } },
    ])
    expect(manager.list()).toEqual(['b', 'a'])
    expect(manager.resolveSync(ref)).toMatchObject(alt)
    expect(await manager.resolveAsync(parseIconName('b:sun'))).toMatchObject(
      alt,
    )
    expect(manager.resolveSync(parseIconName('a:star'))).toMatchObject(star)
    expect(manager.resolveSync(parseIconName('a:sun'))).toBeNull()
    expect(manager.resolveSync(parseIconName('missing:star'))).toBeNull()
  })
  it('isolates adapter failures and passes the local name to lazy adapters', async () => {
    const load = vi.fn(async () => star)
    const manager = createMultiCollectionManager([
      { id: 'local', aliases: { star: 'real' }, adapter: { name: 'ok', load } },
      {
        id: 'broken',
        adapter: { name: 'broken', resolve: fail, load: async () => fail() },
      },
      {
        id: 'skip',
        adapter: { name: 'skip', supports: fail, resolve: () => alt },
      },
    ])
    expect(manager.resolveSync(ref)).toBeNull()
    expect(load).not.toHaveBeenCalled()
    expect(await manager.resolveAsync(ref)).toEqual(star)
    expect(load).toHaveBeenCalledWith(parseIconName('local:real'))
  })
  it('keeps replacements when stale disposers run and clears all state', () => {
    const manager = createMultiCollectionManager()
    const dispose = manager.register({ id: 'a' })
    manager.register({ id: 'a', icons: { star } })
    dispose()
    expect(manager.get('a')?.icons?.star).toEqual(star)
    expect(manager.unregister('a')).toBe(true)
    expect(manager.unregister('a')).toBe(false)
    manager.register({ id: 'b' })
    manager.clear()
    expect(manager.list()).toEqual([])
    expect(manager.get('b')).toBeNull()
  })
  it('excludes unsafe IDs, inherited values, cycles and cross-collection aliases', () => {
    const manager = createMultiCollectionManager(
      ['', '  ', '__proto__', ' constructor ', 'prototype', 'bad:id'].map(
        (id) => ({ id }),
      ),
    )
    expect(manager.list()).toEqual([])
    manager.register({
      id: 'a',
      icons: Object.create({ star }),
      aliases: { a: 'b', b: 'a', other: 'b:star', bad: 'constructor' },
    })
    manager.register({ id: 'b', icons: { star } })
    for (const name of [
      '',
      'a:a',
      'a:other',
      'a:bad',
      'a:star',
      'a:toString',
      'a:constructor',
    ])
      expect(manager.resolveSync(parseIconName(name))).toBeNull()
  })
})
describe('default selection', () => {
  it('selects a safe available collection in order', () => {
    const available = ['constructor', 'one', 'two', 'three']
    expect(resolveDefaultCollection(available, 'three', 'two')).toBe('three')
    expect(resolveDefaultCollection(available, 'constructor', 'two')).toBe(
      'two',
    )
    expect(resolveDefaultCollection(available, 'missing')).toBe('one')
    expect(resolveDefaultCollection([])).toBe('px')
  })
  it('skips invalid icon candidates and accepts definitions and names', () => {
    expect(
      resolveDefaultIcon([null, undefined, ' ', 'x:constructor', star, 'a']),
    ).toBe(star)
    expect(resolveDefaultIcon(['a', star])).toBe('a')
    expect(resolveDefaultIcon([], alt)).toBe(alt)
    expect(resolveDefaultIcon([])).toBeNull()
  })
})
describe('icon configuration', () => {
  it('freezes a safe copy including aliases', () => {
    const aliases = JSON.parse(
      '{"__proto__":"x","constructor":"y","prototype":"z","bad":"prototype","ok":"star"}',
    )
    const config = createGlobalIconConfig({
      defaultCollection: ' constructor ',
      aliases,
      defaultSize: -1,
      defaultStrokeWidth: Infinity,
      fallback: '  ',
    })
    aliases.ok = 'changed'
    expect(config).toEqual({ ...DEFAULT_ICON_CONFIG, aliases: { ok: 'star' } })
    expect(Object.isFrozen(config)).toBe(true)
    expect(Object.isFrozen(config.aliases)).toBe(true)
  })
  it('uses individual overrides, including zero, false and null', () => {
    const global = createGlobalIconConfig({
      defaultCollection: 'a',
      defaultSize: 'xl',
      defaultStrokeWidth: 3,
      fallback: star,
    })
    const individual = {
      collection: 'b',
      size: 18,
      strokeWidth: 0,
      decorative: false,
      fallback: null,
      label: 'Star',
      title: 'Star',
      titleId: 'star',
    }
    expect(resolveIconOptions(global, individual)).toEqual(individual)
    expect(
      resolveIconOptions(global, {
        collection: 'prototype',
        size: NaN,
        strokeWidth: -1,
        fallback: ' ',
      }),
    ).toMatchObject({
      collection: 'a',
      size: 'xl',
      strokeWidth: 3,
      decorative: true,
      fallback: star,
    })
    expect(
      resolveIconOptions({ defaultSize: 0, defaultCollection: ' ' }),
    ).toMatchObject({
      collection: 'px',
      size: 'md',
      strokeWidth: 2,
      decorative: true,
      fallback: null,
    })
  })
})

it('skips invalid definitions without replacing a valid fallback', () => {
  const invalid: PXIconDefinition[] = [
    { format: 'svg' },
    { format: 'svg', body: '<script/>' },
    { format: 'sprite', href: 'https://other.example/' },
    { format: 'css', className: '<a>' },
    { format: 'component' },
    { format: 'font' },
  ]
  for (const fallback of invalid) {
    expect(resolveDefaultIcon([fallback, star])).toBe(star)
    expect(createGlobalIconConfig({ fallback }).fallback).toBeNull()
    expect(resolveIconOptions({ fallback: star }, { fallback }).fallback).toBe(
      star,
    )
  }
})

it('normalizes collection ids consistently', () => {
  const manager = createMultiCollectionManager([{ id: ' demo ' }])
  expect(manager.get(' demo ')?.id).toBe('demo')
  expect(manager.unregister(' demo ')).toBe(true)
})
