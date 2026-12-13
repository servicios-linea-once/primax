export interface Run {
  finish(): void
  cancel(): void
}

type Slot = { run?: Run }
const active = new WeakMap<HTMLElement, Map<string, Slot>>()

export function cancelProperty(element: HTMLElement, property: string) {
  const properties = active.get(element)
  const previous = properties?.get(property)
  // cancel() may synchronously invoke its completion callback.
  properties?.delete(property)
  previous?.run?.cancel()
}

export function animateProperty(
  element: HTMLElement,
  property: string,
  start: (complete: () => void) => Run,
  done?: () => void,
) {
  cancelProperty(element, property)
  const properties = active.get(element) ?? new Map<string, Slot>()
  active.set(element, properties)
  const slot: Slot = {}
  properties.set(property, slot)
  slot.run = start(() => {
    if (properties.get(property) !== slot) return
    properties.delete(property)
    done?.()
  })
}
