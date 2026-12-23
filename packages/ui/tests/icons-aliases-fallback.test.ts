// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createAdapterManager } from '../src/icons/adapter'
import {
  SEMANTIC_ICON_ALIASES,
  createSemanticAliases,
  registerSemanticAliases,
} from '../src/icons/aliases'
import { DEFAULT_ICON_CONFIG } from '../src/icons/contracts'
import {
  DEFAULT_FALLBACK_ICON,
  FALLBACK_ICONS,
  createFallbackAdapter,
  registerFallbackIcons,
} from '../src/icons/fallback'
import { createIconRegistry } from '../src/icons/registry'
import { resolveIcon } from '../src/icons/resolver'

describe('semantic aliases and local fallback icons', () => {
  it('registers 16 original fallback SVG icons and resolves all 20 semantic aliases', () => {
    expect(Object.keys(FALLBACK_ICONS)).toHaveLength(16)
    expect(Object.keys(SEMANTIC_ICON_ALIASES)).toHaveLength(20)
    expect(DEFAULT_FALLBACK_ICON.format).toBe('svg')
    expect(DEFAULT_FALLBACK_ICON).toBe(FALLBACK_ICONS.info)
    expect(Object.isFrozen(FALLBACK_ICONS)).toBe(true)

    const registry = createIconRegistry()
    expect(registerFallbackIcons(registry)).toBe(16)
    // 6 identity keys (info, warning, error, search, menu, home) are skipped to prevent self-alias cycles
    expect(registerSemanticAliases(registry)).toBe(14)

    const ctx = {
      registry,
      adapters: createAdapterManager(),
      config: DEFAULT_ICON_CONFIG,
    }

    for (const [alias, target] of Object.entries(SEMANTIC_ICON_ALIASES)) {
      const res = resolveIcon(alias, ctx)
      expect(res.found).toBe(true)
      expect(res.source).toBe('registry')
      expect(res.resolvedName).toBe(`px:${target}`)
    }
  })

  it('ignores unsafe prototype keys in overrides and serves fallback adapter at low priority', () => {
    const evil = JSON.parse(
      '{"__proto__":"evil:x","confirm":"brand:ok"}',
    ) as Record<string, string>
    const aliases = createSemanticAliases(evil, 'lucide')
    expect(Object.hasOwn(aliases, '__proto__')).toBe(false)
    expect(aliases.confirm).toBe('brand:ok')
    expect(aliases.cancel).toBe('lucide:close')
    expect(({} as { __proto__?: unknown }).__proto__).toBe(Object.prototype)

    const registry = createIconRegistry({
      icons: {
        'px:check': { format: 'svg', body: '<path d="M0 0"/>' },
      },
    })
    const fbAdapter = createFallbackAdapter()
    expect(fbAdapter.priority).toBe(-100)
    const ctx = {
      registry,
      adapters: createAdapterManager([fbAdapter]),
      config: DEFAULT_ICON_CONFIG,
    }
    // Registry overrides fallback adapter
    expect(resolveIcon('check', ctx).source).toBe('registry')
    // Unregistered fallback icon served by adapter
    const res = resolveIcon('home', ctx)
    expect(res.found).toBe(true)
    expect(res.source).toBe('adapter')
    expect(res.adapterName).toBe('px-fallback')
  })
})
