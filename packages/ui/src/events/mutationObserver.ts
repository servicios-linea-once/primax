import { toValue, watch, type MaybeRefOrGetter } from 'vue'
import type { PXObserverHandle } from './resizeObserver'
import {
  registerScopeCleanup,
  resolveElement,
  type PXMaybeElement,
} from './target'

export interface PXMutationObserverOptions extends MutationObserverInit {
  disabled?: MaybeRefOrGetter<boolean>
}

export interface PXMutationObserverHandle extends PXObserverHandle {
  takeRecords: () => MutationRecord[]
}

function normalizeMutationInit(
  options: PXMutationObserverOptions,
): MutationObserverInit {
  const init: MutationObserverInit = {}
  if (options.subtree !== undefined) init.subtree = options.subtree
  if (options.childList !== undefined) init.childList = options.childList

  const hasAttrExtras =
    options.attributeFilter !== undefined ||
    options.attributeOldValue !== undefined
  if (options.attributes === false) {
    init.attributes = false
  } else if (options.attributes === true || hasAttrExtras) {
    init.attributes = true
    if (options.attributeFilter !== undefined) {
      init.attributeFilter = options.attributeFilter
    }
    if (options.attributeOldValue !== undefined) {
      init.attributeOldValue = options.attributeOldValue
    }
  }

  const hasCharExtras = options.characterDataOldValue !== undefined
  if (options.characterData === false) {
    init.characterData = false
  } else if (options.characterData === true || hasCharExtras) {
    init.characterData = true
    if (options.characterDataOldValue !== undefined) {
      init.characterDataOldValue = options.characterDataOldValue
    }
  }

  if (!init.childList && !init.attributes && !init.characterData) {
    init.childList = true
  }

  return init
}

export function useMutationObserver(
  target: MaybeRefOrGetter<PXMaybeElement | readonly PXMaybeElement[]>,
  callback: MutationCallback,
  options: PXMutationObserverOptions = {},
): PXMutationObserverHandle {
  const isSupported =
    typeof window !== 'undefined' && typeof MutationObserver !== 'undefined'

  if (!isSupported) {
    return {
      isSupported: false,
      stop: () => {},
      takeRecords: () => [],
    }
  }

  let observer: MutationObserver | null = null

  function disconnect() {
    observer?.disconnect()
    observer = null
  }

  const init = normalizeMutationInit(options)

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
      const mo = new MutationObserver(callback)
      observer = mo
      for (const el of elements) {
        mo.observe(el, init)
      }
      onCleanup(() => {
        mo.disconnect()
        if (observer === mo) observer = null
      })
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    disconnect()
  }

  registerScopeCleanup(stop)
  return {
    isSupported,
    stop,
    takeRecords: () => observer?.takeRecords() ?? [],
  }
}
