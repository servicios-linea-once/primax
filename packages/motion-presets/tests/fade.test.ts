import { expect, it } from 'vitest'
import { fade } from '../src/index.js'

it('reverses opacity only, leaving the active entry frames intact', () => {
  const entry = fade(true)
  expect(fade(false)).toEqual([{ opacity: 1 }, { opacity: 0 }])
  expect(entry).toEqual([{ opacity: 0 }, { opacity: 1 }])
})
