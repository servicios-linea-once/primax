# PrimaxUI Layers, Overlay, Positioning & Scroll Lock Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar `HEAD.010`–`HEAD.014` (`createOutsideInteraction`, `createScrollLock`, `computePositionFromRects`/`computeElementPosition`/`autoUpdatePosition`, `PXDismissableLayer` y `PXOverlay`) como subpath CSS-free y cero-dependencias `@primaxui/ui/layers`, reutilizando `createScrollLock` en `PXDialog.vue`.

**Architecture:** Cinco módulos cohesionados bajo `packages/ui/src/layers/` sin importar CSS ni depender de `headless/` o `focus/`. `outsideInteraction.ts` y `scrollLock.ts` se construyen primero para ser reutilizados directamente por `PXDismissableLayer.ts`, `PXOverlay.ts` y `PXDialog.vue`. La pila de capas anidadas usa `provide`/`inject` con clave `Symbol` e inserción top-down en `onBeforeMount` (replicando el aprendizaje de `HEAD.005`–`009`).

**Tech Stack:** Vue 3.5 (`defineComponent`, `h`, `provide`, `inject`), TypeScript estricto (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vite library mode, Vitest 4 (jsdom + entorno `node` para SSR), `publint`, `attw`, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-layers-design.md`

## Global Constraints

- Cero dependencias runtime nuevas en `packages/ui/package.json` (`peerDependencies: { vue: "^3.5.0" }`).
- `@primaxui/ui/layers` es estrictamente CSS-free y no importa desde `packages/ui/src/headless/` ni `packages/ui/src/focus/`.
- `@primaxui/ui/headless` permanece `<= 8 KiB` raw / `<= 3 KiB` gzip y `@primaxui/ui/focus` permanece `<= 18 KiB` raw / `<= 6 KiB` gzip.
- Nuevo presupuesto `UI layers` en `scripts/check-bundle.mjs`: `<= 18 KiB` raw / `<= 6 KiB` gzip (contando chunks compartidos transitivos).
- Cero acceso a `document`/`window`/`Node`/`ResizeObserver` durante SSR (`// @vitest-environment node`).
- TypeScript: `erasableSyntaxOnly: true` (sin `enum` ni parameter properties) y `noUncheckedIndexedAccess: true`.
- `PXDialog.vue` solo adopta `createScrollLock` (`HEAD.013`); mantiene `<dialog>.showModal()` y sus contratos públicos actuales.
- Todos los componentes exportados preservan `name` explícito (`PXDismissableLayer`, `PXOverlay`).

## Review Focus

- **Arrastre interior→exterior en `event: 'click'`:** si el usuario pulsa dentro del contenedor, arrastra y suelta fuera, no debe dispararse `pointerDownOutside`/`dismiss`. (Cubierto en Task 1)
- **Anidamiento en plantilla y portales teleportados:** un `<PXDismissableLayer>` hijo montado en plantilla o teleportado a `document.body` debe quedar por encima del padre en la pila lógica y las interacciones dentro del hijo no deben cerrar al padre. (Cubierto en Task 4)
- **Scroll lock concurrente e idempotencia:** dos bloqueos simultáneos sobre el mismo elemento + doble `lock()` en la misma instancia deben mantener `overflow: hidden` y los estilos originales hasta que ambos liberen; `unlock()` extra no debe lanzar error ni borrar estilos previos. (Cubierto en Task 2)
- **Opciones numéricas inválidas y floating más grande que boundary:** `NaN`/`Infinity` en `offset`/`padding`/`arrowSize` deben caer a defaults seguros y `shift` no debe producir coordenadas invertidas o `NaN` cuando `floating.width > boundary.width`. (Cubierto en Task 3)
- **Escape durante composición IME y clic interior en `PXOverlay`:** `Escape` con `event.isComposing === true` no debe cerrar `PXDismissableLayer`; un clic en un hijo dentro del slot de `PXOverlay` no debe emitir `dismiss`. (Cubierto en Tasks 4 y 5)

---

### Task 1: Outside interaction (`HEAD.014`)

**Files:**
- Create: `packages/ui/src/layers/outsideInteraction.ts`
- Test: `packages/ui/tests/layers-outside.test.ts`

**Interfaces:**
- Consumes: none (standalone DOM/SSR utility)
- Produces:
  - `export interface PXOutsideInteractionOptions { enabled?: () => boolean; ignore?: () => ReadonlyArray<Element | null | undefined>; event?: 'pointerdown' | 'click'; detectFocusOutside?: boolean; onPointerDownOutside?: (event: CustomEvent<{ originalEvent: PointerEvent | MouseEvent }>) => void; onFocusOutside?: (event: CustomEvent<{ originalEvent: FocusEvent }>) => void; onInteractOutside?: (event: CustomEvent<{ originalEvent: Event }>) => void }`
  - `export interface PXOutsideInteractionController { start: () => void; stop: () => void; readonly active: boolean }`
  - `export function isEventInside(event: Event, roots: ReadonlyArray<Element | null | undefined>): boolean`
  - `export function createOutsideInteraction(getContainer: () => Element | null | undefined, options?: PXOutsideInteractionOptions): PXOutsideInteractionController`

- [ ] **Step 1: Write the failing tests**
  In `packages/ui/tests/layers-outside.test.ts`, test:
  - `isEventInside` returns `true` for target inside root, `true` via `composedPath()` for detached node, and `false` for sibling or `null`.
  - `pointerdown` outside invokes `onPointerDownOutside` and `onInteractOutside`; `pointerdown` inside container or inside `ignore()` invokes neither.
  - Canceling `onPointerDownOutside` with `event.preventDefault()` prevents `onInteractOutside`.
  - `focusin` outside invokes `onFocusOutside` and `onInteractOutside`; `detectFocusOutside: false` skips it.
  - `event: 'click'` ignores drag started inside and released outside, while firing for genuine outside click.
  - `start()`/`stop()` are idempotent and `stop()` removes all document listeners.
- [ ] **Step 2: Run test to verify failure**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-outside.test.ts`
  Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/layers/outsideInteraction.ts`**
  Guard all DOM globals (`typeof document === 'undefined'`, `typeof Node === 'undefined'`, `typeof CustomEvent === 'undefined'`). Use capture-phase `pointerdown` to record `pointerStartedInside` for `event: 'click'`. Dispatch cancelable `CustomEvent` objects (calling `onPointerDownOutside`/`onFocusOutside`, then `onInteractOutside` only if `!subEvent.defaultPrevented`).
- [ ] **Step 4: Run test to verify pass**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-outside.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add packages/ui/src/layers/outsideInteraction.ts packages/ui/tests/layers-outside.test.ts && git commit -m "feat(layers): implementar outsideInteraction (HEAD.014)"`

---

### Task 2: Scroll lock (`HEAD.013`) y adopción en `PXDialog.vue`

**Files:**
- Create: `packages/ui/src/layers/scrollLock.ts`
- Modify: `packages/ui/src/components/dialog/PXDialog.vue`
- Test: `packages/ui/tests/layers-scroll-lock.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `export interface PXScrollLockOptions { reserveScrollbarGap?: boolean }`
  - `export interface PXScrollLockController { lock: () => void; unlock: () => void; readonly locked: boolean }`
  - `export function createScrollLock(target?: () => HTMLElement | null | undefined, options?: PXScrollLockOptions): PXScrollLockController`

- [ ] **Step 1: Write the failing tests**
  In `packages/ui/tests/layers-scroll-lock.test.ts`, test:
  - `lock()` sets `overflow: 'hidden'` and `data-px-scroll-locked="true"` on `document.body`; `unlock()` restores prior inline `overflow` (e.g., `'auto'`), `paddingRight` (e.g., `'4px'`), and removes `data-px-scroll-locked`.
  - Scrollbar gap compensation adds `innerWidth - clientWidth` (for `document.body`) or `offsetWidth - clientWidth` (for custom container) to computed `paddingRight`; `reserveScrollbarGap: false` skips padding change.
  - Overlapping locks: two instances keep scroll locked when the first unlocks and restore only when the second unlocks.
  - Idempotency: calling `lock()` twice on one instance or calling `unlock()` when unlocked leaves refCount and inline styles consistent.
  - `PXDialog` integration: mounting `PXDialog` with `modelValue: true` locks `document.body`, closing (`modelValue: false`) unlocks it, and unmounting while open unlocks it.
- [ ] **Step 2: Run test to verify failure**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-scroll-lock.test.ts`
  Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/layers/scrollLock.ts` and adopt in `PXDialog.vue`**
  Use a module-level `WeakMap<HTMLElement, LockRecord>` storing `{ count, overflow, paddingRight, hadAttr, prevAttr }`. In `PXDialog.vue`, import `createScrollLock` from `../../layers/scrollLock`, call `scrollLock.lock()` inside the `if (open)` branch, `scrollLock.unlock()` in the `else` branch (and when `!open && !element.open`), and `scrollLock.unlock()` in `onBeforeUnmount`.
- [ ] **Step 4: Run tests to verify pass**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-scroll-lock.test.ts tests/hydration.test.ts tests/ssr.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add packages/ui/src/layers/scrollLock.ts packages/ui/src/components/dialog/PXDialog.vue packages/ui/tests/layers-scroll-lock.test.ts && git commit -m "feat(layers): implementar scrollLock y adoptarlo en PXDialog (HEAD.013)"`

---

### Task 3: Positioning engine (`HEAD.012`)

**Files:**
- Create: `packages/ui/src/layers/positioning.ts`
- Test: `packages/ui/tests/layers-positioning.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `export type PXPlacementSide = 'top' | 'right' | 'bottom' | 'left'`
  - `export type PXPlacementAlign = 'start' | 'center' | 'end'`
  - `export type PXPlacement = PXPlacementSide | `${PXPlacementSide}-${'start' | 'end'}``
  - `export interface PXPositionRect { x: number; y: number; width: number; height: number }`
  - `export interface PXPositionOptions { placement?: PXPlacement; offset?: number; crossOffset?: number; flip?: boolean; shift?: boolean; padding?: number; arrowSize?: number; arrowPadding?: number; boundary?: PXPositionRect }`
  - `export interface PXPositionResult { x: number; y: number; placement: PXPlacement; side: PXPlacementSide; align: PXPlacementAlign; arrow?: { x?: number; y?: number } }`
  - `export function computePositionFromRects(anchor: PXPositionRect, floating: { width: number; height: number }, options?: PXPositionOptions): PXPositionResult`
  - `export function computeElementPosition(anchor: Element | null | undefined, floating: HTMLElement | null | undefined, options?: Omit<PXPositionOptions, 'boundary'> & { boundary?: Element | PXPositionRect; apply?: boolean }): PXPositionResult | null`
  - `export function autoUpdatePosition(anchor: Element | null | undefined, floating: HTMLElement | null | undefined, onUpdate: (result: PXPositionResult) => void, options?: Omit<PXPositionOptions, 'boundary'> & { boundary?: Element | PXPositionRect; apply?: boolean }): () => void`

- [ ] **Step 1: Write the failing tests**
  In `packages/ui/tests/layers-positioning.test.ts`, test:
  - All 12 placements (`top`, `top-start`, `top-end`, `right`, `right-start`, `right-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, `left-end`) with `offset` and `crossOffset`.
  - `flip: true` flips `bottom → top` (preserving `align`, e.g., `bottom-start → top-start`) when bottom overflows and top has more space; `flip: false` keeps original side.
  - `shift: true` clamps cross-axis within `boundary` + `padding`; when `floating` exceeds boundary width, returns finite non-inverted `boundary.x + padding` without `NaN`.
  - `arrowSize > 0` computes `arrow.x` (top/bottom) or `arrow.y` (left/right) centered on anchor and clamped to `[arrowPadding, size - arrowSize - arrowPadding]`.
  - Invalid numeric inputs (`NaN`, `Infinity`) sanitize cleanly to defaults (`offset: 0`, `padding: 8`, `arrowPadding: 4`, `arrowSize: 0`).
  - `computeElementPosition` with `apply: true` writes `style.transform`, `data-side`, `data-align`, and `--px-arrow-x`/`--px-arrow-y`.
  - `autoUpdatePosition` runs immediately, reacts to `resize`/`scroll` (coalesced via `requestAnimationFrame`), uses `ResizeObserver` when present, and cleans up all listeners/observer on returned cleanup.
- [ ] **Step 2: Run test to verify failure**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-positioning.test.ts`
  Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/layers/positioning.ts`**
  Keep `computePositionFromRects` pure with zero DOM references. Implement `sanitizeNumber(value, fallback)` checking `Number.isFinite`. Handle `requestAnimationFrame` coalescing with synchronous fallback if unavailable, and clean up listeners, pending RAF, and `ResizeObserver` in `cleanup()`.
- [ ] **Step 4: Run test to verify pass**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-positioning.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add packages/ui/src/layers/positioning.ts packages/ui/tests/layers-positioning.test.ts && git commit -m "feat(layers): implementar positioning cero-deps con autoUpdate (HEAD.012)"`

---

### Task 4: Dismissable layer (`HEAD.010`)

**Files:**
- Create: `packages/ui/src/layers/PXDismissableLayer.ts`
- Test: `packages/ui/tests/layers-dismissable.test.ts`

**Interfaces:**
- Consumes: `createOutsideInteraction`, `isEventInside` from `./outsideInteraction`
- Produces:
  - `export interface PXDismissableLayerProps { as?: string; active?: boolean; disableOutsidePointerEvents?: boolean; ignore?: ReadonlyArray<Element | null | undefined> }`
  - `export const PXDismissableLayer` (`name: 'PXDismissableLayer'`), emits `escapeKeyDown`, `pointerDownOutside`, `focusOutside`, `interactOutside`, `dismiss`.

- [ ] **Step 1: Write the failing tests**
  In `packages/ui/tests/layers-dismissable.test.ts`, test:
  - Topmost active layer handles `Escape` (emits `escapeKeyDown` + `dismiss('escape')`); `preventDefault()` in `escapeKeyDown` blocks `dismiss`.
  - `Escape` with `isComposing: true` or `defaultPrevented: true` is ignored.
  - Template-nested `<PXDismissableLayer>` (parent wrapping child) keeps child on top of `layerStack`: pressing `Escape` closes only child first, then parent on second `Escape`.
  - Portaled/logical child layer (`Teleport` to `document.body`): clicking inside child does NOT dismiss parent or child; clicking outside both dismisses only child.
  - `active: false` removes layer from active top handling without losing parent's ability to handle `Escape`.
  - `disableOutsidePointerEvents: true` sets `document.body.style.pointerEvents = 'none'` and layer `style.pointerEvents = 'auto'`; nested layers ref-count and restore original `body.style.pointerEvents` only when the last disabling layer closes/unmounts.
  - Invalid tag `:as="'script'"` falls back safely to `'div'`.
- [ ] **Step 2: Run test to verify failure**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-dismissable.test.ts`
  Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/layers/PXDismissableLayer.ts`**
  Use `Symbol('PXDismissableLayerContext')` with `provide`/`inject` and register in `onBeforeMount` (top-down) so nested template layers always stack `parent` before `child`. Include all descendant entries' elements in `ignore` when calling `createOutsideInteraction` for a parent layer. Reference-count `document.body.style.pointerEvents` with saved prior inline value.
- [ ] **Step 4: Run test to verify pass**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-dismissable.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add packages/ui/src/layers/PXDismissableLayer.ts packages/ui/tests/layers-dismissable.test.ts && git commit -m "feat(layers): implementar PXDismissableLayer con pila logica anidada (HEAD.010)"`

---

### Task 5: Overlay (`HEAD.011`)

**Files:**
- Create: `packages/ui/src/layers/PXOverlay.ts`
- Test: `packages/ui/tests/layers-overlay.test.ts`

**Interfaces:**
- Consumes: `createScrollLock` from `./scrollLock`
- Produces:
  - `export interface PXOverlayProps { open?: boolean; as?: string; lockScroll?: boolean; closeOnClick?: boolean; ariaHidden?: boolean }`
  - `export const PXOverlay` (`name: 'PXOverlay'`), emits `click`, `dismiss`.

- [ ] **Step 1: Write the failing tests**
  In `packages/ui/tests/layers-overlay.test.ts`, test:
  - `open: false` renders nothing; `open: true` renders `role="presentation"`, `data-state="open"`, `aria-hidden="true"` (and respects `ariaHidden: false`).
  - Clicking overlay root emits `click` and `dismiss`; clicking child inside default slot emits `click` but NOT `dismiss`.
  - `closeOnClick: false` emits `click` but NOT `dismiss`.
  - `lockScroll: true` acquires `createScrollLock` when `open: true`, unlocks when `open` changes to `false`, and unlocks on unmount.
  - Invalid tag `:as="'iframe'"` falls back safely to `'div'`.
- [ ] **Step 2: Run test to verify failure**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-overlay.test.ts`
  Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/layers/PXOverlay.ts`**
  Validate `as` with a simple allowlist regex matching safe structural HTML tags (excluding `script`, `style`, `iframe`, `object`, `embed`, fallback `'div'`). Wait for `watchPostEffect` to synchronize `scrollLock.lock()`/`unlock()` with `props.open && props.lockScroll`, and always `scrollLock.unlock()` in `onBeforeUnmount`.
- [ ] **Step 4: Run test to verify pass**
  Run: `pnpm --filter @primaxui/ui exec vitest run tests/layers-overlay.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add packages/ui/src/layers/PXOverlay.ts packages/ui/tests/layers-overlay.test.ts && git commit -m "feat(layers): implementar PXOverlay headless (HEAD.011)"`

---

### Task 6: Export `@primaxui/ui/layers`, SSR suite, bundle budget y validación de paquete

**Files:**
- Create: `packages/ui/src/layers/index.ts`
- Create: `packages/ui/tests/layers-ssr.test.ts`
- Modify: `packages/ui/vite.config.ts`
- Modify: `packages/ui/package.json`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: Tasks 1–5
- Produces: public ESM + `.d.ts` entrypoint `@primaxui/ui/layers` (zero `.css`, zero imports from `headless/`/`focus/`).

- [ ] **Step 1: Write failing SSR test**
  In `packages/ui/tests/layers-ssr.test.ts` (`// @vitest-environment node`), test:
  - Importing `@primaxui/ui/layers` entry module in Node succeeds without DOM globals.
  - `renderToString` works for `PXDismissableLayer` and `PXOverlay` (`open: true` and `open: false`, including `lockScroll: true`).
  - `isEventInside`, `createOutsideInteraction` (`start`/`stop`/`active === false`), `createScrollLock` (`lock`/`unlock`/`locked === false`), `computePositionFromRects`, `computeElementPosition` (`null`), and `autoUpdatePosition` (returns no-op cleanup) execute safely in Node.
- [ ] **Step 2: Create `packages/ui/src/layers/index.ts` and export wiring**
  Export all symbols and types from Tasks 1–5. Wire `layers` into `packages/ui/vite.config.ts`, `packages/ui/package.json`, `scripts/check-bundle.mjs` (`16 * 1024` raw, `5 * 1024` gzip), `package-exports.test.mjs`, `public-api.ts` (including `@ts-expect-error` for invalid `PXPlacement`), `fixtures/ui-only/App.vue`, and `.github/workflows/ci.yml` (`dist/layers.js` + `dist/layers/index.d.ts`).
- [ ] **Step 3: Run full unit, build, package, bundle, secrets, tarball smoke and E2E verification**
  Run:
  - `pnpm format:check` (or `prettier --write` on touched files first)
  - `pnpm lint`
  - `pnpm typecheck`
  - `pnpm test`
  - `pnpm build`
  - `pnpm pkg:check`
  - `pnpm check:bundle` (also assert `dist/layers.js` and transitive chunks contain zero `.css` and zero imports from `headless`/`focus`)
  - `pnpm check:secrets`
  - Tarball consumer smoke checks (`consumer` + `ui-only`, mirroring `.github/workflows/ci.yml`)
  - `pnpm test:e2e` across Chromium, Firefox, WebKit
- [ ] **Step 4: Commit**
  Stage all Task 6 files and commit: `feat(layers): exportar @primaxui/ui/layers con validacion de paquete y bundle`

---

### Task 7: Revisión independiente del branch, correcciones y cierre documental

- [ ] **Step 1:** Lanzar un revisor de solo lectura sobre el diff `main..HEAD` en `feat/layers` (`git diff main...HEAD`).
- [ ] **Step 2:** Resolver cualquier hallazgo crítico o importante con TDD (`RED → GREEN`), re-ejecutar verificación afectada y confirmar verde.
- [ ] **Step 3:** Actualizar `primaxui-planning/PROGRESS.md` (71 `COMPLETADA`, 16 `EN_CURSO`, 613 `PENDIENTE`), `primaxui-planning/context/HANDOFF.md` y fichas `head.010`–`head.014` con commits, métricas reales, decisiones y minors diferidos. Commit de cierre documental.
