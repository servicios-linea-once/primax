import { expect, test } from 'vitest'
import { normalize } from '../src/spec.js'
import { resolvePolicy } from '../src/policy.js'

const spec = {
  version: 1,
  id: 'error',
  target: 'message',
  recipe: 'fade',
  trigger: 'enter',
  durationMs: 200,
  delayMs: 0,
  easing: 'ease-out',
  reduced: 'static',
}

test('normalization is stable and preserves zero', () => {
  expect(normalize(normalize(spec))).toEqual(spec)
  expect(normalize({ ...spec, durationMs: 0 }).durationMs).toBe(0)
})
test.each([-1, Infinity, NaN, '100'])('reject duration %s', (durationMs) => {
  expect(() => normalize({ ...spec, durationMs })).toThrow('durationMs')
})
test.each([
  'id',
  'target',
  'version',
  'delayMs',
  'trigger',
  'recipe',
  'easing',
  'reduced',
])('reject missing %s', (key) => {
  expect(() => normalize({ ...spec, [key]: undefined })).toThrow(key)
})
test('global and OS overrides win over instance settings', () => {
  expect(resolvePolicy([], false).durationMs).toBe(200)
  expect(
    resolvePolicy(
      [{ disabled: true }, { disabled: false, durationMs: 500 }],
      false,
    ).durationMs,
  ).toBe(0)
  expect(resolvePolicy([{ durationMs: 500 }], true).durationMs).toBe(0)
  expect(
    resolvePolicy([{ durationMs: 500 }, { durationMs: 120 }], false, 100)
      .durationMs,
  ).toBe(100)
})

test('resolvePolicy applies profile durations and prevents overriding global none', () => {
  expect(resolvePolicy([{ profile: 'cinematic' }], false)).toMatchObject({
    profile: 'cinematic',
    durationMs: 500,
    disabled: false,
  })
  expect(
    resolvePolicy([{ profile: 'smooth' }, { profile: 'minimal' }], false),
  ).toMatchObject({
    profile: 'minimal',
    durationMs: 100,
    disabled: false,
  })
  expect(
    resolvePolicy([{ profile: 'none' }, { profile: 'expressive' }], false),
  ).toMatchObject({
    profile: 'expressive',
    durationMs: 0,
    disabled: true,
  })
})
