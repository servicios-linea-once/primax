import { expect, it, vi } from 'vitest'
import { createController } from '../src/controller.js'

it('freezes the clock, reverses from the paused position and settles only once', () => {
  let now = 0
  const controller = createController(200, () => now)
  controller.play()
  now = 80
  controller.pause()
  now += 50
  expect(controller.progress).toBe(0.4)
  controller.reverse()
  now += 10
  controller.resume()
  now += 20
  expect(controller.progress).toBe(0.3)
  controller.cancel()
  controller.cancel()
  controller.finish()
  controller.seek(120)
  controller.reverse()
  controller.play()
  now += 200
  expect(controller.progress).toBe(0.3)
  expect(controller.result).toBe('cancelled')
})

it('clamps seeks and finishes at the correct endpoint in either direction', () => {
  let now = 0
  const controller = createController(200, () => now)
  controller.seek(-1)
  expect(controller.progress).toBe(0)
  controller.seek(300)
  expect(controller.progress).toBe(1)
  controller.reverse()
  controller.play()
  now += 201
  expect(controller.result).toBe('finished')
  expect(controller.progress).toBe(0)
  const forward = createController(200, () => now)
  forward.play()
  now += 100
  forward.seek(25)
  now += 175
  forward.cancel()
  expect(forward.result).toBe('finished')
  expect(forward.progress).toBe(1)
})

it('finishes immediately without reading a clock when duration is zero', () => {
  const now = vi.fn(() => 0)
  const controller = createController(0, now)
  controller.play()
  expect(controller.result).toBe('finished')
  expect(controller.progress).toBe(1)
  expect(now).not.toHaveBeenCalled()
})
