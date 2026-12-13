# PrimaxUI

Biblioteca de componentes Vue 3. El playground consume los artefactos compilados del paquete `@primaxui/ui`, incluidos sus tipos y su CSS.

## Desarrollo

Usa Node 22.12+ dentro de la línea 22 o Node 24+ y la versión de pnpm indicada en `package.json`.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

`pnpm dev` compila la biblioteca y después abre el servidor de Vite. Para aplicar cambios en la biblioteca durante la sesión, ejecuta `pnpm --filter @primaxui/ui build` en otra terminal.

```sh
pnpm typecheck
pnpm test
pnpm build
```

## Paquetes del workspace

pnpm reconoce cinco proyectos contando la raíz. `apps/playground` consume `@primaxui/ui`, `@primaxui/motion` y `@primaxui/motion-presets` con enlaces `workspace:*`. Consulta el grafo local con `pnpm -r list --depth -1`. El lockfile fija las resoluciones de los paquetes externos. La instalación de CI usa `--ignore-scripts` y se configuró `allowBuilds.esbuild: false`; las pruebas con instalación limpia siguen siendo el control para cada plataforma.

## Windows, Linux y macOS

La matriz de CI usa Node 24 en Windows, Ubuntu y macOS. Instala todas las dependencias desde el lockfile y ejecuta la compilación y las pruebas en cada plataforma. Cada entorno necesita acceso al registro de npm y a la descarga del navegador de Playwright.

En Ubuntu, usa `pnpm --filter @primaxui/playground exec playwright-core install --with-deps chromium` para incluir las bibliotecas del sistema. En Windows y macOS usa el comando de instalación de Chromium que sigue.

## Importaciones públicas

Los componentes Vue conservan los nombres `PXButton`, `PXDialog`, `PXInput` y `PXTable`. Sus clases propias usan el prefijo `px-`. Usa las entradas declaradas en los manifiestos para consumirlos.

| Paquete | Entradas al consumidor |
| --- | --- |
| `@primaxui/ui` | Raíz para componentes y tipos. `/style.css` para la hoja compilada. |
| `@primaxui/motion` | Raíz del motor y `/vue` para el plugin Vue. |
| `@primaxui/motion-presets` | Raíz de recetas y perfiles. También `/fade`, `/scale` y `/profiles`. |

Las rutas de implementación dentro de `dist` y `src` se mantienen fuera del contrato.

## Integración con Vite

En una aplicación Vue 3 configura Vite con `@vitejs/plugin-vue`. Importa los componentes desde `@primaxui/ui` y la hoja de estilos una vez desde `@primaxui/ui/style.css`. El [consumidor mínimo](apps/playground/fixtures/ui-only) sirve como ejemplo con el paquete empaquetado.

El playground usa `base: './'` para servir el mismo build desde la raíz o desde un subdirectorio con barra final, como `/demos/primax/`. Configura el servidor estático para servir el index del subdirectorio. Las rutas de CSS, JavaScript y los módulos de Motion se cargan desde esa ubicación. Vite también admite fijar una ruta base explícita cuando el destino del despliegue es conocido.

## CSS de PrimaxUI

La biblioteca compila Tailwind CSS 4 durante su build. El consumidor importa `@primaxui/ui/style.css` como CSS estático. La detección de clases se limita a los componentes de UI y la hoja omite Preflight para conservar los estilos base del sitio. Mantén las clases de las variantes como cadenas completas para que Tailwind pueda detectarlas.

## Integración con Nuxt

Consulta la [receta para Nuxt 4](apps/docs/content/es/integrations/Nuxt.md) para configurar CSS y el plugin opcional de Motion. El renderizado y la hidratación se verificaron en Vue. La ejecución de Nuxt y Nitro está pendiente.

## Pruebas de navegador

Instala Chromium una vez tras instalar las dependencias. Ejecuta los comandos desde la raíz.

```sh
pnpm --filter @primaxui/playground exec playwright-core install chromium
pnpm test:e2e
```

En PowerShell puedes usar una instalación existente de Chrome en lugar de descargar Chromium.

```powershell
$env:PX_BROWSER_CHANNEL = 'chrome'
pnpm test:e2e
```

La [suite de navegador](apps/playground/tests/playground.test.mjs) utiliza el build de producción a 375 y 1280 px. Playwright sirve los archivos de `dist` desde el disco. Comprueba el formulario, la navegación por teclado, el foco del diálogo, la tabla, el contraste de los tokens, la densidad y el movimiento reducido. La [integración continua](.github/workflows/ci.yml) ejecuta las pruebas unitarias, la compilación con verificación de tipos y estos recorridos en Chromium en cada push o pull request. También admite ejecución manual.

## Tema y densidad

Activa las opciones **Compacto** y **Tema oscuro** en el playground para probarlas por separado o juntas. En una aplicación puedes configurarlas sobre un contenedor.

```vue
<template>
  <section data-px-theme="dark" data-px-density="compact" style="--px-button-radius: 1rem">
    <PXButton>Guardar</PXButton>
  </section>
</template>
```

| Alcance | Valores disponibles |
| --- | --- |
| Tema | `light` y `dark`. El tema inicial de la biblioteca es claro. El playground usa la preferencia del sistema al iniciar. |
| Densidad | `default` y `compact`. Cambia las alturas de controles y el espaciado del diálogo y la tabla. |
| Colores semánticos | `--px-primary`, `--px-neutral`, `--px-secondary`, `--px-success`, `--px-info`, `--px-warning` y `--px-error`. |
| Ajustes de componente | `--px-button-radius`, `--px-input-radius`, `--px-input-height`, `--px-dialog-radius`, `--px-dialog-padding` y `--px-table-cell-padding`. |

Cada ajuste de componente tiene prioridad sobre el valor compartido de tamaño o radio. Define el ajuste en el propio componente o en el contenedor más cercano que deba heredarlo. Los colores y la densidad se pueden restablecer en una sección anidada con sus respectivos atributos.

## PXButton

```vue
<script setup lang="ts">
import { PXButton } from '@primaxui/ui'
import '@primaxui/ui/style.css'
</script>

<template>
  <PXButton type="submit">Guardar</PXButton>
</template>
```

- `type` admite `button` (por defecto), `submit` y `reset`.
- `variant` admite `solid` (por defecto), `outline`, `soft`, `subtle`, `ghost`, `link` y `gradient`.
- `color` admite `primary`, `neutral`, `secondary`, `success`, `info`, `warning` y `error`. La variante outline conserva el borde neutro cuando se omite el color.
- Con `href` se renderiza un enlace nativo. La variante `link` también puede utilizarse para acciones sin destino.
- `size` admite `sm`, `md` (por defecto) y `lg`.
- `disabled` y `loading` impiden la activación. Durante la carga se mantiene el texto del slot y se indica el estado con `aria-busy`.
- El slot por defecto contiene la etiqueta. El botón transmite sus atributos y eventos DOM habituales.
- Para activar el tema oscuro, coloca `data-px-theme="dark"` en un ancestro.

Consulta la API y los ejemplos de PXButton en [español](apps/docs/content/es/components/Button.md) o [inglés](apps/docs/content/en/components/Button.md). En el playground, elige un color y una variante para actualizar el ejemplo, el contador y los estados de carga y deshabilitado.

## PXInput

El campo de texto requiere una etiqueta y un modelo de tipo string. La aplicación controla el mensaje de validación. Al eliminar el error, el campo conserva las referencias externas de `aria-describedby`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { PXInput } from '@primaxui/ui'
import '@primaxui/ui/style.css'

const nombre = ref('')
</script>

<template>
  <PXInput v-model="nombre" label="Nombre" :error="nombre.length > 60 ? 'Máximo 60 caracteres' : ''" />
</template>
```

## PXDialog y PXTable

El diálogo usa el elemento nativo `dialog`. Recibe un título obligatorio y un booleano por `v-model`. El slot principal contiene el mensaje y `actions` añade acciones junto al botón Cerrar. Escape solicita el cierre nativo.

La tabla recibe `caption`, `columns` con clave y etiqueta, `rows` y `row-key` con el nombre del campo único de cada fila. El slot `cell` recibe `row`, `column` y `value`. Usa `empty-text` para personalizar el mensaje inicial.

Para probar la selección entre páginas, pulsa **Añadir 7 ejemplos**. Marca la casilla del encabezado y comprueba que el contador indica siete seleccionados aunque solo veas cinco. Cambia de página, desmarca una fila y ordena por Nombre. El menú Vista permite simular carga y error.

Consulta la API de PXTable en [español](apps/docs/content/es/components/Table.md) o [inglés](apps/docs/content/en/components/Table.md).

En el [playground](apps/playground/src/App.vue), escribe un nombre y pulsa Revisar. Cierra el diálogo para corregirlo o elige Agregar para insertar una fila. Los registros se guardan en memoria hasta recargar la página.

El [plan de desarrollo](PLAN_DESARROLLO.md) define los siguientes hitos.
