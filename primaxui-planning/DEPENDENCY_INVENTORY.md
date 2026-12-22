# Inventario de dependencias

## Primera entrega Vue y Vite

Versiones observadas el 12 de diciembre de 2026 en los manifiestos instalados de los paquetes directos. La resolución completa se conserva en [pnpm-lock.yaml](../pnpm-lock.yaml).

| Función | Paquetes | Licencia declarada |
| --- | --- | --- |
| Runtime aportado por el consumidor | vue 3.5.47, rango compatible ^3.5.0 | MIT |
| Generación de variantes y estilos | tailwind-variants 3.3.1, tailwindcss 4.3.5, @tailwindcss/vite 4.3.5 | MIT |
| Compilación | vite 7.3.8, @vitejs/plugin-vue 6.1.1, vue-tsc 3.4.1 | MIT |
| Tipos | typescript 5.9.3 | Apache-2.0 |
| Pruebas y SSR | vitest 3.2.7, @vue/test-utils 2.6.0, jsdom 26.1.0, @vue/server-renderer 3.5.47 | MIT |
| Navegador | playwright-core 1.60.0 | Apache-2.0 |

El paquete incluye [avisos de Tailwind CSS y Tailwind Variants](../packages/ui/THIRD_PARTY_NOTICES.md). Playwright Core procede de la instalación local existente y su entrada en el lockfile se preparó manualmente. Falta confirmar la resolución congelada desde el registro, las dependencias transitivas, el SBOM y la disponibilidad de la marca y el nombre npm antes de publicar.


## Auditoría local CFG.002

El [inventario de declaraciones de licencia](DEPENDENCY_LICENSES.json) se actualizó el 22 de diciembre de 2026 tras incorporar las herramientas de calidad, empaquetado (`publint`, `attw`) y actualizar `vitest`, `jsdom` y `playwright-core`: registra **539** paquetes externos del workspace (**422** manifiestos observados localmente y **117** entradas no instaladas en Linux x64, incluidas variantes de plataforma). La distribución de licencias detectada es: `MIT` (349), `ISC` (22), `Apache-2.0` (19), `BSD-2-Clause` (10), `BlueOak-1.0.0` (8), `BSD-3-Clause` (8), `MPL-2.0` (3, **solo desarrollo/build**: `axe-core@4.14.1`, `lightningcss@1.33.0`, `lightningcss-linux-x64-gnu@1.33.0`), `0BSD` (1), `(MIT OR CC0-1.0)` (1), objeto legado `MIT` (`config-chain`, 1) y `UNKNOWN` (117 no instalados localmente).

Herramientas añadidas/actualizadas (versiones exactas): `vitest@4.1.12`, `@vitest/coverage-v8@4.1.12`, `jsdom@31.3.0`, `playwright-core@1.66.1`, `eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.77.0`, `eslint-plugin-vue@10.14.0`, `globals@17.15.1`, `prettier@3.10.3`, `turbo@2.11.17`, `@changesets/cli@3.2.0`, `storybook@11.0.7`, `@storybook/vue3-vite@11.0.7`, `@storybook/addon-a11y@11.0.7`, `publint@0.3.25` y `@arethetypeswrong/cli@0.18.6`.

`pnpm audit --audit-level high` pasó con código 0: **0 críticas, 0 altas, 3 moderadas** (`minimatch`/`glob` vía `@vue/test-utils > js-beautify`).

Se generaron los tres tarballs privados y se verificaron en la prueba SSR aislada con Nuxt `4.7.1`. UI incluye `THIRD_PARTY_NOTICES.md` y declara Vue como peerDependency externa al bundle. Los tres tarballs contienen `LICENSE` MIT y conservan `private: true`.

### Tarballs verificados previamente (12 dic)

- `primaxui-motion-0.0.0.tgz` · SHA-256 `a3b0ee1155db6d0f7b49ff4c003927abe3785389c7f617399a7273ca4b3e0d6b`
- `primaxui-motion-presets-0.0.0.tgz` · SHA-256 `6451927f22820fa36ca98b36c07c977491dcf55d376e84d6d9d16b75aab873d7`
- `primaxui-ui-0.0.0.tgz` · SHA-256 `f94707d608d5cfba3593ac196eac9e77b0a8317fc5f584d00b8654a3c7a42ec7`

## Nombre y marca

Consultas directas al registro npm el 22 de diciembre de 2026: `@primaxui/ui`, `@primaxui/motion` y `@primaxui/motion-presets` devolvieron **HTTP 404** (no publicados). La verificación de propiedad/disponibilidad de la organización `@primaxui` requiere sesión en npmjs. El alcance confirmado para la revisión de marca es mundial. Se documentó la búsqueda preliminar, los antecedentes de PRIMAX y los registros oficiales que requieren verificación manual por antibot. [Búsqueda mundial de marca](TRADEMARK_SEARCH.md).

## Dependencias candidatas
Obligatorias aprobadas a nivel de diseño: Vue, TypeScript, Tailwind CSS y Tailwind Variants; pnpm para desarrollo. Fijar versiones y verificar licencia en CFG.
No dependencias runtime obligatorias de Nuxt UI, PrimeVue, Volt, Reka, Iconify o Lucide como objetivo final. Candidatas excepcionales: PDF.js/pdf-lib/pdfmake, ExcelJS/Univer CE, ProseMirror/TipTap, Monaco, ECharts, MapLibre, Yjs, ZXing, Floating UI, TanStack, Frappe Gantt, FullCalendar core, Vue Flow/ELK, date-fns, Shiki, Embla, Fuse. No aprobar por defecto: cada una requiere ADR con necesidad, alternativa nativa, licencia versión, vulnerabilidades, bundle, SSR, mantenimiento, salida y prueba. Herramientas de desarrollo: Vitest, Playwright, axe-core, Storybook, ESLint, Changesets, Turborepo, OSV, Gitleaks, Semgrep, CodeQL y Renovate según disponibilidad/licencia.

## Referencias funcionales

Consultar el [registro de referencias y procedencia](UPSTREAM_REFERENCES.md) para las comparaciones que sustentan el piloto.
