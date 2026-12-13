<script setup lang="ts">
import { computed } from 'vue'
import { useMotion } from '../../internal/motion'
import { buttonStyles } from './button.styles'
import type { PXButtonProps } from './button.types'

defineOptions({ name: 'PXButton', inheritAttrs: false })

const props = withDefaults(defineProps<PXButtonProps>(), {
  type: 'button',
  variant: 'solid',
  size: 'md',
})

const isLink = computed(() => props.href != null)
const validDestination = computed(() => {
  if (!props.href?.trim()) return false
  try {
    const { protocol } = new URL(props.href, 'https://example.org/')
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(protocol)
  } catch {
    return false
  }
})
const blocked = computed(() => props.disabled || props.loading || (isLink.value && !validDestination.value))
const nativeAttrs = computed(() => {
  if (!isLink.value) return { type: props.type, disabled: blocked.value }
  if (blocked.value) return { role: 'link', 'aria-disabled': 'true', tabindex: -1 }
  return { href: props.href }
})

const press = useMotion('scale')
const vPress = { beforeUnmount: press.cancel }

function guardActivation(event: MouseEvent) {
  if (!blocked.value) return press.play(event.currentTarget as HTMLElement, false)
  event.preventDefault()
  event.stopImmediatePropagation()
}
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    v-press
    @click.capture="guardActivation"
    v-bind="{ ...$attrs, ...nativeAttrs }"
    :class="buttonStyles({ variant, size, color: color ?? (variant === 'outline' ? undefined : 'primary') })"
    :aria-busy="loading || undefined"
  >
    <span
      v-if="loading"
      aria-hidden="true"
      class="size-4 shrink-0 rounded-full border-2 border-solid border-current border-r-transparent motion-safe:animate-spin"
    />
    <slot />
  </component>
</template>
