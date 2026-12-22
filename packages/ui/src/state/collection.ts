import {
  computed,
  defineComponent,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useId,
  watch,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from 'vue'

export interface PXCollectionItemData<TData = Record<string, unknown>> {
  id: string
  value: string
  disabled: boolean
  getElement: () => HTMLElement | null
  data?: TData
}

export interface PXCollectionContext<TData = Record<string, unknown>> {
  register: (item: PXCollectionItemData<TData>) => () => void
  markMounted: () => void
  items: ComputedRef<ReadonlyArray<PXCollectionItemData<TData>>>
  enabledItems: ComputedRef<ReadonlyArray<PXCollectionItemData<TData>>>
  findByValue: (value: string) => PXCollectionItemData<TData> | undefined
  indexOf: (value: string, onlyEnabled?: boolean) => number
}

interface InternalEntry<TData> {
  item: PXCollectionItemData<TData>
  order: number
}

function getConnectedElement(
  getElement: () => HTMLElement | null,
): HTMLElement | null {
  if (typeof HTMLElement === 'undefined') return null
  const el = getElement()
  return el instanceof HTMLElement && el.isConnected ? el : null
}

function sortEntries<TData>(
  list: InternalEntry<TData>[],
): PXCollectionItemData<TData>[] {
  if (list.length <= 1) return list.map((e) => e.item)
  const rootOrder = new Map<Node, number>()
  let nextRootIdx = 0
  const getRootIndex = (el: HTMLElement): number => {
    const root = typeof el.getRootNode === 'function' ? el.getRootNode() : el
    const existing = rootOrder.get(root)
    if (existing !== undefined) return existing
    const idx = nextRootIdx++
    rootOrder.set(root, idx)
    return idx
  }
  const ordered = [...list].sort((a, b) => a.order - b.order)
  for (const entry of ordered) {
    const el = getConnectedElement(entry.item.getElement)
    if (el) getRootIndex(el)
  }
  const sorted = ordered.sort((a, b) => {
    const elA = getConnectedElement(a.item.getElement)
    const elB = getConnectedElement(b.item.getElement)
    if (elA && elB && typeof Node !== 'undefined') {
      if (elA === elB) return a.order - b.order
      const rootA = getRootIndex(elA)
      const rootB = getRootIndex(elB)
      if (rootA !== rootB) return rootA - rootB
      const pos = elA.compareDocumentPosition(elB)
      if (pos & Node.DOCUMENT_POSITION_DISCONNECTED) return a.order - b.order
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1
      if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1
      return a.order - b.order
    }
    if (elA && !elB) return -1
    if (!elA && elB) return 1
    return a.order - b.order
  })
  return sorted.map((e) => e.item)
}

export function createCollection<
  TData = Record<string, unknown>,
>(): PXCollectionContext<TData> {
  const entries = new Map<string, InternalEntry<TData>>()
  const version = ref(0)
  const orderVersion = ref(0)
  let seq = 0

  function register(item: PXCollectionItemData<TData>): () => void {
    const existing = entries.get(item.id)
    const order = existing ? existing.order : (seq += 1)
    entries.set(item.id, { item, order })
    version.value += 1
    return () => {
      if (entries.get(item.id)?.item === item) {
        entries.delete(item.id)
        version.value += 1
      }
    }
  }

  function markMounted() {
    orderVersion.value += 1
  }

  const items = computed<ReadonlyArray<PXCollectionItemData<TData>>>(() => {
    void version.value
    void orderVersion.value
    return sortEntries([...entries.values()])
  })

  const enabledItems = computed<ReadonlyArray<PXCollectionItemData<TData>>>(
    () => items.value.filter((item) => !item.disabled),
  )

  function findByValue(value: string): PXCollectionItemData<TData> | undefined {
    return items.value.find((item) => item.value === value)
  }

  function indexOf(value: string, onlyEnabled = false): number {
    const list = onlyEnabled ? enabledItems.value : items.value
    return list.findIndex((item) => item.value === value)
  }

  return {
    register,
    markMounted,
    items,
    enabledItems,
    findByValue,
    indexOf,
  }
}

export function createCollectionContext<TData = Record<string, unknown>>(
  name = 'default',
): {
  key: InjectionKey<PXCollectionContext<TData>>
  provide: () => PXCollectionContext<TData>
  inject: () => PXCollectionContext<TData> | null
} {
  const key: InjectionKey<PXCollectionContext<TData>> = Symbol.for(
    `PXCollection:${name}`,
  )
  return {
    key,
    provide: () => {
      const ctx = createCollection<TData>()
      provide(key, ctx)
      return ctx
    },
    inject: () => inject(key, null),
  }
}

const defaultCollectionContext = createCollectionContext('PXCollection')

export const PXCollection = defineComponent({
  name: 'PXCollection',
  setup(_props, { slots }) {
    const context = defaultCollectionContext.provide()
    return () => slots.default?.({ items: context.items.value })
  },
})

export const PXCollectionItem = defineComponent({
  name: 'PXCollectionItem',
  props: {
    id: {
      type: String,
      default: undefined,
    },
    value: {
      type: String,
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object as PropType<Record<string, unknown>>,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const context = defaultCollectionContext.inject()
    const generatedId = useId()
    const currentId = computed(() => props.id ?? generatedId)
    let element: HTMLElement | null = null
    let isMounted = false
    let unregister: (() => void) | undefined

    function setRef(el: Element | { $el?: unknown } | null | undefined) {
      let next: HTMLElement | null = null
      if (el) {
        const candidate = '$el' in el ? el.$el : el
        next =
          typeof HTMLElement !== 'undefined' && candidate instanceof HTMLElement
            ? candidate
            : null
      }
      if (next !== element) {
        element = next
        if (isMounted) context?.markMounted()
      }
    }

    function syncRegistration() {
      if (!context) return
      unregister?.()
      unregister = context.register({
        id: currentId.value,
        value: props.value,
        disabled: props.disabled,
        getElement: () => element,
        data: props.data,
      })
    }

    syncRegistration()

    watch(
      () => [props.id, props.value, props.disabled, props.data],
      () => syncRegistration(),
    )

    onMounted(() => {
      isMounted = true
      context?.markMounted()
    })

    onBeforeUnmount(() => {
      isMounted = false
      unregister?.()
    })

    const index = computed(
      () =>
        context?.items.value.findIndex((item) => item.id === currentId.value) ??
        -1,
    )

    return () =>
      slots.default?.({
        index: index.value,
        disabled: props.disabled,
        setRef,
      })
  },
})
