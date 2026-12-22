import { observeReduced } from '@primaxui/ui'
import '@primaxui/ui/style.css'
import { createApp } from 'vue'
import App from './App.vue'

async function start() {
  const app = createApp(App)
  const mode = new URLSearchParams(location.search).get('motion')
  if (mode === 'smooth' || mode === 'none') {
    const [{ createMotionPlugin }, { fade, scale }] = await Promise.all([
      import('@primaxui/motion/vue'),
      import('@primaxui/motion-presets'),
    ])
    app.use(
      createMotionPlugin({
        fade,
        scale,
        observeReduced,
        global: { profile: mode },
      }),
    )
  }
  app.mount('#app')
}

void start()
