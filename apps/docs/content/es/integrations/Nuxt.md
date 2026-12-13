# Integrar PrimaxUI en Nuxt 4

En un proyecto Nuxt 4 que ya disponga del tarball de UI instalado, configura la hoja de estilos global. Los componentes se importan explícitamente desde el paquete UI.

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

Para activar Motion, instala también sus tarballs y registra este plugin opcional en `app/plugins/primax-motion.client.ts`. Los componentes conservan su HTML inicial durante SSR. Usa la misma configuración inicial de apertura, datos y tema durante SSR e hidratación.

```ts
import { observeReduced } from '@primaxui/ui'
import { createMotionPlugin } from '@primaxui/motion/vue'
import { fade, scale } from '@primaxui/motion-presets'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createMotionPlugin({ fade, scale, observeReduced }))
})
```

Los componentes y la hidratación se verificaron con Vue. La ejecución de Nuxt y Nitro con esta receta está pendiente.

[Nuxt plugins](https://nuxt.com/docs/4.x/directory-structure/app/plugins) · [Nuxt CSS](https://nuxt.com/docs/4.x/getting-started/styling)
