import { isUnsafeObjectKey } from './securityUtils'

export type PXRuntimeBreakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

export type PXResponsiveInput<T> = T | Partial<Record<PXRuntimeBreakpoint, T>>

export interface PXMediaQueryLike {
  matches: boolean
  addEventListener?: (
    type: 'change',
    listener: (event: { matches: boolean }) => void,
  ) => void
  removeEventListener?: (
    type: 'change',
    listener: (event: { matches: boolean }) => void,
  ) => void
}

export interface PXMediaMatcher {
  matches: () => boolean
  subscribe: (listener: (matches: boolean) => void) => () => void
  dispose: () => void
}

const BREAKPOINT_ORDER: readonly PXRuntimeBreakpoint[] = [
  'base',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
]

export const DEFAULT_BREAKPOINTS: Readonly<Record<PXRuntimeBreakpoint, number>> =
  {
    base: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  }

export function resolveBreakpoint(
  width: number,
  breakpoints?: Partial<Record<PXRuntimeBreakpoint, number>>,
): PXRuntimeBreakpoint {
  if (!Number.isFinite(width) || width < 0) return 'base'
  let resolved: PXRuntimeBreakpoint = 'base'
  for (const bp of BREAKPOINT_ORDER) {
    const custom =
      breakpoints && Object.hasOwn(breakpoints, bp)
        ? breakpoints[bp]
        : undefined
    const min =
      typeof custom === 'number' && Number.isFinite(custom)
        ? custom
        : DEFAULT_BREAKPOINTS[bp]
    if (width >= min) resolved = bp
  }
  return resolved
}

export function isBreakpointAtLeast(
  current: PXRuntimeBreakpoint,
  target: PXRuntimeBreakpoint,
): boolean {
  return BREAKPOINT_ORDER.indexOf(current) >= BREAKPOINT_ORDER.indexOf(target)
}

export function resolveResponsiveValue<T>(
  input: PXResponsiveInput<T>,
  breakpoint: PXRuntimeBreakpoint,
): T | undefined {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return input as T
  }
  const idx = BREAKPOINT_ORDER.indexOf(breakpoint)
  for (let i = idx; i >= 0; i -= 1) {
    const bp = BREAKPOINT_ORDER[i]!
    if (Object.hasOwn(input, bp)) {
      const value = (input as Partial<Record<PXRuntimeBreakpoint, T>>)[bp]
      if (value !== undefined) return value
    }
  }
  return undefined
}

function getMappedClass<T extends string>(
  map: Record<T, string>,
  key: string,
): string | undefined {
  if (isUnsafeObjectKey(key) || !Object.hasOwn(map, key)) return undefined
  return map[key as T]
}

export function resolveResponsiveClasses<T extends string>(
  input: PXResponsiveInput<T> | undefined,
  map: Record<T, string>,
  fallback: T,
): string {
  const fallbackClass = getMappedClass(map, fallback) ?? ''
  if (typeof input === 'string') {
    return getMappedClass(map, input) ?? fallbackClass
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return fallbackClass
  }

  const classes: string[] = []
  for (const bp of BREAKPOINT_ORDER) {
    if (!Object.hasOwn(input, bp)) continue
    const key = (input as Partial<Record<PXRuntimeBreakpoint, T>>)[bp]
    if (typeof key !== 'string') continue
    const mapped = getMappedClass(map, key)
    if (!mapped) continue
    const tokens = mapped.split(/\s+/).filter(Boolean)
    classes.push(
      ...(bp === 'base' ? tokens : tokens.map((token) => `${bp}:${token}`)),
    )
  }
  return classes.length > 0 ? classes.join(' ') : fallbackClass
}

export function createMediaMatcher(
  query: string,
  env?: { matchMedia?: (q: string) => PXMediaQueryLike },
): PXMediaMatcher {
  let mql: PXMediaQueryLike | null = null
  if (env?.matchMedia) {
    try {
      mql = env.matchMedia(query)
    } catch {
      mql = null
    }
  }

  const listeners = new Set<(matches: boolean) => void>()
  const onChange = (event: { matches: boolean }) => {
    for (const listener of [...listeners]) {
      listener(Boolean(event.matches))
    }
  }
  let attached = false

  function detachIfIdle() {
    if (attached && listeners.size === 0 && mql?.removeEventListener) {
      mql.removeEventListener('change', onChange)
      attached = false
    }
  }

  return {
    matches: () => Boolean(mql?.matches),
    subscribe: (listener) => {
      listeners.add(listener)
      if (!attached && mql?.addEventListener) {
        mql.addEventListener('change', onChange)
        attached = true
      }
      return () => {
        listeners.delete(listener)
        detachIfIdle()
      }
    },
    dispose: () => {
      listeners.clear()
      detachIfIdle()
    },
  }
}
