// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createOutsideInteraction,
  isEventInside,
} from '../src/layers/outsideInteraction'

const cleanupNodes: Element[] = []
const controllers: Array<{ stop: () => void }> = []

function mountFixture() {
  const root = document.createElement('div')
  const trigger = document.createElement('button')
  const container = document.createElement('div')
  const inner = document.createElement('button')
  const outside = document.createElement('button')
  container.appendChild(inner)
  root.append(trigger, container, outside)
  document.body.appendChild(root)
  cleanupNodes.push(root)
  return { root, trigger, container, inner, outside }
}

afterEach(() => {
  while (controllers.length) controllers.pop()?.stop()
  while (cleanupNodes.length) cleanupNodes.pop()?.remove()
})

describe('isEventInside', () => {
  it('detects targets inside roots, detached nodes via composedPath, and rejects siblings/null', () => {
    const { container, inner, outside } = mountFixture()
    const insideEvent = new Event('click', { bubbles: true })
    inner.dispatchEvent(insideEvent)
    expect(isEventInside(insideEvent, [container])).toBe(true)

    const detached = document.createElement('span')
    const synthetic = new Event('click')
    Object.defineProperty(synthetic, 'composedPath', {
      value: () => [detached, container, document.body],
    })
    expect(isEventInside(synthetic, [container])).toBe(true)

    const outsideEvent = new Event('click', { bubbles: true })
    outside.dispatchEvent(outsideEvent)
    expect(isEventInside(outsideEvent, [container])).toBe(false)
    expect(isEventInside(outsideEvent, [null, undefined])).toBe(false)
  })
})

describe('createOutsideInteraction', () => {
  it('fires pointerdown outside and ignores container or ignored trigger', () => {
    const { trigger, container, inner, outside } = mountFixture()
    const onPointerDownOutside = vi.fn()
    const onInteractOutside = vi.fn()

    const ctrl = createOutsideInteraction(() => container, {
      ignore: () => [trigger],
      onPointerDownOutside,
      onInteractOutside,
    })
    controllers.push(ctrl)
    ctrl.start()
    expect(ctrl.active).toBe(true)

    inner.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    trigger.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(onPointerDownOutside).not.toHaveBeenCalled()
    expect(onInteractOutside).not.toHaveBeenCalled()

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
    expect(onInteractOutside).toHaveBeenCalledTimes(1)
    expect(onPointerDownOutside.mock.calls[0]?.[0]).toBeInstanceOf(CustomEvent)
    expect(
      onPointerDownOutside.mock.calls[0]?.[0].detail.originalEvent.target,
    ).toBe(outside)
  })

  it('prevents onInteractOutside when onPointerDownOutside calls preventDefault', () => {
    const { container, outside } = mountFixture()
    const onInteractOutside = vi.fn()
    const ctrl = createOutsideInteraction(() => container, {
      onPointerDownOutside: (event) => event.preventDefault(),
      onInteractOutside,
    })
    controllers.push(ctrl)
    ctrl.start()

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(onInteractOutside).not.toHaveBeenCalled()
  })

  it('detects focusin outside and respects detectFocusOutside: false', () => {
    const { container, inner, outside } = mountFixture()
    const onFocusOutside = vi.fn()
    const onInteractOutside = vi.fn()

    const ctrl = createOutsideInteraction(() => container, {
      onFocusOutside,
      onInteractOutside,
    })
    controllers.push(ctrl)
    ctrl.start()

    inner.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(onFocusOutside).not.toHaveBeenCalled()

    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(onFocusOutside).toHaveBeenCalledTimes(1)
    expect(onInteractOutside).toHaveBeenCalledTimes(1)
    ctrl.stop()

    const onFocusDisabled = vi.fn()
    const disabledCtrl = createOutsideInteraction(() => container, {
      detectFocusOutside: false,
      onFocusOutside: onFocusDisabled,
    })
    controllers.push(disabledCtrl)
    disabledCtrl.start()
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(onFocusDisabled).not.toHaveBeenCalled()
  })

  it('canceling onFocusOutside prevents onInteractOutside', () => {
    const { container, outside } = mountFixture()
    const onInteractOutside = vi.fn()
    const ctrl = createOutsideInteraction(() => container, {
      onFocusOutside: (event) => event.preventDefault(),
      onInteractOutside,
    })
    controllers.push(ctrl)
    ctrl.start()

    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(onInteractOutside).not.toHaveBeenCalled()
  })

  it('ignores inside-to-outside drag in click mode while catching genuine outside clicks', () => {
    const { container, inner, outside } = mountFixture()
    const onPointerDownOutside = vi.fn()
    const ctrl = createOutsideInteraction(() => container, {
      event: 'click',
      onPointerDownOutside,
    })
    controllers.push(ctrl)
    ctrl.start()

    // Drag started inside, released outside (mouse click detail: 1)
    inner.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(onPointerDownOutside).not.toHaveBeenCalled()

    // Genuine outside click
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
  })

  it('makes start and stop idempotent and removes document listeners on stop', () => {
    const { container, outside } = mountFixture()
    const onPointerDownOutside = vi.fn()
    const ctrl = createOutsideInteraction(() => container, {
      onPointerDownOutside,
    })
    controllers.push(ctrl)

    ctrl.stop()
    ctrl.start()
    ctrl.start()
    expect(ctrl.active).toBe(true)

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)

    ctrl.stop()
    ctrl.stop()
    expect(ctrl.active).toBe(false)

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
  })

  it('clears pointerStartedInside on pointercancel, disabled click, and ignores flag for keyboard detail: 0 clicks', () => {
    const { container, inner, outside } = mountFixture()
    let enabled = true
    const onPointerDownOutside = vi.fn()
    const ctrl = createOutsideInteraction(() => container, {
      event: 'click',
      enabled: () => enabled,
      onPointerDownOutside,
    })
    controllers.push(ctrl)
    ctrl.start()

    // Aborted drag inside -> pointercancel -> subsequent outside click without pointerdown
    inner.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    inner.dispatchEvent(new Event('pointercancel', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)

    // Gesture started inside, disabled before click, re-enabled before next click
    inner.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    enabled = false
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
    enabled = true
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(2)

    // Keyboard activation (detail: 0) must not be swallowed by an earlier inside pointerdown
    inner.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))
    expect(onPointerDownOutside).toHaveBeenCalledTimes(3)
  })
})
