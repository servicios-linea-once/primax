import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type InjectionKey,
  type PropType,
} from 'vue'
import {
  resolveNavigationIndex,
  type PXNavDirection,
  type PXNavOrientation,
} from './keyboardNavigation'

export interface PXRovingItemRecord {
  id: symbol
  value: string
  disabled: boolean
  getEl: () => HTMLElement | null
}

export interface PXRovingFocusContext {
  register: (item: PXRovingItemRecord) => void
  unregister: (id: symbol) => void
  update: (id: symbol, value: string, disabled: boolean) => void
  markMounted: () => void
  isActive: (value: string) => boolean
  setActive: (value: string) => void
  onItemKeydown: (value: string, event: KeyboardEvent) => void
  focusItem: (value: string) => void
}

export interface PXRovingFocusItemSlotProps {
  tabIndex: number
  active: boolean
  focus: () => void
  onKeydown: (event: KeyboardEvent) => void
  onFocus: (event?: FocusEvent) => void
}

export const ROVING_FOCUS_KEY: InjectionKey<PXRovingFocusContext> = Symbol.for(
  'primaxui.roving-focus.v1',
)

function sortByDomOrder(items: PXRovingItemRecord[]): PXRovingItemRecord[] {
  if (typeof Node === 'undefined') return [...items]
  return [...items].sort((a, b) => {
    const elA = a.getEl()
    const elB = b.getEl()
    if (!elA || !elB || elA === elB) return 0
    const pos = elA.compareDocumentPosition(elB)
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1
    return 0
  })
}

export const PXRovingFocusGroup = defineComponent({
  name: 'PXRovingFocusGroup',
  inheritAttrs: false,
  props: {
    orientation: {
      type: String as PropType<PXNavOrientation>,
      default: 'horizontal',
    },
    dir: {
      type: String as PropType<PXNavDirection | undefined>,
      default: undefined,
    },
    loop: {
      type: Boolean,
      default: true,
    },
    modelValue: {
      type: String as PropType<string | null>,
      default: undefined,
    },
  },
  emits: {
    'update:modelValue': (value: string | null) =>
      value === null || typeof value === 'string',
  },
  setup(props, { attrs, emit, slots }) {
    const groupRef = ref<HTMLElement | null>(null)
    const items = ref<PXRovingItemRecord[]>([])
    const orderVersion = ref(0)
    const internalActive = ref<string | null>(props.modelValue ?? null)

    watch(
      () => props.modelValue,
      (val) => {
        if (val !== undefined) internalActive.value = val
      },
    )

    const orderedEnabled = computed(() => {
      void orderVersion.value
      return sortByDomOrder(items.value).filter((item) => !item.disabled)
    })

    const effectiveActive = computed<string | null>(() => {
      const enabled = orderedEnabled.value
      const current =
        props.modelValue !== undefined ? props.modelValue : internalActive.value
      if (current && enabled.some((item) => item.value === current)) {
        return current
      }
      return enabled[0]?.value ?? null
    })

    const resolveDir = (): PXNavDirection => {
      if (props.dir) return props.dir
      const ancestorDir = groupRef.value
        ?.closest('[dir]')
        ?.getAttribute('dir')
        ?.toLowerCase()
      return ancestorDir === 'rtl' ? 'rtl' : 'ltr'
    }

    const setActive = (value: string) => {
      const current =
        props.modelValue !== undefined ? props.modelValue : internalActive.value
      internalActive.value = value
      if (current !== value) {
        emit('update:modelValue', value)
      }
    }

    const focusItem = (value: string) => {
      const target = orderedEnabled.value.find((item) => item.value === value)
      if (!target) return
      setActive(value)
      target.getEl()?.focus()
    }

    const ctx: PXRovingFocusContext = {
      register(item) {
        const filtered = items.value.filter((i) => i.id !== item.id)
        items.value = [...filtered, item]
        orderVersion.value += 1
      },
      unregister(id) {
        items.value = items.value.filter((i) => i.id !== id)
        orderVersion.value += 1
      },
      update(id, value, disabled) {
        items.value = items.value.map((item) =>
          item.id === id ? { ...item, value, disabled } : item,
        )
        orderVersion.value += 1
      },
      markMounted() {
        orderVersion.value += 1
      },
      isActive(value) {
        return effectiveActive.value === value
      },
      setActive,
      focusItem,
      onItemKeydown(value, event) {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        const enabled = orderedEnabled.value
        const currentIndex = enabled.findIndex((item) => item.value === value)
        if (currentIndex === -1) return

        const nextIndex = resolveNavigationIndex(event.key, {
          currentIndex,
          count: enabled.length,
          orientation: props.orientation,
          dir: resolveDir(),
          loop: props.loop,
        })
        if (nextIndex === null) return

        event.preventDefault()
        const nextItem = enabled[nextIndex]
        if (!nextItem) return
        setActive(nextItem.value)
        nextItem.getEl()?.focus()
      },
    }

    provide(ROVING_FOCUS_KEY, ctx)

    return () =>
      h(
        'div',
        {
          ...attrs,
          ref: groupRef,
          ...(props.dir ? { dir: props.dir } : {}),
        },
        slots.default?.(),
      )
  },
})

export const PXRovingFocusItem = defineComponent({
  name: 'PXRovingFocusItem',
  props: {
    value: {
      type: String,
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { slots }) {
    const group = inject(ROVING_FOCUS_KEY, null)
    const instance = getCurrentInstance()
    const id = Symbol('px-roving-item')
    let capturedEl: HTMLElement | null = null

    const getEl = (): HTMLElement | null => {
      if (capturedEl && capturedEl.isConnected) return capturedEl
      const raw = instance?.proxy?.$el
      if (typeof HTMLElement !== 'undefined' && raw instanceof HTMLElement) {
        return raw
      }
      return null
    }

    group?.register({
      id,
      value: props.value,
      disabled: props.disabled,
      getEl,
    })

    onMounted(() => {
      const raw = instance?.proxy?.$el
      if (typeof HTMLElement !== 'undefined' && raw instanceof HTMLElement) {
        capturedEl = raw
      }
      group?.markMounted()
    })

    watch(
      () => [props.value, props.disabled] as const,
      ([value, disabled]) => {
        group?.update(id, value, disabled)
      },
    )

    onBeforeUnmount(() => {
      group?.unregister(id)
    })

    return () => {
      const active =
        !props.disabled && (group ? group.isActive(props.value) : true)
      const slotProps: PXRovingFocusItemSlotProps = {
        tabIndex: active ? 0 : -1,
        active,
        focus: () => group?.focusItem(props.value),
        onFocus: (event?: FocusEvent) => {
          if (
            typeof HTMLElement !== 'undefined' &&
            event?.currentTarget instanceof HTMLElement
          ) {
            capturedEl = event.currentTarget
          }
          if (!props.disabled) group?.setActive(props.value)
        },
        onKeydown: (event: KeyboardEvent) => {
          if (
            typeof HTMLElement !== 'undefined' &&
            event.currentTarget instanceof HTMLElement
          ) {
            capturedEl = event.currentTarget
          }
          if (!props.disabled) group?.onItemKeydown(props.value, event)
        },
      }
      const rendered = slots.default?.(slotProps)
      if (Array.isArray(rendered) && rendered.length === 1) return rendered[0]
      return rendered ?? null
    }
  },
})
