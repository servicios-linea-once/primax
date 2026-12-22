# PrimaxUI Engine (`HEAD.035`–`HEAD.037`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or subagent-driven-development if requested) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar y exportar `@primaxui/ui/engine` con gestión de capas semánticas (`HEAD.035`), gestor de `z-index` con detección de colisiones (`HEAD.036`) y motor ligero de accesibilidad en runtime (`HEAD.037`), completamente aislado y SSR-safe.

**Architecture:** Módulo `packages/ui/src/engine/` con `dom.ts` interno, `zIndex.ts` puro, `layers.ts` apoyado en `zIndex.ts`, `a11yEngine.ts` independiente (sin importar `@primaxui/ui/a11y` ni `@primaxui/ui/layers`) e `index.ts` público. Se expone como `@primaxui/ui/engine` con presupuesto propio (`16 KiB` raw / `5 KiB` gzip).

**Tech Stack:** TypeScript 5 (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vue `^3.5.0` (peerDep, cero runtime deps), Vite `7`, Vitest `4` (`jsdom` + `@vitest-environment node`), `publint`, `attw`, Playwright.

**Spec:** [docs/superpowers/specs/2026-12-22-primaxui-engine-design.md](../specs/2026-12-22-primaxui-engine-design.md)

## Global Constraints

- Cero dependencias runtime nuevas (`peerDependencies: { vue: "^3.5.0" }`).
- Cero importaciones desde `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `internal/` o `components/`.
- CSS-free (`!engineCode.includes('.css')`).
- Presupuesto `UI engine` en `scripts/check-bundle.mjs`: `<= 16 KiB` (`16384 B`) raw y `<= 5 KiB` (`5120 B`) gzip (con chunks compartidos transitivos).
- Sin acceso a `document`/`window`/`Element` ni mutación del singleton global en SSR (`// @vitest-environment node`).
- No modificar `PXDialog.vue`, `PXDismissableLayer.ts`, tokens CSS ni `HEAD.034` (`EN_CURSO`).
- Pruebas con ciclo TDD estricto (`RED → GREEN`) y revisión automatizada independiente de solo lectura al final de la rama.

## Review Focus

1. Llamar `useLayer()` en Node SSR sin `options.manager` no debe registrar nada en el singleton global `defaultLayerManager` (evita fugas entre requests SSR).
2. `parentId` auto-referenciado, ciclo de 2 nodos vía `update()`, o `unregister(parentId)` con hijos abiertos no debe provocar bucle infinito en `getDescendants()` y debe reparentar al hijo hacia `removed.parentId`.
3. `ariaHideOutside` anidado fuera de orden (abrir A, abrir B, cerrar A, luego cerrar B) debe mantener oculto el fondo hasta cerrar B y restaurar exactamente los valores originales (`aria-hidden="false"`, `inert` previo).
4. `ariaHideOutside` no debe ocultar nodos `[aria-live]`, `[data-px-live-region]` ni nodos excluidos por `options.skip`.
5. `checkA11yBasics` no debe reportar falsos positivos para `<img alt="">`, `<button aria-hidden="true">` ni controles dentro de `[inert]`, pero sí debe reportar `<input aria-labelledby="no-existe">` como `input-label`.

---

### Task 1: Helper `dom.ts` y `createZIndexManager` (`HEAD.036`)

**Files:**
- Create: `packages/ui/src/engine/dom.ts`
- Create: `packages/ui/src/engine/zIndex.ts`
- Test: `packages/ui/tests/engine-z-index.test.ts`

**Interfaces:**
- Produces (`dom.ts`): `PXEngineTarget`, `resolveDomElement(source)`, `registerCleanup(fn)`, `isFiniteNumber(value)`.
- Produces (`zIndex.ts`): `PXLayerLevel`, `DEFAULT_Z_INDEX_BASE`, `PXZIndexOptions`, `PXZIndexEntry`, `PXZIndexManager`, `createZIndexManager(options?)`.

- [ ] **Step 1: Escribir pruebas fallidas en `packages/ui/tests/engine-z-index.test.ts`**
  - Verificar asignación en las 8 escalas por defecto (`base: 0` … `toast: 1600`) e idempotencia por `id`.
  - Verificar cambio de nivel (`allocate('x', 'modal')` → `allocate('x', 'popover')`) liberando el nivel previo.
  - Verificar `bringToFront`, `release` con reutilización compacta (sin deriva infinita), `reset`, `list(level?)` y `id` vacío/espacios (`0` sin registrar).
  - Verificar sanitización de `base` negativo/`NaN` y `step <= 0`/`NaN` (fallback `1`).
  - Verificar `findCollisions()` cuando dos niveles comparten valor por `base` personalizado.
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/engine-z-index.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/engine/dom.ts` y `packages/ui/src/engine/zIndex.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(engine): implementar dom helper y createZIndexManager (HEAD.036)`)**

### Task 2: `createLayerManager` y `useLayer` (`HEAD.035`)

**Files:**
- Create: `packages/ui/src/engine/layers.ts`
- Test: `packages/ui/tests/engine-layers.test.ts`

**Interfaces:**
- Consumes: `dom.ts`, `zIndex.ts` (`PXLayerLevel`, `PXZIndexManager`, `PXZIndexOptions`, `createZIndexManager`).
- Produces: `PXLayerRecord`, `PXLayerRegisterOptions`, `PXLayerManagerOptions`, `PXLayerManager`, `PXUseLayerOptions`, `createLayerManager`, `getDefaultLayerManager`, `providePXLayerManager`, `usePXLayerManager`, `useLayer`.

- [ ] **Step 1: Escribir pruebas fallidas en `packages/ui/tests/engine-layers.test.ts`**
  - Verificar ordenamiento `layers`/`top`/`topModal` entre niveles (`dropdown`, `modal`, `tooltip`, `toast`) y `bringToFront`.
  - Verificar `register` idempotente, `update` reactivo, `clear` respetando un `PXZIndexManager` compartido con otro manager.
  - Verificar ciclos/auto-referencia en `parentId` (sin bucle infinito en `getDescendants`) y reparentado de hijos al hacer `unregister(parentId)` (*Review Focus #2*).
  - Verificar `providePXLayerManager`/`usePXLayerManager` y `useLayer` (`active` dinámico, `level` dinámico, `style.zIndex`, `stop()` y `scope.stop()`).
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/engine-layers.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/engine/layers.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(engine): implementar createLayerManager y useLayer (HEAD.035)`)**

### Task 3: `ariaHideOutside`, `resolveAccessibleName`, `checkA11yBasics` y `createA11yEngine` (`HEAD.037`)

**Files:**
- Create: `packages/ui/src/engine/a11yEngine.ts`
- Test: `packages/ui/tests/engine-a11y.test.ts`

**Interfaces:**
- Consumes: `dom.ts` (`registerCleanup`).
- Produces: `PXAriaHideOptions`, `PXA11yIssue`, `PXA11yIssueCode`, `PXModality`, `PXEngineAnnounceHandler`, `PXA11yEngineOptions`, `PXA11yEngine`, `ariaHideOutside`, `resolveAccessibleName`, `checkA11yBasics`, `createA11yEngine`, `useA11yEngine`.

- [ ] **Step 1: Escribir pruebas fallidas en `packages/ui/tests/engine-a11y.test.ts`**
  - Verificar `ariaHideOutside` con capas anidadas cerradas fuera de orden (A antes que B), restaurando `aria-hidden="false"` e `inert` previos exactos (*Review Focus #3*).
  - Verificar preservación de `[aria-live]`, `[data-px-live-region]`, `<script>`, `<style>`, `<template>`, ancestros del target y callback `skip` (*Review Focus #4*).
  - Verificar cleanup idempotente, `useInert: false` / `useAriaHidden: false`, y `hideOutside` liberados al llamar `engine.stop()`.
  - Verificar `resolveAccessibleName` (`aria-labelledby`, `aria-label`, `<label for>`, `<label>` padre, `alt`, `textContent`, `title`).
  - Verificar `checkA11yBasics` (`duplicate-id`, `button-name`, `input-label`, `img-alt`), incluyendo cero falsos positivos para `<img alt="">`, `<button aria-hidden="true">` y controles dentro de `[inert]`, y detección de `<input aria-labelledby="no-existe">` (*Review Focus #5*).
  - Verificar `modality` (`keyboard` en `keydown`, `pointer` en `pointerdown`/`touchstart`, sin cambio con modificadores puros) y `announce` (`trim`, normalización `politeness`, `false` sin handler o vacío).
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/engine-a11y.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/engine/a11yEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(engine): implementar ariaHideOutside, auditoria ARIA y createA11yEngine (HEAD.037)`)**

### Task 4: Exportación `@primaxui/ui/engine`, pruebas SSR Node y validación de paquete/bundle

**Files:**
- Create: `packages/ui/src/engine/index.ts`
- Create: `packages/ui/tests/engine-ssr.test.ts`
- Modify: `packages/ui/package.json`
- Modify: `packages/ui/vite.config.ts`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: Entrypoint `@primaxui/ui/engine` exportado con tipos, pruebas Node SSR, presupuesto `UI engine` (`16 KiB / 5 KiB` gzip) y checks de aislamiento.

- [ ] **Step 1: Escribir `packages/ui/tests/engine-ssr.test.ts` (`// @vitest-environment node`)**
  - Confirmar importación SSR sin errores, `useLayer()` sin `options.manager` no agrega entradas a `getDefaultLayerManager().layers.value` (*Review Focus #1*), `ariaHideOutside()` devuelve no-op, `checkA11yBasics()` devuelve `[]`, `useA11yEngine()` no falla y `createZIndexManager()` funciona en Node puro.
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/engine-ssr.test.ts` y confirmar RED**
- [ ] **Step 3: Crear `packages/ui/src/engine/index.ts` y cablear `package.json`, `vite.config.ts`, `check-bundle.mjs`, `package-exports.test.mjs`, `public-api.ts`, `ui-only/App.vue` y `ci.yml`**
- [ ] **Step 4: Formatear y ejecutar verificación completa**
  - `pnpm exec prettier --write packages/ui/src/engine/ packages/ui/tests/engine-*.test.ts scripts/check-bundle.mjs apps/playground/tests/package-exports.test.mjs apps/playground/tests/types/public-api.ts apps/playground/fixtures/ui-only/App.vue`
  - `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm pkg:check && pnpm check:bundle && pnpm check:secrets && pnpm test:e2e`
  - `PX_BROWSER_ENGINE=firefox pnpm --filter @primaxui/playground exec node --test tests/playground.test.mjs && PX_BROWSER_ENGINE=webkit pnpm --filter @primaxui/playground exec node --test tests/playground.test.mjs`
  - Smoke de tarballs (`consumer` + `ui-only` con `pnpm pack` en `/tmp`).
- [ ] **Step 5: Commit (`feat(engine): exportar @primaxui/ui/engine con validacion de paquete y bundle`)**

### Cierre del bloque (tras Task 4)
- Revisión automatizada independiente de solo lectura sobre todo el diff `main..feat/engine` (`Model: "inherit"`).
- Pase único de correcciones (`RED → GREEN`) y re-verificación completa si hubo hallazgos críticos/importantes.
- Cierre documental en `PROGRESS.md` (`93 COMPLETADA`, `16 EN_CURSO`, `591 PENDIENTE`), `HANDOFF.md` y `head.035`–`head.037`.
