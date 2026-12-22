// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createDataEngine } from '../src/data/dataEngine'

describe('createDataEngine', () => {
  it('copies the row list and looks up number and string keys separately', () => {
    const numeric = { id: 1 }
    const textual = { id: '1' }
    const source = [numeric, textual] as const
    const index = createDataEngine(source, (row) => row.id)

    expect(index.rows).toEqual(source)
    expect(index.rows).not.toBe(source)
    expect(index.getRow(1)).toBe(numeric)
    expect(index.getRow('1')).toBe(textual)
    expect(index.getRow('missing')).toBeUndefined()
  })

  it('rejects duplicate keys without modifying the source', () => {
    const source = Object.freeze([{ id: 1 }, { id: 1 }])
    expect(() => createDataEngine(source, (row) => row.id)).toThrow(TypeError)
    expect(source).toEqual([{ id: 1 }, { id: 1 }])
  })

  it.each(['', Infinity, -Infinity, NaN])(
    'rejects the invalid key %s',
    (key) => {
      expect(() => createDataEngine([key], (row) => row)).toThrow(TypeError)
    },
  )

  it('accepts an empty collection', () => {
    const index = createDataEngine<string, string>([], (row) => row)
    expect(index.rows).toEqual([])
    expect(index.getRow('missing')).toBeUndefined()
  })
})
