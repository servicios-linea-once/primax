import { isFiniteNumber } from './dom'

export type PXLayerLevel =
  | 'base'
  | 'dropdown'
  | 'sticky'
  | 'overlay'
  | 'modal'
  | 'popover'
  | 'tooltip'
  | 'toast'

export const DEFAULT_Z_INDEX_BASE: Readonly<Record<PXLayerLevel, number>> = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  overlay: 1200,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
  toast: 1600,
}

export interface PXZIndexOptions {
  base?: Partial<Record<PXLayerLevel, number>>
  step?: number
}

export interface PXZIndexEntry {
  id: string
  level: PXLayerLevel
  value: number
}

export interface PXZIndexCollision {
  value: number
  ids: string[]
}

export interface PXZIndexManager {
  allocate: (id: string, level?: PXLayerLevel) => number
  release: (id: string) => boolean
  bringToFront: (id: string) => number | undefined
  get: (id: string) => number | undefined
  getLevel: (id: string) => PXLayerLevel | undefined
  getBase: (level: PXLayerLevel) => number
  list: (level?: PXLayerLevel) => PXZIndexEntry[]
  findCollisions: () => PXZIndexCollision[]
  reset: () => void
}

export function createZIndexManager(
  options: PXZIndexOptions = {},
): PXZIndexManager {
  const step =
    isFiniteNumber(options.step) && options.step > 0 ? options.step : 1
  const bases = { ...DEFAULT_Z_INDEX_BASE }
  if (options.base) {
    for (const key of Object.keys(DEFAULT_Z_INDEX_BASE) as PXLayerLevel[]) {
      const custom = options.base[key]
      if (isFiniteNumber(custom) && custom >= 0) bases[key] = custom
    }
  }

  const entries = new Map<string, PXZIndexEntry>()

  function maxInLevel(level: PXLayerLevel): number | null {
    let max: number | null = null
    for (const entry of entries.values()) {
      if (entry.level === level && (max === null || entry.value > max)) {
        max = entry.value
      }
    }
    return max
  }

  function allocate(rawId: string, level: PXLayerLevel = 'base'): number {
    const id = rawId.trim()
    if (!id) return 0
    const safeLevel = Object.hasOwn(bases, level) ? level : 'base'
    const existing = entries.get(id)
    if (existing && existing.level === safeLevel) return existing.value
    if (existing) entries.delete(id)
    const max = maxInLevel(safeLevel)
    const value = max === null ? bases[safeLevel] : max + step
    entries.set(id, { id, level: safeLevel, value })
    return value
  }

  function release(id: string): boolean {
    return entries.delete(id.trim())
  }

  function bringToFront(rawId: string): number | undefined {
    const id = rawId.trim()
    const entry = entries.get(id)
    if (!entry) return undefined
    const max = maxInLevel(entry.level)
    if (max === null || entry.value === max) return entry.value
    const next = max + step
    entry.value = next
    return next
  }

  function list(level?: PXLayerLevel): PXZIndexEntry[] {
    const result: PXZIndexEntry[] = []
    for (const entry of entries.values()) {
      if (!level || entry.level === level) result.push({ ...entry })
    }
    result.sort((a, b) => a.value - b.value)
    return result
  }

  function findCollisions(): PXZIndexCollision[] {
    const byValue = new Map<number, string[]>()
    for (const entry of entries.values()) {
      const ids = byValue.get(entry.value)
      if (ids) ids.push(entry.id)
      else byValue.set(entry.value, [entry.id])
    }
    const collisions: PXZIndexCollision[] = []
    for (const [value, ids] of byValue) {
      if (ids.length >= 2) collisions.push({ value, ids })
    }
    return collisions.sort((a, b) => a.value - b.value)
  }

  return {
    allocate,
    release,
    bringToFront,
    get: (id) => entries.get(id.trim())?.value,
    getLevel: (id) => entries.get(id.trim())?.level,
    getBase: (level) => bases[Object.hasOwn(bases, level) ? level : 'base'],
    list,
    findCollisions,
    reset: () => entries.clear(),
  }
}
