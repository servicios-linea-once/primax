<script setup lang="ts">
import { computed, useId } from 'vue'
import {
  mergeClass,
  resolvePt,
  type PXPassThroughAttrs,
  type PXSize,
} from '../../internal/customization'
import { useMotion } from '../../internal/motion'

defineOptions({ name: 'PXInput', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    label: string
    id?: string
    error?: string
    size?: PXSize
    ui?: { root?: string; label?: string; input?: string; error?: string }
    pt?: {
      root?: PXPassThroughAttrs
      label?: PXPassThroughAttrs
      input?: PXPassThroughAttrs
      error?: PXPassThroughAttrs
    }
  }>(),
  {
    size: 'md',
  },
)

const model = defineModel<string>({ required: true })
const generatedId = useId()
const resolvedId = computed(() => props.id || generatedId)
const fade = useMotion('fade')
const vError = {
  mounted: (element: HTMLElement) => fade.play(element, true),
  beforeUnmount: fade.cancel,
}

const rootPt = computed(() => resolvePt(props.pt?.root))
const labelPt = computed(() => resolvePt(props.pt?.label, ['for']))
const inputPt = computed(() =>
  resolvePt(props.pt?.input, ['id', 'aria-invalid', 'aria-describedby']),
)
const errorPt = computed(() => resolvePt(props.pt?.error, ['id', 'role']))
</script>

<template>
  <div
    v-bind="rootPt"
    :class="mergeClass('grid gap-2 text-sm', props.ui?.root, rootPt.class)"
  >
    <label
      :for="resolvedId"
      v-bind="labelPt"
      :class="
        mergeClass(
          'font-semibold text-(--px-text)',
          props.ui?.label,
          labelPt.class,
        )
      "
      >{{ label }}</label
    >
    <input
      v-bind="{ ...inputPt, ...$attrs }"
      :id="resolvedId"
      v-model="model"
      :style="[
        { '--px-input-height': `var(--px-control-${size})` },
        inputPt.style as Record<string, string> | undefined,
        $attrs.style as Record<string, string> | undefined,
      ]"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="
        [$attrs['aria-describedby'], error && resolvedId + '-error']
          .filter(Boolean)
          .join(' ') || undefined
      "
      :class="
        mergeClass(
          'px-input min-w-0 border border-solid border-(--px-border) bg-(--px-surface) px-3 text-base text-(--px-text) aria-invalid:border-(--px-error) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--px-focus)',
          props.ui?.input,
          inputPt.class,
          $attrs.class,
        )
      "
    />
    <span
      v-if="error"
      v-error
      v-bind="errorPt"
      :id="resolvedId + '-error'"
      role="alert"
      :class="mergeClass('text-(--px-error)', props.ui?.error, errorPt.class)"
      >{{ error }}</span
    >
  </div>
</template>
