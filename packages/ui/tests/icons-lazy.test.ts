// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { renderToString } from '@vue/server-renderer'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { expect, it, vi } from 'vitest'
import type { PXIconDefinition } from '../src/icons/contracts'
import { PXIconProvider } from '../src/icons/provider'
import { createIconRegistry } from '../src/icons/registry'
import { PXIcon } from '../src/icons/renderer'

const fallback: PXIconDefinition = { format: 'svg', body: '<circle r="3"/>' }
const star: PXIconDefinition = {
  format: 'svg',
  body: '<path d="M1 1" onclick="bad"/><script>bad</script>',
}

function pendingIcon() {
  let resolve!: (value: PXIconDefinition | null) => void
  let reject!: (reason: Error) => void
  const promise = new Promise<PXIconDefinition | null>((ok, fail) => {
    resolve = ok
    reject = fail
  })
  return { promise, resolve, reject }
}

it('hydrates the synchronous fallback and only then loads a safe, accessible SVG', async () => {
  const task = pendingIcon()
  const load = vi.fn(() => task.promise)
  const app = () =>
    createSSRApp({
      render: () =>
        h(
          PXIconProvider,
          { initialAdapters: [{ name: 'async', load }], config: { fallback } },
          {
            default: () =>
              h(PXIcon, {
                name: 'demo:star',
                lazy: true,
                label: 'Favorite',
                size: 28,
              }),
          },
        ),
    })
  const host = mount({ render: () => h('div') })
  const client = app()
  const warn = vi.fn()
  client.config.warnHandler = warn
  try {
    host.element.insertAdjacentHTML('afterbegin', await renderToString(app()))
    const before = host.get('circle').element
    expect(load).not.toHaveBeenCalled()
    client.mount(host.element)
    expect(host.get('circle').element).toBe(before)
    expect(warn).not.toHaveBeenCalled()
    expect(load).toHaveBeenCalledOnce()
    task.resolve(star)
    await flushPromises()
    expect(host.find('circle').exists()).toBe(false)
    expect(host.get('path').attributes('d')).toBe('M1 1')
    expect(host.get('svg').attributes()).toMatchObject({
      'aria-label': 'Favorite',
      width: '28',
      height: '28',
    })
    expect(host.html()).not.toMatch(/onclick|script|lazy/)
  } finally {
    client.unmount()
    host.unmount()
  }
})

it('leaves a missing icon empty until a lazy adapter resolves it', async () => {
  const task = pendingIcon()
  const load = vi.fn(() => task.promise)
  const wrapper = mount(PXIconProvider, {
    props: { initialAdapters: [{ name: 'async', load }] },
    slots: { default: () => h(PXIcon, { name: 'star', lazy: true }) },
  })
  expect(wrapper.find('svg').exists()).toBe(false)
  expect(load).toHaveBeenCalledOnce()
  task.resolve(star)
  await flushPromises()
  expect(wrapper.find('path').exists()).toBe(true)
  wrapper.unmount()
})

it('skips loads for default, disabled, invalid, inline, registered and synchronous icons', async () => {
  const load = vi.fn(async () => star)
  const registry = createIconRegistry()
  registry.register('registered', fallback)
  const wrapper = mount(PXIconProvider, {
    props: {
      registry,
      initialAdapters: [
        {
          name: 'test',
          load,
          resolve: (r) => (r.name === 'sync' ? fallback : null),
        },
      ],
    },
    slots: {
      default: () => [
        h(PXIcon, { name: 'off' }),
        h(PXIcon, { name: 'off', lazy: false }),
        h(PXIcon, { name: 'constructor', lazy: true }),
        h(PXIcon, { name: fallback, lazy: true }),
        h(PXIcon, { name: 'registered', lazy: true }),
        h(PXIcon, { name: 'sync', lazy: true }),
      ],
    },
  })
  await flushPromises()
  expect(wrapper.findAll('circle')).toHaveLength(3)
  expect(load).not.toHaveBeenCalled()
  wrapper.unmount()
})

const square: PXIconDefinition = { format: 'svg', body: '<rect width="4"/>' }

it('ignores a late response after switching names and clears stale results', async () => {
  const a = pendingIcon()
  const b = pendingIcon()
  const name = ref('a')
  const load = vi.fn(({ name }: { name: string }) =>
    name === 'a' ? a.promise : b.promise,
  )
  const wrapper = mount(PXIconProvider, {
    props: { initialAdapters: [{ name: 'async', load }] },
    slots: {
      default: () => h(PXIcon, { name: name.value, lazy: true, fallback }),
    },
  })
  name.value = 'b'
  await nextTick()
  expect(load).toHaveBeenCalledTimes(2)
  b.resolve(star)
  await flushPromises()
  expect(wrapper.find('path').exists()).toBe(true)
  a.resolve(square)
  await flushPromises()
  expect(wrapper.find('path').exists()).toBe(true)
  name.value = 'c'
  await nextTick()
  expect(wrapper.find('circle').exists()).toBe(true)
  wrapper.unmount()
})

it('observes opt-in changes, ignoring disabled results and reusing cached successes', async () => {
  const task = pendingIcon()
  const lazy = ref(false)
  const load = vi.fn(() => task.promise)
  const wrapper = mount(PXIconProvider, {
    props: { initialAdapters: [{ name: 'async', load }] },
    slots: {
      default: () => h(PXIcon, { name: 'star', lazy: lazy.value, fallback }),
    },
  })
  expect(load).not.toHaveBeenCalled()
  lazy.value = true
  await nextTick()
  expect(load).toHaveBeenCalledOnce()
  lazy.value = false
  await nextTick()
  task.resolve(star)
  await flushPromises()
  expect(wrapper.find('circle').exists()).toBe(true)
  lazy.value = true
  await flushPromises()
  expect(wrapper.find('path').exists()).toBe(true)
  expect(load).toHaveBeenCalledOnce()
  lazy.value = false
  await nextTick()
  expect(wrapper.find('circle').exists()).toBe(true)
  wrapper.unmount()
})

it('shares a rejected request but keeps individual and global fallbacks separate without retrying', async () => {
  const task = pendingIcon()
  const load = vi.fn(() => task.promise)
  const wrapper = mount(PXIconProvider, {
    props: { initialAdapters: [{ name: 'async', load }], config: { fallback } },
    slots: {
      default: () => [
        h(PXIcon, { name: 'star', lazy: true }),
        h(PXIcon, { name: 'px:star', lazy: true, fallback: square }),
        h(PXIcon, { name: 'star', lazy: true, fallback: null }),
      ],
    },
  })
  expect(wrapper.findAll('svg')).toHaveLength(2)
  task.reject(new Error('unavailable'))
  await flushPromises()
  expect(load).toHaveBeenCalledOnce()
  expect(wrapper.findAll('circle')).toHaveLength(1)
  expect(wrapper.findAll('rect')).toHaveLength(1)
  wrapper.unmount()
})

it('keeps the shared request alive when one instance unmounts', async () => {
  const task = pendingIcon()
  const load = vi.fn(() => task.promise)
  const first = ref(true)
  const wrapper = mount(PXIconProvider, {
    props: { initialAdapters: [{ name: 'async', load }] },
    slots: {
      default: () => [
        first.value
          ? h(PXIcon, { key: 'one', name: 'star', lazy: true })
          : null,
        h(PXIcon, { key: 'two', name: 'star', lazy: true, label: 'Second' }),
      ],
    },
  })
  first.value = false
  await nextTick()
  task.resolve(star)
  await flushPromises()
  expect(load).toHaveBeenCalledOnce()
  expect(wrapper.findAll('path')).toHaveLength(1)
  expect(wrapper.get('svg').attributes('aria-label')).toBe('Second')
  wrapper.unmount()
})

it('isolates identical names in different provider contexts', async () => {
  const load = vi.fn().mockResolvedValueOnce(star).mockResolvedValueOnce(square)
  const render = () =>
    h(
      PXIconProvider,
      { initialAdapters: [{ name: 'async', load }] },
      { default: () => h(PXIcon, { name: 'star', lazy: true }) },
    )
  const wrapper = mount({ render: () => h('div', [render(), render()]) })
  await flushPromises()
  expect(load).toHaveBeenCalledTimes(2)
  expect(wrapper.find('path').exists()).toBe(true)
  expect(wrapper.find('rect').exists()).toBe(true)
  wrapper.unmount()
})

it.each([
  { format: 'sprite', href: 'javascript:bad' },
  { format: 'svg', body: '<script>bad</script>' },
] satisfies PXIconDefinition[])(
  'keeps the fallback for an invalid $format and allows a later explicit retry',
  async (invalid) => {
    const lazy = ref(true)
    const load = vi
      .fn()
      .mockResolvedValueOnce(invalid)
      .mockResolvedValueOnce(star)
    const wrapper = mount(PXIconProvider, {
      props: { initialAdapters: [{ name: 'async', load }] },
      slots: {
        default: () => h(PXIcon, { name: 'star', lazy: lazy.value, fallback }),
      },
    })
    try {
      await flushPromises()
      expect(wrapper.find('circle').exists()).toBe(true)
      expect(load).toHaveBeenCalledOnce()
      lazy.value = false
      await nextTick()
      lazy.value = true
      await flushPromises()
      expect(load).toHaveBeenCalledTimes(2)
      expect(wrapper.find('path').exists()).toBe(true)
    } finally {
      wrapper.unmount()
    }
  },
)
