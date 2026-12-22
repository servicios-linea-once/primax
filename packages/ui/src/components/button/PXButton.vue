<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { mergeClass, resolvePt } from '../../internal/customization'
import { resolveGradient } from '../../internal/gradient'
import { useMotion } from '../../internal/motion'
import { resolveButtonClasses } from './button.styles'
import type { PXButtonProps } from './button.types'

defineOptions({ name: 'PXButton', inheritAttrs: false })

const attrs = useAttrs()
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
const blocked = computed(
  () =>
    props.disabled ||
    props.loading ||
    (isLink.value && !validDestination.value),
)
const nativeAttrs = computed(() => {
  if (!isLink.value) return { type: props.type, disabled: blocked.value }
  if (blocked.value)
    return { role: 'link', 'aria-disabled': 'true', tabindex: -1 }
  return { href: props.href }
})

const gradientMeta = computed(() =>
  props.variant === 'gradient'
    ? resolveGradient(props.gradient)
    : { animated: false },
)
const rootPt = computed(() =>
  resolvePt(props.pt?.root, [
    'href',
    'type',
    'disabled',
    'role',
    'aria-disabled',
    'tabindex',
    'aria-busy',
  ]),
)
const spinnerPt = computed(() => resolvePt(props.pt?.spinner))
const leadingPt = computed(() => resolvePt(props.pt?.leading))
const labelPt = computed(() => resolvePt(props.pt?.label))
const trailingPt = computed(() => resolvePt(props.pt?.trailing))
const rootStyle = computed(() => {
  const existing = (attrs.style ?? rootPt.value.style) as
    Record<string, string> | string | undefined
  if (!gradientMeta.value.image) return existing
  const grad = { '--px-gradient-image': gradientMeta.value.image }
  return typeof existing === 'object' && existing !== null
    ? { ...grad, ...existing }
    : grad
})

const press = useMotion('scale')
const vPress = { beforeUnmount: press.cancel }

function guardActivation(event: MouseEvent) {
  if (!blocked.value)
    return press.play(event.currentTarget as HTMLElement, false)
  event.preventDefault()
  event.stopImmediatePropagation()
}
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    v-press
    @click.capture="guardActivation"
    v-bind="{ ...rootPt, ...$attrs, ...nativeAttrs }"
    :style="rootStyle"
    :class="
      mergeClass(
        resolveButtonClasses({
          variant,
          size,
          color: color ?? (variant === 'outline' ? undefined : 'primary'),
          square: props.square,
          block: props.block,
          pill: props.pill,
        }),
        gradientMeta.animated && 'px-button-gradient-animated',
        props.ui?.root,
        rootPt.class,
        $attrs.class,
      )
    "
    :aria-busy="loading || undefined"
  >
    <span
      v-if="loading"
      aria-hidden="true"
      v-bind="spinnerPt"
      :class="
        mergeClass(
          'size-4 shrink-0 rounded-full border-2 border-solid border-current border-r-transparent motion-safe:animate-spin',
          props.ui?.spinner,
          spinnerPt.class,
        )
      "
    />
    <span
      v-else-if="$slots.leading"
      v-bind="leadingPt"
      :class="
        mergeClass(
          'inline-flex shrink-0 items-center',
          props.ui?.leading,
          leadingPt.class,
        )
      "
    >
      <slot name="leading" />
    </span>
    <span
      v-if="props.ui?.label || props.pt?.label"
      v-bind="labelPt"
      :class="mergeClass(props.ui?.label, labelPt.class)"
    >
      <slot />
    </span>
    <slot v-else />
    <span
      v-if="$slots.trailing"
      v-bind="trailingPt"
      :class="
        mergeClass(
          'inline-flex shrink-0 items-center',
          props.ui?.trailing,
          trailingPt.class,
        )
      "
    >
      <slot name="trailing" />
    </span>
  </component>
</template>
