// @vitest-environment jsdom
import { defineComponent, effectScope, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createZIndexManager } from '../src/engine/zIndex'
import {
  createLayerManager,
  providePXLayerManager,
  useLayer,
  usePXLayerManager,
} from '../src/engine/layers'

describe('createLayerManager', () => {
  it('orders layers by zIndex and order, tracks top/topModal, brings to front, and emits onChange', () => {
    const onChange = vi.fn()
    const mgr = createLayerManager({ onChange })

    const dd = mgr.register({ id: 'dd', level: 'dropdown' })
    const m1 = mgr.register({ id: 'm1', level: 'modal', modal: true })
    const m2 = mgr.register({ id: 'm2', level: 'modal', modal: true })
    const tip = mgr.register({ id: 'tip', level: 'tooltip' })

    expect(dd.zIndex).toBe(1000)
    expect(m1.zIndex).toBe(1300)
    expect(m2.zIndex).toBe(1301)
    expect(tip.zIndex).toBe(1500)
    expect(mgr.layers.value.map((l) => l.id)).toEqual(['dd', 'm1', 'm2', 'tip'])
    expect(mgr.top.value?.id).toBe('tip')
    expect(mgr.topModal.value?.id).toBe('m2')
    expect(mgr.isTop('tip')).toBe(true)
    expect(mgr.isTopModal('m2')).toBe(true)
    expect(onChange).toHaveBeenCalledTimes(4)

    // Bring m1 to front within modal level
    expect(mgr.bringToFront('m1')?.zIndex).toBe(1302)
    expect(mgr.topModal.value?.id).toBe('m1')
    expect(mgr.top.value?.id).toBe('tip')

    // Idempotent register updates existing entry instead of duplicating
    const same = mgr.register({ id: 'm1', level: 'modal', modal: false })
    expect(same.id).toBe('m1')
    expect(mgr.layers.value.filter((l) => l.id === 'm1')).toHaveLength(1)
    expect(mgr.topModal.value?.id).toBe('m2')
  })

  it('prevents self-references and parentId cycles and reparents children on unregister', () => {
    const mgr = createLayerManager()
    mgr.register({ id: 'root', level: 'overlay' })
    mgr.register({ id: 'child', level: 'modal', parentId: 'root', modal: true })
    mgr.register({
      id: 'grand',
      level: 'popover',
      parentId: 'child',
    })

    // Self-reference, 3-node cycle, and cycle preserving non-null parentId
    expect(mgr.update('root', { parentId: 'root' })?.parentId).toBeNull()
    expect(mgr.update('root', { parentId: 'grand' })?.parentId).toBeNull()
    expect(mgr.update('child', { parentId: 'grand' })?.parentId).toBe('root')
    expect(mgr.getDescendants('root').map((l) => l.id)).toEqual([
      'child',
      'grand',
    ])

    // Forward-referenced cycle via register() is rejected
    const fwd = createLayerManager()
    fwd.register({ id: 'a', level: 'overlay', parentId: 'b' })
    fwd.register({ id: 'b', level: 'modal', parentId: 'a' })
    expect(fwd.get('b')?.parentId).toBeNull()

    // Unregistering child reparents grand to root (no dangling parentId)
    expect(mgr.unregister('child')).toBe(true)
    expect(mgr.get('grand')?.parentId).toBe('root')
    expect(mgr.getDescendants('root').map((l) => l.id)).toEqual(['grand'])

    // Unregistering missing returns false
    expect(mgr.unregister('missing')).toBe(false)
  })

  it('clear() only releases IDs owned by the manager when sharing an external zIndex manager', () => {
    const shared = createZIndexManager()
    const a = createLayerManager({ zIndex: shared })
    const b = createLayerManager({ zIndex: shared })

    a.register({ id: 'a1', level: 'modal' })
    b.register({ id: 'b1', level: 'modal' })
    a.clear()

    expect(a.layers.value).toEqual([])
    expect(shared.get('a1')).toBeUndefined()
    expect(shared.get('b1')).toBe(1301)
    expect(b.layers.value.map((l) => l.id)).toEqual(['b1'])
  })
})

describe('providePXLayerManager / useLayer', () => {
  it('supports provide/inject and reactive active/level changes with cleanup on stop', async () => {
    const custom = createLayerManager()
    const active = ref(false)
    const level = ref<'dropdown' | 'modal'>('dropdown')
    const el = document.createElement('div')
    let layer!: ReturnType<typeof useLayer>
    let injected!: ReturnType<typeof usePXLayerManager>

    const Child = defineComponent({
      setup() {
        injected = usePXLayerManager()
        layer = useLayer(() => el, {
          id: 'dyn-layer',
          active,
          level,
          modal: () => level.value === 'modal',
        })
        return () => h('div')
      },
    })
    const Parent = defineComponent({
      setup() {
        providePXLayerManager(custom)
        return () => h(Child)
      },
    })

    const wrapper = mount(Parent)
    expect(injected).toBe(custom)
    expect(custom.layers.value).toEqual([])
    expect(layer.style.value).toEqual({})

    active.value = true
    await nextTick()
    expect(layer.zIndex.value).toBe(1000)
    expect(layer.style.value).toEqual({ zIndex: '1000' })
    expect(layer.isTop.value).toBe(true)
    expect(layer.record.value?.element).toBe(el)

    level.value = 'modal'
    await nextTick()
    expect(layer.zIndex.value).toBe(1300)
    expect(layer.isTopModal.value).toBe(true)

    layer.bringToFront()
    wrapper.unmount()
    expect(custom.layers.value).toEqual([])
    expect(layer.record.value).toBeNull()
  })

  it('re-registers after external clear/unregister, tracks reactive parentId, and stops directly', async () => {
    const custom = createLayerManager()
    const parentId = ref<string | null>('p1')
    const level = ref<'dropdown' | 'modal'>('dropdown')
    const scope = effectScope()
    const layer = scope.run(() =>
      useLayer(null, { id: 'resilient', level, parentId, manager: custom }),
    )!

    expect(custom.get('resilient')?.parentId).toBe('p1')
    parentId.value = 'p2'
    await nextTick()
    expect(custom.get('resilient')?.parentId).toBe('p2')

    custom.clear()
    expect(custom.get('resilient')).toBeUndefined()
    level.value = 'modal'
    await nextTick()
    expect(custom.get('resilient')?.level).toBe('modal')

    layer.stop()
    expect(custom.layers.value).toEqual([])
    scope.stop()
  })

  it('cleans up when effectScope stops', () => {
    const custom = createLayerManager()
    const scope = effectScope()
    const layer = scope.run(() =>
      useLayer(null, { id: 'scoped', level: 'toast', manager: custom }),
    )!
    expect(custom.top.value?.id).toBe('scoped')
    expect(layer.zIndex.value).toBe(1600)
    scope.stop()
    expect(custom.layers.value).toEqual([])
  })
})
