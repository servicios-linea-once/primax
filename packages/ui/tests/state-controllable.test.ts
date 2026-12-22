import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useControllableState } from '../src/state/controllableState'

describe('useControllableState', () => {
  it('supports uncontrolled mode with static default and lazy factory', () => {
    const onChange = vi.fn()
    const state = useControllableState({
      prop: () => undefined,
      defaultProp: 'initial',
      onChange,
    })
    expect(state.value).toBe('initial')

    state.value = 'next'
    expect(state.value).toBe('next')
    expect(onChange).toHaveBeenCalledWith('next')
    expect(onChange).toHaveBeenCalledTimes(1)

    const factory = vi.fn(() => 42)
    const lazyState = useControllableState({
      prop: () => undefined,
      defaultProp: factory,
    })
    expect(lazyState.value).toBe(42)
    expect(lazyState.value).toBe(42)
    expect(factory).toHaveBeenCalledTimes(1)
  })

  it('supports controlled mode without mutating prop and only fires onChange when value changes', () => {
    const controlled = ref('a')
    const onChange = vi.fn()
    const state = useControllableState({
      prop: () => controlled.value,
      defaultProp: 'fallback',
      onChange,
    })
    expect(state.value).toBe('a')

    state.value = 'b'
    expect(state.value).toBe('a')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(onChange).toHaveBeenCalledTimes(1)

    controlled.value = 'b'
    expect(state.value).toBe('b')

    state.value = 'b'
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('uses Object.is equality including NaN to suppress redundant onChange calls', () => {
    const onChange = vi.fn()
    const state = useControllableState<number>({
      prop: () => undefined,
      defaultProp: Number.NaN,
      onChange,
    })
    state.value = Number.NaN
    expect(onChange).not.toHaveBeenCalled()

    state.value = 0
    expect(onChange).toHaveBeenCalledTimes(1)

    state.value = -0
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('preserves last controlled value when transitioning from controlled to uncontrolled', async () => {
    const scope = effectScope()
    const controlled = ref<string | undefined>('first')
    const onChange = vi.fn()

    const state = scope.run(() =>
      useControllableState({
        prop: () => controlled.value,
        defaultProp: 'initial',
        onChange,
      }),
    )!

    expect(state.value).toBe('first')
    controlled.value = 'updated'
    await nextTick()
    expect(state.value).toBe('updated')

    controlled.value = undefined
    await nextTick()
    expect(state.value).toBe('updated')

    state.value = 'local-after'
    expect(state.value).toBe('local-after')
    expect(onChange).toHaveBeenCalledWith('local-after')
    scope.stop()
  })
})
