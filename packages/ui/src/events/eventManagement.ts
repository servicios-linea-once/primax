import { toValue, watch, type MaybeRefOrGetter } from 'vue'
import {
  registerScopeCleanup,
  resolveEventTarget,
  type PXMaybeEventTarget,
} from './target'

export interface PXComposeEventOptions {
  checkForDefaultPrevented?: boolean
}

export type PXEventMap = Record<string, unknown>

export type PXEventHandler<Payload = unknown> = (payload: Payload) => void

export interface PXEventBus<Events extends PXEventMap = PXEventMap> {
  on<K extends keyof Events>(
    event: K,
    handler: PXEventHandler<Events[K]>,
  ): () => void
  once<K extends keyof Events>(
    event: K,
    handler: PXEventHandler<Events[K]>,
  ): () => void
  off<K extends keyof Events>(
    event: K,
    handler: PXEventHandler<Events[K]>,
  ): void
  emit<K extends keyof Events>(event: K, payload: Events[K]): void
  clear(event?: keyof Events): void
  listenerCount<K extends keyof Events>(event: K): number
}

export function composeEventHandlers<E extends Event>(
  originalHandler?: (event: E) => void,
  ourHandler?: (event: E) => void,
  options: PXComposeEventOptions = {},
): (event: E) => void {
  const check = options.checkForDefaultPrevented !== false
  return (event: E) => {
    originalHandler?.(event)
    if (!check || !event.defaultPrevented) {
      ourHandler?.(event)
    }
  }
}

interface BusEntry {
  handler: PXEventHandler<unknown>
  once: boolean
}

export function createEventBus<
  Events extends PXEventMap = PXEventMap,
>(): PXEventBus<Events> {
  const map = new Map<keyof Events, Set<BusEntry>>()

  function getSet<K extends keyof Events>(event: K): Set<BusEntry> {
    let set = map.get(event)
    if (!set) {
      set = new Set()
      map.set(event, set)
    }
    return set
  }

  function addEntry<K extends keyof Events>(
    event: K,
    handler: PXEventHandler<Events[K]>,
    once: boolean,
  ): () => void {
    const entry: BusEntry = {
      handler: handler as PXEventHandler<unknown>,
      once,
    }
    const set = getSet(event)
    set.add(entry)
    let active = true
    return () => {
      if (!active) return
      active = false
      set.delete(entry)
      if (set.size === 0 && map.get(event) === set) map.delete(event)
    }
  }

  return {
    on(event, handler) {
      return addEntry(event, handler, false)
    },
    once(event, handler) {
      return addEntry(event, handler, true)
    },
    off(event, handler) {
      const set = map.get(event)
      if (!set) return
      for (const entry of [...set]) {
        if (entry.handler === (handler as PXEventHandler<unknown>)) {
          set.delete(entry)
        }
      }
      if (set.size === 0 && map.get(event) === set) map.delete(event)
    },
    emit(event, payload) {
      const set = map.get(event)
      if (!set) return
      for (const entry of [...set]) {
        if (entry.once) {
          set.delete(entry)
          if (set.size === 0 && map.get(event) === set) map.delete(event)
        }
        entry.handler(payload)
      }
    },
    clear(event) {
      if (event === undefined) map.clear()
      else map.delete(event)
    },
    listenerCount(event) {
      return map.get(event)?.size ?? 0
    },
  }
}

export function useEventListener(
  target: MaybeRefOrGetter<PXMaybeEventTarget>,
  event: MaybeRefOrGetter<string>,
  listener: EventListenerOrEventListenerObject,
  options?: MaybeRefOrGetter<boolean | AddEventListenerOptions | undefined>,
): () => void {
  if (typeof document === 'undefined') {
    return () => {}
  }

  let cleanup: (() => void) | null = null

  const stopWatch = watch(
    () =>
      [resolveEventTarget(target), toValue(event), toValue(options)] as const,
    ([el, name, opts], _old, onCleanup) => {
      if (!el || !name) return
      const capture = typeof opts === 'boolean' ? opts : Boolean(opts?.capture)
      el.addEventListener(name, listener, opts)
      const remove = () => {
        el.removeEventListener(name, listener, { capture })
        if (cleanup === remove) cleanup = null
      }
      cleanup = remove
      onCleanup(remove)
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    cleanup?.()
    cleanup = null
  }

  registerScopeCleanup(stop)
  return stop
}
