# Plan de implementación de validación y motores de datos · ENG.006–ENG.010

> Para ejecutar el plan, usa Superpowers `executing-plans` y avanza por fases. Cada casilla representa trabajo pendiente.

**Objetivo** — Adaptar Standard Schema v1 y preparar vistas locales tipadas con filtros, ordenación y paginación.

**Arquitectura** — El adaptador extiende `@primaxui/ui/core` usando `PXFieldRule`. Los motores puros se implementan en `packages/ui/src/data/` y tienen una entrada ESM propia.

**Tecnologías** — TypeScript estricto, Node 24, Vue como peer existente, pnpm 12.15.0, Vitest, Vite y Playwright.

**Diseño** — [Contrato propuesto](../specs/2026-12-22-primaxui-data-engines-design.md). Revisar el contrato antes de implementar la API pública.

## Dependencias y verificación

Orden del catálogo: `ENG.005 → ENG.006 → ENG.007 → ENG.008 → ENG.009 → ENG.010`. `ENG.005` está cerrada en la base `9f726bd` de `feat/core`. Iniciar cada fase desde el commit de cierre anterior, con las dependencias actuales y sin cambiar la API de `PXTable`.

Para cada tarea, ejecutar su prueba primero y confirmar que falla por funcionalidad ausente. Tras implementar, repetirla y comprobar los tipos. Añadir al registro de fase los comandos, resultados, revisión, riesgos y referencia a la evidencia. Hacer el commit de fase y comprobar `git status --short` antes de iniciar la siguiente.

## Casos prioritarios de revisión

1. Un esquema transforma un valor válido o termina después de un `reset()`; el formulario conserva sus valores y descarta el resultado obsoleto.
2. Dos filas comparten una clave; se rechaza la colección completa sin modificar la entrada.
3. El filtro recibe cero predicados o una fila no supera el primero; se conserva el orden y se evita evaluar los demás para esa fila.
4. Los criterios de ordenación empatan o el comparador da `NaN`; los empates son estables y un resultado no finito se informa.
5. El usuario solicita una página que ya no existe tras filtrar; la página resultante se ajusta al total filtrado, incluidos cero resultados.

### ENG.006 · Adaptador Standard Schema v1

Archivos: `packages/ui/src/core/standardSchema.ts`, `packages/ui/src/core/index.ts`, `packages/ui/tests/core-standard-schema.test.ts`. Añadir un caso de tipos al consumidor en `apps/playground/tests/types/public-api.ts`.

- [x] Escribir pruebas para `validateStandardSchema<Output>(schema: PXStandardSchema<Output>, input: unknown): Promise<PXSchemaResult<Output>>` con éxito síncrono que devuelve `42` desde `'42'` y error asíncrono con ruta `[{ key: 'rows' }, 0, 'name']` normalizada a `['rows', 0, 'name']`. Probar versión distinta de 1 y rechazo del proveedor.
- [x] Escribir pruebas para `standardSchemaFieldRule<V>(schema: PXStandardSchema<unknown>): PXFieldRule<V>` con `createFormEngine`, incluidos el mensaje genérico `Valor inválido` y un `reset()` antes de resolver la validación. Confirmar que las reglas actuales siguen pasando.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/core-standard-schema.test.ts tests/core-form.test.ts` y confirmar RED.
- [x] Implementar el adaptador y exportarlo desde core. Mantener las rutas y los mensajes estructurados en el resultado y aprovechar el descarte asíncrono de `formEngine`.
- [x] Repetir las pruebas hasta GREEN y ejecutar `pnpm typecheck`. Registrar resultados y hacer commit `feat(core): integrar Standard Schema v1 (ENG.006)`.

### ENG.007 · Índice de datos local

Archivos: `packages/ui/src/data/dataEngine.ts`, `packages/ui/tests/data-engine.test.ts`.

- [x] Escribir pruebas Node para `createDataEngine<T, K extends string | number>(rows: readonly T[], getKey: (row: T) => K): PXDataEngine<T, K>`. Verificar `rows: readonly T[]` y `getRow(key: K): T | undefined`, incluidas las claves distintas `1` y `'1'`, ausencia, repetición, cadena vacía y número infinito.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/data-engine.test.ts` y confirmar RED.
- [x] Implementar el índice con `Map`, una copia superficial y validación durante la construcción.
- [x] Repetir las pruebas hasta GREEN. Registrar resultados y hacer commit `feat(data): implementar el índice local (ENG.007)`.

### ENG.008 · Filtros

Archivos: `packages/ui/src/data/filterEngine.ts`, `packages/ui/tests/data-filter.test.ts`.

- [x] Escribir pruebas para `filterRows<T>(rows: readonly T[], predicates: readonly ((row: T) => boolean)[]): T[]`. Con dos predicados verificar combinación AND, orden original y cortocircuito. Con cero predicados comprobar igualdad de contenido y distinta identidad de lista.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/data-filter.test.ts` y confirmar RED.
- [x] Implementar filtrado puro sobre el arreglo recibido, compatible con `createDataEngine(...).rows`.
- [x] Repetir las pruebas hasta GREEN. Registrar resultados y hacer commit `feat(data): implementar filtros locales (ENG.008)`.

### ENG.009 · Ordenación

Archivos: `packages/ui/src/data/sortingEngine.ts`, `packages/ui/tests/data-sorting.test.ts`.

- [x] Escribir pruebas para `sortRows<T>(rows: readonly T[], criteria: readonly PXSortCriterion<T>[]): T[]`, con criterios de forma `{ compare: (left: T, right: T) => number, direction: 'asc' | 'desc' }`. Verificar dos criterios con direcciones diferentes, estabilidad de empates, salida nueva, criterios vacíos y `TypeError` ante `NaN`.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/data-sorting.test.ts` y confirmar RED.
- [x] Implementar la ordenación estable en una copia y aplicar dirección solo al criterio que decide.
- [x] Repetir las pruebas hasta GREEN. Registrar resultados y hacer commit `feat(data): implementar ordenación estable (ENG.009)`.

### ENG.010 · Paginación e integración

Archivos: `packages/ui/src/data/paginationEngine.ts`, `packages/ui/src/data/index.ts`, `packages/ui/tests/data-pagination.test.ts`. Cableado en `packages/ui/package.json`, `packages/ui/vite.config.ts`, `scripts/check-bundle.mjs`, las pruebas de exportación y tipos y el consumidor tarball en CI.

- [x] Escribir pruebas Node para `paginateRows<T>(rows: readonly T[], page: number, pageSize: number): PXPage<T>`. `PXPage<T>` contiene `rows: T[]` y los cuatro metadatos numéricos definidos en el diseño. Verificar que cinco filas con tamaño dos y página 9 devuelven la página 3 de 3 con una fila, que cero filas devuelve página 1 de 0 y que `pageSize = 0` o una página fraccional lanzan `RangeError`.
- [x] Escribir una prueba compuesta. Filtrar activos de `[{ id: 1, active: true }, { id: 2, active: false }, { id: 3, active: true }]`, ordenar por ID descendente y pedir página 2 de tamaño 1. Debe devolver ID 1 y total 2 sin alterar la lista original.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/data-pagination.test.ts` y confirmar RED.
- [x] Implementar la paginación y cablear la entrada pública con ESM y declaraciones. Validar desde el consumidor de tarball tanto la importación de datos como la de Standard Schema por core.
- [x] Repetir las pruebas hasta GREEN. Ejecutar `pnpm tokens:check`, `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm pkg:check` y `pnpm check:bundle`. Ejecutar también el paso de tarballs del workflow. Registrar la matriz real y cualquier navegador o plataforma pendiente.
- [x] Revisar el bloque completo, actualizar `PROGRESS.md`, `HANDOFF.md` y las fichas con evidencia, y hacer commit `feat(data): implementar paginación e integrar los motores (ENG.010)`. La fase siguiente del catálogo es `ENG.011`.

## Resultado de la ejecución

- Rama local `feat/data-engines`. Las fases se cerraron en orden con commits individuales. El seguimiento está en [HANDOFF](../../../primaxui-planning/context/HANDOFF.md).
- Revisión independiente: se corrigió el orden de valores `undefined` con un caso RED → GREEN. El comparador conserva autoridad sobre esos valores. Fix `0e17e06`.
- Verificación final en Linux: 395 pruebas unitarias y de SSR/hidratación, 30 pruebas de Playwright y exportaciones con Chromium 156 del sistema, y dos consumidores de tarball compilados. Pasaron build, types, lint, formato, tokens, paquete y presupuesto.
- La descarga de Chromium fijado por Playwright quedó bloqueada por la política de red. Windows y macOS quedan pendientes para esta rama.
