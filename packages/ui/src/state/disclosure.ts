import {
  computed,
  defineComponent,
  nextTick,
  useId,
  type ComputedRef,
  type SlotsType,
} from 'vue'
import { useControllableState } from './controllableState'

export interface PXDisclosureOptions {
  open?: () => boolean | undefined
  defaultOpen?: boolean
  disabled?: () => boolean
  id?: () => string | undefined
  closeOnEscape?: () => boolean
  onOpenChange?: (open: boolean) => void
}

export interface PXDisclosureTriggerProps {
  id: string
  type: 'button'
  'aria-expanded': 'true' | 'false'
  'aria-controls': string
  disabled?: true
  'data-state': 'open' | 'closed'
  onClick: () => void
  onKeydown: (event: KeyboardEvent) => void
}

export interface PXDisclosureContentProps {
  id: string
  role: 'region'
  'aria-labelledby': string
  'data-state': 'open' | 'closed'
  hidden: boolean
  onKeydown: (event: KeyboardEvent) => void
}

export interface PXDisclosureController {
  isOpen: ComputedRef<boolean>
  triggerId: ComputedRef<string>
  contentId: ComputedRef<string>
  open: () => void
  close: () => void
  toggle: () => void
  triggerProps: ComputedRef<PXDisclosureTriggerProps>
  contentProps: ComputedRef<PXDisclosureContentProps>
}

export interface PXDisclosureSlotProps {
  isOpen: boolean
  triggerId: string
  contentId: string
  open: () => void
  close: () => void
  toggle: () => void
  triggerProps: PXDisclosureTriggerProps
  contentProps: PXDisclosureContentProps
}

function isNativeActivatable(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) {
    return false
  }
  const tag = target.tagName
  return tag === 'BUTTON' || tag === 'A'
}

export function useDisclosure(
  options: PXDisclosureOptions = {},
): PXDisclosureController {
  const generatedId = useId()
  const baseId = computed(() => {
    const custom = options.id?.()?.trim()
    return custom || generatedId
  })
  const triggerId = computed(() => `${baseId.value}-trigger`)
  const contentId = computed(() => `${baseId.value}-content`)
  const isDisabled = () => Boolean(options.disabled?.())
  const shouldCloseOnEscape = () => options.closeOnEscape?.() !== false

  const openState = useControllableState<boolean>({
    prop: () => options.open?.(),
    defaultProp: options.defaultOpen ?? false,
    onChange: (next) => options.onOpenChange?.(next),
  })

  const isOpen = computed(() => openState.value)

  function open() {
    if (isDisabled()) return
    openState.value = true
  }

  function close() {
    if (isDisabled()) return
    openState.value = false
  }

  function toggle() {
    if (isDisabled()) return
    openState.value = !openState.value
  }

  function handleEscape(event: KeyboardEvent, focusTrigger: boolean) {
    if (
      event.key !== 'Escape' ||
      event.isComposing ||
      event.defaultPrevented ||
      !isOpen.value ||
      !shouldCloseOnEscape() ||
      isDisabled()
    ) {
      return
    }
    event.preventDefault()
    close()
    if (focusTrigger && typeof document !== 'undefined') {
      const targetId = triggerId.value
      void nextTick(() => {
        if (isOpen.value) return
        const triggerEl = document.getElementById(targetId)
        if (triggerEl instanceof HTMLElement && triggerEl.isConnected) {
          triggerEl.focus()
        }
      })
    }
  }

  function onTriggerKeydown(event: KeyboardEvent) {
    if (isDisabled() || event.isComposing || event.defaultPrevented) return
    if (event.key === 'Escape') {
      handleEscape(event, false)
      return
    }
    if (
      (event.key === 'Enter' || event.key === ' ') &&
      !isNativeActivatable(event.currentTarget)
    ) {
      event.preventDefault()
      toggle()
    }
  }

  function onContentKeydown(event: KeyboardEvent) {
    handleEscape(event, true)
  }

  const triggerProps = computed<PXDisclosureTriggerProps>(() => {
    const props: PXDisclosureTriggerProps = {
      id: triggerId.value,
      type: 'button',
      'aria-expanded': isOpen.value ? 'true' : 'false',
      'aria-controls': contentId.value,
      'data-state': isOpen.value ? 'open' : 'closed',
      onClick: toggle,
      onKeydown: onTriggerKeydown,
    }
    if (isDisabled()) props.disabled = true
    return props
  })

  const contentProps = computed<PXDisclosureContentProps>(() => ({
    id: contentId.value,
    role: 'region',
    'aria-labelledby': triggerId.value,
    'data-state': isOpen.value ? 'open' : 'closed',
    hidden: !isOpen.value,
    onKeydown: onContentKeydown,
  }))

  return {
    isOpen,
    triggerId,
    contentId,
    open,
    close,
    toggle,
    triggerProps,
    contentProps,
  }
}

export const PXDisclosure = defineComponent({
  name: 'PXDisclosure',
  props: {
    open: {
      type: Boolean,
      default: undefined,
    },
    defaultOpen: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    id: {
      type: String,
      default: undefined,
    },
    closeOnEscape: {
      type: Boolean,
      default: true,
    },
  },
  slots: Object as SlotsType<{
    default: PXDisclosureSlotProps
  }>,
  emits: {
    openChange: (value: boolean) => typeof value === 'boolean',
  },
  setup(props, { emit, slots }) {
    const disclosure = useDisclosure({
      open: () => props.open,
      defaultOpen: props.defaultOpen,
      disabled: () => props.disabled,
      id: () => props.id,
      closeOnEscape: () => props.closeOnEscape,
      onOpenChange: (next) => emit('openChange', next),
    })

    return () => {
      const slotProps: PXDisclosureSlotProps = {
        isOpen: disclosure.isOpen.value,
        triggerId: disclosure.triggerId.value,
        contentId: disclosure.contentId.value,
        open: disclosure.open,
        close: disclosure.close,
        toggle: disclosure.toggle,
        triggerProps: disclosure.triggerProps.value,
        contentProps: disclosure.contentProps.value,
      }
      const nodes = slots.default?.(slotProps)
      return nodes?.length === 1 ? nodes[0] : nodes
    }
  },
})
