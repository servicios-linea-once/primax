import {
  ref,
  toValue,
  watch,
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import type { PXObserverHandle } from './resizeObserver'
import {
  registerScopeCleanup,
  resolveElement,
  type PXMaybeElement,
} from './target'

export interface PXIntersectionObserverOptions extends Omit<
  IntersectionObserverInit,
  'root'
> {
  root?: MaybeRefOrGetter<
    Element | Document | ComponentPublicInstance | null | undefined
  >
  once?: boolean
  disabled?: MaybeRefOrGetter<boolean>
}

export interface PXIntersectionObserverHandle extends PXObserverHandle {
  isIntersecting: Ref<boolean>
}

function sanitizeThreshold(
  threshold: number | number[] | undefined,
): number | number[] | undefined {
  if (threshold === undefined) return undefined
  if (typeof threshold === 'number') {
    if (!Number.isFinite(threshold)) return 0
    return Math.min(1, Math.max(0, threshold))
  }
  if (!Array.isArray(threshold)) return 0
  const valid = threshold
    .filter((v) => typeof v === 'number' && Number.isFinite(v))
    .map((v) => Math.min(1, Math.max(0, v)))
  return valid.length > 0 ? valid : 0
}

function resolveRoot(
  root: PXIntersectionObserverOptions['root'],
): Element | Document | null {
  if (!root) return null
  const value = toValue(root)
  if (!value) return null
  if (typeof Document !== 'undefined' && value instanceof Document) {
    return value
  }
  return resolveElement(value as PXMaybeElement)
}

function isSyntaxError(err: unknown): boolean {
  return (
    err instanceof SyntaxError ||
    (typeof err === 'object' &&
      err !== null &&
      'name' in err &&
      err.name === 'SyntaxError')
  )
}

function createObserver(
  callback: IntersectionObserverCallback,
  init: IntersectionObserverInit,
): IntersectionObserver {
  try {
    return new IntersectionObserver(callback, init)
  } catch (err) {
    if (isSyntaxError(err) && init.rootMargin !== undefined) {
      const rest: IntersectionObserverInit = { ...init }
      delete rest.rootMargin
      return new IntersectionObserver(callback, rest)
    }
    throw err
  }
}

export function useIntersectionObserver(
  target: MaybeRefOrGetter<PXMaybeElement | readonly PXMaybeElement[]>,
  callback: IntersectionObserverCallback,
  options: PXIntersectionObserverOptions = {},
): PXIntersectionObserverHandle {
  const isIntersecting = ref(false)
  const isSupported =
    typeof window !== 'undefined' && typeof IntersectionObserver !== 'undefined'

  if (!isSupported) {
    return {
      isSupported: false,
      isIntersecting,
      stop: () => {},
    }
  }

  let observer: IntersectionObserver | null = null

  function disconnect() {
    observer?.disconnect()
    observer = null
  }

  const threshold = sanitizeThreshold(options.threshold)

  const stopWatch = watch(
    () => {
      const raw = toValue(target)
      const list = Array.isArray(raw) ? raw : [raw]
      const elements = new Set<Element>()
      for (const item of list) {
        const el = resolveElement(item)
        if (el) elements.add(el)
      }
      return [
        Array.from(elements),
        resolveRoot(options.root),
        Boolean(toValue(options.disabled)),
      ] as const
    },
    ([elements, root, disabled], _old, onCleanup) => {
      if (disabled || elements.length === 0) {
        isIntersecting.value = false
        return
      }
      const pending = new Set<Element>(elements)
      const intersecting = new Set<Element>()
      const init: IntersectionObserverInit = { root }
      if (options.rootMargin !== undefined) {
        init.rootMargin = options.rootMargin
      }
      if (threshold !== undefined) {
        init.threshold = threshold
      }

      const io = createObserver((entries, inst) => {
        for (const entry of entries) {
          if (entry.isIntersecting) intersecting.add(entry.target)
          else intersecting.delete(entry.target)
        }
        isIntersecting.value = intersecting.size > 0
        callback(entries, inst)
        if (options.once) {
          for (const entry of entries) {
            if (entry.isIntersecting && pending.delete(entry.target)) {
              inst.unobserve(entry.target)
            }
          }
          if (pending.size === 0) {
            inst.disconnect()
            if (observer === inst) observer = null
          }
        }
      }, init)

      observer = io
      onCleanup(() => {
        io.disconnect()
        if (observer === io) observer = null
      })
      for (const el of elements) io.observe(el)
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    disconnect()
    isIntersecting.value = false
  }

  registerScopeCleanup(stop)
  return { isSupported, isIntersecting, stop }
}
