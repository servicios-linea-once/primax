export function filterRows<T>(
  rows: readonly T[],
  predicates: readonly ((row: T) => boolean)[],
): T[] {
  return rows.filter((row) => predicates.every((matches) => matches(row)))
}
