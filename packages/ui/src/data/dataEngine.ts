export interface PXDataEngine<T, K extends string | number> {
  readonly rows: readonly T[]
  getRow(key: K): T | undefined
}

export function createDataEngine<T, K extends string | number>(
  rows: readonly T[],
  getKey: (row: T) => K,
): PXDataEngine<T, K> {
  const snapshot = rows.slice()
  const index = new Map<K, T>()

  for (const row of snapshot) {
    const key = getKey(row)
    const valid =
      typeof key === 'string' ? key.length > 0 : Number.isFinite(key)
    if (!valid)
      throw new TypeError(
        'Expected a nonempty string or finite number as the row key',
      )
    if (index.has(key)) throw new TypeError(`Duplicate row key: ${key}`)
    index.set(key, row)
  }

  return { rows: snapshot, getRow: (key) => index.get(key) }
}
