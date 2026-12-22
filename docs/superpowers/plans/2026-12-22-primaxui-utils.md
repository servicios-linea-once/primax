# PrimaxUI Utils Engines (`ENG.011`–`ENG.015`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or subagent-driven-development if requested) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar y exportar `@primaxui/ui/utils` con 5 motores puros, cero dependencias runtime y 100 % SSR-safe (`ENG.011` selection, `ENG.012` calendar, `ENG.013` locale, `ENG.014` pass-through, `ENG.015` storage).

**Architecture:** Módulo `packages/ui/src/utils/` con `safe.ts` interno, `selectionEngine.ts`, `calendarEngine.ts`, `localeEngine.ts`, `passThroughEngine.ts`, `storageEngine.ts` e `index.ts`. Se exporta como `@primaxui/ui/utils` con presupuesto `16 KiB` raw / `5 KiB` gzip.

**Tech Stack:** TypeScript 5 (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Node 24, Vite `7`, Vitest `4` (`@vitest-environment node`), `publint`, `attw`, Playwright.

**Spec:** [docs/superpowers/specs/2026-12-22-primaxui-utils-design.md](../specs/2026-12-22-primaxui-utils-design.md)

## Global Constraints

- Cero dependencias runtime nuevas y cero importaciones desde otros subpaths, `internal/` o `components/`.
- CSS-free (`!utilsCode.includes('.css')`).
- Presupuesto `UI utils` en `scripts/check-bundle.mjs`: `<= 16 KiB` (`16384 B`) raw y `<= 5 KiB` (`5120 B`) gzip (con chunks compartidos transitivos).
- 100 % SSR-safe (`// @vitest-environment node` en todas las pruebas de unidad).
- No modificar `state/selection.ts`, `internal/locale.ts`, `internal/customization.ts` ni los 4 componentes piloto.
- Pruebas con ciclo TDD estricto (`RED → GREEN`) y revisión automatizada independiente de solo lectura al final de la rama.

## Review Focus

1. `selectionEngine`: `disallowEmpty: true` debe impedir vaciar la última selección tanto en `deselect()`/`toggle()`/`clear()` como en `replace([])`; `setMode('single')` debe recortar a 1 elemento.
2. `calendarEngine`: `addMonths({ year: 2026, month: 1, day: 31 }, 1)` debe clampar a `2026-02-28`, `parseIsoDate('2026-02-29')` debe devolver `null` y `buildMonthGrid` debe devolver siempre 42 días (`6×7`) en UTC sin depender de la zona horaria local.
3. `localeEngine`: `t('msg', { constructor: 'bad' })` y `registerMessages` con `__proto__`/`constructor` no deben contaminar ni leer del prototipo; moneda o locale inválido en `formatCurrency`/`formatNumber` no debe lanzar excepción.
4. `passThroughEngine`: debe bloquear `innerHTML`, `onClick: 'alert(1)'`, `href: 'javascript:alert(1)'`, `src: 'data:text/html,...'` y `__proto__`, mientras encadena handlers `onClick` que sí sean funciones y fusiona `class`/`style`.
5. `storageEngine`: debe manejar JSON corrupto, entradas expiradas (`expiresAt <= now()`), errores de cuota (`QuotaExceededError` → `set()` devuelve `false`) y `clear()` borrando únicamente claves con su `prefix`.

---

### Task 1: `selectionEngine.ts` (`ENG.011`) y `calendarEngine.ts` (`ENG.012`)

**Files:**
- Create: `packages/ui/src/utils/selectionEngine.ts`
- Create: `packages/ui/src/utils/calendarEngine.ts`
- Test: `packages/ui/tests/utils-selection.test.ts`
- Test: `packages/ui/tests/utils-calendar.test.ts`

**Interfaces:**
- Produces (`selectionEngine.ts`): `PXEngineSelectionMode`, `PXSelectionEngineOptions`, `PXSelectionEngine`, `createSelectionEngine`.
- Produces (`calendarEngine.ts`): `PXCalendarDate`, `PXCalendarDay`, `PXCalendarRange`, `PXCalendarGridOptions`, `isLeapYear`, `daysInMonth`, `isValidCalendarDate`, `formatIsoDate`, `parseIsoDate`, `compareCalendarDates`, `addDays`, `addMonths`, `isDateInBounds`, `buildMonthGrid`.

- [ ] **Step 1: Escribir tests RED en `utils-selection.test.ts` y `utils-calendar.test.ts` (`// @vitest-environment node`)**
  - Cubrir `single`/`multiple`, `disallowEmpty` en `deselect`/`toggle`/`clear`/`replace([])` (*Review Focus #1*), `disabled`, `selectRange` (ascendente/descendente/faltantes), `selectAll` y `setMode('single')`.
  - Cubrir bisiestos (`2024` sí, `2026` no, `1900` no, `2000` sí), `parseIsoDate` estricto (`2026-02-29 → null`), `addMonths` clamp (`2026-01-31 → 2026-02-28`), `addDays`, `min`/`max`, `range` y `buildMonthGrid` de 42 celdas con `weekStartsOn` `0` y `1` (*Review Focus #2*).
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/utils-selection.test.ts tests/utils-calendar.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `selectionEngine.ts` y `calendarEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(utils): implementar selectionEngine y calendarEngine (ENG.011, ENG.012)`)**

### Task 2: `safe.ts`, `localeEngine.ts` (`ENG.013`) y `passThroughEngine.ts` (`ENG.014`)

**Files:**
- Create: `packages/ui/src/utils/safe.ts`
- Create: `packages/ui/src/utils/localeEngine.ts`
- Create: `packages/ui/src/utils/passThroughEngine.ts`
- Test: `packages/ui/tests/utils-locale.test.ts`
- Test: `packages/ui/tests/utils-pass-through.test.ts`

**Interfaces:**
- Produces (`safe.ts`): `isUnsafeKey(key: string): boolean`.
- Produces (`localeEngine.ts`): `PXLocaleDictionary`, `PXLocaleEngineOptions`, `PXLocaleEngine`, `createLocaleEngine`.
- Produces (`passThroughEngine.ts`): `PXPassThroughInput`, `PXPassThroughSlotMap`, `resolvePassThrough`, `mergePassThrough`, `resolvePassThroughSlots`.

- [ ] **Step 1: Escribir tests RED en `utils-locale.test.ts` y `utils-pass-through.test.ts` (`// @vitest-environment node`)**
  - Cubrir fallback `locale → fallbackLocale → key`, interpolación `{param}`, bloqueo de claves prototipo y fallback seguro ante locale/moneda inválida (*Review Focus #3*).
  - Cubrir bloqueo de `innerHTML`, `outerHTML`, `srcdoc`, `formaction`, `on*` string, `javascript:`, `vbscript:`, `data:`, `reserved`, `__proto__`, encadenado de `onClick` función, fusión de `class`/`style` (string y objeto) y `resolvePassThroughSlots` (*Review Focus #4*).
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/utils-locale.test.ts tests/utils-pass-through.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `safe.ts`, `localeEngine.ts` y `passThroughEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(utils): implementar localeEngine y passThroughEngine (ENG.013, ENG.014)`)**

### Task 3: `storageEngine.ts` (`ENG.015`)

**Files:**
- Create: `packages/ui/src/utils/storageEngine.ts`
- Test: `packages/ui/tests/utils-storage.test.ts`

**Interfaces:**
- Produces: `PXStorageAdapter`, `PXStorageEngineOptions`, `PXStorageEngine`, `createMemoryStorage`, `getBrowserStorage`, `createStorageEngine`.

- [ ] **Step 1: Escribir tests RED en `utils-storage.test.ts` (`// @vitest-environment node`)**
  - Cubrir `set`/`get`/`has`/`remove`/`keys`, `prefix`, expiración TTL con reloj `now()` inyectable, JSON corrupto, `QuotaExceededError` (`set` devuelve `false`), `clear()` solo sobre el `prefix` y `getBrowserStorage` en Node (*Review Focus #5*).
- [ ] **Step 2: Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/utils-storage.test.ts` y confirmar RED**
- [ ] **Step 3: Implementar `storageEngine.ts`**
- [ ] **Step 4: Ejecutar pruebas y confirmar GREEN**
- [ ] **Step 5: Commit (`feat(utils): implementar storageEngine (ENG.015)`)**

### Task 4: Exportación `@primaxui/ui/utils`, pruebas de paquete/bundle y smoke tarballs

**Files:**
- Create: `packages/ui/src/utils/index.ts`
- Modify: `packages/ui/package.json`
- Modify: `packages/ui/vite.config.ts`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Crear `packages/ui/src/utils/index.ts` y cablear exports, presupuesto `UI utils` (`16 KiB / 5 KiB` gzip), `package-exports`, `public-api`, `ui-only` y `ci.yml`**
- [ ] **Step 2: Formatear y ejecutar verificación completa**
  - `pnpm exec prettier --write packages/ui/src/utils/ packages/ui/tests/utils-*.test.ts scripts/check-bundle.mjs apps/playground/tests/package-exports.test.mjs apps/playground/tests/types/public-api.ts apps/playground/fixtures/ui-only/App.vue`
  - `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm pkg:check && pnpm check:bundle && pnpm check:secrets && pnpm test:e2e`
  - `PX_BROWSER_ENGINE=firefox pnpm --filter @primaxui/playground exec node --test tests/playground.test.mjs && PX_BROWSER_ENGINE=webkit pnpm --filter @primaxui/playground exec node --test tests/playground.test.mjs`
  - Smoke de tarballs (`consumer` + `ui-only`).
- [ ] **Step 3: Commit (`feat(utils): exportar @primaxui/ui/utils con validacion de paquete y bundle`)**

### Cierre del bloque (tras Task 4)
- Revisión automatizada independiente de solo lectura sobre todo el diff `main..feat/utils` (`Model: "inherit"`).
- Pase único de correcciones (`RED → GREEN`) y re-verificación completa si hubo hallazgos críticos/importantes.
- Cierre documental en `PROGRESS.md` (`108 COMPLETADA`, `16 EN_CURSO`, `576 PENDIENTE`), `HANDOFF.md` y `eng.011`–`eng.015`.
