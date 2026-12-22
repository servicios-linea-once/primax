import type { PXPassThroughAttrs, PXSize } from '../../internal/customization'
import type { PXGradientConfig } from '../../internal/gradient'

export type PXButtonColor =
  'primary' | 'neutral' | 'secondary' | 'success' | 'info' | 'warning' | 'error'
export type PXButtonVariant =
  'solid' | 'outline' | 'soft' | 'subtle' | 'ghost' | 'link' | 'gradient'

export interface PXButtonUI {
  root?: string
  spinner?: string
  label?: string
}

export interface PXButtonPT {
  root?: PXPassThroughAttrs
  spinner?: PXPassThroughAttrs
  label?: PXPassThroughAttrs
}

export interface PXButtonProps {
  type?: 'button' | 'submit' | 'reset'
  href?: string
  variant?: PXButtonVariant
  color?: PXButtonColor
  size?: PXSize
  disabled?: boolean
  loading?: boolean
  gradient?: PXGradientConfig
  ui?: PXButtonUI
  pt?: PXButtonPT
}
