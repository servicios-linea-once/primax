// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { createPresence } from '../src/internal/presence'

it('keeps focus inside on reopen and restores it once for the current close', () => {
  const trigger = document.createElement('button')
  const inside = document.createElement('input')
  document.body.append(trigger, inside)
  const close = vi.fn(() => trigger.focus())
  const presence = createPresence(close)
  presence.setOpen(true)
  inside.focus()
  const stale = presence.setOpen(false)
  const current = presence.setOpen(true)
  presence.complete(stale)
  presence.complete(current)
  expect(document.activeElement).toBe(inside)
  const latest = presence.setOpen(false)
  presence.complete(latest)
  presence.complete(latest)
  expect(document.activeElement).toBe(trigger)
  expect(close).toHaveBeenCalledOnce()
  trigger.remove()
  inside.remove()
})
