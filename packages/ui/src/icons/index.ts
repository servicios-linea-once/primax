export {
  DEFAULT_ICON_COLLECTION,
  DEFAULT_ICON_CONFIG,
  isUnsafeIconKey,
  parseIconName,
  type PXIconFormat,
  type PXIconSize,
  type PXIconDefinition,
  type PXIconSource,
  type PXIconAdapter,
  type PXIconProviderConfig,
} from './contracts'

export {
  createIconRegistry,
  type PXAliasResolution,
  type PXIconRegistryOptions,
  type PXIconRegistry,
} from './registry'

export {
  defineIconAdapter,
  createStaticMapAdapter,
  createSvgBodyAdapter,
  createAdapterManager,
  type PXAdapterMatch,
  type PXIconAdapterManager,
} from './adapter'

export {
  resolveIcon,
  resolveIconAsync,
  type PXIconResolverContext,
  type PXResolveIconOptions,
  type PXResolvedIcon,
} from './resolver'

export {
  PXIconProvider,
  createIconContext,
  providePXIcons,
  usePXIcons,
  type PXIconProviderOptions,
  type PXIconContext,
} from './provider'

export {
  createIconCache,
  type PXIconCacheOptions,
  type PXIconCache,
} from './cache'

export {
  createIconLoader,
  type PXIconLoaderOptions,
  type PXIconLoader,
} from './loader'

export {
  SEMANTIC_ICON_ALIASES,
  createSemanticAliases,
  registerSemanticAliases,
} from './aliases'

export {
  FALLBACK_ICONS,
  DEFAULT_FALLBACK_ICON,
  registerFallbackIcons,
  createFallbackAdapter,
} from './fallback'

export {
  ICON_SIZE_MAP,
  PXIcon,
  resolveIconSize,
  parseSvgNodes,
  type PXSvgNodeDescriptor,
} from './renderer'

export {
  DEFAULT_ICON_VIEW_BOX,
  decodeHtmlEntities,
  sanitizeViewBox,
  isSafeSpriteHref,
  sanitizeSvg,
  extractSvgBodyAndViewBox,
  type PXExtractSvgOptions,
} from './sanitizeSvg'

export {
  DEFAULT_ICON_THEME,
  createIconTheme,
  mergeIconThemes,
  resolveIconThemeVars,
  resolveIconThemeStyle,
  type PXIconTheme,
} from './theme'

export {
  createIconTitleId,
  resolveIconA11y,
  type PXIconA11yOptions,
  type PXIconA11yAttrs,
  type PXIconA11yResolution,
} from './a11y'

export {
  createLocalSvgProvider,
  type PXLocalSvgSource,
  type PXLocalSvgProviderOptions,
} from './localSvgProvider'

export {
  isVueComponentObject,
  createVueIconProvider,
  type PXVueIconComponent,
  type PXVueIconSource,
  type PXVueIconProviderOptions,
} from './vueProvider'

export {
  createNpmPackageProvider,
  type PXNpmIconEntry,
  type PXNpmPackageProviderOptions,
} from './npmPackageProvider'

export {
  createIconifyProvider,
  type PXIconifyIconData,
  type PXIconifyCollection,
  type PXIconifyProviderOptions,
} from './iconifyProvider'

export {
  createSvgSprite,
  createSpriteIconProvider,
  type PXSpriteSymbolEntry,
  type PXSvgSpriteOptions,
  type PXSvgSpriteResult,
  type PXSpriteIconProviderOptions,
} from './spriteProvider'

export {
  createCssIconProvider,
  type PXCssIconProviderOptions,
} from './cssProvider'

export {
  createIconFontProvider,
  type PXIconFontEntry,
  type PXIconFontProviderOptions,
} from './fontProvider'

export {
  createRemoteIconProvider,
  type PXRemoteIconProviderOptions,
} from './remoteProvider'
export {
  createCustomIconProvider,
  type PXCustomIconProviderOptions,
} from './customProvider'
export {
  createMultiCollectionManager,
  type PXIconCollectionEntry,
  type PXMultiCollectionManager,
} from './collections'
export { resolveDefaultCollection, resolveDefaultIcon } from './defaults'
export {
  createGlobalIconConfig,
  resolveIconOptions,
  type PXIconResolvedOptions,
} from './config'
