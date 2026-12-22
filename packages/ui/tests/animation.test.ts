// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { animateProperty, cancelProperty } from '../src/internal/animation'

it('invalidates stale and reentrant callbacks while isolating properties', () => {
  const element = document.createElement('div')
  const done = vi.fn()
  const callbacks: (() => void)[] = []
  const start = (end: () => void) => {
    callbacks.push(end)
    return { cancel: vi.fn(end), finish: end }
  }
  animateProperty(element, 'opacity', start, done)
  animateProperty(element, 'transform', start, done)
  animateProperty(element, 'opacity', start, done)
  callbacks[0]()
  expect(done).not.toHaveBeenCalled()
  callbacks[2]()
  callbacks[2]()
  expect(done).toHaveBeenCalledTimes(1)
  cancelProperty(element, 'transform')
  callbacks[1]()
  expect(done).toHaveBeenCalledTimes(1)
})

it('allows synchronous completion to start a replacement', () => {
  const el = document.createElement('button')
  const cancel = vi.fn()
  animateProperty(
    el,
    'transform',
    (end) => {
      end()
      return { cancel: vi.fn(), finish: end }
    },
    () => animateProperty(el, 'transform', (finish) => ({ finish, cancel })),
  )
  cancelProperty(el, 'transform')
  expect(cancel).toHaveBeenCalledOnce()
})
