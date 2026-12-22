export type PXEngineSelectionMode = 'single' | 'multiple'

export interface PXSelectionEngineOptions<K extends string | number = string> {
  mode?: PXEngineSelectionMode
  initial?: readonly K[]
  disallowEmpty?: boolean
  disabled?: boolean
}

export interface PXSelectionEngine<K extends string | number = string> {
  getSelected: () => K[]
  getSet: () => ReadonlySet<K>
  getMode: () => PXEngineSelectionMode
  isSelected: (key: K) => boolean
  isDisabled: () => boolean
  count: () => number
  select: (key: K) => void
  deselect: (key: K) => void
  toggle: (key: K) => void
  selectAll: (keys: readonly K[]) => void
  selectRange: (from: K, to: K, orderedKeys: readonly K[]) => void
  clear: () => void
  setMode: (next: PXEngineSelectionMode) => void
  setDisabled: (flag: boolean) => void
  replace: (keys: readonly K[]) => void
}

function dedupe<K>(keys: readonly K[], mode: PXEngineSelectionMode): K[] {
  const unique = Array.from(new Set(keys))
  return mode === 'single' ? unique.slice(0, 1) : unique
}

export function createSelectionEngine<K extends string | number = string>(
  options: PXSelectionEngineOptions<K> = {},
): PXSelectionEngine<K> {
  let mode: PXEngineSelectionMode =
    options.mode === 'multiple' ? 'multiple' : 'single'
  let disabled = Boolean(options.disabled)
  const disallowEmpty = Boolean(options.disallowEmpty)
  let items: K[] = dedupe(options.initial ?? [], mode)
  let set = new Set<K>(items)

  function apply(next: readonly K[]) {
    const normalized = dedupe(next, mode)
    if (disallowEmpty && normalized.length === 0 && items.length > 0) return
    items = normalized
    set = new Set(items)
  }

  function select(key: K) {
    if (disabled) return
    if (mode === 'single') {
      apply([key])
      return
    }
    if (set.has(key)) return
    apply([...items, key])
  }

  function deselect(key: K) {
    if (disabled || !set.has(key)) return
    if (disallowEmpty && items.length <= 1) return
    apply(items.filter((k) => k !== key))
  }

  function toggle(key: K) {
    if (set.has(key)) deselect(key)
    else select(key)
  }

  function selectAll(keys: readonly K[]) {
    if (disabled) return
    if (mode === 'single') {
      if (keys.length > 0) apply([keys[0]!])
      return
    }
    apply(keys)
  }

  function selectRange(from: K, to: K, orderedKeys: readonly K[]) {
    if (disabled) return
    const toIdx = orderedKeys.indexOf(to)
    if (toIdx === -1) return
    if (mode === 'single') {
      apply([to])
      return
    }
    const fromIdx = orderedKeys.indexOf(from)
    if (fromIdx === -1) return
    const start = Math.min(fromIdx, toIdx)
    const end = Math.max(fromIdx, toIdx)
    apply([...items, ...orderedKeys.slice(start, end + 1)])
  }

  return {
    getSelected: () => items.slice(),
    getSet: () => new Set(items),
    getMode: () => mode,
    isSelected: (key) => set.has(key),
    isDisabled: () => disabled,
    count: () => items.length,
    select,
    deselect,
    toggle,
    selectAll,
    selectRange,
    clear: () => {
      if (disabled) return
      apply([])
    },
    setMode: (next) => {
      if (next !== 'single' && next !== 'multiple') return
      mode = next
      if (mode === 'single' && items.length > 1) apply(items.slice(0, 1))
    },
    setDisabled: (flag) => {
      disabled = Boolean(flag)
    },
    replace: (keys) => {
      if (disabled) return
      apply(keys)
    },
  }
}
