import { describe, expect, it } from 'vitest'
import { buttonStyles } from '../src/components/button/button.styles'

const colors = [
  'primary',
  'neutral',
  'secondary',
  'success',
  'info',
  'warning',
  'error',
] as const
const variants = [
  'solid',
  'outline',
  'soft',
  'subtle',
  'ghost',
  'link',
  'gradient',
] as const
const sizes = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const

describe('PXButton variant styles', () => {
  it.each(sizes)(
    'uses the expected styles for all color and variant combinations at %s',
    (size) => {
      for (const color of colors) {
        for (const variant of variants) {
          const classes = new Set(
            buttonStyles({ color, variant, size }).split(/\s+/),
          )
          expect(classes).toContain('px-button')
          expect(classes).toContain('px-color-' + color)
          expect(classes).toContain('px-button-' + variant)
          expect(classes).toContain('min-h-(--px-control-' + size + ')')
        }
      }
    },
  )

  it('preserves the theme border when outline inherits its color', () => {
    const classes = buttonStyles({ variant: 'outline', size: 'md' }).split(
      /\s+/,
    )
    expect(classes).toContain('border-(--px-border)')
    expect(classes.some((name) => name.startsWith('px-color-'))).toBe(false)
  })
})
