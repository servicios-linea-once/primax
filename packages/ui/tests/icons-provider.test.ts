// @vitest-environment node
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import {
  PXIconProvider,
  createIconContext,
  providePXIcons,
  usePXIcons,
} from '../src/icons/provider'
import { createIconRegistry } from '../src/icons/registry'

describe('icon provider (SSR-safe)', () => {
  it('isolates contexts and returns a safe default when usePXIcons runs outside setup()', () => {
    const a = createIconContext()
    const b = createIconContext()
    a.registry.register('check', { format: 'svg', body: '<path/>' })
    expect(a.registry.has('check')).toBe(true)
    expect(b.registry.has('check')).toBe(false)

    const outside = usePXIcons()
    expect(outside.config.defaultCollection).toBe('px')
    expect(outside.resolve('missing').source).toBe('missing')
  })

  it('inherits parent registry and merges aliases without mutating parent in nested SSR providers', async () => {
    const registry = createIconRegistry({
      icons: {
        home: { format: 'svg', body: '<path d="M1 1"/>' },
        star: { format: 'svg', body: '<polygon/>' },
      },
    })
    let parentSize: string | number = ''
    let parentAliases: Record<string, string> = {}
    let childSummary = ''

    const ChildConsumer = defineComponent({
      setup() {
        const ctx = usePXIcons()
        childSummary = [
          ctx.config.defaultSize,
          ctx.resolve('goHome').resolvedName,
          ctx.resolve('fav').resolvedName,
        ].join('|')
        return () => h('span', { class: 'child' }, childSummary)
      },
    })

    const ParentConsumer = defineComponent({
      setup() {
        const parent = providePXIcons({
          registry,
          config: {
            defaultSize: 'md',
            aliases: { goHome: 'home' },
          },
        })
        parentSize = parent.config.defaultSize
        parentAliases = parent.config.aliases
        return () =>
          h(
            PXIconProvider,
            {
              config: {
                defaultSize: 'xl',
                aliases: { fav: 'star' },
              },
            },
            { default: () => h(ChildConsumer) },
          )
      },
    })

    const html = await renderToString(createSSRApp(ParentConsumer))
    expect(html).toContain('xl|px:home|px:star')
    expect(parentSize).toBe('md')
    expect(parentAliases).toEqual({ goHome: 'home' })
  })
})
