export interface MotionSpec {
  version: 1
  id: string
  target: string
  recipe: 'fade' | 'scale'
  trigger: 'enter' | 'leave' | 'press'
  durationMs: number
  delayMs: number
  easing: string
  reduced: 'static'
}

export function normalize(input: unknown): MotionSpec {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new TypeError('MotionSpec')
  const value = input as Record<string, unknown>
  function invalid(key: string): never {
    throw new TypeError('Invalid MotionSpec.' + key)
  }
  function text(key: string) {
    const v = value[key]
    return typeof v === 'string' && v.trim() ? v : invalid(key)
  }
  function time(key: string) {
    const v = value[key]
    return typeof v === 'number' && Number.isFinite(v) && v >= 0
      ? v
      : invalid(key)
  }
  function choice<T extends string>(key: string, options: T[]): T {
    const v = text(key) as T
    return options.includes(v) ? v : invalid(key)
  }
  if (value.version !== 1) invalid('version')
  return {
    version: 1,
    id: text('id'),
    target: text('target'),
    recipe: choice('recipe', ['fade', 'scale']),
    trigger: choice('trigger', ['enter', 'leave', 'press']),
    durationMs: time('durationMs'),
    delayMs: time('delayMs'),
    easing: choice('easing', [
      'linear',
      'ease',
      'ease-in',
      'ease-out',
      'ease-in-out',
    ]),
    reduced: choice('reduced', ['static']),
  }
}
