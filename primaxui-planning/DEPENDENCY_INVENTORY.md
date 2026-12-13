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

El [inventario de declaraciones de licencia](DEPENDENCY_LICENSES.json) registra las 232 entradas de paquetes de la sección del workspace en el lockfile. Hay 162 manifiestos observados localmente y 70 entradas sin evidencia local, incluidas variantes de plataforma. Las declaraciones y nombres de archivo son evidencia inicial. La clasificación pendiente indica que falta verificar la función o distribución de la entrada.

Se generaron los tres tarballs privados y se revisó su contenido. UI incluye THIRD_PARTY_NOTICES.md con los textos de Tailwind CSS 4.3.5 y Tailwind Variants 3.3.1, cotejados con los paquetes instalados. El manifiesto de UI y la configuración de Vite identifican Vue como dependencia aportada por el consumidor y externa al bundle. Los tres tarballs contienen el mismo LICENSE MIT, declaran MIT y conservan `private: true`. Se verificaron todos los archivos de exportación. La instalación congelada reconoció el lockfile y falló durante la consulta de metadatos por DNS del registro.

### Tarballs verificados

- `primaxui-motion-0.0.0.tgz` · SHA-256 `a3b0ee1155db6d0f7b49ff4c003927abe3785389c7f617399a7273ca4b3e0d6b`
- `primaxui-motion-presets-0.0.0.tgz` · SHA-256 `6451927f22820fa36ca98b36c07c977491dcf55d376e84d6d9d16b75aab873d7`
- `primaxui-ui-0.0.0.tgz` · SHA-256 `f94707d608d5cfba3593ac196eac9e77b0a8317fc5f584d00b8654a3c7a42ec7`

## Nombre y marca

La consulta `npm view @primaxui/ui name` falló por DNS. La disponibilidad de npm sigue sin verificar. El alcance confirmado para la revisión de marca es mundial. Se documentó la búsqueda preliminar, los antecedentes de PRIMAX y los registros que quedan por consultar. [Búsqueda mundial de marca](TRADEMARK_SEARCH.md).

## Dependencias candidatas
Obligatorias aprobadas a nivel de diseño: Vue, TypeScript, Tailwind CSS y Tailwind Variants; pnpm para desarrollo. Fijar versiones y verificar licencia en CFG.
No dependencias runtime obligatorias de Nuxt UI, PrimeVue, Volt, Reka, Iconify o Lucide como objetivo final. Candidatas excepcionales: PDF.js/pdf-lib/pdfmake, ExcelJS/Univer CE, ProseMirror/TipTap, Monaco, ECharts, MapLibre, Yjs, ZXing, Floating UI, TanStack, Frappe Gantt, FullCalendar core, Vue Flow/ELK, date-fns, Shiki, Embla, Fuse. No aprobar por defecto: cada una requiere ADR con necesidad, alternativa nativa, licencia versión, vulnerabilidades, bundle, SSR, mantenimiento, salida y prueba. Herramientas de desarrollo: Vitest, Playwright, axe-core, Storybook, ESLint, Changesets, Turborepo, OSV, Gitleaks, Semgrep, CodeQL y Renovate según disponibilidad/licencia.

## Referencias funcionales

Consultar el [registro de referencias y procedencia](UPSTREAM_REFERENCES.md) para las comparaciones que sustentan el piloto.
