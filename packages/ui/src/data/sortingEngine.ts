export interface PXSortCriterion<T> {
  readonly compare: (left: T, right: T) => number
  readonly direction: 'asc' | 'desc'
}

export function sortRows<T>(
  rows: readonly T[],
  criteria: readonly PXSortCriterion<T>[],
): T[] {
  if (criteria.length === 0) return rows.slice()

  // Array.sort puts undefined entries last without calling the comparator.
  const entries = rows.map((row) => ({ row }))
  entries.sort(({ row: left }, { row: right }) => {
    for (const { compare, direction } of criteria) {
      const result = compare(left, right)
      if (!Number.isFinite(result))
        throw new TypeError('Expected a finite comparator result')
      if (result !== 0) return direction === 'desc' ? -result : result
    }
    return 0
  })
  return entries.map(({ row }) => row)
}
