import { describe, expect, it } from 'vitest'
import {
  DEFAULT_Z_INDEX_BASE,
  createZIndexManager,
  type PXLayerLevel,
} from '../src/engine/zIndex'

describe('createZIndexManager', () => {
  it('allocates across the 8 semantic scales and keeps allocate idempotent per id', () => {
    const mgr = createZIndexManager()
    const expected: Record<PXLayerLevel, number> = {
      base: 0,
      dropdown: 1000,
      sticky: 1100,
      overlay: 1200,
      modal: 1300,
      popover: 1400,
      tooltip: 1500,
      toast: 1600,
    }
    expect(DEFAULT_Z_INDEX_BASE).toEqual(expected)
    for (const [level, base] of Object.entries(expected) as Array<
      [PXLayerLevel, number]
    >) {
      expect(mgr.allocate(`layer-${level}`, level)).toBe(base)
      expect(mgr.getBase(level)).toBe(base)
    }
    expect(mgr.allocate('layer-modal', 'modal')).toBe(1300)
    expect(mgr.allocate('modal-2', 'modal')).toBe(1301)
    expect(mgr.get('modal-2')).toBe(1301)
    expect(mgr.getLevel('modal-2')).toBe('modal')
    expect(mgr.list('modal').map((e) => e.id)).toEqual([
      'layer-modal',
      'modal-2',
    ])
  })

  it('reallocates cleanly when changing level, brings to front, compacts after release, and resets', () => {
    const mgr = createZIndexManager({ step: 10 })
    const a = mgr.allocate('a', 'modal')
    const b = mgr.allocate('b', 'modal')
    expect([a, b]).toEqual([1300, 1310])

    // Reallocating to another level releases the old slot
    const moved = mgr.allocate('a', 'popover')
    expect(moved).toBe(1400)
    expect(mgr.getLevel('a')).toBe('popover')
    expect(mgr.list('modal').map((e) => e.id)).toEqual(['b'])

    // Bring to front advances relative to max active in same level
    const c = mgr.allocate('c', 'modal')
    expect(c).toBe(1320)
    expect(mgr.bringToFront('b')).toBe(1330)
    expect(mgr.bringToFront('b')).toBe(1330) // already highest in level
    expect(mgr.bringToFront('missing')).toBeUndefined()

    // Compact reuse after releasing all entries in a level
    mgr.release('b')
    mgr.release('c')
    expect(mgr.allocate('d', 'modal')).toBe(1300)

    // Empty / whitespace id returns 0 without registering
    expect(mgr.allocate('   ', 'toast')).toBe(0)
    expect(mgr.get('')).toBeUndefined()
    expect(mgr.list('toast')).toEqual([])

    mgr.reset()
    expect(mgr.list()).toEqual([])
    expect(mgr.allocate('fresh', 'popover')).toBe(1400)
  })

  it('sanitizes invalid bases and steps and reports collisions', () => {
    const mgr = createZIndexManager({
      base: {
        modal: 500,
        popover: 500,
        dropdown: -10,
        tooltip: Number.NaN,
      },
      step: 0,
    })
    expect(mgr.getBase('dropdown')).toBe(1000)
    expect(mgr.getBase('tooltip')).toBe(1500)
    expect(mgr.allocate('m1', 'modal')).toBe(500)
    expect(mgr.allocate('m2', 'modal')).toBe(501) // step fallback 1
    expect(mgr.allocate('p1', 'popover')).toBe(500)
    expect(mgr.findCollisions()).toEqual([{ value: 500, ids: ['m1', 'p1'] }])
    expect(mgr.getBase('toString' as PXLayerLevel)).toBe(0)
    expect(mgr.allocate('proto', 'constructor' as PXLayerLevel)).toBe(0)
    expect(mgr.getLevel('proto')).toBe('base')
  })
})
