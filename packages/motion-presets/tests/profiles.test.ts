import { expect, it } from 'vitest'
import { profile } from '../src/index.js'

it('defaults to smooth', () => {
  expect(profile()).toEqual({ durationMs: 200 })
  expect(profile()).toEqual(profile('smooth'))
})

it.each([
  ['none', 0],
  ['minimal', 100],
  ['smooth', 200],
  ['expressive', 300],
  ['cinematic', 500],
] as const)(
  'uses the %s duration even when given a custom value',
  (name, durationMs) => {
    expect(profile(name, 42)).toEqual({ durationMs })
  },
)

it.each([0, 12.5, 320])(
  'preserves a valid custom duration of %s ms',
  (durationMs) => {
    expect(profile('custom', durationMs)).toEqual({ durationMs })
  },
)

it.each([undefined, -1, NaN, Infinity, -Infinity])(
  'disables motion and diagnoses invalid custom duration %s',
  (value) => {
    expect(profile('custom', value)).toEqual({
      durationMs: 0,
      diagnostic: expect.stringMatching(/\S/),
    })
  },
)
