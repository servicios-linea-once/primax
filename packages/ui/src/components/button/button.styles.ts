import { tv } from 'tailwind-variants/lite'
import type { PXButtonColor, PXButtonProps, PXButtonVariant } from './button.types'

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
      sm: 'min-h-(--px-control-sm) px-3 text-sm',
      md: 'min-h-(--px-control-md) px-4 text-sm',
      lg: 'min-h-(--px-control-lg) px-5 text-base',
    } satisfies Record<NonNullable<PXButtonProps['size']>, string>,
  },
})
