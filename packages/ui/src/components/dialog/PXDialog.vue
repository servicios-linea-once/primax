<script setup lang="ts">
import { onBeforeUnmount, useId, useTemplateRef, watchPostEffect } from 'vue'
import { useMotion } from '../../internal/motion'
import { createPresence } from '../../internal/presence'
import PXButton from '../button/PXButton.vue'

defineOptions({ name: 'PXDialog' })

defineProps<{ title: string }>()
const visible = defineModel<boolean>({ required: true })
const titleId = useId()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const panel = useTemplateRef<HTMLElement>('panel')
const motion = useMotion('dialog')
const presence = createPresence(() => {
  dialog.value?.removeAttribute('data-px-leaving')
  dialog.value?.removeAttribute('inert')
})

watchPostEffect(() => {
  const element = dialog.value
  const content = panel.value
  if (!element || !content) return
  const open = visible.value
  const token = presence.setOpen(open)
  if (!open && !element.open) return motion.cancel(content)
  if (open) {
    element.removeAttribute('data-px-leaving')
    element.removeAttribute('inert')
    if (!element.open) element.showModal()
  } else {
    // Return focus immediately. Only the non-interactive visual layer exits.
    element.close()
    element.setAttribute('inert', '')
    element.setAttribute('data-px-leaving', '')
  }
  motion.play(content, open, () => presence.complete(token))
})

onBeforeUnmount(() => {
  if (panel.value) motion.cancel(panel.value)
  if (dialog.value?.open) dialog.value.close()
})

function syncClose() {
  if (!dialog.value?.open) visible.value = false
}
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="titleId" @cancel.prevent="visible = false" @close="syncClose"
    class="px-dialog box-border w-sm max-w-[92vw] border border-solid border-(--px-divider) bg-(--px-surface) text-(--px-text) backdrop:bg-black/50">
    <div ref="panel">
      <h2 :id="titleId" class="m-0 text-lg">{{ title }}</h2>
      <div class="my-5 [overflow-wrap:anywhere]"><slot /></div>
      <footer class="flex flex-wrap justify-end gap-3">
        <PXButton variant="outline" @click="visible = false">Cerrar</PXButton>
        <slot name="actions" />
      </footer>
    </div>
  </dialog>
</template>
