// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  createStateMachine,
  createStateStore,
} from '../src/runtime/stateEngine'

describe('stateEngine', () => {
  it('supports pub/sub store, selectors, Object.is dedupe, and snapshot-safe reentrant unsubscribe', () => {
    const store = createStateStore({ initial: { count: 0, label: 'a' } })
    const allCalls: number[] = []
    const labelCalls: string[] = []

    let unsubSelf = () => {}
    unsubSelf = store.subscribe((next) => {
      allCalls.push(next.count)
      unsubSelf()
    })
    store.subscribe((next) => {
      allCalls.push(next.count * 10)
    })
    const unsubLabel = store.select(
      (s) => s.label,
      (val) => labelCalls.push(val),
    )

    const current = store.get()
    store.set(current) // Object.is equal -> no notification
    expect(allCalls).toEqual([])

    store.update((prev) => ({ ...prev, count: prev.count + 1 }))
    expect(allCalls).toEqual([1, 10]) // second listener NOT skipped
    expect(labelCalls).toEqual([]) // selector value unchanged

    store.update((prev) => ({ ...prev, label: 'b' }))
    expect(allCalls).toEqual([1, 10, 10])
    expect(labelCalls).toEqual(['b'])

    unsubLabel()
    store.reset()
    expect(store.get()).toEqual({ count: 0, label: 'a' })
    expect(labelCalls).toEqual(['b'])
  })

  it('tracks capped undo/redo history and clears redo stack on new mutation', () => {
    const store = createStateStore({ initial: 0, historyLimit: 2 })
    expect(store.canUndo()).toBe(false)
    expect(store.canRedo()).toBe(false)

    store.set(1)
    store.set(2)
    store.set(3) // history capped to [1, 2]
    expect(store.canUndo()).toBe(true)

    expect(store.undo()).toBe(true)
    expect(store.get()).toBe(2)
    expect(store.canRedo()).toBe(true)

    expect(store.undo()).toBe(true)
    expect(store.get()).toBe(1)
    expect(store.undo()).toBe(false) // cap reached

    expect(store.redo()).toBe(true)
    expect(store.get()).toBe(2)

    store.set(99) // clears redo stack
    expect(store.canRedo()).toBe(false)
    expect(store.redo()).toBe(false)

    store.clearHistory()
    expect(store.canUndo()).toBe(false)
    expect(store.canRedo()).toBe(false)
  })

  it('runs finite state machine transitions with guards, context reducers, and prototype key safety', () => {
    const onChange = vi.fn()
    const machine = createStateMachine<
      'idle' | 'loading' | 'success' | 'error',
      'FETCH' | 'RESOLVE' | 'REJECT' | 'RETRY',
      { attempts: number; allowFetch: boolean }
    >({
      initial: 'idle',
      context: { attempts: 0, allowFetch: false },
      states: {
        idle: {
          on: {
            FETCH: {
              target: 'loading',
              guard: (ctx) => ctx.allowFetch,
              reduce: (ctx) => ({ ...ctx, attempts: ctx.attempts + 1 }),
            },
          },
        },
        loading: {
          on: {
            RESOLVE: 'success',
            REJECT: 'error',
          },
        },
        success: {},
        error: {
          on: {
            RETRY: {
              target: 'loading',
              reduce: (ctx) => ({ ...ctx, attempts: ctx.attempts + 1 }),
            },
          },
        },
      },
    })

    const unsub = machine.subscribe(onChange)
    expect(machine.can('FETCH')).toBe(false)
    expect(machine.send('FETCH')).toBe(false)
    expect(machine.getState()).toBe('idle')
    expect(onChange).not.toHaveBeenCalled()

    // Prototype event names must be ignored safely
    expect(machine.can('toString' as 'FETCH')).toBe(false)
    expect(machine.send('toString' as 'FETCH')).toBe(false)

    // Allow guard using a fresh machine
    const m2 = createStateMachine<'idle' | 'open', 'TOGGLE', { count: number }>(
      {
        initial: 'idle',
        context: { count: 0 },
        states: {
          idle: {
            on: {
              TOGGLE: {
                target: 'open',
                reduce: (ctx) => ({ count: ctx.count + 1 }),
              },
            },
          },
          open: {
            on: {
              TOGGLE: 'idle',
            },
          },
        },
      },
    )
    const m2Events: string[] = []
    m2.subscribe((s, ctx) => m2Events.push(`${s}:${ctx.count}`))
    expect(m2.send('TOGGLE')).toBe(true)
    expect(m2.getState()).toBe('open')
    expect(m2.getContext()).toEqual({ count: 1 })
    expect(m2.send('TOGGLE')).toBe(true)
    expect(m2.getState()).toBe('idle')
    m2.reset()
    expect(m2.getContext()).toEqual({ count: 0 })
    expect(m2Events).toEqual(['open:1', 'idle:1', 'idle:0'])
    unsub()
  })

  it('keeps state and context atomic when a transition reduce function throws', () => {
    const fsm = createStateMachine<'idle' | 'active', 'GO', { ok: boolean }>({
      initial: 'idle',
      context: { ok: true },
      states: {
        idle: {
          on: {
            GO: {
              target: 'active',
              reduce: () => {
                throw new Error('boom')
              },
            },
          },
        },
        active: {},
      },
    })
    const listener = vi.fn()
    fsm.subscribe(listener)
    expect(() => fsm.send('GO')).toThrow('boom')
    expect(fsm.getState()).toBe('idle')
    expect(fsm.getContext()).toEqual({ ok: true })
    expect(listener).not.toHaveBeenCalled()
  })
})
