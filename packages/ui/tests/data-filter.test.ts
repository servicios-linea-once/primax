// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { createDataEngine } from '../src/data/dataEngine'
import { filterRows } from '../src/data/filterEngine'

it('combines predicates with AND, preserves order and short-circuits', () => {
  const source = Object.freeze([
    { id: 3, active: true },
    { id: 2, active: false },
    { id: 1, active: true },
    { id: 0, active: true },
  ])
  const { rows } = createDataEngine(source, (row) => row.id)
  const positiveId = vi.fn((row: (typeof source)[number]) => row.id > 0)
  expect(
    filterRows(rows, [(row) => row.active, positiveId]).map((row) => row.id),
  ).toEqual([3, 1])
  expect(positiveId.mock.calls.map(([row]) => row.id)).toEqual([3, 1, 0])
})

it('returns a new list with identical row references when there are no predicates', () => {
  const rows = [{ id: 1 }]
  const result = filterRows(rows, [])
  expect(result).not.toBe(rows)
  expect(result[0]).toBe(rows[0])
})
