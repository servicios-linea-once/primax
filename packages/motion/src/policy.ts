export interface Policy {
  profile: 'none' | 'minimal' | 'smooth' | 'expressive' | 'cinematic' | 'custom'
  durationMs: number
  disabled: boolean
}

export function resolvePolicy(
  layers: readonly Partial<Policy>[],
  reduced: boolean,
  maxMs = Infinity,
): Policy {
  let profile: Policy['profile'] = 'smooth'
  let durationMs = 200
  const times = {
    none: 0,
    minimal: 100,
    smooth: 200,
    expressive: 300,
    cinematic: 500,
    custom: 0,
  }
  for (const layer of layers) {
    if (layer.profile) {
      profile = layer.profile
      durationMs = times[profile]
    }
    if (layer.durationMs !== undefined) durationMs = layer.durationMs
  }
  const disabled =
    reduced ||
    layers[0]?.profile === 'none' ||
    profile === 'none' ||
    layers.some((layer) => layer.disabled) ||
    !Number.isFinite(durationMs) ||
    !(maxMs > 0)
  return {
    profile,
    disabled,
    durationMs: disabled ? 0 : Math.max(0, Math.min(durationMs, maxMs)),
  }
}
