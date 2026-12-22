import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { useSelection } from '../src/state/selection'

describe('useSelection', () => {
  it('deduplicates defaults and enforces single mode semantics', () => {
    const onChange = vi.fn()
    const sel = useSelection({
      mode: () => 'single',
      defaultValue: ['a', 'a', 'b'],
      onChange,
    })

    expect(sel.selected.value).toEqual(['a'])
    expect(sel.isSelected('a')).toBe(true)
    expect(sel.isSelected('b')).toBe(false)

    sel.select('b')
    expect(sel.selected.value).toEqual(['b'])
    expect(onChange).toHaveBeenLastCalledWith(['b'])

    sel.select('b')
    expect(onChange).toHaveBeenCalledTimes(1)

    sel.toggle('b')
    expect(sel.selected.value).toEqual([])
    expect(sel.selectedSet.value.size).toBe(0)
  })

  it('supports multiple mode select, deselect, toggle and clear', () => {
    const sel = useSelection({ mode: () => 'multiple', defaultValue: ['a'] })

    sel.select('b')
    sel.select('b')
    expect(sel.selected.value).toEqual(['a', 'b'])

    sel.toggle('a')
    expect(sel.selected.value).toEqual(['b'])

    sel.toggle('c')
    expect(sel.selected.value).toEqual(['b', 'c'])

    sel.deselect('b')
    expect(sel.selected.value).toEqual(['c'])

    sel.clear()
    expect(sel.selected.value).toEqual([])
  })

  it('respects disallowEmpty on toggle, deselect and clear', () => {
    const sel = useSelection({
      mode: () => 'multiple',
      defaultValue: ['a', 'b'],
      disallowEmpty: () => true,
    })

    sel.deselect('a')
    expect(sel.selected.value).toEqual(['b'])

    sel.deselect('b')
    expect(sel.selected.value).toEqual(['b'])

    sel.toggle('b')
    expect(sel.selected.value).toEqual(['b'])

    sel.clear()
    expect(sel.selected.value).toEqual(['b'])
  })

  it('ignores all mutations when disabled', () => {
    const onChange = vi.fn()
    const sel = useSelection({
      mode: () => 'multiple',
      defaultValue: ['a'],
      disabled: () => true,
      onChange,
    })

    sel.select('b')
    sel.deselect('a')
    sel.toggle('a')
    sel.selectRange('a', 'c', ['a', 'b', 'c'])
    sel.clear()
    expect(sel.selected.value).toEqual(['a'])
    expect(onChange).not.toHaveBeenCalled()
  })

  it('selects forward and reverse ranges in multiple mode and ignores invalid or single mode ranges', () => {
    const ordered = ['a', 'b', 'c', 'd']
    const multi = useSelection({
      mode: () => 'multiple',
      defaultValue: ['a'],
    })

    multi.selectRange('d', 'b', ordered)
    expect(multi.selected.value).toEqual(['a', 'b', 'c', 'd'])

    multi.clear()
    multi.selectRange('a', 'missing', ordered)
    expect(multi.selected.value).toEqual([])

    const single = useSelection({ mode: () => 'single', defaultValue: ['a'] })
    single.selectRange('a', 'c', ordered)
    expect(single.selected.value).toEqual(['a'])
  })

  it('operates in controlled mode and suppresses no-op onChange emissions', () => {
    const model = ref<string[]>(['x'])
    const onChange = vi.fn()
    const sel = useSelection({
      mode: () => 'multiple',
      modelValue: () => model.value,
      onChange,
    })

    sel.select('x')
    expect(onChange).not.toHaveBeenCalled()

    sel.select('y')
    expect(sel.selected.value).toEqual(['x'])
    expect(onChange).toHaveBeenCalledWith(['x', 'y'])

    model.value = ['x', 'y']
    expect(sel.isSelected('y')).toBe(true)
  })

  it('trims stale items on dynamic multiple → single → multiple mode switch and keeps first on clear with disallowEmpty', async () => {
    const mode = ref<'single' | 'multiple'>('multiple')
    const sel = useSelection({
      mode: () => mode.value,
      defaultValue: ['a', 'b'],
      disallowEmpty: () => true,
    })

    sel.clear()
    expect(sel.selected.value).toEqual(['a'])

    sel.select('b')
    expect(sel.selected.value).toEqual(['a', 'b'])

    mode.value = 'single'
    await Promise.resolve()
    expect(sel.selected.value).toEqual(['a'])

    mode.value = 'multiple'
    await Promise.resolve()
    expect(sel.selected.value).toEqual(['a'])
  })
})
