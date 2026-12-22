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
  value: string
  disabled: boolean
  getEl: () => HTMLElement | null
}

export interface PXRovingFocusContext {
  register: (item: PXRovingItemRecord) => void
  unregister: (value: string) => void
  update: (value: string, disabled: boolean) => void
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
  onFocus: () => void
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
      type: String as PropType<PXNavDirection>,
      default: 'ltr',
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
    'update:modelValue': (_value: string | null) => true,
  },
  setup(props, { attrs, emit, slots }) {
    const items = ref<PXRovingItemRecord[]>([])
    const internalActive = ref<string | null>(props.modelValue ?? null)

    watch(
      () => props.modelValue,
      (val) => {
        if (val !== undefined) internalActive.value = val
      },
    )

    const orderedEnabled = computed(() =>
      sortByDomOrder(items.value).filter((item) => !item.disabled),
    )

    const effectiveActive = computed<string | null>(() => {
      const enabled = orderedEnabled.value
      const current =
        props.modelValue !== undefined ? props.modelValue : internalActive.value
      if (current && enabled.some((item) => item.value === current)) {
        return current
      }
      return enabled[0]?.value ?? null
    })

    const setActive = (value: string) => {
      internalActive.value = value
      emit('update:modelValue', value)
    }

    const focusItem = (value: string) => {
      const target = items.value.find((item) => item.value === value)
      if (!target || target.disabled) return
      setActive(value)
      target.getEl()?.focus()
    }

    const ctx: PXRovingFocusContext = {
      register(item) {
        const filtered = items.value.filter((i) => i.value !== item.value)
        items.value = [...filtered, item]
      },
      unregister(value) {
        items.value = items.value.filter((i) => i.value !== value)
      },
      update(value, disabled) {
        items.value = items.value.map((item) =>
          item.value === value ? { ...item, disabled } : item,
        )
      },
      isActive(value) {
        return effectiveActive.value === value
      },
      setActive,
      focusItem,
      onItemKeydown(value, event) {
        const enabled = orderedEnabled.value
        const currentIndex = enabled.findIndex((item) => item.value === value)
        if (currentIndex === -1) return

        const nextIndex = resolveNavigationIndex(event.key, {
          currentIndex,
          count: enabled.length,
          orientation: props.orientation,
          dir: props.dir,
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
          dir: props.dir,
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
    let capturedEl: HTMLElement | null = null

    const getEl = (): HTMLElement | null => {
      if (capturedEl && capturedEl.isConnected) return capturedEl
      const raw = instance?.proxy?.$el
      if (typeof HTMLElement !== 'undefined' && raw instanceof HTMLElement) {
        return raw
      }
      return null
    }

    onMounted(() => {
      group?.register({
        value: props.value,
        disabled: props.disabled,
        getEl,
      })
    })

    watch(
      () => props.disabled,
      (disabled) => {
        group?.update(props.value, disabled)
      },
    )

    onBeforeUnmount(() => {
      group?.unregister(props.value)
    })

    return () => {
      const active =
        !props.disabled && (group ? group.isActive(props.value) : true)
      const slotProps: PXRovingFocusItemSlotProps = {
        tabIndex: active ? 0 : -1,
        active,
        focus: () => group?.focusItem(props.value),
        onFocus: () => {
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
