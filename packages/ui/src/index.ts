import './style.css'
export { observeReduced } from './internal/reducedMotion'
export { resolveGradient, type PXGradientConfig } from './internal/gradient'
export {
  providePXLocale,
  usePXLocale,
  PX_LOCALES,
  type PXLocaleCode,
  type PXLocaleMessages,
} from './internal/locale'
export {
  resolveResponsive,
  type PXBreakpoint,
  type PXPassThroughAttrs,
  type PXResponsive,
  type PXSize,
} from './internal/customization'
export { default as PXDialog } from './components/dialog/PXDialog.vue'
export { default as PXTable } from './components/table/PXTable.vue'
export { default as PXInput } from './components/input/PXInput.vue'

export { default as PXButton } from './components/button/PXButton.vue'
export type {
  PXButtonColor,
  PXButtonProps,
  PXButtonPT,
  PXButtonUI,
  PXButtonVariant,
} from './components/button/button.types'
