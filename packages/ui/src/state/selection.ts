import { computed, watch, type ComputedRef } from 'vue'
import { useControllableState } from './controllableState'

export type PXSelectionMode = 'single' | 'multiple'

export interface PXSelectionOptions {
  mode?: () => PXSelectionMode
  modelValue?: () => readonly string[] | undefined
  defaultValue?: readonly string[]
  disallowEmpty?: () => boolean
  disabled?: () => boolean
  onChange?: (values: string[]) => void
}

export interface PXSelectionController {
  selected: ComputedRef<readonly string[]>
  selectedSet: ComputedRef<ReadonlySet<string>>
  isSelected: (value: string) => boolean
  select: (value: string) => void
  deselect: (value: string) => void
  toggle: (value: string) => void
  selectRange: (
    fromValue: string,
    toValue: string,
    orderedValues: readonly string[],
  ) => void
  clear: () => void
}

function dedupe(values: readonly string[], mode: PXSelectionMode): string[] {
  const unique = Array.from(new Set(values))
  return mode === 'single' ? unique.slice(0, 1) : unique
}

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false
  }
  return true
}

export function useSelection(
  options: PXSelectionOptions = {},
): PXSelectionController {
  const getMode = (): PXSelectionMode => options.mode?.() ?? 'single'
  const isDisabled = (): boolean => options.disabled?.() ?? false
  const isEmptyDisallowed = (): boolean => options.disallowEmpty?.() ?? false

  const rawState = useControllableState<readonly string[]>({
    prop: () => {
      const ext = options.modelValue?.()
      return ext !== undefined ? dedupe(ext, getMode()) : undefined
    },
    defaultProp: () => dedupe(options.defaultValue ?? [], getMode()),
    onChange: (next) => options.onChange?.([...next]),
  })

  const selected = computed<readonly string[]>(() =>
    dedupe(rawState.value, getMode()),
  )
  const selectedSet = computed<ReadonlySet<string>>(
    () => new Set(selected.value),
  )

  function commit(next: string[]) {
    const normalized = dedupe(next, getMode())
    if (arraysEqual(rawState.value, normalized)) return
    rawState.value = normalized
  }

  watch(
    getMode,
    (nextMode) => {
      if (
        nextMode === 'single' &&
        options.modelValue?.() === undefined &&
        rawState.value.length > 1
      ) {
        commit(rawState.value.slice(0, 1))
      }
    },
    { flush: 'sync' },
  )

  function isSelected(value: string): boolean {
    return selectedSet.value.has(value)
  }

  function select(value: string) {
    if (isDisabled()) return
    if (getMode() === 'single') {
      commit([value])
      return
    }
    if (selectedSet.value.has(value)) return
    commit([...selected.value, value])
  }

  function deselect(value: string) {
    if (isDisabled() || !selectedSet.value.has(value)) return
    const next = selected.value.filter((item) => item !== value)
    if (next.length === 0 && isEmptyDisallowed()) return
    commit(next)
  }

  function toggle(value: string) {
    if (isDisabled()) return
    if (selectedSet.value.has(value)) {
      deselect(value)
    } else {
      select(value)
    }
  }

  function selectRange(
    fromValue: string,
    toValue: string,
    orderedValues: readonly string[],
  ) {
    if (isDisabled() || getMode() !== 'multiple') return
    const fromIdx = orderedValues.indexOf(fromValue)
    const toIdx = orderedValues.indexOf(toValue)
    if (fromIdx === -1 || toIdx === -1) return
    const start = Math.min(fromIdx, toIdx)
    const end = Math.max(fromIdx, toIdx)
    commit([...selected.value, ...orderedValues.slice(start, end + 1)])
  }

  function clear() {
    if (isDisabled() || selected.value.length === 0) return
    if (isEmptyDisallowed()) {
      const first = selected.value[0]
      if (first !== undefined) commit([first])
      return
    }
    commit([])
  }

  return {
    selected,
    selectedSet,
    isSelected,
    select,
    deselect,
    toggle,
    selectRange,
    clear,
  }
}
