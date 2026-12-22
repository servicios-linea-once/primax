// @vitest-environment node
import { effectScope } from 'vue'
import { describe, expect, it } from 'vitest'
import {
  ariaHideOutside,
  checkA11yBasics,
  createZIndexManager,
  getDefaultLayerManager,
  useA11yEngine,
  useLayer,
} from '../src/engine'

describe('@primaxui/ui/engine SSR safety', () => {
  it('runs safely in Node without mutating the global layer manager singleton', () => {
    const z = createZIndexManager()
    expect(z.allocate('ssr-modal', 'modal')).toBe(1300)

    const before = getDefaultLayerManager().layers.value.length
    const scope = effectScope()
    const layer = scope.run(() => useLayer(null, { level: 'modal' }))!
    expect(layer.zIndex.value).toBe(1300)
    expect(layer.style.value).toEqual({ zIndex: '1300' })
    expect(layer.isTop.value).toBe(false)
    expect(layer.isTopModal.value).toBe(false)
    expect(layer.record.value).toBeNull()
    expect(getDefaultLayerManager().layers.value.length).toBe(before)
    scope.stop()
  })

  it('returns safe no-ops for ariaHideOutside, checkA11yBasics, and useA11yEngine in Node', () => {
    const restore = ariaHideOutside([])
    expect(() => restore()).not.toThrow()
    expect(checkA11yBasics()).toEqual([])

    const scope = effectScope()
    const engine = scope.run(() => useA11yEngine())!
    expect(engine.modality.value).toBe('pointer')
    expect(engine.announce('hola')).toBe(false)
    expect(engine.audit()).toEqual([])
    const r = engine.hideOutside([])
    expect(() => r()).not.toThrow()
    scope.stop()
  })
})
