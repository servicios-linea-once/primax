import { createController } from './controller.js'
import type { MotionSpec } from './spec.js'

export interface MotionHandle {
  finish(): void
  cancel(): void
  pause(): void
  resume(): void
  reverse(): void
  seek(ms: number): void
}

const active = new WeakMap<HTMLElement, MotionHandle>()
let sequence = 0

function cssEffect(el: HTMLElement, frames: Keyframe[], spec: MotionSpec) {
  const { style, ownerDocument } = el
  const properties = ['opacity', 'scale', 'transform'].filter((key) =>
    frames.some((frame) => frame[key] != null),
  )
  const saved = ownerDocument.createElement('div').style
  saved.cssText = style.cssText
  let sheet: HTMLStyleElement | undefined
  let transitioning = false

  function restore(key: string) {
    style.setProperty(
      key,
      saved.getPropertyValue(key),
      saved.getPropertyPriority(key),
    )
  }

  function restoreGroup(group: 'transition' | 'animation') {
    style.removeProperty(group)
    for (const key of Array.from(saved)) {
      if (key === group || key.startsWith(group + '-')) restore(key)
    }
  }

  function clear() {
    if (transitioning) {
      style.transition = 'none'
      properties.forEach(restore)
      void el.offsetWidth
      restoreGroup('transition')
      transitioning = false
    }
    if (sheet) {
      sheet.remove()
      restoreGroup('animation')
      sheet = undefined
    }
  }

  function apply(frame: Keyframe | undefined) {
    if (!frame) return
    for (const key of properties) {
      if (frame[key] != null) style.setProperty(key, String(frame[key]))
    }
  }

  function start() {
    transitioning = true
    style.transition = 'none'
    apply(frames[0])
    void el.offsetWidth
    style.transition = properties
      .map(
        (key) => `${key} ${spec.durationMs}ms ${spec.easing} ${spec.delayMs}ms`,
      )
      .join(', ')
    apply(frames[1])
  }

  // A transition has no playhead. Switch to a CSS animation when a control is used.
  function render(time: number, reversed: boolean, paused: boolean) {
    clear()
    const name = `px-motion-${++sequence}`
    sheet = ownerDocument.createElement('style')
    const rules = frames.map((frame, index) => {
      const offset =
        typeof frame.offset === 'number'
          ? frame.offset
          : index / (frames.length - 1)
      const body = properties
        .map((key) => {
          const value = frame[key]
          if (value == null || /[{};]/.test(String(value))) return ''
          return `${key}:${value};`
        })
        .join('')
      return `${offset * 100}%{${body}}`
    })
    sheet.textContent = `@keyframes ${name}{${rules.join('')}}`
    ownerDocument.head.append(sheet)
    const delay = reversed ? time - spec.durationMs : -time
    style.animation = `${name} ${spec.durationMs}ms ${spec.easing} ${delay}ms ${reversed ? 'reverse' : 'normal'} both ${paused ? 'paused' : 'running'}`
  }
  return { start, render, clear }
}

export function animate(
  el: HTMLElement,
  frames: Keyframe[],
  spec: MotionSpec,
  done?: () => void,
): MotionHandle {
  const { durationMs, delayMs, easing } = spec
  const controller = createController(durationMs + delayMs, () =>
    performance.now(),
  )
  let native: Animation | undefined
  let css: ReturnType<typeof cssEffect> | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let paused = false
  let settled = false

  function settle(cancelled: boolean) {
    if (settled) return
    settled = true
    if (active.get(el) === handle) active.delete(el)
    if (cancelled) controller.cancel()
    else controller.finish()
    clearTimeout(timer)
    if (native) {
      native.onfinish = native.oncancel = null
      native.cancel()
    }
    css?.clear()
    done?.()
  }

  function update(initial = false) {
    clearTimeout(timer)
    const position = initial ? 0 : controller.currentTime
    const time = position - delayMs
    // Like WAAPI, the reversed timeline includes the original delay.
    const remaining = controller.reversed ? position : durationMs - time
    if (!paused && remaining <= 0) return handle.finish()
    if (css) {
      if (initial && frames.length === 2) css.start()
      else css.render(time, controller.reversed, paused)
      if (!paused) timer = setTimeout(handle.finish, remaining)
    }
  }

  const handle: MotionHandle = {
    finish: () => settle(false),
    cancel: () => settle(true),
    pause() {
      if (settled || paused) return
      paused = true
      controller.pause()
      native?.pause()
      update()
    },
    resume() {
      if (settled || !paused) return
      paused = false
      controller.resume()
      native?.play()
      update()
    },
    reverse() {
      if (settled) return
      controller.reverse()
      native?.reverse()
      if (paused) native?.pause()
      update()
    },
    seek(ms) {
      if (settled || !Number.isFinite(ms)) return
      controller.seek(delayMs + Math.max(0, ms))
      if (native) native.currentTime = controller.currentTime
      update()
    },
  }

  const previous = active.get(el)
  active.set(el, handle)
  previous?.cancel()
  if (settled) return handle
  if (!durationMs || frames.length < 2) {
    handle.finish()
    return handle
  }
  controller.play()
  if (typeof el.animate === 'function') {
    try {
      native = el.animate(frames, {
        duration: durationMs,
        delay: delayMs,
        easing,
        fill: 'both',
      })
    } catch {
      // A partial WAAPI implementation may reject a supported CSS effect.
    }
  }
  if (native) {
    native.onfinish = handle.finish
    native.oncancel = handle.cancel
  } else {
    css = cssEffect(el, frames, spec)
    update(true)
  }
  return handle
}
