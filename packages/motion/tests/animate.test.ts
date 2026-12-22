// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { animate } from '../src/animate.js'
import type { MotionSpec } from '../src/spec.js'

const spec: MotionSpec = {
  id: 'test',
  version: 1,
  target: 'error',
  recipe: 'fade',
  trigger: 'enter',
  durationMs: 200,
  delayMs: 0,
  easing: 'linear',
  reduced: 'static',
}
const fade = [{ opacity: 0 }, { opacity: 1 }]

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  expect(vi.getTimerCount()).toBe(0)
  vi.useRealTimers()
  document.body.replaceChildren()
})

function target() {
  const el = document.createElement('div')
  el.style.transform = 'translateX(5px)'
  el.style.setProperty('opacity', '0.8', 'important')
  document.body.append(el)
  return el
}

function native(el: HTMLElement) {
  const animation = {
    currentTime: 0,
    onfinish: null,
    oncancel: null,
    cancel: vi.fn(),
    pause: vi.fn(),
    play: vi.fn(),
    reverse: vi.fn(),
  } as unknown as Animation
  el.animate = vi.fn(() => animation)
  return animation
}

it('skips even a delayed animation and finishes synchronously with zero duration', () => {
  const el = target()
  native(el)
  const done = vi.fn()
  const handle = animate(
    el,
    fade,
    { ...spec, durationMs: 0, delayMs: 100 },
    done,
  )
  expect(done).toHaveBeenCalledOnce()
  handle.cancel()
  expect(el.animate).not.toHaveBeenCalled()
  expect(done).toHaveBeenCalledOnce()
})

it('handles native controls, late events and cleanup', () => {
  const el = target()
  const animation = native(el)
  const done = vi.fn()
  const handle = animate(el, fade, spec, done)
  expect(el.animate).toHaveBeenCalledWith(
    fade,
    expect.objectContaining({ duration: 200 }),
  )
  handle.pause()
  handle.seek(70)
  expect(animation.currentTime).toBe(70)
  handle.reverse()
  handle.resume()
  expect(animation.reverse).toHaveBeenCalledOnce()
  expect(animation.play).toHaveBeenCalledOnce()
  const finish = animation.onfinish!
  finish.call(animation, {} as AnimationPlaybackEvent)
  handle.cancel()
  finish.call(animation, {} as AnimationPlaybackEvent)
  expect(done).toHaveBeenCalledOnce()
  expect(animation.onfinish).toBeNull()
  expect(animation.oncancel).toBeNull()
  expect(animation.cancel).toHaveBeenCalledOnce()
})

it.each([true, false])(
  'interrupts fade and scale without leaking styles (native %s)',
  (waapi) => {
    const el = target()
    const original = el.style.cssText
    if (waapi) native(el)
    const done = vi.fn()
    const enter = animate(el, fade, spec, done)
    if (!waapi) expect(el.style.transition).toContain('opacity')
    vi.advanceTimersByTime(80)
    const leave = animate(
      el,
      [...fade].reverse(),
      { ...spec, trigger: 'leave' },
      done,
    )
    expect(done).toHaveBeenCalledOnce()
    enter.finish()
    if (!waapi) expect(el.style.opacity).toBe('0')
    leave.cancel()
    leave.cancel()
    expect(done).toHaveBeenCalledTimes(2)
    expect(el.style.cssText).toBe(original)
    const scale = animate(el, [{ scale: 0.98 }, { scale: 1 }], {
      ...spec,
      recipe: 'scale',
    })
    el.style.color = 'red'
    scale.cancel()
    expect(el.style.transform).toBe('translateX(5px)')
    expect(el.style.scale).toBe('')
    expect(el.style.color).toBe('red')
  },
)

it('cleans CSS keyframes after delay, pause, reverse, seek and resume', () => {
  const el = target()
  const original = el.style.cssText
  const done = vi.fn()
  const count = document.head.querySelectorAll('style').length
  const handle = animate(
    el,
    [...fade, { opacity: 0 }],
    { ...spec, delayMs: 20 },
    done,
  )
  vi.advanceTimersByTime(100)
  expect(document.head.querySelectorAll('style')).toHaveLength(count + 1)
  handle.pause()
  vi.advanceTimersByTime(300)
  handle.reverse()
  handle.seek(30)
  handle.resume()
  // Reversing traverses the original delay back to timeline zero, as in WAAPI.
  vi.advanceTimersByTime(49)
  expect(done).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(done).toHaveBeenCalledOnce()
  expect(document.head.querySelectorAll('style')).toHaveLength(count)
  expect(el.style.cssText).toBe(original)
})

it('falls back to a CSS transition if the browser rejects WAAPI and restores the previous transition', () => {
  const el = target()
  el.animate = vi.fn(() => {
    throw new DOMException('Unsupported effect', 'NotSupportedError')
  })
  el.style.transition = 'color 1s ease-in'
  const done = vi.fn()
  const handle = animate(el, fade, spec, done)
  expect(el.style.transition).toContain('opacity')
  vi.advanceTimersByTime(80)
  handle.pause()
  vi.advanceTimersByTime(300)
  expect(done).not.toHaveBeenCalled()
  handle.reverse()
  handle.resume()
  vi.advanceTimersByTime(80)
  expect(done).toHaveBeenCalledOnce()
  expect(el.style.transition).toBe('color 1s ease-in')
  expect(el.style.getPropertyPriority('opacity')).toBe('important')
})

it('allows a completion callback to start the newest effect during replacement', () => {
  const el = target()
  const original = el.style.cssText
  const done = vi.fn()
  animate(el, fade, spec, () => animate(el, fade, spec, done))
  const superseded = animate(el, [...fade].reverse(), spec)
  superseded.cancel()
  expect(el.style.opacity).toBe('1')
  vi.advanceTimersByTime(200)
  expect(done).toHaveBeenCalledOnce()
  expect(el.style.cssText).toBe(original)
})
