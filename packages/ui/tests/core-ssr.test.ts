// @vitest-environment node
import { effectScope } from 'vue'
import { describe, expect, it } from 'vitest'
import {
  createFormEngine,
  createPrimaxConfig,
  createTokenEngine,
  createVariantEngine,
  useThemeEngine,
} from '../src/core'

describe('@primaxui/ui/core SSR safety', () => {
  it('runs all five core engines cleanly in Node without DOM globals', async () => {
    const cfg = createPrimaxConfig({ prefix: 'px', theme: 'system' })
    expect(cfg.theme).toBe('system')

    const scope = effectScope()
    const theme = scope.run(() => useThemeEngine({ mode: 'system' }))!
    expect(theme.resolved.value).toBe('light')
    theme.setMode('dark')
    expect(theme.resolved.value).toBe('dark')
    scope.stop()

    const tokens = createTokenEngine({
      tokens: { color: { brand: '#123456', fg: '{color.brand}' } },
    })
    expect(tokens.toCssVars()).toEqual({
      '--px-color-brand': '#123456',
      '--px-color-fg': '#123456',
    })

    const variant = createVariantEngine({
      base: 'btn',
      variants: { size: { sm: 'text-sm' } },
      defaultVariants: { size: 'sm' },
    })
    expect(variant()).toBe('btn text-sm')

    const form = createFormEngine({
      initialValues: { name: 'Ana' },
    })
    expect(await form.validate()).toBe(true)
  })
})
