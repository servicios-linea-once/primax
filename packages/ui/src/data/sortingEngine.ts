export interface PXSortCriterion<T> {
  readonly compare: (left: T, right: T) => number
  readonly direction: 'asc' | 'desc'
}

export function sortRows<T>(
  rows: readonly T[],
  criteria: readonly PXSortCriterion<T>[],
): T[] {
  const sorted = rows.slice()
  if (criteria.length === 0) return sorted

  return sorted.sort((left, right) => {
    for (const { compare, direction } of criteria) {
      const result = compare(left, right)
      if (!Number.isFinite(result))
        throw new TypeError('Expected a finite comparator result')
      if (result !== 0) return direction === 'desc' ? -result : result
    }
    return 0
  })
}
