import { tv } from 'tailwind-variants/lite'
import type { PXSize } from '../../internal/customization'
import type { PXButtonColor, PXButtonVariant } from './button.types'

export const buttonStyles = tv({
  base: 'px-button box-border inline-flex items-center justify-center gap-2 border border-solid font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--px-focus)',
  variants: {
    color: {
      primary: 'px-color-primary',
      neutral: 'px-color-neutral',
      secondary: 'px-color-secondary',
      success: 'px-color-success',
      info: 'px-color-info',
      warning: 'px-color-warning',
      error: 'px-color-error',
    } satisfies Record<PXButtonColor, string>,
    variant: {
      solid: 'px-button-solid',
      outline: 'px-button-outline border-(--px-border)',
      soft: 'px-button-soft',
      subtle: 'px-button-subtle',
      ghost: 'px-button-ghost',
      link: 'px-button-link',
      gradient: 'px-button-gradient',
    } satisfies Record<PXButtonVariant, string>,
    size: {
      '2xs': 'min-h-(--px-control-2xs) px-1.5 text-xs',
      xs: 'min-h-(--px-control-xs) px-2 text-xs',
      sm: 'min-h-(--px-control-sm) px-3 text-sm',
      md: 'min-h-(--px-control-md) px-4 text-sm',
      lg: 'min-h-(--px-control-lg) px-5 text-base',
      xl: 'min-h-(--px-control-xl) px-6 text-base',
      '2xl': 'min-h-(--px-control-2xl) px-7 text-lg',
      '3xl': 'min-h-(--px-control-3xl) px-8 text-xl',
    } satisfies Record<PXSize, string>,
  },
})
