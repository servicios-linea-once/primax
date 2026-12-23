// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { renderToString } from '@vue/server-renderer'
import { createSSRApp, h } from 'vue'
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
