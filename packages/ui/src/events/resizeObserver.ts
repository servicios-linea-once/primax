import { toValue, watch, type MaybeRefOrGetter } from 'vue'
import {
  registerScopeCleanup,
  resolveElement,
  type PXMaybeElement,
} from './target'

export interface PXObserverHandle {
  isSupported: boolean
  stop: () => void
}

export interface PXResizeObserverOptions {
  box?: ResizeObserverBoxOptions
  disabled?: MaybeRefOrGetter<boolean>
}

const VALID_BOXES = new Set<ResizeObserverBoxOptions>([
  'content-box',
  'border-box',
  'device-pixel-content-box',
])

function resolveBox(
  box: ResizeObserverBoxOptions | undefined,
): ResizeObserverBoxOptions | undefined {
  if (box === undefined) return undefined
  return VALID_BOXES.has(box) ? box : 'content-box'
}

export function useResizeObserver(
  target: MaybeRefOrGetter<PXMaybeElement | readonly PXMaybeElement[]>,
  callback: ResizeObserverCallback,
  options: PXResizeObserverOptions = {},
): PXObserverHandle {
  const isSupported =
    typeof window !== 'undefined' && typeof ResizeObserver !== 'undefined'
  if (!isSupported) {
    return { isSupported: false, stop: () => {} }
  }

  let observer: ResizeObserver | null = null

  function disconnect() {
    observer?.disconnect()
    observer = null
  }

  const stopWatch = watch(
    () => {
      const raw = toValue(target)
      const list = Array.isArray(raw) ? raw : [raw]
      const elements = new Set<Element>()
      for (const item of list) {
        const el = resolveElement(item)
        if (el) elements.add(el)
      }
      return [Array.from(elements), Boolean(toValue(options.disabled))] as const
    },
    ([elements, disabled], _old, onCleanup) => {
      if (disabled || elements.length === 0) return
      const ro = new ResizeObserver(callback)
      observer = ro
      const box = resolveBox(options.box)
      for (const el of elements) {
        if (box) {
          try {
            ro.observe(el, { box })
          } catch (err) {
            if (err instanceof TypeError) {
              ro.observe(el)
            } else {
              throw err
            }
          }
        } else {
          ro.observe(el)
        }
      }
      onCleanup(() => {
        ro.disconnect()
        if (observer === ro) observer = null
      })
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    disconnect()
  }

  registerScopeCleanup(stop)
  return { isSupported, stop }
}
