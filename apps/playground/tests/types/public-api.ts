import type { PXButtonProps } from '@primaxui/ui'
import type { MotionSpec } from '@primaxui/motion'
import { createMotionPlugin } from '@primaxui/motion/vue'
import { fade, profile, scale } from '@primaxui/motion-presets'

const button = { href: '#input-title', variant: 'link' } satisfies PXButtonProps
const entrance = {
  version: 1,
  id: 'dialog',
  target: 'dialog',
  recipe: 'fade',
  trigger: 'enter',
  durationMs: profile('smooth').durationMs,
  delayMs: 0,
  easing: 'ease-out',
  reduced: 'static',
} satisfies MotionSpec

createMotionPlugin({ fade, scale, global: { durationMs: entrance.durationMs } })

// @ts-expect-error MotionSpec requires numeric durations.
const textDuration: MotionSpec = { ...entrance, durationMs: '200' }
// @ts-expect-error strictNullChecks rejects null for numeric durations.
const missingDuration: MotionSpec = { ...entrance, durationMs: null }
// @ts-expect-error Public variants use the declared literal union.
const invalidVariant: PXButtonProps = { ...button, variant: 'unknown' }
// @ts-expect-error Motion profile names use the declared literal union.
profile('unknown')
