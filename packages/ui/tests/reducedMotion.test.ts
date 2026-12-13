import { afterEach, expect, it, vi } from 'vitest'
import { observeReduced } from '../src/internal/reducedMotion'

afterEach(() => vi.unstubAllGlobals())

it('does nothing during SSR or without matchMedia', () => {
  const notify = vi.fn()
  observeReduced(notify)()
  vi.stubGlobal('window', {})
  observeReduced(notify)()
  expect(notify).not.toHaveBeenCalled()
})

it('reads the preference on each mount and removes the previous listener', () => {
  const media = Object.assign(new EventTarget(), { matches: false })
  const matchMedia = vi.fn(() => media)
  vi.stubGlobal('window', { matchMedia })
  const notify = vi.fn()
  observeReduced(notify)()
  const stop = observeReduced(notify)
  expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  media.matches = true
  media.dispatchEvent(Object.assign(new Event('change'), { matches: true }))
  stop()
  media.dispatchEvent(new Event('change'))
  expect(notify.mock.calls).toEqual([[false], [false], [true]])
})
