import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
        headless: 'src/headless/index.ts',
        focus: 'src/focus/index.ts',
        layers: 'src/layers/index.ts',
        state: 'src/state/index.ts',
        a11y: 'src/a11y/index.ts',
        events: 'src/events/index.ts',
        interactions: 'src/interactions/index.ts',
        engine: 'src/engine/index.ts',
        core: 'src/core/index.ts',
        data: 'src/data/index.ts',
        utils: 'src/utils/index.ts',
        runtime: 'src/runtime/index.ts',
        icons: 'src/icons/index.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
      cssFileName: 'style',
    },
    rollupOptions: {
      external: ['vue'],
    },
  },
})
