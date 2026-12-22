import {
  computed,
  defineComponent,
  getCurrentInstance,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type SlotsType,
} from 'vue'

export interface PXNamespaceContext {
  prefix: ComputedRef<string>
  cls: (block: string, element?: string, modifier?: string) => string
  id: (suffix: string) => string
}

const NAMESPACE_KEY: InjectionKey<PXNamespaceContext> =
  Symbol.for('PXNamespaceContext')

const VALID_PREFIX_START = /^[a-z]/

export function sanitizeNamespacePrefix(raw: string | undefined): string {
  if (!raw) return 'px'
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
  if (!cleaned || !VALID_PREFIX_START.test(cleaned)) return 'px'
  return cleaned
}

function createNamespaceContext(
  getPrefix: () => string | undefined,
): PXNamespaceContext {
  const prefix = computed(() => sanitizeNamespacePrefix(getPrefix()))

  function cls(block: string, element?: string, modifier?: string): string {
    let name = `${prefix.value}-${block}`
    if (element) name += `__${element}`
    if (modifier) name += `--${modifier}`
    return name
  }

  function id(suffix: string): string {
    return `${prefix.value}-${suffix}`
  }

  return { prefix, cls, id }
}

const DEFAULT_NAMESPACE = createNamespaceContext(() => 'px')

export function providePXNamespace(
  prefix: () => string | undefined = () => 'px',
): PXNamespaceContext {
  const ctx = createNamespaceContext(prefix)
  if (getCurrentInstance()) {
    provide(NAMESPACE_KEY, ctx)
  }
  return ctx
}

export function usePXNamespace(): PXNamespaceContext {
  if (!getCurrentInstance()) return DEFAULT_NAMESPACE
  return inject(NAMESPACE_KEY, DEFAULT_NAMESPACE)
}

export const PXNamespaceProvider = defineComponent({
  name: 'PXNamespaceProvider',
  props: {
    prefix: {
      type: String,
      default: 'px',
    },
  },
  slots: Object as SlotsType<{
    default: { namespace: string }
  }>,
  setup(props, { slots }) {
    const ctx = providePXNamespace(() => props.prefix)
    return () => {
      const nodes = slots.default?.({ namespace: ctx.prefix.value })
      return nodes?.length === 1 ? nodes[0] : nodes
    }
  },
})
