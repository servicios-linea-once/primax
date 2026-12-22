# PrimaxUI Virtualization, Gestures, Touch & Pointer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar `HEAD.030`–`HEAD.033` (`computeVirtualRange`, `useVirtualList`, `normalizePointerType`, `usePointer`, `computeTouchMetrics`, `useTouch`, `useGestures`) como subpath CSS-free y cero-dependencias `@primaxui/ui/interactions`.

**Architecture:** Un helper mínimo (`dom.ts`) compartido por cuatro módulos en `packages/ui/src/interactions/`, sin CSS ni imports desde subpaths previos (`headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `internal/`). `pointer.ts` y `touch.ts` alimentan `gestures.ts` directamente.

**Tech Stack:** Vue 3.5 (`ref`, `shallowRef`, `computed`, `watch`, `getCurrentScope`, `onScopeDispose`, `MaybeRefOrGetter`, `toValue`), TypeScript estricto (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vite library mode, Vitest 4 (jsdom + `node` SSR), `publint`, `attw`, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-interactions-design.md`

## Global Constraints

- Cero dependencias runtime nuevas en `packages/ui/package.json` (`peerDependencies: { vue: "^3.5.0" }`).
- `@primaxui/ui/interactions` es estrictamente CSS-free y no importa desde `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/` ni `internal/`.
- Presupuestos de todos los subpaths previos intactos.
- Nuevo presupuesto `UI interactions` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
- Cero acceso a `document`/`window`/`Element`/`ResizeObserver` durante SSR (`// @vitest-environment node`).
- TypeScript: `erasableSyntaxOnly: true` y `noUncheckedIndexedAccess: true`.

## Review Focus

- **Colisión de `pointerId` ausente y `setPointerCapture` que lanza:** `pointerId` faltante debe usar sentinel `-1` (no `1`), y errores de `setPointerCapture`/`releasePointerCapture` no deben abortar `onDown`/`onUp`. (Cubierto en Task 1)
- **Reseteo de baseline de `pinch` y `disabled` dinámico en `useTouch`:** pasar de 2 toques a 1 y volver a 2 debe recalcular `baseDistance`/`baseAngle` (no heredar escala previa); `disabled = true` debe limpiar estado e invocar `onCancel` una sola vez. (Cubierto en Task 2)
- **Arbitraje entre `pinch`, `longPress`, `pan`, `swipe`, `tap` y `doubleTap`:** un `pinch` o `longPress` no debe emitir `tap`/`swipe` al soltar; un `tap` seguido de otro dentro de `doubleTapDelayMs` emite `onDoubleTap` y reinicia el ciclo; `disabled = true` limpia el timer de `longPress`. (Cubierto en Task 3)
- **Configuración inválida y estabilidad en `computeVirtualRange`/`useVirtualList`:** `count <= 0`, `NaN`, `Infinity`, tamaños `<= 0` y `overscan` negativo no deben lanzar ni devolver rangos corruptos; `measureElement` con deltas `< 0.5px` no debe mutar `measuredSizes`; `onCleanup` debe registrarse antes de `observe()`. (Cubierto en Task 4)
- **Aislamiento SSR sin leaks globales:** `usePointer`, `useTouch`, `useGestures` y `useVirtualList` no deben registrar watchers ni mutar estado global en Node SSR; `useVirtualList` debe respetar `initialViewportSize` en SSR. (Cubierto en Task 5)

---

### Task 1: Helper interno `dom.ts` y `usePointer` (`HEAD.033`)

**Files:**
- Create: `packages/ui/src/interactions/dom.ts`
- Create: `packages/ui/src/interactions/pointer.ts`
- Test: `packages/ui/tests/interactions-pointer.test.ts`

**Interfaces:**
- Produces (`dom.ts`): `PXInteractionTarget`, `resolveDomElement`, `registerCleanup`, `isFiniteNumber`.
- Produces (`pointer.ts`): `PXPointerKind`, `PXPointerSample`, `PXPointerOptions`, `PXPointerReturn`, `normalizePointerType`, `usePointer`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) covering:
  - `normalizePointerType` (`mouse`, `touch`, `pen`, uppercase/unknown).
  - `onDown`/`onMove`/`onUp` deltas, velocity (`dt > 0` and `dt === 0`), `activePointers`, `primaryOnly: true` vs `false`.
  - Missing `pointerId` uses sentinel `-1` without colliding with `pointerId: 1`.
  - `setPointerCapture`/`releasePointerCapture` throwing `DOMException` does not break drag flow.
  - Dynamic `disabled = true`, `pointercancel`, re-entrant `stop()` inside callback, and `effectScope().stop()` cleanup.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/interactions/dom.ts` and `packages/ui/src/interactions/pointer.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(interactions): implementar dom helper y usePointer (HEAD.033)`).

---

### Task 2: `useTouch` y geometría multi-touch (`HEAD.032`)

**Files:**
- Create: `packages/ui/src/interactions/touch.ts`
- Test: `packages/ui/tests/interactions-touch.test.ts`

**Interfaces:**
- Consumes: `PXInteractionTarget`, `resolveDomElement`, `registerCleanup` from `./dom`
- Produces: `PXTouchPoint`, `PXPinchState`, `PXTouchOptions`, `PXTouchReturn`, `computeTouchMetrics`, `useTouch`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) covering:
  - `computeTouchMetrics` distance, angle (degrees), and center.
  - Single touch `start`/`move`/`end` with `pinch === null`.
  - Two-touch `pinch` `scale`/`rotation`, baseline reset when dropping to 1 touch and returning to 2, and `baseDistance === 0` returning `scale: 1`.
  - `touchcancel`, dynamic `disabled = true` firing `onCancel` with snapshot, and `scope.stop()` cleanup.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/interactions/touch.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(interactions): implementar useTouch y computeTouchMetrics (HEAD.032)`).

---

### Task 3: `useGestures` sobre `usePointer` y `useTouch` (`HEAD.031`)

**Files:**
- Create: `packages/ui/src/interactions/gestures.ts`
- Test: `packages/ui/tests/interactions-gestures.test.ts`

**Interfaces:**
- Consumes: `usePointer` from `./pointer`, `useTouch`, `PXPinchState` from `./touch`, `PXInteractionTarget`, `registerCleanup` from `./dom`
- Produces: `PXSwipeDirection`, `PXGesturePoint`, `PXSwipeEvent`, `PXPanEvent`, `PXGesturesOptions`, `PXGesturesReturn`, `useGestures`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) with fake timers where needed:
  - `onTap` and `onDoubleTap` within `doubleTapDelayMs` (resets pair so 3rd tap starts fresh).
  - `onLongPress` fires after `longPressDelayMs` and suppresses `onTap`/`onSwipe` on release; canceled by moving beyond `tapThreshold`, `disabled = true`, or `stop()`.
  - `onPanStart`/`onPan`/`onPanEnd` past `tapThreshold`, suppressing `onTap`.
  - `onSwipe` in all 4 directions (`left`, `right`, `up`, `down`) respecting `swipeThreshold` and `swipeVelocity`.
  - `onPinch` from multi-touch suppresses pending `longPress`, `tap`, and `swipe`.
  - Invalid negative/`NaN` thresholds sanitized safely.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/interactions/gestures.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(interactions): implementar useGestures (HEAD.031)`).

---

### Task 4: `computeVirtualRange` y `useVirtualList` (`HEAD.030`)

**Files:**
- Create: `packages/ui/src/interactions/virtualization.ts`
- Test: `packages/ui/tests/interactions-virtualization.test.ts`

**Interfaces:**
- Consumes: `registerCleanup`, `isFiniteNumber` from `./dom`
- Produces: `PXVirtualOrientation`, `PXVirtualItem`, `PXVirtualRangeInput`, `PXVirtualRangeResult`, `PXVirtualListOptions`, `PXVirtualListReturn`, `computeVirtualRange`, `useVirtualList`.

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) covering:
  - `computeVirtualRange`: fixed size O(1) math, variable function `estimateSize`, `measuredSizes` overrides, `overscan`, empty/invalid inputs (`count <= 0`, `NaN`, `Infinity`, negative `overscan`, size `<= 0`).
  - `useVirtualList`: vertical & horizontal `containerProps`/`wrapperProps`, `measureElement` ignoring `< 0.5px` deltas and updating `totalSize` on `>= 0.5px`, `resetMeasurements()`, `scrollToIndex` (`auto`/`start`/`center`/`end` + out-of-range clamp), reactive `items` updates, `scroll` listener updates, and `ResizeObserver` `onCleanup` before `observe()`.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `packages/ui/src/interactions/virtualization.ts`.**
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(interactions): implementar virtualizacion 1D (HEAD.030)`).

---

### Task 5: Export `@primaxui/ui/interactions`, suite SSR, bundle budget y validación de paquete

**Files:**
- Create: `packages/ui/src/interactions/index.ts`
- Create: `packages/ui/tests/interactions-ssr.test.ts`
- Modify: `packages/ui/vite.config.ts`
- Modify: `packages/ui/package.json`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Write failing SSR test** (`// @vitest-environment node`) verifying pure helpers (`computeVirtualRange`, `normalizePointerType`, `computeTouchMetrics`), `useVirtualList` with `initialViewportSize` in Node, and zero watchers/leaks for `usePointer`, `useTouch`, `useGestures`.
- [ ] **Step 2: Create `packages/ui/src/interactions/index.ts` and update export/config/CI files** (`UI interactions` budget `16 * 1024` / `5 * 1024`, isolation check forbidding prior subpaths & `internal`, `@ts-expect-error` for `PXPointerKind` and `PXSwipeDirection`, live usage in `ui-only/App.vue`, `dist/interactions.js` + `dist/interactions/index.d.ts` in `ci.yml`).
- [ ] **Step 3: Run full verification** (`prettier`, `format:check`, `lint`, `typecheck`, `pnpm test`, `pnpm pkg:check`, `pnpm check:bundle`, `pnpm check:secrets`, tarball smoke `consumer` + `ui-only`, and E2E across Chromium, Firefox, WebKit).
- [ ] **Step 4: Commit** (`feat(interactions): exportar @primaxui/ui/interactions con validacion de paquete y bundle`).

---

### Task 6: Revisión independiente del branch, correcciones y cierre documental

- [ ] **Step 1:** Lanzar un revisor automatizado de solo lectura sobre el diff `main..HEAD` en `feat/interactions`.
- [ ] **Step 2:** Resolver cualquier hallazgo crítico o importante con TDD (`RED → GREEN`), re-ejecutar verificación completa y confirmar verde.
- [ ] **Step 3:** Actualizar `primaxui-planning/PROGRESS.md` (`90` `COMPLETADA`, `16` `EN_CURSO`, `594` `PENDIENTE`), `primaxui-planning/context/HANDOFF.md` y fichas `head.030`–`head.033`. Commit de cierre documental.
