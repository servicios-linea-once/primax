import { tv } from 'tailwind-variants/lite'
import {
  resolveResponsive,
  type PXResponsive,
  type PXSize,
} from '../../internal/customization'
import type { PXButtonColor, PXButtonVariant } from './button.types'

export const buttonSizeClasses: Record<PXSize, string> = {
  '2xs': 'min-h-(--px-control-2xs) px-1.5 text-xs',
  xs: 'min-h-(--px-control-xs) px-2 text-xs',
  sm: 'min-h-(--px-control-sm) px-3 text-sm',
  md: 'min-h-(--px-control-md) px-4 text-sm',
  lg: 'min-h-(--px-control-lg) px-5 text-base',
  xl: 'min-h-(--px-control-xl) px-6 text-base',
  '2xl': 'min-h-(--px-control-2xl) px-7 text-lg',
  '3xl': 'min-h-(--px-control-3xl) px-8 text-xl',
}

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
    size: buttonSizeClasses satisfies Record<PXSize, string>,
    square: {
      true: 'aspect-square',
    },
    block: {
      true: 'w-full',
    },
    pill: {
      true: 'px-button-pill',
    },
  },
  compoundVariants: [
    {
      square: true,
      size: ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'],
      class: 'px-0',
    },
    {
      variant: 'link',
      block: true,
      class: 'justify-start px-0',
    },
    {
      variant: 'outline',
      color: 'neutral',
      class: 'border-(--px-border)',
    },
  ],
})

export function resolveButtonClasses(options: {
  variant?: PXButtonVariant
  color?: PXButtonColor
  size?: PXResponsive<PXSize>
  square?: boolean
  block?: boolean
  pill?: boolean
}): string {
  const staticSize = typeof options.size === 'string' ? options.size : undefined
  const base = buttonStyles({
    variant: options.variant,
    color: options.color,
    size: staticSize,
    square: options.square,
    block: options.block,
    pill: options.pill,
  })
  if (staticSize !== undefined || !options.size) return base
  const responsiveSize = resolveResponsive(
    options.size,
    buttonSizeClasses,
    'md',
  )
  return `${base} ${responsiveSize}${options.square ? ' px-0' : ''}`
}
