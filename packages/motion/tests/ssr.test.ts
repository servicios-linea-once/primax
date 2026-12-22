import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, test } from 'vitest'
import { createMotionPlugin } from '../src/vue.js'

test('server rendering never subscribes to browser preferences', async () => {
  const app = createSSRApp({ render: () => h('span', 'Motion') })
  app.use(
    createMotionPlugin({
      fade: () => [],
      scale: () => [],
      observeReduced() {
        throw Error('DOM accessed on server')
      },
    }),
  )
  expect(await renderToString(app)).toBe('<span>Motion</span>')
})
