// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createDataEngine } from '../src/data/dataEngine'
import { filterRows } from '../src/data/filterEngine'
import { paginateRows } from '../src/data/paginationEngine'
import { sortRows } from '../src/data/sortingEngine'

describe('paginateRows', () => {
  it('clamps pages to the available range', () => {
    const rows = Object.freeze([1, 2, 3, 4, 5])
    expect(paginateRows(rows, 9, 2)).toEqual({
      rows: [5],
      totalRows: 5,
      pageCount: 3,
      page: 3,
      pageSize: 2,
    })
    expect(paginateRows(rows, 0, 2).rows).toEqual([1, 2])
  })

  it('returns page one with zero pages for an empty source', () => {
    expect(paginateRows([], 8, 2)).toEqual({
      rows: [],
      totalRows: 0,
      pageCount: 0,
      page: 1,
      pageSize: 2,
    })
  })

  it.each([
    [1, 0],
    [1, -1],
    [1.5, 2],
    [1, Infinity],
    [NaN, 2],
    [1, 2 ** 53],
  ])('rejects page %s and size %s when invalid', (page, pageSize) => {
    expect(() => paginateRows([1], page, pageSize)).toThrow(RangeError)
  })

  it('paginates filtered and sorted rows without changing the source', () => {
    const source = Object.freeze([
      { id: 1, active: true },
      { id: 2, active: false },
      { id: 3, active: true },
    ])
    const data = createDataEngine(source, (row) => row.id)
    const filtered = filterRows(data.rows, [(row) => row.active])
    const sorted = sortRows(filtered, [
      { compare: (a, b) => a.id - b.id, direction: 'desc' },
    ])

    const result = paginateRows(sorted, 2, 1)
    expect(result.totalRows).toBe(2)
    expect(result.rows[0]).toBe(source[0])
    expect(source.map((row) => row.id)).toEqual([1, 2, 3])
  })
})
