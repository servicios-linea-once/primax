# Integrate PrimaxUI with Nuxt 4

In a Nuxt 4 project with the UI tarball installed, configure the global stylesheet. Import the components explicitly from the UI package.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@primaxui/ui/style.css'],
})
```

```vue
<script setup lang="ts">
import { PXButton } from '@primaxui/ui'
</script>

<template>
  <PXButton href="#contenido">PrimaxUI</PXButton>
  <main id="contenido">PrimaxUI</main>
</template>
```

To enable Motion, install its tarballs too and register this optional plugin in `app/plugins/primax-motion.client.ts`. The components keep their initial markup during SSR. Keep the initial dialog state, data, and theme consistent between SSR and hydration.

```ts
import { observeReduced } from '@primaxui/ui'
import { createMotionPlugin } from '@primaxui/motion/vue'
import { fade, scale } from '@primaxui/motion-presets'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createMotionPlugin({ fade, scale, observeReduced }))
})
```

The components and hydration were tested with Vue. Running this recipe with Nuxt and Nitro is pending.

[Nuxt plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins) · [Nuxt CSS](https://nuxt.com/docs/4.x/getting-started/styling)
