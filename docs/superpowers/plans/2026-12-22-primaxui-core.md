# PrimaxUI Core Engines (`ENG.001`–`ENG.005`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or subagent-driven-development if requested) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar y exportar `@primaxui/ui/core` con los 5 motores base (`ENG.001` core, `ENG.002` theme, `ENG.003` token, `ENG.004` variant, `ENG.005` form), cero dependencias runtime y 100 % SSR-safe.

**Architecture:** Módulo `packages/ui/src/core/` con 5 archivos enfocados (`core.ts`, `themeEngine.ts`, `tokenEngine.ts`, `variantEngine.ts`, `formEngine.ts`) e `index.ts`. Exportado como `@primaxui/ui/core` con presupuesto propio (`16 KiB` raw / `5 KiB` gzip).

**Tech Stack:** TypeScript 5 (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vue `^3.5.0` (peerDep, cero runtime deps), Vite `7`, Vitest `4` (`jsdom` + `@vitest-environment node`), `publint`, `attw`, Playwright.

**Spec:** [docs/superpowers/specs/2026-12-22-primaxui-core-design.md](../specs/2026-12-22-primaxui-core-design.md)

## Global Constraints

- Cero dependencias runtime nuevas (`peerDependencies: { vue: "^3.5.0" }`).
- Cero importaciones desde `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `engine/`, `internal/` o `components/`.
- CSS-free (`!coreCode.includes('.css')`).
- Presupuesto `UI core` en `scripts/check-bundle.mjs`: `<= 16 KiB` (`16384 B`) raw y `<= 5 KiB` (`5120 B`) gzip (con chunks compartidos transitivos).
- 100 % SSR-safe (`// @vitest-environment node`).
- No modificar `PXButton.vue`, `PXInput.vue`, `PXDialog.vue`, `PXTable.vue`, `tailwind-variants` ni `tokens.generated.css`.
- Pruebas con ciclo TDD estricto (`RED → GREEN`) y revisión automatizada independiente de solo lectura al final de la rama.

## Review Focus

1. `deepMerge` y `tokenEngine.set()`/`get()`/`resolve()` deben rechazar claves `__proto__`, `constructor` y `prototype` sin contaminar `Object.prototype`.
2. `tokenEngine.resolve()` con referencias circulares directas (`a -> {a}`), mutuas (`a -> {b}`, `b -> {a}`) o faltantes debe terminar sin `RangeError` y conservar el literal.
3. `createThemeEngine({ mode: 'system' })` debe suscribirse a `matchMedia` en cliente, actualizar `resolved` al cambiar el sistema y desuscribirse completamente al llamar `stop()` o desmontar el scope.
4. `createVariantEngine` con `defaultVariants` booleanos (`false` explícito en props no debe caer al `defaultVariants: true`) y `compoundVariants` con arrays OR.
5. `createFormEngine` con validación async lenta: un `reset()` o una segunda validación más reciente debe descartar el resultado tardío de la validación anterior sin sobrescribir `errors`.

---

### Task 1: `core.ts` (`ENG.001`) y `tokenEngine.ts` (`ENG.003`)

**Files:**
- Create: `packages/ui/src/core/core.ts`
- Create: `packages/ui/src/core/tokenEngine.ts`
- Test: `packages/ui/tests/core-config.test.ts`
- Test: `packages/ui/tests/core-tokens.test.ts`

**Interfaces:**
- Produces (`core.ts`): `PXThemeMode`, `PXContrastMode`, `PXDensityMode`, `PXCoreConfig`, `DEFAULT_CORE_CONFIG`, `isUnsafeKey`, `isPlainObject`, `deepMerge`, `createPrimaxConfig`, `providePrimaxConfig`, `usePrimaxConfig`, `cx`.
- Produces (`tokenEngine.ts`): `PXTokenTree`, `PXTokenEngineOptions`, `PXTokenEngine`, `createTokenEngine`.

- [ ] **Step 1: Escribir tests RED en `core-config.test.ts` y `core-tokens.test.ts`**
  - `deepMerge` inmutable, ignora `undefined`, bloquea `__proto__`/`constructor`/`prototype` (*Review Focus #1*).
  - `createPrimaxConfig` normaliza valores inválidos; `providePrimaxConfig`/`usePrimaxConfig`; `cx` con strings, arrays y objetos.
  - `tokenEngine`: `flatten`, `get`, `set`, bloqueo de claves peligrosas, referencias anidadas `{a.b}`, ciclos directos/mutuos y faltantes (*Review Focus #2*), `toCssVars` (`--px-...`) y `toCssBlock`.
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/core-config.test.ts tests/core-tokens.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/core/core.ts` y `packages/ui/src/core/tokenEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(core): implementar config core y tokenEngine (ENG.001, ENG.003)`)**

### Task 2: `themeEngine.ts` (`ENG.002`)

**Files:**
- Create: `packages/ui/src/core/themeEngine.ts`
- Test: `packages/ui/tests/core-theme.test.ts`

**Interfaces:**
- Consumes: `PXThemeMode`, `PXContrastMode`, `PXDensityMode` desde `core.ts`.
- Produces: `PXResolvedTheme`, `PXThemeEngineOptions`, `PXThemeEngine`, `createThemeEngine`, `useThemeEngine`.

- [ ] **Step 1: Escribir tests RED en `packages/ui/tests/core-theme.test.ts`** (`// @vitest-environment jsdom`)
  - Resolución `light`/`dark`/`system` con mock de `matchMedia`, reacción a eventos `change` y limpieza en `stop()` y `scope.stop()` (*Review Focus #3*).
  - Aplicación de `data-px-theme`, `data-px-contrast`, `data-px-density`, `syncClasses`, `toggleMode()`, sanitización ante valores inválidos y `apply(customEl)`.
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/core-theme.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/core/themeEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(core): implementar themeEngine (ENG.002)`)**

### Task 3: `variantEngine.ts` (`ENG.004`)

**Files:**
- Create: `packages/ui/src/core/variantEngine.ts`
- Test: `packages/ui/tests/core-variants.test.ts`

**Interfaces:**
- Consumes: `cx` desde `core.ts`.
- Produces: `PXVariantMap`, `PXVariantProps`, `PXCompoundVariant`, `PXVariantConfig`, `PXSlotVariantConfig`, `createVariantEngine`, `createSlotVariants`.

- [ ] **Step 1: Escribir tests RED en `packages/ui/tests/core-variants.test.ts`**
  - `base`, `variants`, `defaultVariants` (incluyendo `false` explícito sobrescribiendo `defaultVariants: true`, *Review Focus #4*), `compoundVariants` (valores simples y arrays OR), override `props.class` y deduplicación de clases.
  - `createSlotVariants` con `slots`, `variants`, `defaultVariants` y `compoundSlots`.
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/core-variants.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/core/variantEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(core): implementar variantEngine y createSlotVariants (ENG.004)`)**

### Task 4: `formEngine.ts` (`ENG.005`)

**Files:**
- Create: `packages/ui/src/core/formEngine.ts`
- Test: `packages/ui/tests/core-form.test.ts`

**Interfaces:**
- Consumes: `isPlainObject`, `isUnsafeKey` desde `core.ts`.
- Produces: `PXFieldRule`, `PXFormValidateOn`, `PXFormEngineOptions`, `PXFormEngine`, `createFormEngine`.

- [ ] **Step 1: Escribir tests RED en `packages/ui/tests/core-form.test.ts`**
  - Valores iniciales clonados (no mutar el objeto del llamador), `setFieldValue`, `dirty`, `touched`, `validateOn: 'change' | 'blur' | 'submit'`, reglas múltiples y cross-field.
  - Carrera async: validación lenta descartada tras `reset()` o nueva validación (*Review Focus #5*).
  - `handleSubmit(onValid, onInvalid)` con `isSubmitting` y `submitCount`; `reset(nextInitial)`.
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/core-form.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `packages/ui/src/core/formEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(core): implementar formEngine (ENG.005)`)**

### Task 5: Exportación `@primaxui/ui/core`, pruebas SSR Node y validación de paquete/bundle

**Files:**
- Create: `packages/ui/src/core/index.ts`
- Create: `packages/ui/tests/core-ssr.test.ts`
- Modify: `packages/ui/package.json`
- Modify: `packages/ui/vite.config.ts`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Escribir `packages/ui/tests/core-ssr.test.ts` (`// @vitest-environment node`)**
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/core-ssr.test.ts` y confirmar RED**
- [ ] **Step 3: Crear `packages/ui/src/core/index.ts` y cablear exports, presupuesto `UI core` (`16 KiB / 5 KiB` gzip), `package-exports`, `public-api`, `ui-only` y `ci.yml`**
- [ ] **Step 4: Formatear y ejecutar verificación completa + smoke de tarballs (`consumer` + `ui-only`)**
- [ ] **Step 5: Commit (`feat(core): exportar @primaxui/ui/core con validacion de paquete y bundle`)**

### Cierre del bloque (tras Task 5)
- Revisión automatizada independiente de solo lectura sobre todo el diff `main..feat/core` (`Model: "inherit"`).
- Pase único de correcciones (`RED → GREEN`) y re-verificación completa si hubo hallazgos críticos/importantes.
- Cierre documental en `PROGRESS.md` (`98 COMPLETADA`, `16 EN_CURSO`, `586 PENDIENTE`), `HANDOFF.md` y `eng.001`–`eng.005`.
