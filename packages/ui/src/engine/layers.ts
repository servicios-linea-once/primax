import {
  computed,
  getCurrentInstance,
  inject,
  provide,
  shallowRef,
  toValue,
  watch,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import { registerCleanup, resolveDomElement, type PXEngineTarget } from './dom'
import {
  createZIndexManager,
  type PXLayerLevel,
  type PXZIndexManager,
  type PXZIndexOptions,
} from './zIndex'

export interface PXLayerRecord {
  id: string
  level: PXLayerLevel
  zIndex: number
  parentId: string | null
  modal: boolean
  order: number
  element: Element | null
}

export interface PXLayerRegisterOptions {
  id?: string
  level?: PXLayerLevel
  parentId?: string | null
  modal?: boolean
  element?: Element | null
}

export interface PXLayerUpdatePatch {
  level?: PXLayerLevel
  parentId?: string | null
  modal?: boolean
  element?: Element | null
}

export interface PXLayerManagerOptions {
  zIndex?: PXZIndexManager | PXZIndexOptions
  onChange?: (layers: readonly PXLayerRecord[]) => void
}

export interface PXLayerManager {
  layers: Readonly<Ref<readonly PXLayerRecord[]>>
  top: Readonly<Ref<PXLayerRecord | null>>
  topModal: Readonly<Ref<PXLayerRecord | null>>
  register: (options?: PXLayerRegisterOptions) => PXLayerRecord
  update: (id: string, patch: PXLayerUpdatePatch) => PXLayerRecord | undefined
  unregister: (id: string) => boolean
  bringToFront: (id: string) => PXLayerRecord | undefined
  isTop: (id: string) => boolean
  isTopModal: (id: string) => boolean
  get: (id: string) => PXLayerRecord | undefined
  getDescendants: (id: string) => PXLayerRecord[]
  clear: () => void
}

export interface PXUseLayerOptions {
  id?: string
  level?: MaybeRefOrGetter<PXLayerLevel | undefined>
  parentId?: MaybeRefOrGetter<string | null | undefined>
  modal?: MaybeRefOrGetter<boolean | undefined>
  active?: MaybeRefOrGetter<boolean | undefined>
  manager?: PXLayerManager
}

export interface PXUseLayerReturn {
  id: string
  zIndex: Readonly<Ref<number>>
  isTop: Readonly<Ref<boolean>>
  isTopModal: Readonly<Ref<boolean>>
  record: Readonly<Ref<PXLayerRecord | null>>
  bringToFront: () => PXLayerRecord | undefined
  style: Readonly<Ref<Record<string, string>>>
  stop: () => void
}

const LAYER_MANAGER_KEY: InjectionKey<PXLayerManager> = Symbol('PXLayerManager')
let defaultLayerManager: PXLayerManager | null = null
let layerSeq = 0

function isZIndexManager(
  value: PXZIndexManager | PXZIndexOptions | undefined,
): value is PXZIndexManager {
  return Boolean(
    value && typeof (value as PXZIndexManager).allocate === 'function',
  )
}

export function createLayerManager(
  options: PXLayerManagerOptions = {},
): PXLayerManager {
  const zIndex = isZIndexManager(options.zIndex)
    ? options.zIndex
    : createZIndexManager(options.zIndex)
  const records = new Map<string, PXLayerRecord>()
  const layers = shallowRef<readonly PXLayerRecord[]>([])
  let seq = 0

  const top = computed<PXLayerRecord | null>(() => {
    const list = layers.value
    return list.length > 0 ? (list[list.length - 1] ?? null) : null
  })

  const topModal = computed<PXLayerRecord | null>(() => {
    const list = layers.value
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const item = list[i]
      if (item?.modal) return item
    }
    return null
  })

  function emit() {
    const next = [...records.values()].sort(
      (a, b) => a.zIndex - b.zIndex || a.order - b.order,
    )
    layers.value = next
    options.onChange?.(next)
  }

  function createsCycle(id: string, candidateParentId: string): boolean {
    let cursor: string | null = candidateParentId
    const visited = new Set<string>([id])
    while (cursor !== null) {
      if (visited.has(cursor)) return true
      visited.add(cursor)
      cursor = records.get(cursor)?.parentId ?? null
    }
    return false
  }

  function sanitizeParent(
    id: string,
    raw: string | null | undefined,
  ): string | null {
    if (!raw) return null
    const parentId = raw.trim()
    if (!parentId || createsCycle(id, parentId)) return null
    return parentId
  }

  function register(opts: PXLayerRegisterOptions = {}): PXLayerRecord {
    const id = opts.id?.trim() || `px-layer-${++layerSeq}`
    const existing = records.get(id)
    if (existing) {
      return update(id, {
        level: opts.level,
        parentId: opts.parentId,
        modal: opts.modal,
        element: opts.element,
      })!
    }
    const level: PXLayerLevel = opts.level ?? 'base'
    const record: PXLayerRecord = {
      id,
      level,
      zIndex: zIndex.allocate(id, level),
      parentId: sanitizeParent(id, opts.parentId),
      modal: Boolean(opts.modal),
      order: ++seq,
      element: opts.element ?? null,
    }
    records.set(id, record)
    emit()
    return { ...record }
  }

  function update(
    id: string,
    patch: PXLayerUpdatePatch,
  ): PXLayerRecord | undefined {
    const current = records.get(id)
    if (!current) return undefined
    let changed = false
    let nextLevel = current.level
    let nextZ = current.zIndex
    if (patch.level !== undefined && patch.level !== current.level) {
      nextLevel = patch.level
      nextZ = zIndex.allocate(id, nextLevel)
      changed = true
    }
    let nextParent = current.parentId
    if (patch.parentId !== undefined) {
      if (patch.parentId === null || patch.parentId.trim() === '') {
        if (nextParent !== null) {
          nextParent = null
          changed = true
        }
      } else {
        const candidate = patch.parentId.trim()
        if (candidate !== current.parentId && !createsCycle(id, candidate)) {
          nextParent = candidate
          changed = true
        }
      }
    }
    const nextModal =
      patch.modal !== undefined ? Boolean(patch.modal) : current.modal
    if (nextModal !== current.modal) changed = true
    const nextEl = patch.element !== undefined ? patch.element : current.element
    if (nextEl !== current.element) changed = true

    if (changed) {
      const updated: PXLayerRecord = {
        ...current,
        level: nextLevel,
        zIndex: nextZ,
        parentId: nextParent,
        modal: nextModal,
        element: nextEl,
      }
      records.set(id, updated)
      emit()
      return { ...updated }
    }
    return { ...current }
  }

  function unregister(id: string): boolean {
    const removed = records.get(id)
    if (!removed) return false
    records.delete(id)
    zIndex.release(id)
    for (const [childId, child] of records) {
      if (child.parentId === id) {
        const nextParent =
          removed.parentId && !createsCycle(childId, removed.parentId)
            ? removed.parentId
            : null
        records.set(childId, { ...child, parentId: nextParent })
      }
    }
    emit()
    return true
  }

  function bringToFront(id: string): PXLayerRecord | undefined {
    const current = records.get(id)
    if (!current) return undefined
    const nextZ = zIndex.bringToFront(id) ?? current.zIndex
    const nextOrder = ++seq
    if (nextZ !== current.zIndex || nextOrder !== current.order) {
      const updated: PXLayerRecord = {
        ...current,
        zIndex: nextZ,
        order: nextOrder,
      }
      records.set(id, updated)
      emit()
      return { ...updated }
    }
    return { ...current }
  }

  function getDescendants(id: string): PXLayerRecord[] {
    const result: PXLayerRecord[] = []
    const visited = new Set<string>([id])
    const queue = [id]
    while (queue.length > 0) {
      const parentId = queue.shift()!
      for (const item of records.values()) {
        if (item.parentId === parentId && !visited.has(item.id)) {
          visited.add(item.id)
          result.push({ ...item })
          queue.push(item.id)
        }
      }
    }
    return result
  }

  function clear() {
    if (records.size === 0) return
    for (const id of records.keys()) {
      zIndex.release(id)
    }
    records.clear()
    emit()
  }

  return {
    layers,
    top,
    topModal,
    register,
    update,
    unregister,
    bringToFront,
    isTop: (id) => top.value?.id === id,
    isTopModal: (id) => topModal.value?.id === id,
    get: (id) => {
      const rec = records.get(id)
      return rec ? { ...rec } : undefined
    },
    getDescendants,
    clear,
  }
}

export function getDefaultLayerManager(): PXLayerManager {
  if (!defaultLayerManager) defaultLayerManager = createLayerManager()
  return defaultLayerManager
}

export function providePXLayerManager(manager: PXLayerManager): void {
  if (getCurrentInstance()) provide(LAYER_MANAGER_KEY, manager)
}

export function usePXLayerManager(): PXLayerManager {
  if (getCurrentInstance()) {
    return inject(LAYER_MANAGER_KEY, null) ?? getDefaultLayerManager()
  }
  return getDefaultLayerManager()
}

export function useLayer(
  target?: MaybeRefOrGetter<PXEngineTarget>,
  options: PXUseLayerOptions = {},
): PXUseLayerReturn {
  const id = options.id?.trim() || `px-layer-${++layerSeq}`
  const isServer = typeof document === 'undefined'
  const injectedManager = getCurrentInstance()
    ? inject(LAYER_MANAGER_KEY, null)
    : null
  const manager =
    options.manager ??
    injectedManager ??
    (isServer ? null : getDefaultLayerManager())

  const levelRef = computed<PXLayerLevel>(
    () => toValue(options.level) ?? 'base',
  )
  const activeRef = computed(() =>
    options.active === undefined ? true : Boolean(toValue(options.active)),
  )

  if (!manager) {
    const zBase = computed(() => {
      const lvl = levelRef.value
      return createZIndexManager().getBase(lvl)
    })
    return {
      id,
      zIndex: zBase,
      isTop: computed(() => false),
      isTopModal: computed(() => false),
      record: computed(() => null),
      bringToFront: () => undefined,
      style: computed<Record<string, string>>(() =>
        activeRef.value
          ? { zIndex: String(zBase.value) }
          : ({} as Record<string, string>),
      ),
      stop: () => {},
    }
  }

  let registered = false

  function sync() {
    if (activeRef.value) {
      const payload: PXLayerRegisterOptions = {
        id,
        level: levelRef.value,
        parentId: toValue(options.parentId) ?? null,
        modal: Boolean(toValue(options.modal)),
        element: target ? resolveDomElement(target) : null,
      }
      if (!registered || !manager!.get(id)) {
        manager!.register(payload)
        registered = true
      } else {
        manager!.update(id, payload)
      }
    } else if (registered) {
      manager!.unregister(id)
      registered = false
    }
  }

  sync()
  const stopWatch = watch(
    () => [
      activeRef.value,
      levelRef.value,
      toValue(options.parentId) ?? null,
      Boolean(toValue(options.modal)),
      target ? resolveDomElement(target) : null,
    ],
    () => sync(),
  )

  const record = computed<PXLayerRecord | null>(
    () => manager.layers.value.find((l) => l.id === id) ?? null,
  )
  const zIndex = computed(() => record.value?.zIndex ?? 0)
  const isTop = computed(() => manager.top.value?.id === id)
  const isTopModal = computed(() => manager.topModal.value?.id === id)
  const style = computed<Record<string, string>>(() =>
    record.value
      ? { zIndex: String(record.value.zIndex) }
      : ({} as Record<string, string>),
  )

  const stop = () => {
    stopWatch()
    if (registered) {
      manager.unregister(id)
      registered = false
    }
  }
  registerCleanup(stop)

  return {
    id,
    zIndex,
    isTop,
    isTopModal,
    record,
    bringToFront: () => manager.bringToFront(id),
    style,
    stop,
  }
}
