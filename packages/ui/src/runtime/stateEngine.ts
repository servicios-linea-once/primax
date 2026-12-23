import { isUnsafeObjectKey } from './securityUtils'

export interface PXStateStoreOptions<S> {
  initial: S
  historyLimit?: number
  equals?: (a: S, b: S) => boolean
}

export interface PXStateStore<S> {
  get: () => S
  set: (next: S) => void
  update: (updater: (prev: S) => S) => void
  reset: () => void
  subscribe: (listener: (state: S, prev: S) => void) => () => void
  select: <R>(
    selector: (state: S) => R,
    listener: (value: R, prev: R) => void,
    equals?: (a: R, b: R) => boolean,
  ) => () => void
  canUndo: () => boolean
  canRedo: () => boolean
  undo: () => boolean
  redo: () => boolean
  clearHistory: () => void
}

export interface PXTransition<S extends string, E extends string, C> {
  target: S
  guard?: (ctx: C, event: E, payload?: unknown) => boolean
  reduce?: (ctx: C, event: E, payload?: unknown) => C
}

export interface PXMachineStateConfig<S extends string, E extends string, C> {
  on?: Partial<Record<E, PXTransition<S, E, C> | S>>
}

export interface PXMachineConfig<S extends string, E extends string, C> {
  initial: S
  context: C
  states: Record<S, PXMachineStateConfig<S, E, C>>
}

export interface PXStateMachine<S extends string, E extends string, C> {
  getState: () => S
  getContext: () => C
  can: (event: E, payload?: unknown) => boolean
  send: (event: E, payload?: unknown) => boolean
  subscribe: (
    listener: (state: S, context: C, prevState: S, event: E | null) => void,
  ) => () => void
  reset: () => void
}

export function createStateStore<S>(
  options: PXStateStoreOptions<S>,
): PXStateStore<S> {
  const equals = options.equals ?? Object.is
  const historyLimit = Math.max(0, Math.floor(options.historyLimit ?? 0))
  let current = options.initial
  const past: S[] = []
  const future: S[] = []
  const listeners = new Set<(state: S, prev: S) => void>()

  function notify(next: S, prev: S) {
    for (const listener of [...listeners]) {
      listener(next, prev)
    }
  }

  function set(next: S) {
    if (equals(current, next)) return
    const prev = current
    if (historyLimit > 0) {
      past.push(prev)
      if (past.length > historyLimit) past.shift()
      future.length = 0
    }
    current = next
    notify(next, prev)
  }

  function subscribe(listener: (state: S, prev: S) => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  function select<R>(
    selector: (state: S) => R,
    listener: (value: R, prev: R) => void,
    selEquals: (a: R, b: R) => boolean = Object.is,
  ): () => void {
    let last = selector(current)
    return subscribe((next) => {
      const derived = selector(next)
      if (selEquals(last, derived)) return
      const prev = last
      last = derived
      listener(derived, prev)
    })
  }

  function undo(): boolean {
    if (past.length === 0) return false
    const prev = current
    const next = past.pop()!
    future.push(prev)
    current = next
    notify(next, prev)
    return true
  }

  function redo(): boolean {
    if (future.length === 0) return false
    const prev = current
    const next = future.pop()!
    past.push(prev)
    current = next
    notify(next, prev)
    return true
  }

  return {
    get: () => current,
    set,
    update: (updater) => set(updater(current)),
    reset: () => set(options.initial),
    subscribe,
    select,
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    undo,
    redo,
    clearHistory: () => {
      past.length = 0
      future.length = 0
    },
  }
}

export function createStateMachine<
  S extends string,
  E extends string,
  C = undefined,
>(config: PXMachineConfig<S, E, C>): PXStateMachine<S, E, C> {
  let state = config.initial
  let context = config.context
  const listeners = new Set<
    (state: S, context: C, prevState: S, event: E | null) => void
  >()

  function resolveTransition(event: E): PXTransition<S, E, C> | null {
    if (isUnsafeObjectKey(state) || isUnsafeObjectKey(event)) return null
    if (!Object.hasOwn(config.states, state)) return null
    const stateDef = config.states[state]
    const transitions = stateDef?.on
    if (!transitions || !Object.hasOwn(transitions, event)) return null
    const raw: PXTransition<S, E, C> | S | undefined = transitions[event]
    if (!raw) return null
    return typeof raw === 'string' ? { target: raw } : raw
  }

  function notify(nextState: S, nextCtx: C, prevState: S, event: E | null) {
    for (const listener of [...listeners]) {
      listener(nextState, nextCtx, prevState, event)
    }
  }

  function can(event: E, payload?: unknown): boolean {
    const tr = resolveTransition(event)
    if (!tr || !Object.hasOwn(config.states, tr.target)) return false
    return tr.guard ? tr.guard(context, event, payload) : true
  }

  function send(event: E, payload?: unknown): boolean {
    const tr = resolveTransition(event)
    if (!tr || !Object.hasOwn(config.states, tr.target)) return false
    if (tr.guard && !tr.guard(context, event, payload)) return false
    const prevState = state
    const nextContext = tr.reduce ? tr.reduce(context, event, payload) : context
    state = tr.target
    context = nextContext
    notify(state, context, prevState, event)
    return true
  }

  return {
    getState: () => state,
    getContext: () => context,
    can,
    send,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    reset: () => {
      if (
        Object.is(state, config.initial) &&
        Object.is(context, config.context)
      ) {
        return
      }
      const prevState = state
      state = config.initial
      context = config.context
      notify(state, context, prevState, null)
    },
  }
}
