// @vitest-environment node
import { expect, it } from 'vitest'
import { sortRows } from '../src/data/sortingEngine'

it('uses the first decisive criterion, with stable ties and no mutation', () => {
  const source = Object.freeze([
    { id: 'first-tie', group: 1, rank: 3 },
    { id: 'low', group: 1, rank: 1 },
    { id: 'other', group: 0, rank: 9 },
    { id: 'second-tie', group: 1, rank: 3 },
  ])

  const sorted = sortRows(source, [
    { compare: (a, b) => a.group - b.group, direction: 'asc' },
    { compare: (a, b) => a.rank - b.rank, direction: 'desc' },
  ])
  expect(sorted.map(({ id }) => id)).toEqual([
    'other',
    'first-tie',
    'second-tie',
    'low',
  ])
  expect(sorted[1]).toBe(source[0])
  expect(source.map(({ id }) => id)).toEqual([
    'first-tie',
    'low',
    'other',
    'second-tie',
  ])
})

it('returns a copy for an empty list of criteria', () => {
  const source = [3, 1, 2]
  const result = sortRows(source, [])
  expect(result).toEqual(source)
  expect(result).not.toBe(source)
})

it.each([NaN, Infinity, -Infinity])(
  'rejects a comparator result of %s',
  (invalid) => {
    expect(() =>
      sortRows([2, 1], [{ compare: () => invalid, direction: 'asc' }]),
    ).toThrow(TypeError)
  },
)

it('respects the comparator for explicit undefined rows', () => {
  const source = [1, undefined]
  const result = sortRows(source, [
    { compare: (a, b) => (a ?? 0) - (b ?? 0), direction: 'asc' },
  ])
  expect(result).toEqual([undefined, 1])
})
