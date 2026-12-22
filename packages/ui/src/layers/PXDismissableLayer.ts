import {
  computed,
  defineComponent,
  h,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  provide,
  ref,
  watch,
  type InjectionKey,
  type PropType,
  type Ref,
} from 'vue'
import { resolvePt } from '../internal/customization'
import { createOutsideInteraction } from './outsideInteraction'
import { resolveSafeLayerTag } from './safeTag'

export interface PXDismissableLayerProps {
  as?: string
  active?: boolean
  disableOutsidePointerEvents?: boolean
  ignore?: ReadonlyArray<Element | null | undefined>
}

interface LayerEntry {
  parent: LayerEntry | null
  isActive: () => boolean
  disablesOutsidePointerEvents: () => boolean
  getElement: () => HTMLElement | null
  isTopmost: Ref<boolean>
  needsPointerAuto: Ref<boolean>
}

const DISMISSABLE_LAYER_KEY: InjectionKey<LayerEntry> = Symbol(
  'PXDismissableLayerContext',
)

const layerStack: LayerEntry[] = []
let pointerLockCount = 0
let prevBodyPointerEvents = ''

function isAncestorOf(ancestor: LayerEntry, candidate: LayerEntry): boolean {
  let cursor = candidate.parent
  while (cursor) {
    if (cursor === ancestor) return true
    cursor = cursor.parent
  }
  return false
}

function getDescendantElements(entry: LayerEntry): Element[] {
  const result: Element[] = []
  for (const item of layerStack) {
    if (item !== entry && isAncestorOf(entry, item)) {
      const el = item.getElement()
      if (el) result.push(el)
    }
  }
  return result
}

function hasDisablingAncestor(entry: LayerEntry): boolean {
  let cursor = entry.parent
  while (cursor) {
    if (cursor.isActive() && cursor.disablesOutsidePointerEvents()) return true
    cursor = cursor.parent
  }
  return false
}

function getTopmostActive(): LayerEntry | null {
  for (let i = layerStack.length - 1; i >= 0; i -= 1) {
    const item = layerStack[i]
    if (item && item.isActive()) return item
  }
  return null
}

function syncLayerFlags() {
  const top = getTopmostActive()
  let highestDisablingIndex = -1
  for (let i = layerStack.length - 1; i >= 0; i -= 1) {
    const item = layerStack[i]
    if (item && item.isActive() && item.disablesOutsidePointerEvents()) {
      highestDisablingIndex = i
      break
    }
  }
  for (let i = 0; i < layerStack.length; i += 1) {
    const item = layerStack[i]
    if (!item) continue
    item.isTopmost.value = item === top
    item.needsPointerAuto.value =
      item.isActive() &&
      ((highestDisablingIndex !== -1 && i >= highestDisablingIndex) ||
        item.disablesOutsidePointerEvents() ||
        hasDisablingAncestor(item))
  }
}

function addEntry(entry: LayerEntry) {
  if (layerStack.includes(entry)) return
  let insertIndex = layerStack.length
  for (let i = 0; i < layerStack.length; i += 1) {
    const existing = layerStack[i]
    if (existing && isAncestorOf(entry, existing)) {
      insertIndex = i
      break
    }
  }
  layerStack.splice(insertIndex, 0, entry)
  syncLayerFlags()
}

function removeEntry(entry: LayerEntry) {
  const index = layerStack.indexOf(entry)
  if (index !== -1) layerStack.splice(index, 1)
  syncLayerFlags()
}

function acquirePointerLock() {
  if (typeof document === 'undefined') return
  if (pointerLockCount === 0) {
    prevBodyPointerEvents = document.body.style.pointerEvents
    document.body.style.pointerEvents = 'none'
  }
  pointerLockCount += 1
}

function releasePointerLock() {
  if (pointerLockCount === 0) return
  pointerLockCount -= 1
  if (pointerLockCount === 0 && typeof document !== 'undefined') {
    document.body.style.pointerEvents = prevBodyPointerEvents
  }
}

export const PXDismissableLayer = defineComponent({
  name: 'PXDismissableLayer',
  inheritAttrs: false,
  props: {
    as: {
      type: String,
      default: 'div',
    },
    active: {
      type: Boolean,
      default: true,
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      default: false,
    },
    ignore: {
      type: Array as PropType<ReadonlyArray<Element | null | undefined>>,
      default: undefined,
    },
  },
  emits: {
    escapeKeyDown: (event: KeyboardEvent) => event instanceof Event,
    pointerDownOutside: (
      event: CustomEvent<{ originalEvent: PointerEvent | MouseEvent }>,
    ) => event instanceof Event,
    focusOutside: (event: CustomEvent<{ originalEvent: FocusEvent }>) =>
      event instanceof Event,
    interactOutside: (event: CustomEvent<{ originalEvent: Event }>) =>
      event instanceof Event,
    dismiss: (reason: 'escape' | 'pointerdown' | 'focus') =>
      reason === 'escape' || reason === 'pointerdown' || reason === 'focus',
  },
  setup(props, { attrs, emit, slots }) {
    const parent = inject(DISMISSABLE_LAYER_KEY, null)
    const layerRef = ref<HTMLElement | null>(null)
    const isTopmost = ref(false)
    const needsPointerAuto = ref(false)
    let holdsPointerLock = false

    const entry: LayerEntry = {
      parent,
      isActive: () => props.active,
      disablesOutsidePointerEvents: () => props.disableOutsidePointerEvents,
      getElement: () => layerRef.value,
      isTopmost,
      needsPointerAuto,
    }

    provide(DISMISSABLE_LAYER_KEY, entry)

    const outside = createOutsideInteraction(() => layerRef.value, {
      enabled: () => props.active && isTopmost.value,
      ignore: () => [...(props.ignore ?? []), ...getDescendantElements(entry)],
      onPointerDownOutside: (event) => {
        emit('pointerDownOutside', event)
      },
      onFocusOutside: (event) => {
        emit('focusOutside', event)
      },
      onInteractOutside: (event) => {
        emit('interactOutside', event)
        if (!event.defaultPrevented) {
          const reason =
            event.detail.originalEvent.type === 'focusin'
              ? 'focus'
              : 'pointerdown'
          emit('dismiss', reason)
        }
      },
    })

    function handleKeydown(event: KeyboardEvent) {
      if (
        !props.active ||
        !isTopmost.value ||
        event.key !== 'Escape' ||
        event.isComposing ||
        event.defaultPrevented
      ) {
        return
      }
      emit('escapeKeyDown', event)
      if (!event.defaultPrevented) emit('dismiss', 'escape')
    }

    function syncPointerLock() {
      const shouldLock = props.active && props.disableOutsidePointerEvents
      if (shouldLock && !holdsPointerLock) {
        acquirePointerLock()
        holdsPointerLock = true
      } else if (!shouldLock && holdsPointerLock) {
        releasePointerLock()
        holdsPointerLock = false
      }
    }

    const tag = computed(() => resolveSafeLayerTag(props.as))

    onBeforeMount(() => {
      addEntry(entry)
      syncPointerLock()
      outside.start()
      if (typeof document !== 'undefined') {
        document.addEventListener('keydown', handleKeydown)
      }
    })

    watch(
      () => [props.active, props.disableOutsidePointerEvents],
      () => {
        syncPointerLock()
        syncLayerFlags()
      },
    )

    onBeforeUnmount(() => {
      outside.stop()
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', handleKeydown)
      }
      if (holdsPointerLock) {
        releasePointerLock()
        holdsPointerLock = false
      }
      removeEntry(entry)
    })

    return () => {
      const cleanAttrs = resolvePt(attrs, [
        'data-px-layer',
        'data-px-layer-active',
      ])
      const mergedProps: Record<string, unknown> = {
        ...cleanAttrs,
        ref: layerRef,
        'data-px-layer': '',
        'data-px-layer-active': isTopmost.value ? 'true' : undefined,
      }
      if (needsPointerAuto.value) {
        mergedProps.style = [cleanAttrs.style, { pointerEvents: 'auto' }]
      }
      return h(tag.value, mergedProps, slots.default?.())
    }
  },
})
