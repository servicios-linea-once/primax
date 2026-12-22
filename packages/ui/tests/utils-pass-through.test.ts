// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  mergePassThrough,
  resolvePassThrough,
  resolvePassThroughSlots,
} from '../src/utils/passThroughEngine'

describe('passThroughEngine', () => {
  it('blocks dangerous attributes, string handlers, unsafe URLs, reserved keys, and prototype keys', () => {
    const input = JSON.parse(
      '{"id":"ok","__proto__":{"polluted":"yes"},"innerHTML":"<b>x</b>","outerHTML":"x","srcdoc":"x","formaction":"https://evil.test","onClick":"alert(1)","href":"javascript:alert(1)","src":"data:text/html,<script>","action":"vbscript:msgbox(1)","data-reserved":"no"}',
    ) as Record<string, unknown>

    const clean = resolvePassThrough(input, ['data-reserved'])
    expect(clean).toEqual({ id: 'ok' })
    expect(Object.hasOwn(clean, '__proto__')).toBe(false)
    expect(({} as { polluted?: string }).polluted).toBeUndefined()

    const safeUrls = resolvePassThrough({
      href: '/inicio',
      src: 'https://cdn.example.com/logo.png',
      action: 'mailto:soporte@example.com',
    })
    expect(safeUrls).toEqual({
      href: '/inicio',
      src: 'https://cdn.example.com/logo.png',
      action: 'mailto:soporte@example.com',
    })
  })

  it('merges class, style (string/object), chains function event handlers, and resolves slots', () => {
    const calls: string[] = []
    const h1 = vi.fn(() => calls.push('h1'))
    const h2 = vi.fn(() => calls.push('h2'))

    const merged = mergePassThrough(
      {
        class: 'base',
        style: 'color: red; padding: 4px',
        onClick: h1,
        'data-a': '1',
      },
      {
        class: ['extra', null],
        style: { color: 'blue', margin: '2px' },
        onClick: h2,
        innerHTML: '<script>',
        href: 'javascript:void(0)',
      },
    )

    expect(merged.class).toBe('base extra')
    expect(merged.style).toEqual({
      color: 'blue',
      padding: '4px',
      margin: '2px',
    })
    expect(merged.innerHTML).toBeUndefined()
    expect(merged.href).toBeUndefined()
    expect(typeof merged.onClick).toBe('function')
    ;(merged.onClick as () => void)()
    expect(calls).toEqual(['h1', 'h2'])

    const slots = resolvePassThroughSlots(
      { root: { class: 'r-base', 'data-x': '1' } },
      { root: { class: 'r-ext', 'data-x': '2', onClick: 'bad()' } },
      { root: ['data-x'] },
    )
    expect(slots.root).toEqual({ class: 'r-base r-ext' })
  })

  it('ignores Object.prototype keys when looking up reservedMap in resolvePassThroughSlots', () => {
    const slots = resolvePassThroughSlots(
      { toString: { id: 'ok', innerHTML: '<b>x</b>' } },
      undefined,
      {},
    )
    expect(slots.toString).toEqual({ id: 'ok' })
  })
})
