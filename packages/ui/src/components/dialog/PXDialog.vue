<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  useId,
  useTemplateRef,
  watchPostEffect,
} from 'vue'
import {
  mergeClass,
  resolvePt,
  type PXPassThroughAttrs,
} from '../../internal/customization'
import {
  usePXLocale,
  type PXLocaleCode,
  type PXLocaleMessages,
} from '../../internal/locale'
import { useMotion } from '../../internal/motion'
import { createPresence } from '../../internal/presence'
import { getFocusableElements } from '../../focus/focusManagement'
import { createScrollLock } from '../../layers/scrollLock'
import PXButton from '../button/PXButton.vue'

defineOptions({ name: 'PXDialog' })

const props = defineProps<{
  title: string
  locale?: PXLocaleCode
  messages?: Partial<PXLocaleMessages>
  ui?: {
    root?: string
    panel?: string
    title?: string
    body?: string
    footer?: string
    closeButton?: string
  }
  pt?: {
    root?: PXPassThroughAttrs
    panel?: PXPassThroughAttrs
    title?: PXPassThroughAttrs
    body?: PXPassThroughAttrs
    footer?: PXPassThroughAttrs
    closeButton?: PXPassThroughAttrs
  }
}>()

const t = usePXLocale(
  () => props.locale,
  () => props.messages,
)
const visible = defineModel<boolean>({ required: true })
const titleId = useId()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const panel = useTemplateRef<HTMLElement>('panel')
const motion = useMotion('dialog')
const scrollLock = createScrollLock()
const presence = createPresence(() => {
  dialog.value?.removeAttribute('data-px-leaving')
  dialog.value?.removeAttribute('inert')
})

const rootPt = computed(() =>
  resolvePt(props.pt?.root, ['aria-labelledby', 'open']),
)
const panelPt = computed(() => resolvePt(props.pt?.panel))
const titlePt = computed(() => resolvePt(props.pt?.title, ['id']))
const bodyPt = computed(() => resolvePt(props.pt?.body))
const footerPt = computed(() => resolvePt(props.pt?.footer))

watchPostEffect(() => {
  const element = dialog.value
  const content = panel.value
  if (!element || !content) return
  const open = visible.value
  const token = presence.setOpen(open)
  if (!open && !element.open) {
    scrollLock.unlock()
    return motion.cancel(content)
  }
  if (open) {
    element.removeAttribute('data-px-leaving')
    element.removeAttribute('inert')
    if (!element.open) element.showModal()
    scrollLock.lock()
    if (!element.contains(document.activeElement)) {
      getFocusableElements(element)[0]?.focus()
    }
  } else {
    // Return focus immediately. Only the non-interactive visual layer exits.
    scrollLock.unlock()
    element.close()
    element.setAttribute('inert', '')
    element.setAttribute('data-px-leaving', '')
  }
  motion.play(content, open, () => presence.complete(token))
})

onBeforeUnmount(() => {
  scrollLock.unlock()
  if (panel.value) motion.cancel(panel.value)
  if (dialog.value?.open) dialog.value.close()
})

function syncClose() {
  if (!dialog.value?.open) visible.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    v-bind="rootPt"
    :aria-labelledby="titleId"
    @cancel.prevent="visible = false"
    @close="syncClose"
    :class="
      mergeClass(
        'px-dialog box-border w-sm max-w-[92vw] border border-solid border-(--px-divider) bg-(--px-surface) text-(--px-text) backdrop:bg-black/50',
        props.ui?.root,
        rootPt.class,
      )
    "
  >
    <div
      ref="panel"
      v-bind="panelPt"
      :class="mergeClass(props.ui?.panel, panelPt.class)"
    >
      <h2
        :id="titleId"
        v-bind="titlePt"
        :class="mergeClass('m-0 text-lg', props.ui?.title, titlePt.class)"
      >
        {{ title }}
      </h2>
      <div
        v-bind="bodyPt"
        :class="
          mergeClass(
            'my-5 [overflow-wrap:anywhere]',
            props.ui?.body,
            bodyPt.class,
          )
        "
      >
        <slot />
      </div>
      <footer
        v-bind="footerPt"
        :class="
          mergeClass(
            'flex flex-wrap justify-end gap-3',
            props.ui?.footer,
            footerPt.class,
          )
        "
      >
        <PXButton
          variant="outline"
          :ui="{ root: props.ui?.closeButton }"
          :pt="{ root: props.pt?.closeButton }"
          @click="visible = false"
          >{{ t.dialogClose }}</PXButton
        >
        <slot name="actions" />
      </footer>
    </div>
  </dialog>
</template>
