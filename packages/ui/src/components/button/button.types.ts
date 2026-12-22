import type {
  PXPassThroughAttrs,
  PXResponsive,
  PXSize,
} from '../../internal/customization'
import type { PXGradientConfig } from '../../internal/gradient'

export type PXButtonColor =
  'primary' | 'neutral' | 'secondary' | 'success' | 'info' | 'warning' | 'error'
export type PXButtonVariant =
  'solid' | 'outline' | 'soft' | 'subtle' | 'ghost' | 'link' | 'gradient'

export interface PXButtonUI {
  root?: string
  spinner?: string
  leading?: string
  label?: string
  trailing?: string
}

export interface PXButtonPT {
  root?: PXPassThroughAttrs
  spinner?: PXPassThroughAttrs
  leading?: PXPassThroughAttrs
  label?: PXPassThroughAttrs
  trailing?: PXPassThroughAttrs
}

export interface PXButtonProps {
  type?: 'button' | 'submit' | 'reset'
  href?: string
  variant?: PXButtonVariant
  color?: PXButtonColor
  size?: PXResponsive<PXSize>
  square?: boolean
  block?: boolean
  pill?: boolean
  disabled?: boolean
  loading?: boolean
  gradient?: PXGradientConfig
  ui?: PXButtonUI
  pt?: PXButtonPT
}
