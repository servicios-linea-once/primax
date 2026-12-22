export interface PXGradientConfig {
  type?: 'linear' | 'radial' | 'conic'
  angle?: number | string
  from?: string
  via?: string
  to?: string
  animated?: boolean
}

const SAFE_COLOR =
  /^(?:var\(--px-[a-z0-9-]+\)|#[0-9a-f]{3,8}|(?:rgb|hsl|oklch|oklab)a?\([\d\s.,/%+-]+\)|[a-z]+)$/i
const SAFE_ANGLE =
  /^-?\d+(?:\.\d+)?(?:deg|turn|rad|grad)$|^to\s+(?:top|bottom|left|right)(?:\s+(?:top|bottom|left|right))?$/i

function colorStop(value: string | undefined, fallback: string): string {
  if (!value) return fallback
  const trimmed = value.trim()
  return SAFE_COLOR.test(trimmed) ? trimmed : fallback
}

export function resolveGradient(config?: PXGradientConfig): {
  image?: string
  animated: boolean
} {
  if (!config) return { animated: false }
  const type = config.type ?? 'linear'
  const from = colorStop(config.from, 'var(--px-tone)')
  const to = colorStop(config.to, 'var(--px-deep)')
  const via = config.via ? colorStop(config.via, '') : ''
  const stops = via ? `${from}, ${via}, ${to}` : `${from}, ${to}`

  let image: string
  if (type === 'radial') {
    image = `radial-gradient(circle, ${stops})`
  } else if (type === 'conic') {
    const angle =
      typeof config.angle === 'number' && Number.isFinite(config.angle)
        ? `${config.angle}deg`
        : typeof config.angle === 'string' &&
            SAFE_ANGLE.test(config.angle.trim())
          ? config.angle.trim()
          : '0deg'
    image = `conic-gradient(from ${angle}, ${stops})`
  } else {
    const angle =
      typeof config.angle === 'number' && Number.isFinite(config.angle)
        ? `${config.angle}deg`
        : typeof config.angle === 'string' &&
            SAFE_ANGLE.test(config.angle.trim())
          ? config.angle.trim()
          : '120deg'
    image = `linear-gradient(${angle}, ${stops})`
  }
  return { image, animated: Boolean(config.animated) }
}
