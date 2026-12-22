// @vitest-environment jsdom
import { createSSRApp, h, inject, nextTick } from 'vue'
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
