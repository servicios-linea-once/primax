# PrimaxUI Events, Observers & Drag and Drop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar `HEAD.025`–`HEAD.029` (`composeEventHandlers`, `createEventBus`, `useEventListener`, `useResizeObserver`, `useIntersectionObserver`, `useMutationObserver`, `useDraggable`, `useDropZone`) como subpath CSS-free y cero-dependencias `@primaxui/ui/events`.

**Architecture:** Un helper interno mínimo (`target.ts`) compartido por cinco módulos cohesionados en `packages/ui/src/events/`, sin CSS ni imports desde `headless/`, `focus/`, `layers/`, `state/`, `a11y/` o `components/`. `dragAndDrop.ts` reutiliza `useEventListener` desde `eventManagement.ts` para evitar duplicar gestión y limpieza de listeners.

**Tech Stack:** Vue 3.5 (`ref`, `shallowRef`, `computed`, `watch`, `getCurrentScope`, `onScopeDispose`, `MaybeRefOrGetter`, `toValue`), TypeScript estricto (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vite library mode, Vitest 4 (jsdom + `node` SSR), `publint`, `attw`, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-events-design.md`

## Global Constraints

- Cero dependencias runtime nuevas en `packages/ui/package.json` (`peerDependencies: { vue: "^3.5.0" }`).
- `@primaxui/ui/events` es estrictamente CSS-free y no importa desde `headless/`, `focus/`, `layers/`, `state/`, `a11y/` ni `internal/`.
- Subpaths existentes (`UI JavaScript`, `UI headless`, `UI focus`, `UI layers`, `UI state`, `UI a11y`) intactos en código y presupuestos.
- Nuevo presupuesto `UI events` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
- Cero acceso a `document`/`window`/observers durante SSR (`// @vitest-environment node`).
- TypeScript: `erasableSyntaxOnly: true` y `noUncheckedIndexedAccess: true`.
- Drag & Drop basado únicamente en Pointer Events + teclado (sin HTML5 `DataTransfer` ni archivos del SO).

## Review Focus

- **Mutaciones durante `emit()` y `off()` sobre `once()`:** desuscribir o registrar handlers dentro de un listener en `createEventBus` no debe omitir hermanos ni causar bucles, y `off(event, fn)` debe cancelar suscripciones hechas con `once`. (Cubierto en Task 1)
- **Opciones `capture` y cambios reactivos en `useEventListener`:** cambiar `target`, `event` u `options.capture` debe remover correctamente el listener anterior con la misma bandera `capture` y no duplicar disparos. (Cubierto en Task 1)
- **Configuración inválida en observers:** `box` inválido en `ResizeObserver`, `threshold` fuera de `[0, 1]`/`NaN` o `rootMargin` inválido en `IntersectionObserver`, y `attributeFilter` con `attributes: false` (o sin flags) en `MutationObserver` no deben lanzar excepciones no controladas. (Cubierto en Tasks 2–4)
- **Liberación de `once: true` en `useIntersectionObserver` multi-target:** solo el target que intersecta se deja de observar, y el observer se desconecta cuando todos han intersectado; `isIntersecting` refleja el estado actual. (Cubierto en Task 3)
- **Cancelación y deshabilitación dinámica en `useDraggable`/`useDropZone`:** `pointercancel`, `Escape`, `cancel()`, `pointerId` distinto, o deshabilitar/desmontar la zona activa durante un drag deben disparar `onDragLeave`/`onDragEnd(..., null, true)` una sola vez y dejar cero listeners/zonas colgadas. (Cubierto en Task 5)

---

### Task 1: Helper interno `target.ts` y gestión de eventos (`HEAD.025`)

**Files:**
- Create: `packages/ui/src/events/target.ts`
- Create: `packages/ui/src/events/eventManagement.ts`
- Test: `packages/ui/tests/events-management.test.ts`

**Interfaces:**
- Produces (`target.ts`): `PXMaybeElement`, `resolveEventTarget`, `resolveElement`, `registerScopeCleanup`.
- Produces (`eventManagement.ts`): `PXComposeEventOptions`, `PXEventMap`, `PXEventHandler`, `PXEventBus`, `composeEventHandlers`, `createEventBus`, `useEventListener`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) covering:
  - `composeEventHandlers`: runs `originalHandler` then `ourHandler`; skips `ourHandler` when `event.defaultPrevented`; ignores `defaultPrevented` when `checkForDefaultPrevented: false`.
  - `createEventBus`: `on`/`emit`/`off`/`once`/`clear`/`listenerCount`; `off(event, fn)` cancels `once`; unsubscribing/adding inside `emit` does not skip siblings or loop; `once` unsubscribes before invoking even if handler throws.
  - `useEventListener`: attaches to `Window`/element/Vue component ref, reacts to target/event/capture changes without duplicate listeners, stops on `stop()` and `effectScope().stop()`, skips invalid targets cleanly, and respects `capture` matching on removal.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/events/target.ts` and `packages/ui/src/events/eventManagement.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(events): implementar target helper y gestion de eventos (HEAD.025)`).

---

### Task 2: Resize observer (`HEAD.026`)

**Files:**
- Create: `packages/ui/src/events/resizeObserver.ts`
- Test: `packages/ui/tests/events-resize-observer.test.ts`

**Interfaces:**
- Consumes: `PXMaybeElement`, `resolveElement`, `registerScopeCleanup` from `./target`
- Produces: `PXObserverHandle`, `PXResizeObserverOptions`, `useResizeObserver`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) with mock `ResizeObserver`:
  - Single target and deduplicated target array.
  - Target replacement and `disabled` reactive toggle disconnect previous observer cleanly.
  - Invalid `box` falls back to `'content-box'`; `observe()` throwing `TypeError` with `box` retries without `box`.
  - Missing `ResizeObserver` returns `{ isSupported: false, stop }` safely without throwing.
  - `stop()` and `effectScope().stop()` disconnect observer.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/events/resizeObserver.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(events): implementar useResizeObserver (HEAD.026)`).

---

### Task 3: Intersection observer (`HEAD.027`)

**Files:**
- Create: `packages/ui/src/events/intersectionObserver.ts`
- Test: `packages/ui/tests/events-intersection-observer.test.ts`

**Interfaces:**
- Consumes: `PXMaybeElement`, `resolveElement`, `registerScopeCleanup` from `./target`
- Produces: `PXIntersectionObserverOptions`, `PXIntersectionObserverHandle`, `useIntersectionObserver`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) with mock `IntersectionObserver`:
  - Single and multi-target observation; reactive `isIntersecting` updates.
  - `once: true` unobserves each intersecting target individually and disconnects once all targets have intersected.
  - Invalid `threshold` values (`NaN`, `-1`, `2`) sanitized/filtered to finite `[0, 1]` (fallback `0`); `SyntaxError` on malformed `rootMargin` retries omitting `rootMargin`.
  - Reactive `root`, `target`, `disabled` cleanup and missing `IntersectionObserver` fallback (`isSupported: false`).
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/events/intersectionObserver.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(events): implementar useIntersectionObserver (HEAD.027)`).

---

### Task 4: Mutation observer (`HEAD.028`)

**Files:**
- Create: `packages/ui/src/events/mutationObserver.ts`
- Test: `packages/ui/tests/events-mutation-observer.test.ts`

**Interfaces:**
- Consumes: `PXMaybeElement`, `resolveElement`, `registerScopeCleanup` from `./target`
- Produces: `PXMutationObserverOptions`, `PXMutationObserverHandle`, `useMutationObserver`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`):
  - Real jsdom DOM mutations trigger callback (`childList` default when no flags passed).
  - Invalid option combinations (`attributeFilter` with `attributes: false`, `characterDataOldValue` with `characterData: false`, `attributeFilter` alone) normalized without throwing.
  - `takeRecords()` returns records when active and `[]` after `stop()` or when unsupported.
  - Reactive `target`/`disabled` and `effectScope().stop()` disconnect observer.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/events/mutationObserver.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(events): implementar useMutationObserver (HEAD.028)`).

---

### Task 5: Drag and drop con Pointer Events y teclado (`HEAD.029`)

**Files:**
- Create: `packages/ui/src/events/dragAndDrop.ts`
- Test: `packages/ui/tests/events-drag-and-drop.test.ts`

**Interfaces:**
- Consumes: `PXMaybeElement`, `resolveElement`, `registerScopeCleanup` from `./target`, `useEventListener` from `./eventManagement`
- Produces: `PXDragAxis`, `PXDragPosition`, `PXDragPayload`, `PXDraggableOptions`, `PXDraggableReturn`, `PXDropZoneOptions`, `PXDropZoneReturn`, `useDraggable`, `useDropZone`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`):
  - Pointer drag respects `threshold` (below threshold does not start drag; click is safe), ignores `button !== 0` and mismatched `pointerId`, clamps `axis: 'x' | 'y'`, enters/leaves overlapping zones (last registered wins), honors `group` and `accept(payload)`, and drops on `pointerup`.
  - Cancellation via `pointercancel`, `Escape`, `cancel()`, and scope unmount clears listeners/state and fires `onDragLeave`/`onDragEnd(..., null, true)` once (no-op if drag had not started).
  - Disabling or stopping the active drop zone mid-drag fires `onDragLeave` and clears `activeDropZoneId`.
  - Keyboard drag (`Space`/`Enter` start, `ArrowRight`/`ArrowDown`/`ArrowLeft`/`ArrowUp` cycle compatible zones and update `position`/`delta` by `keyboardStep`, `Space`/`Enter` drop, `Escape` cancel), ignoring `isComposing`, modifier keys, and editable child elements (`input`/`textarea`/`select`/`contenteditable`).
  - `dragProps` (`draggable: 'false'`, `data-px-dragging`, `data-px-drag-disabled`, `aria-disabled`) and `dropZoneProps` (`data-px-drop-over`, `data-px-drop-disabled`).
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/events/dragAndDrop.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(events): implementar useDraggable y useDropZone (HEAD.029)`).

---

### Task 6: Export `@primaxui/ui/events`, suite SSR, bundle budget y validación de paquete

**Files:**
- Create: `packages/ui/src/events/index.ts`
- Create: `packages/ui/tests/events-ssr.test.ts`
- Modify: `packages/ui/vite.config.ts`
- Modify: `packages/ui/package.json`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Write failing SSR test** (`// @vitest-environment node`) in `packages/ui/tests/events-ssr.test.ts` importing all exports from `../src/events/index` and asserting no-op safety for `useEventListener`, `useResizeObserver`, `useIntersectionObserver`, `useMutationObserver`, `useDraggable`, `useDropZone`, plus full functionality of `composeEventHandlers` and `createEventBus` in Node.
- [ ] **Step 2: Create `packages/ui/src/events/index.ts` and update config/export/CI files:**
  - `packages/ui/vite.config.ts`: add `events: 'src/events/index.ts'`.
  - `packages/ui/package.json`: add `"./events": { "types": "./dist/events/index.d.ts", "import": "./dist/events.js" }`.
  - `scripts/check-bundle.mjs`: add `UI events` budget `16 * 1024` / `5 * 1024`.
  - `apps/playground/tests/package-exports.test.mjs`: add `./events` to `publicEntrypoints`, verify exported functions, assert zero `.css` and zero cross-subpath coupling (`headless`/`focus`/`layers`/`state`/`a11y`).
  - `apps/playground/tests/types/public-api.ts`: type assertions + negative `@ts-expect-error` for `PXDragAxis` and `PXEventBus` payload types.
  - `apps/playground/fixtures/ui-only/App.vue`: minimal usage of `@primaxui/ui/events` (`useDraggable`, `useDropZone`, `useResizeObserver`).
  - `.github/workflows/ci.yml`: verify `dist/events.js` and `dist/events/index.d.ts` existence in tarball check.
- [ ] **Step 3: Run full verification** (`prettier --write`, `format:check`, `lint`, `typecheck`, `pnpm test`, `pnpm pkg:check`, `pnpm check:bundle`, `pnpm check:secrets`, tarball consumer smoke checks `consumer` + `ui-only`, and E2E across Chromium, Firefox, WebKit).
- [ ] **Step 4: Commit** (`feat(events): exportar @primaxui/ui/events con validacion de paquete y bundle`).

---

### Task 7: Revisión independiente del branch, correcciones y cierre documental

- [ ] **Step 1:** Lanzar un revisor automatizado de solo lectura sobre el diff `main..HEAD` en `feat/events`.
- [ ] **Step 2:** Resolver cualquier hallazgo crítico o importante con TDD (`RED → GREEN`), re-ejecutar la verificación completa afectada y confirmar verde.
- [ ] **Step 3:** Actualizar `primaxui-planning/PROGRESS.md` (`86` `COMPLETADA`, `16` `EN_CURSO`, `598` `PENDIENTE`), `primaxui-planning/context/HANDOFF.md` y fichas `head.025`–`head.029`. Commit de cierre documental.
