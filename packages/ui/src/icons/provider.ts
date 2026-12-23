import {
  defineComponent,
  getCurrentInstance,
  inject,
  provide,
  type InjectionKey,
  type PropType,
} from 'vue'
import { createAdapterManager, type PXIconAdapterManager } from './adapter'
import {
  DEFAULT_ICON_CONFIG,
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconProviderConfig,
} from './contracts'
import { createIconRegistry, type PXIconRegistry } from './registry'
import {
  resolveIcon,
  resolveIconAsync,
  type PXResolveIconOptions,
  type PXResolvedIcon,
} from './resolver'

export interface PXIconProviderOptions {
  registry?: PXIconRegistry
  adapters?: PXIconAdapterManager
  initialAdapters?: readonly PXIconAdapter[]
  config?: Partial<PXIconProviderConfig>
}

export interface PXIconContext {
  registry: PXIconRegistry
  adapters: PXIconAdapterManager
  config: Readonly<PXIconProviderConfig>
  resolve: (
    input: string | PXIconDefinition,
    options?: PXResolveIconOptions,
  ) => PXResolvedIcon
  resolveAsync: (
    input: string | PXIconDefinition,
    options?: PXResolveIconOptions,
  ) => Promise<PXResolvedIcon>
}

const ICON_CONTEXT_KEY: InjectionKey<PXIconContext> = Symbol('PXIconContext')

function mergeAliases(
  base: Record<string, string>,
  override?: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of Object.keys(base)) {
    if (!isUnsafeIconKey(key) && typeof base[key] === 'string') {
      out[key] = base[key]!
    }
  }
  if (override && typeof override === 'object') {
    for (const key of Object.keys(override)) {
      if (!isUnsafeIconKey(key) && typeof override[key] === 'string') {
        out[key] = override[key]!
      }
    }
  }
  return out
}

function mergeConfig(
  base: Readonly<PXIconProviderConfig>,
  overrides?: Partial<PXIconProviderConfig>,
): Readonly<PXIconProviderConfig> {
  const col =
    typeof overrides?.defaultCollection === 'string' &&
    overrides.defaultCollection.trim() &&
    !isUnsafeIconKey(overrides.defaultCollection.trim())
      ? overrides.defaultCollection.trim()
      : base.defaultCollection

  return Object.freeze({
    defaultCollection: col,
    aliases: Object.freeze(mergeAliases(base.aliases, overrides?.aliases)),
    fallback:
      overrides && overrides.fallback !== undefined
        ? overrides.fallback
        : base.fallback,
    defaultSize: overrides?.defaultSize ?? base.defaultSize,
    defaultStrokeWidth:
      typeof overrides?.defaultStrokeWidth === 'number' &&
      Number.isFinite(overrides.defaultStrokeWidth) &&
      overrides.defaultStrokeWidth >= 0
        ? overrides.defaultStrokeWidth
        : base.defaultStrokeWidth,
    decorativeByDefault:
      typeof overrides?.decorativeByDefault === 'boolean'
        ? overrides.decorativeByDefault
        : base.decorativeByDefault,
  })
}

export function createIconContext(
  options: PXIconProviderOptions = {},
  parent?: PXIconContext | null,
): PXIconContext {
  const config = mergeConfig(
    parent?.config ?? DEFAULT_ICON_CONFIG,
    options.config,
  )
  const registry =
    options.registry ??
    parent?.registry ??
    createIconRegistry({ defaultCollection: config.defaultCollection })
  const adapters =
    options.adapters ??
    (options.initialAdapters
      ? createAdapterManager(options.initialAdapters)
      : (parent?.adapters ?? createAdapterManager()))

  const ctx: PXIconContext = {
    registry,
    adapters,
    config,
    resolve: (input, resolveOpts) => resolveIcon(input, ctx, resolveOpts),
    resolveAsync: (input, resolveOpts) =>
      resolveIconAsync(input, ctx, resolveOpts),
  }
  return ctx
}

export function providePXIcons(
  options: PXIconProviderOptions = {},
): PXIconContext {
  const parent = getCurrentInstance() ? inject(ICON_CONTEXT_KEY, null) : null
  const ctx = createIconContext(options, parent)
  if (getCurrentInstance()) {
    provide(ICON_CONTEXT_KEY, ctx)
  }
  return ctx
}

export function usePXIcons(): PXIconContext {
  if (getCurrentInstance()) {
    const injected = inject(ICON_CONTEXT_KEY, null)
    if (injected) return injected
  }
  return createIconContext()
}

export const PXIconProvider = defineComponent({
  name: 'PXIconProvider',
  props: {
    registry: {
      type: Object as PropType<PXIconRegistry>,
      default: undefined,
    },
    adapters: {
      type: Object as PropType<PXIconAdapterManager>,
      default: undefined,
    },
    initialAdapters: {
      type: Array as PropType<readonly PXIconAdapter[]>,
      default: undefined,
    },
    config: {
      type: Object as PropType<Partial<PXIconProviderConfig>>,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    providePXIcons({
      registry: props.registry,
      adapters: props.adapters,
      initialAdapters: props.initialAdapters,
      config: props.config,
    })
    return () => slots.default?.()
  },
})
