export interface PXPage<T> {
  readonly rows: T[]
  readonly totalRows: number
  readonly pageCount: number
  readonly page: number
  readonly pageSize: number
}

export function paginateRows<T>(
  rows: readonly T[],
  page: number,
  pageSize: number,
): PXPage<T> {
  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1
  ) {
    throw new RangeError(
      'Expected an integer page and a positive integer page size',
    )
  }

  const totalRows = rows.length
  const pageCount = Math.ceil(totalRows / pageSize)
  const currentPage = Math.max(1, Math.min(page, pageCount))
  const offset = (currentPage - 1) * pageSize

  return {
    rows: rows.slice(offset, offset + pageSize),
    totalRows,
    pageCount,
    page: currentPage,
    pageSize,
  }
}
