// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createSelectionEngine } from '../src/utils/selectionEngine'

describe('createSelectionEngine', () => {
  it('handles single mode, disallowEmpty, disabled, and setMode clamping', () => {
    const engine = createSelectionEngine({
      mode: 'single',
      initial: ['a', 'b', 'a'],
      disallowEmpty: true,
    })

    expect(engine.getMode()).toBe('single')
    expect(engine.getSelected()).toEqual(['a'])
    expect(engine.count()).toBe(1)
    expect(engine.isSelected('a')).toBe(true)
    expect(engine.isSelected('b')).toBe(false)

    // Cannot empty the last item via deselect, toggle, clear, or replace([])
    engine.deselect('a')
    expect(engine.getSelected()).toEqual(['a'])
    engine.toggle('a')
    expect(engine.getSelected()).toEqual(['a'])
    engine.clear()
    expect(engine.getSelected()).toEqual(['a'])
    engine.replace([])
    expect(engine.getSelected()).toEqual(['a'])

    // Switching selected item works in single mode
    engine.select('c')
    expect(engine.getSelected()).toEqual(['c'])

    // Returning copy prevents external mutation
    const copy = engine.getSelected()
    copy.push('x')
    expect(engine.getSelected()).toEqual(['c'])

    // Disabled blocks all mutations
    engine.setDisabled(true)
    expect(engine.isDisabled()).toBe(true)
    engine.select('z')
    engine.replace(['z'])
    expect(engine.getSelected()).toEqual(['c'])
  })

  it('handles multiple mode, selectAll, selectRange (asc/desc/missing), and mode shrink', () => {
    const engine = createSelectionEngine<string>({ mode: 'multiple' })
    const ordered = ['r1', 'r2', 'r3', 'r4', 'r5']

    engine.selectRange('r4', 'r2', ordered)
    expect(engine.getSelected()).toEqual(['r2', 'r3', 'r4'])

    // Missing boundary is a no-op
    engine.selectRange('missing', 'r5', ordered)
    expect(engine.getSelected()).toEqual(['r2', 'r3', 'r4'])

    engine.selectAll(ordered)
    expect(engine.getSelected()).toEqual(ordered)
    expect(engine.getSet().size).toBe(5)

    // Switching to single mode keeps only first selected item
    engine.setMode('single')
    expect(engine.getSelected()).toEqual(['r1'])

    // selectRange in single mode selects target if present
    engine.selectRange('r1', 'r3', ordered)
    expect(engine.getSelected()).toEqual(['r3'])

    engine.deselect('r3')
    expect(engine.getSelected()).toEqual([])
  })
})
