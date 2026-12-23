import {
  DEFAULT_ICON_CONFIG,
  parseIconName,
  type PXIconSize,
  type PXIconProviderConfig,
} from './contracts'
import { resolveDefaultIcon, validCollection } from './defaults'
export const ICON_SIZE_MAP: Readonly<
  Record<Exclude<PXIconSize, number>, number>
> = /* @__PURE__ */ Object.freeze({
  '2xs': 12,
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
  '2xl': 32,
  '3xl': 40,
})

export interface PXIconResolvedOptions {
  collection: string
  size: PXIconSize
  strokeWidth: number
  decorative: boolean
  fallback: PXIconProviderConfig['fallback']
  label?: string
  title?: string
  titleId?: string
}

export function mergeConfig(
  base: Readonly<PXIconProviderConfig>,
  overrides: Partial<PXIconProviderConfig> = {},
): Readonly<PXIconProviderConfig> {
  const {
    defaultCollection,
    defaultSize,
    defaultStrokeWidth,
    decorativeByDefault,
    fallback,
    aliases,
  } = overrides
  const safeAliases = { ...base.aliases }
  for (const [key, value] of Object.entries(aliases ?? {})) {
    if (parseIconName(key).valid && parseIconName(value).valid)
      safeAliases[key.trim()] = value.trim()
  }
  return Object.freeze({
    defaultCollection: validCollection(defaultCollection)
      ? defaultCollection.trim()
      : base.defaultCollection,
    aliases: Object.freeze(safeAliases),
    defaultSize:
      typeof defaultSize === 'string'
        ? Object.hasOwn(ICON_SIZE_MAP, defaultSize)
          ? defaultSize
          : base.defaultSize
        : typeof defaultSize === 'number' &&
            Number.isFinite(defaultSize) &&
            defaultSize > 0
          ? defaultSize
          : base.defaultSize,
    defaultStrokeWidth:
      typeof defaultStrokeWidth === 'number' &&
      Number.isFinite(defaultStrokeWidth) &&
      defaultStrokeWidth >= 0
        ? defaultStrokeWidth
        : base.defaultStrokeWidth,
    decorativeByDefault:
      typeof decorativeByDefault === 'boolean'
        ? decorativeByDefault
        : base.decorativeByDefault,
    fallback:
      fallback === null ? null : resolveDefaultIcon([fallback], base.fallback),
  })
}

export function createGlobalIconConfig(
  overrides?: Partial<PXIconProviderConfig>,
): Readonly<PXIconProviderConfig> {
  return mergeConfig(DEFAULT_ICON_CONFIG, overrides)
}

export function resolveIconOptions(
  globalConfig: Partial<PXIconProviderConfig>,
  individual: Partial<PXIconResolvedOptions> = {},
): PXIconResolvedOptions {
  const {
    collection,
    size,
    strokeWidth,
    decorative,
    fallback,
    label,
    title,
    titleId,
  } = individual
  const config = mergeConfig(createGlobalIconConfig(globalConfig), {
    defaultCollection: collection,
    defaultSize: size,
    defaultStrokeWidth: strokeWidth,
    decorativeByDefault: decorative,
    fallback,
  })
  return {
    collection: config.defaultCollection,
    size: config.defaultSize,
    strokeWidth: config.defaultStrokeWidth,
    decorative: config.decorativeByDefault,
    fallback: config.fallback,
    label,
    title,
    titleId,
  }
}
