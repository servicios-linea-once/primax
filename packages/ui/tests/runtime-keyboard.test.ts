// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  createKeyboardEngine,
  isEditableTarget,
  matchesKeyCombo,
  normalizeKeyCombo,
} from '../src/runtime/keyboardEngine'

describe('keyboardEngine', () => {
  it('normalizes key combos, aliases, platform Mod, and matches events strictly', () => {
    expect(
      normalizeKeyCombo('Mod+Shift+K', { platform: 'mac' }).signature,
    ).toBe('shift+meta+k')
    expect(
      normalizeKeyCombo('Mod+Shift+K', { platform: 'other' }).signature,
    ).toBe('ctrl+shift+k')
    expect(normalizeKeyCombo('Control+Option+Cmd+Esc').signature).toBe(
      'ctrl+alt+meta+escape',
    )
    expect(normalizeKeyCombo('Shift+Space').signature).toBe('shift+space')

    expect(
      matchesKeyCombo(
        { key: 'k', metaKey: true, shiftKey: true },
        'Mod+Shift+K',
        {
          platform: 'mac',
        },
      ),
    ).toBe(true)
    expect(
      matchesKeyCombo(
        { key: 'k', metaKey: true, shiftKey: true, altKey: true },
        'Mod+Shift+K',
        { platform: 'mac' },
      ),
    ).toBe(false)
    expect(matchesKeyCombo({ key: ' ' }, 'Space')).toBe(true)
  })

  it('detects editable targets and respects composing, repeat, scopes, priority, and handler false return', () => {
    expect(isEditableTarget({ tagName: 'INPUT' })).toBe(true)
    expect(isEditableTarget({ tagName: 'textarea' })).toBe(true)
    expect(isEditableTarget({ tagName: 'SELECT' })).toBe(true)
    expect(isEditableTarget({ isContentEditable: true })).toBe(true)
    expect(
      isEditableTarget({
        tagName: 'DIV',
        getAttribute: (name) =>
          name === 'contenteditable' ? 'plaintext-only' : null,
      }),
    ).toBe(true)
    expect(isEditableTarget({ tagName: 'BUTTON' })).toBe(false)
    expect(isEditableTarget(null)).toBe(false)

    const engine = createKeyboardEngine({ platform: 'other' })
    const calls: string[] = []
    const unsubLow = engine.register({
      id: 'low',
      combo: 'Mod+K',
      priority: 1,
      handler: () => {
        calls.push('low')
      },
    })
    engine.register({
      id: 'high',
      combo: 'Mod+K',
      priority: 10,
      handler: () => {
        calls.push('high')
      },
    })
    engine.register({
      id: 'ignored-false',
      combo: 'Mod+J',
      handler: () => false,
    })
    engine.register({
      id: 'editable',
      combo: 'Mod+S',
      allowInEditable: true,
      handler: () => {
        calls.push('save')
      },
    })
    engine.register({
      id: 'proto-scope',
      combo: 'Mod+P',
      scope: 'toString',
      handler: () => {
        calls.push('proto')
      },
    })

    // Composing ignored
    expect(
      engine.dispatch({ key: 'k', ctrlKey: true, isComposing: true }),
    ).toBe(false)
    // Repeat ignored by default
    expect(engine.dispatch({ key: 'k', ctrlKey: true, repeat: true })).toBe(
      false,
    )
    // Editable target blocked unless allowInEditable
    expect(
      engine.dispatch({
        key: 'k',
        ctrlKey: true,
        target: { tagName: 'INPUT' },
      }),
    ).toBe(false)
    expect(
      engine.dispatch({
        key: 's',
        ctrlKey: true,
        target: { tagName: 'INPUT' },
      }),
    ).toBe(true)
    expect(calls).toEqual(['save'])

    // Priority descending; returning false does not mark handled
    calls.length = 0
    expect(engine.dispatch({ key: 'k', ctrlKey: true })).toBe(true)
    expect(calls).toEqual(['high'])
    expect(engine.dispatch({ key: 'j', ctrlKey: true })).toBe(false)

    // Scopes including Object.prototype name
    expect(engine.dispatch({ key: 'p', ctrlKey: true })).toBe(false)
    engine.setScope('toString')
    expect(engine.getScope()).toBe('toString')
    expect(engine.dispatch({ key: 'p', ctrlKey: true })).toBe(true)
    expect(calls).toEqual(['high', 'proto'])

    unsubLow()
    expect(engine.list().map((s) => s.id)).not.toContain('low')
  })

  it('supports multi-step key sequences with timeout reset', () => {
    let now = 1000
    const handler = vi.fn()
    const engine = createKeyboardEngine({
      sequenceTimeoutMs: 500,
      now: () => now,
    })
    engine.register({ id: 'go-dashboard', combo: 'g d', handler })

    expect(engine.dispatch({ key: 'g' })).toBe(false)
    now += 600 // expired
    expect(engine.dispatch({ key: 'd' })).toBe(false)
    expect(handler).not.toHaveBeenCalled()

    expect(engine.dispatch({ key: 'g' })).toBe(false)
    now += 200
    expect(engine.dispatch({ key: 'd' })).toBe(true)
    expect(handler).toHaveBeenCalledTimes(1)

    engine.clear()
    expect(engine.list()).toHaveLength(0)
  })

  it('resets sequence when a single-key shortcut fires, handles literal +/space combos, and rejects empty-key combos', () => {
    const calls: string[] = []
    const engine = createKeyboardEngine({ sequenceTimeoutMs: 1000 })
    engine.register({
      id: 'seq',
      combo: 'g d',
      handler: () => void calls.push('gd'),
    })
    engine.register({
      id: 'single',
      combo: 'x',
      handler: () => void calls.push('x'),
    })
    engine.dispatch({ key: 'g' })
    expect(engine.dispatch({ key: 'x' })).toBe(true)
    expect(engine.dispatch({ key: 'd' })).toBe(false)
    expect(calls).toEqual(['x'])

    expect(normalizeKeyCombo('+').signature).toBe('+')
    expect(matchesKeyCombo({ key: '+' }, '+')).toBe(true)
    expect(normalizeKeyCombo('Ctrl++').signature).toBe('ctrl++')
    expect(matchesKeyCombo({ key: '+', ctrlKey: true }, 'Ctrl++')).toBe(true)
    expect(matchesKeyCombo({ key: ' ' }, ' ')).toBe(true)

    const badHandler = vi.fn()
    engine.register({ id: 'bad', combo: 'Ctrl+', handler: badHandler })
    expect(engine.list().map((s) => s.id)).not.toContain('bad')
    expect(engine.dispatch({ key: '', ctrlKey: true })).toBe(false)
    expect(badHandler).not.toHaveBeenCalled()
  })
})
