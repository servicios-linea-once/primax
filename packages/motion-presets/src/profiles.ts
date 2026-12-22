const durations = {
  none: 0,
  minimal: 100,
  smooth: 200,
  expressive: 300,
  cinematic: 500,
}

export type ProfileName = keyof typeof durations | 'custom'

export function profile(
  name: ProfileName = 'smooth',
  customMs?: number,
): {
  durationMs: number
  diagnostic?: string
} {
  if (name !== 'custom') return { durationMs: durations[name] }

  if (customMs === undefined || !Number.isFinite(customMs) || customMs < 0) {
    return {
      durationMs: 0,
      diagnostic: 'customMs must be a finite, non-negative number.',
    }
  }
  return { durationMs: customMs }
}
