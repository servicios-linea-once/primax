<script setup lang="ts">
import { useId } from 'vue'
import { useMotion } from '../../internal/motion'

defineOptions({ name: 'PXInput', inheritAttrs: false })
defineProps<{ label: string; id?: string; error?: string }>()
const model = defineModel<string>({ required: true })
const generatedId = useId()
const fade = useMotion('fade')
const vError = {
  mounted: (element: HTMLElement) => fade.play(element, true),
  beforeUnmount: fade.cancel,
}
</script>

<template>
  <div class="grid gap-2 text-sm">
    <label :for="id || generatedId" class="font-semibold text-(--px-text)">{{ label }}</label>
    <input
      v-bind="$attrs"
      :id="id || generatedId"
      v-model="model"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="[$attrs['aria-describedby'], error && (id || generatedId) + '-error'].filter(Boolean).join(' ') || undefined"
      class="px-input min-w-0 border border-solid border-(--px-border) bg-(--px-surface) px-3 text-base text-(--px-text) aria-invalid:border-(--px-error) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--px-focus)"
    />
    <span v-if="error" v-error :id="(id || generatedId) + '-error'" role="alert" class="text-(--px-error)">{{ error }}</span>
  </div>
</template>
