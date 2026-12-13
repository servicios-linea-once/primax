export type PXButtonColor = 'primary' | 'neutral' | 'secondary' | 'success' | 'info' | 'warning' | 'error'
export type PXButtonVariant = 'solid' | 'outline' | 'soft' | 'subtle' | 'ghost' | 'link' | 'gradient'

export interface PXButtonProps {
  type?: 'button' | 'submit' | 'reset'
  href?: string
  variant?: PXButtonVariant
  color?: PXButtonColor
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
}
