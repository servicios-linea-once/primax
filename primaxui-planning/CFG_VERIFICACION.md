# PrimaxUI · Configuración y arquitectura

Seguimiento del bloque completo CFG.001 a CFG.025. Las 25 fases tienen trabajo registrado. Las verificaciones locales y las ejecuciones pendientes se distinguen en cada ficha.

## Pruebas comunes

Windows con Node 25.8.1 y pnpm 12.15.0. Pasaron 86 pruebas unitarias, TypeScript, la compilación de producción, 26 en Chrome y cuatro pruebas Node de exportaciones. También pasaron el escaneo local y el presupuesto de tamaño. Los controles negativos detectaron un token ficticio y un bundle sobredimensionado.

## CFG.015 a CFG.025

| Fase | Trabajo y evidencia | Pendiente |
| --- | --- | --- |
| [CFG.015 · ESLint y formato](phases/cfg/cfg.015-eslint-y-formato.md) | Configuración plana de ESLint para JS, TS y Vue, EditorConfig y configuración Prettier. Se verificó la sintaxis con node --check. | Instalar versiones compatibles de ESLint, @eslint/js, eslint-plugin-vue, typescript-eslint, globals y Prettier. Ejecutar ESLint sobre apps, packages y scripts, y Prettier --check sobre las fuentes modificadas. El CLI de ESLint y Prettier no se ejecutó. |
| [CFG.016 · Vitest y cobertura](phases/cfg/cfg.016-vitest-y-cobertura.md) | Vitest 3.2.7 ejecutó 86 pruebas repartidas en UI, Motion y Presets. | Instalar @vitest/coverage-v8 3.2.7 y ejecutar cobertura por paquete con vitest run --coverage --coverage.include=src/**. Revisar la línea base antes de aplicar el objetivo del 90 %. La prueba local detectó que falta el proveedor. |
| [CFG.017 · Playwright y navegadores](phases/cfg/cfg.017-playwright-y-navegadores.md) | Chrome pasó 26 pruebas de navegador, con recorridos a 320, 375 y 1280 px, soporte CSS sin WAAPI y carga desde un subdirectorio. Cuatro pruebas Node de paquete también pasaron. La suite admite elegir el motor. Edge falló al arrancar en el entorno. | Ejecutar Chromium gestionado por Playwright en la matriz y ampliar la evidencia a Firefox y WebKit con navegadores disponibles. |
| [CFG.018 · Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) | Se prepararon una configuración de Storybook Vue con Vite, el addon de accesibilidad y tres historias de PXButton. La suite existente cubre teclado, foco, contraste y movimiento reducido. | Validar paquetes y fijar versiones compatibles de Storybook y addon-a11y. Compilar y ejecutar las historias, revisar hallazgos y probar con lector de pantalla. Storybook y axe no se ejecutaron. |
| [CFG.019 · CI GitHub Actions](phases/cfg/cfg.019-ci-github-actions.md) | La matriz de Node 24 en Ubuntu, Windows y macOS conserva instalación congelada, pruebas y consumo desde tarballs. Añade los controles locales, auditoría de dependencias y generación del SBOM. | Ejecutar la matriz en origin y registrar resultados por sistema. Solo Windows local cuenta con evidencia de ejecución. |
| [CFG.020 · Secretos y dependencias](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) | El escaneo local no encontró coincidencias en los archivos leídos. Se revisaron 935 objetos de texto del historial local sin coincidencias. El control detectó un token ficticio retirado en un commit posterior y ocultó su valor. La consulta al endpoint de npm falló por DNS. | Completar la auditoría en un entorno con acceso al registro y ampliar el escaneo de historial a las referencias del remoto. El control incluido cubre patrones concretos del árbol de trabajo y del historial alcanzable localmente. |
| [CFG.021 · SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) | SBOM CycloneDX 1.6 preliminar de 236 componentes, 232 externos más cuatro del workspace. Se verificaron las referencias internas y la generación determinista con los datos locales. | Validar el documento contra el esquema externo y revisar evidencia de licencias y distribución por tarball. El inventario incluye herramientas, paquetes condicionales y aristas combinadas por versión. |
| [CFG.022 · Changesets y distribución](phases/cfg/cfg.022-changesets-y-publicaci-n.md) | Se preparó la configuración de Changesets para main con versión y etiquetas de paquetes privados desactivadas. Se verificaron tres tarballs privados con LICENSE y las entradas públicas. | Ejecutar changeset status cuando esté instalada la CLI. Mantener la distribución pendiente de marca, licencia, auditoría y autorización. |
| [CFG.023 · Política de dependencias y tamaño](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) | Presupuesto inicial sin comprimir en KiB: UI JS 40, UI CSS 12, entrada del playground 112 y módulos JS diferidos 8. La medición local pasa los cuatro límites. Una copia sobredimensionada fue rechazada. | Revisar los límites tras nueva evidencia de tamaño y comparar el coste al aprobar dependencias. Mantener la revisión de licencia, SSR y mantenimiento en el ADR. |
| [CFG.024 · Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) | SuperLocalMemory 4.2.36 respondió al consultar estado. El daemon denegó el permiso de escritura de su archivo de bloqueo. PROGRESS y HANDOFF contienen el relevo. | Verificar perfil, agentes y una escritura y recuperación de prueba cuando el daemon pueda operar. |
| [CFG.025 · Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) | Se enlazaron los criterios propios de estilo, selección, teclado, foco e hidratación a sus pruebas. Los manifiestos y lockfile mantienen Nuxt UI y PrimeVue como referencias externas. | Verificar el archivo versionado de DataTable para atribuir la referencia histórica. Los criterios locales siguen comprobados. |

## Cierre de bloque

La rama local sigue bloqueada por permisos de escritura. La conexión a origin y al registro npm sigue fallando en la resolución del servidor. Quedan pendientes el reinicio de Git, la instalación congelada y la matriz de CI, la ejecución de Nuxt y Turborepo, las herramientas de calidad aún ausentes, la auditoría y la revisión mundial de marca.

[Estado de todas las fases](PROGRESS.md) · [Inventario y avisos](DEPENDENCY_INVENTORY.md) · [Búsqueda de marca](TRADEMARK_SEARCH.md)

[Pasos para cerrar los pendientes](CFG_PASOS_PENDIENTES.md)
