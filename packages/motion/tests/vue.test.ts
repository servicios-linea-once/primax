// @vitest-environment jsdom
import { createApp, createSSRApp, h, inject, nextTick } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, test, vi } from 'vitest'
import { createMotionPlugin, motionKey } from '../src/vue.js'

const frames = () => [{ opacity: 0 }, { opacity: 1 }]
test('hydrates without changing markup and disposes media subscription', async () => {
  const stop = vi.fn()
  const install = createMotionPlugin({
    fade: frames,
    scale: frames,
    observeReduced: () => stop,
  })
  const root = {
    setup() {
      const service = inject(motionKey)
      return () => h('div', service ? 'ready' : 'missing')
    },
  }
  const host = document.createElement('section')
  host.innerHTML = await renderToString(createSSRApp(root).use(install))
  const first = host.firstChild
  const client = createSSRApp(root).use(install)
  client.mount(host)
  await nextTick()
  expect(host.firstChild).toBe(first)
  expect(host.textContent).toBe('ready')
  client.unmount()
  expect(stop).toHaveBeenCalledOnce()
})
test('live reduction completes running and future transitions synchronously', () => {
  const done = vi.fn()
  let reduce!: (v: boolean) => void
  const plugin = createMotionPlugin({
    fade: frames,
    scale: frames,
    observeReduced: (notify) => {
      reduce = notify
      return () => {}
    },
  })
  const host = document.createElement('section')
  const app = createSSRApp({
    setup() {
      const service = inject(motionKey)!
      service.run(host, 'fade', true, done)
      expect(done).not.toHaveBeenCalled()
      reduce(true)
      expect(done).toHaveBeenCalledOnce()
      service.run(host, 'fade', false, done)
      expect(done).toHaveBeenCalledTimes(2)
      return () => h('span')
    },
  }).use(plugin)
  host.innerHTML = '<span></span>'
  app.mount(host)
  app.unmount()
})

test('neither the OS nor the application can override the other reduction request', () => {
  let system!: (value: boolean) => void
  const done = vi.fn()
  const app = createSSRApp({ render: () => h('div') })
  app.use(
    createMotionPlugin({
      fade: frames,
      scale: frames,
      observeReduced(notify) {
        system = notify
        notify(true)
        return () => {}
      },
    }),
  )
  const service = app.runWithContext(() => inject(motionKey)!)
  const el = document.createElement('div')
  service.setReduced(false)
  service.run(el, 'fade', true, done)
  expect(done).toHaveBeenCalledOnce()
  service.setReduced(true)
  system(false)
  service.run(el, 'fade', true, done)
  expect(done).toHaveBeenCalledTimes(2)
  service.setReduced(false)
  const handle = service.run(el, 'fade', true, done)
  expect(done).toHaveBeenCalledTimes(2)
  handle.cancel()
})

test('default systemPreference observes matchMedia changes and removes listener on unmount', () => {
  const original = window.matchMedia
  let listener: (() => void) | undefined
  const removeEventListener = vi.fn()
  const media = {
    matches: false,
    addEventListener: vi.fn((_event: string, cb: () => void) => {
      listener = cb
    }),
    removeEventListener,
  }
  window.matchMedia = vi.fn(() => media as unknown as MediaQueryList)
  try {
    const done = vi.fn()
    const host = document.createElement('div')
    const app = createApp({ render: () => h('div') })
    app.use(createMotionPlugin({ fade: frames, scale: frames }))
    app.mount(host)
    const service = app.runWithContext(() => inject(motionKey)!)
    const el = document.createElement('div')
    service.run(el, 'fade', true, done)
    expect(done).not.toHaveBeenCalled()
    media.matches = true
    listener?.()
    expect(done).toHaveBeenCalledOnce()
    app.unmount()
    expect(removeEventListener).toHaveBeenCalledWith('change', listener)
  } finally {
    window.matchMedia = original
  }
})

test('default systemPreference handles environments without matchMedia', () => {
  const original = window.matchMedia
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: undefined,
  })
  try {
    const host = document.createElement('div')
    const app = createApp({ render: () => h('div') })
    app.use(createMotionPlugin({ fade: frames, scale: frames }))
    app.mount(host)
    const service = app.runWithContext(() => inject(motionKey)!)
    expect(service).toBeDefined()
    app.unmount()
  } finally {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: original,
    })
  }
})

test('dialog effect merges fade and scale keyframes and motionHooks drives enter/leave/cancel', async () => {
  const { motionHooks } = await import('../src/vue.js')
  const fade = (enter: boolean) =>
    enter ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }]
  const scale = (enter: boolean) =>
    enter
      ? [{ transform: 'scale(0.98)' }, { transform: 'scale(1)' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(0.98)' }]
  const host = document.createElement('div')
  const app = createApp({ render: () => h('div') })
  app.use(
    createMotionPlugin({
      fade,
      scale,
      observeReduced: () => () => {},
    }),
  )
  app.mount(host)
  const service = app.runWithContext(() => inject(motionKey)!)
  const hooks = motionHooks(service, 'dialog')
  const el = document.createElement('div')
  const doneEnter = vi.fn()
  const doneLeave = vi.fn()
  hooks.onEnter(el, doneEnter)
  expect(el.style.opacity).toBe('1')
  expect(el.style.transform).toBe('scale(1)')
  hooks.onEnterCancelled(el)
  expect(doneEnter).toHaveBeenCalledOnce()
  hooks.onLeave(el, doneLeave)
  expect(el.style.opacity).toBe('0')
  expect(el.style.transform).toBe('scale(0.98)')
  hooks.onLeaveCancelled(el)
  expect(doneLeave).toHaveBeenCalledOnce()
  const doneUnmount = vi.fn()
  service.run(el, 'scale', true, doneUnmount)
  app.unmount()
  expect(doneUnmount).toHaveBeenCalledOnce()
})
