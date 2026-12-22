import type { InjectionKey, Plugin } from 'vue'
import { animate, type MotionHandle } from './animate.js'
import { resolvePolicy, type Policy } from './policy.js'

type Effect = 'fade' | 'scale' | 'dialog'
type Recipe = (enter: boolean) => Keyframe[]
type Preferences = (notify: (reduced: boolean) => void) => () => void
export interface MotionOptions {
  fade: Recipe
  scale: Recipe
  observeReduced?: Preferences
  global?: Partial<Policy>
  theme?: Partial<Policy>
  components?: Partial<Record<Effect, Partial<Policy>>>
  maxMs?: number
}
export interface MotionService {
  setReduced(value: boolean): void
  run(
    el: HTMLElement,
    effect: Effect,
    enter: boolean,
    done?: () => void,
    instance?: Partial<Policy>,
  ): MotionHandle
}
export const motionKey: InjectionKey<MotionService> =
  Symbol.for('primaxui.motion.v1')

const systemPreference: Preferences = (notify) => {
  if (!window.matchMedia) return () => {}
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const update = () => notify(media.matches)
  update()
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

export function createMotionPlugin(options: MotionOptions): Plugin {
  return {
    install(app) {
      const active = new Set<MotionHandle>()
      let systemReduced = false
      let appReduced = false
      function finishIfReduced() {
        if (systemReduced || appReduced) {
          for (const handle of [...active]) handle.finish()
        }
      }
      const service: MotionService = {
        setReduced(value) {
          appReduced = value
          finishIfReduced()
        },
        run(el, effect, enter, done, instance) {
          const smoothMs =
            effect === 'dialog'
              ? enter
                ? 200
                : 150
              : effect === 'scale'
                ? 90
                : el.localName === 'tr'
                  ? 160
                  : 150
          const defaults =
            options.global?.profile === 'smooth' || !options.global?.profile
              ? { durationMs: smoothMs }
              : {}
          const policy = resolvePolicy(
            [
              { ...defaults, ...options.global },
              options.theme ?? {},
              options.components?.[effect] ?? {},
              instance ?? {},
            ],
            systemReduced || appReduced,
            options.maxMs,
          )
          let frames =
            effect === 'scale' ? options.scale(enter) : options.fade(enter)
          if (effect === 'dialog') {
            const scale = options.scale(enter)
            frames = frames.map((frame, i) => ({ ...frame, ...scale[i] }))
          }
          let completed = false
          const current: { handle?: MotionHandle } = {}
          const handle = animate(
            el,
            frames,
            {
              version: 1,
              id: effect,
              target: el.localName,
              recipe: effect === 'scale' ? 'scale' : 'fade',
              trigger:
                el.localName === 'button' ? 'press' : enter ? 'enter' : 'leave',
              durationMs: policy.durationMs,
              delayMs: 0,
              easing: 'ease-out',
              reduced: 'static',
            },
            () => {
              if (completed) return
              completed = true
              if (current.handle) active.delete(current.handle)
              done?.()
            },
          )
          current.handle = handle
          if (!completed) active.add(handle)
          return handle
        },
      }
      app.provide(motionKey, service)
      const stop =
        typeof window === 'undefined'
          ? undefined
          : (options.observeReduced ?? systemPreference)((value) => {
              systemReduced = value
              finishIfReduced()
            })
      app.onUnmount(() => {
        stop?.()
        for (const handle of [...active]) handle.cancel()
      })
    },
  }
}

// Use with Vue Transition or TransitionGroup via v-bind and :css="false".
export function motionHooks(service: MotionService, effect: Effect) {
  const runs = new WeakMap<Element, MotionHandle>()
  const start = (enter: boolean) => (el: Element, done: () => void) => {
    runs.set(el, service.run(el as HTMLElement, effect, enter, done))
  }
  const cancel = (el: Element) => runs.get(el)?.cancel()
  return {
    onEnter: start(true),
    onLeave: start(false),
    onEnterCancelled: cancel,
    onLeaveCancelled: cancel,
  }
}
