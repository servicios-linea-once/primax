import { inject } from 'vue'
import { animateProperty, cancelProperty, type Run } from './animation'

type Effect = 'scale' | 'fade' | 'dialog'
interface Motion {
  run(
    element: HTMLElement,
    effect: Effect,
    enter: boolean,
    done?: () => void,
  ): Run
  setReduced(value: boolean): void
}

export function useMotion(effect: Effect) {
  const service = inject<Motion | null>(Symbol.for('primaxui.motion.v1'), null)
  const property = effect === 'fade' ? 'opacity' : 'transform'
  return {
    enabled: !!service,
    play(element: HTMLElement, enter: boolean, done?: () => void) {
      if (!service) return done?.()
      animateProperty(
        element,
        property,
        (end) => service.run(element, effect, enter, end),
        done,
      )
    },
    cancel(element: HTMLElement) {
      if (service) cancelProperty(element, property)
    },
  }
}
