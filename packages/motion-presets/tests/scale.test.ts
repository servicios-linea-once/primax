import { expect, it } from 'vitest'
import { scale } from '../src/index.js'

it('reverses scale independently of the positioning transform', () => {
  const entry = scale(true)
  expect(scale(false)).toEqual([{ scale: 1 }, { scale: 0.98 }])
  expect(entry).toEqual([{ scale: 0.98 }, { scale: 1 }])
})
