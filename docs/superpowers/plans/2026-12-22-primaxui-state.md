# PrimaxUI State Primitives Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar `HEAD.015`–`HEAD.019` (`useControllableState`, `createCollection`/`PXCollection`, `useSelection`, `useFormControl`/`PXFormControl` y `useDisclosure`/`PXDisclosure`) como subpath CSS-free y cero-dependencias `@primaxui/ui/state`, y elevar `timeout-minutes` a `30` en `.github/workflows/ci.yml`.

**Architecture:** Cinco módulos cohesionados y renderless en `packages/ui/src/state/`, sin CSS ni imports desde `headless/`, `focus/` o `layers/`. `controllableState.ts` se construye primero para ser reutilizado por `selection.ts` y `disclosure.ts`. `PXCollectionItem` registra en `setup()` e invalida orden DOM con `orderVersion` en `onMounted`.

**Tech Stack:** Vue 3.5 (`useId`, `computed`, `ref`, `provide`, `inject`, `defineComponent`), TypeScript estricto (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vite library mode, Vitest 4 (jsdom + `node` SSR), `publint`, `attw`, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-state-design.md`

## Global Constraints

- Cero dependencias runtime nuevas en `packages/ui/package.json` (`peerDependencies: { vue: "^3.5.0" }`).
- `@primaxui/ui/state` es estrictamente CSS-free y no importa desde `packages/ui/src/headless/`, `packages/ui/src/focus/` ni `packages/ui/src/layers/`.
- Mantener intactos `PXInput.vue`, `PXTable.vue` y `PXRovingFocus.ts` y los presupuestos actuales de `UI JavaScript`, `UI headless`, `UI focus` y `UI layers`.
- Nuevo presupuesto `UI state` en `scripts/check-bundle.mjs`: `<= 14 KiB` raw / `<= 4 KiB` gzip (contando chunks compartidos transitivos).
- Cero acceso a `document`/`window`/`Node` durante SSR (`// @vitest-environment node`).
- TypeScript: `erasableSyntaxOnly: true` y `noUncheckedIndexedAccess: true`.
- `.github/workflows/ci.yml`: elevar `timeout-minutes: 15` → `30` y comprobar `dist/state.js` y `dist/state/index.d.ts` en el smoke test de tarball.
- Todos los componentes exportados preservan `name` explícito (`PXCollection`, `PXCollectionItem`, `PXFormControl`, `PXDisclosure`).

## Review Focus

- **Transición controlado → no controlado y `Object.is`:** pasar un prop de `true` a `undefined` debe conservar el último valor conocido en lugar de saltar al `defaultProp` inicial; escribir el mismo valor (`NaN`→`NaN` o `'a'`→`'a'`) no debe emitir `onChange`. (Cubierto en Task 1)
- **Comparador mixto montado/sin montar en `Collection`:** mezclar ítems con DOM conectado e ítems aún sin montar (`null`) debe ser estrictamente transitivo y determinista (sin reordenamientos aleatorios ni excepciones). (Cubierto en Task 2)
- **`disallowEmpty` + `selectRange` + `disabled` en `Selection`:** `deselect`/`toggle`/`clear` no deben vaciar cuando `disallowEmpty: true`; `selectRange` con extremo inexistente o en modo `'single'` o `disabled: true` debe ser no-op. (Cubierto en Task 3)
- **Deduplicación de `aria-describedby` e IDs SSR en `Form control`:** cuando `extraDescribedBy` ya contiene `errorId` o `descriptionId`, no debe duplicarse; `error: ''` o `false` no debe producir `aria-invalid` ni `errorId`. (Cubierto en Task 4)
- **Doble-toggle en `<button>` nativo y retorno de foco en `Disclosure`:** pulsar `Enter`/`Space` sobre un `<button>` no debe hacer doble-toggle; pulsar `Escape` dentro del contenido debe cerrar (si `closeOnEscape: true`) y enfocar el trigger conectado. (Cubierto en Task 5)

---

### Task 1: Controllable state (`HEAD.019`)

**Files:**
- Create: `packages/ui/src/state/controllableState.ts`
- Test: `packages/ui/tests/state-controllable.test.ts`

**Interfaces:**
- Consumes: Vue `computed`, `ref`, `watch`, `type WritableComputedRef`
- Produces:
  - `export interface PXControllableStateOptions<T> { prop: () => T | undefined; defaultProp: T | (() => T); onChange?: (value: T) => void }`
  - `export function useControllableState<T>(options: PXControllableStateOptions<T>): WritableComputedRef<T>`

- [ ] **Step 1: Write failing tests** for uncontrolled default value & factory, controlled read/write without mutation, no redundant `onChange` on `Object.is` equality (including `NaN`), and preserving last controlled value when transitioning from controlled (`'x'`) to uncontrolled (`undefined`).
- [ ] **Step 2: Run test to verify RED** (`pnpm --filter @primaxui/ui exec vitest run tests/state-controllable.test.ts`).
- [ ] **Step 3: Implement `packages/ui/src/state/controllableState.ts`**.
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(state): implementar useControllableState (HEAD.019)`).

---

### Task 2: Collection (`HEAD.015`)

**Files:**
- Create: `packages/ui/src/state/collection.ts`
- Test: `packages/ui/tests/state-collection.test.ts`

**Interfaces:**
- Consumes: Vue `computed`, `defineComponent`, `inject`, `onBeforeUnmount`, `onMounted`, `provide`, `ref`, `shallowRef`, `type ComputedRef`, `type InjectionKey`
- Produces:
  - `export interface PXCollectionItemData<TData = Record<string, unknown>> { id: string; value: string; disabled: boolean; getElement: () => HTMLElement | null; data?: TData }`
  - `export interface PXCollectionContext<TData = Record<string, unknown>> { register: (item: PXCollectionItemData<TData>) => () => void; markMounted: () => void; items: ComputedRef<ReadonlyArray<PXCollectionItemData<TData>>>; enabledItems: ComputedRef<ReadonlyArray<PXCollectionItemData<TData>>>; findByValue: (value: string) => PXCollectionItemData<TData> | undefined; indexOf: (value: string, onlyEnabled?: boolean) => number }`
  - `export function createCollection<TData = Record<string, unknown>>(): PXCollectionContext<TData>`
  - `export function createCollectionContext<TData = Record<string, unknown>>(name?: string): { key: InjectionKey<PXCollectionContext<TData>>; provide: () => PXCollectionContext<TData>; inject: () => PXCollectionContext<TData> | null }`
  - `export const PXCollection` (`name: 'PXCollection'`), `export const PXCollectionItem` (`name: 'PXCollectionItem'`)

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) for registration order, DOM order re-sorting via `compareDocumentPosition` after `markMounted()`, mixed mounted/unmounted transitive ordering, `enabledItems`/`findByValue`/`indexOf`, duplicate-id replacement, unregister cleanup, and declarative `PXCollection` + `PXCollectionItem` scoped slot.
- [ ] **Step 2: Run test to verify RED**.
- [ ] **Step 3: Implement `packages/ui/src/state/collection.ts`** (keeping `PXCollection` and `PXCollectionItem` renderless without extra wrapper elements; register in `setup()`, bump `orderVersion` in `onMounted`, unregister in `onBeforeUnmount`).
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(state): implementar createCollection y PXCollection (HEAD.015)`).

---

### Task 3: Selection (`HEAD.016`)

**Files:**
- Create: `packages/ui/src/state/selection.ts`
- Test: `packages/ui/tests/state-selection.test.ts`

**Interfaces:**
- Consumes: `useControllableState` from `./controllableState`
- Produces:
  - `export type PXSelectionMode = 'single' | 'multiple'`
  - `export interface PXSelectionOptions { mode?: () => PXSelectionMode; modelValue?: () => readonly string[] | undefined; defaultValue?: readonly string[]; disallowEmpty?: () => boolean; disabled?: () => boolean; onChange?: (values: string[]) => void }`
  - `export function useSelection(options?: PXSelectionOptions)` returning `{ selected, selectedSet, isSelected, select, deselect, toggle, selectRange, clear }`

- [ ] **Step 1: Write failing tests** for deduplication, single mode (`select`/`toggle`/`deselect`), multiple mode (`select`/`deselect`/`toggle`/`clear`), `disallowEmpty: true`, `disabled: true`, `selectRange` (forward/reverse, missing endpoint, single mode no-op, disabled no-op), and controlled mode emitting `onChange` only on real changes.
- [ ] **Step 2: Run test to verify RED**.
- [ ] **Step 3: Implement `packages/ui/src/state/selection.ts`**.
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(state): implementar useSelection sobre useControllableState (HEAD.016)`).

---

### Task 4: Form control (`HEAD.017`)

**Files:**
- Create: `packages/ui/src/state/formControl.ts`
- Test: `packages/ui/tests/state-form-control.test.ts`

**Interfaces:**
- Consumes: Vue `computed`, `defineComponent`, `inject`, `provide`, `useId`
- Produces:
  - `export interface PXFormControlOptions { id?: () => string | undefined; name?: () => string | undefined; required?: () => boolean | undefined; disabled?: () => boolean | undefined; readonly?: () => boolean | undefined; error?: () => string | boolean | undefined; description?: () => string | undefined; extraDescribedBy?: () => string | undefined }`
  - `export interface PXFormControlContext { ... }`
  - `export function useFormControl(options?: PXFormControlOptions): PXFormControlContext`
  - `export function useFormControlContext(): PXFormControlContext | null`
  - `export const PXFormControl` (`name: 'PXFormControl'`)

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) for deterministic generated `id` vs explicit `id`, `labelAttrs`/`controlAttrs`/`descriptionAttrs`/`errorAttrs`, empty/false `error` omitting `aria-invalid` and `errorId`, deduplicating `describedBy` with `extraDescribedBy`, `required`/`disabled`/`readonly`, and `PXFormControl` provide/inject consumption (`null` outside provider).
- [ ] **Step 2: Run test to verify RED**.
- [ ] **Step 3: Implement `packages/ui/src/state/formControl.ts`**.
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(state): implementar useFormControl y PXFormControl (HEAD.017)`).

---

### Task 5: Disclosure (`HEAD.018`)

**Files:**
- Create: `packages/ui/src/state/disclosure.ts`
- Test: `packages/ui/tests/state-disclosure.test.ts`

**Interfaces:**
- Consumes: `useControllableState` from `./controllableState`, Vue `computed`, `defineComponent`, `useId`
- Produces:
  - `export interface PXDisclosureOptions { open?: () => boolean | undefined; defaultOpen?: boolean; disabled?: () => boolean; id?: () => string | undefined; closeOnEscape?: () => boolean; onOpenChange?: (open: boolean) => void }`
  - `export function useDisclosure(options?: PXDisclosureOptions)` returning `{ isOpen, triggerId, contentId, open, close, toggle, triggerProps, contentProps }`
  - `export const PXDisclosure` (`name: 'PXDisclosure'`)

- [ ] **Step 1: Write failing tests** (`// @vitest-environment jsdom`) for uncontrolled `defaultOpen`/`open`/`close`/`toggle`, controlled mode, `disabled: true` blocking mutations, ARIA linkage (`aria-expanded`, `aria-controls`, `aria-labelledby`, `role="region"`, `hidden`, `data-state`), `Enter`/`Space` ignored on native `<button>`/`<a>` while toggling non-button trigger, and `Escape` inside content closing and restoring focus to connected trigger (respecting `closeOnEscape: false`).
- [ ] **Step 2: Run test to verify RED**.
- [ ] **Step 3: Implement `packages/ui/src/state/disclosure.ts`**.
- [ ] **Step 4: Run test to verify GREEN** and commit (`feat(state): implementar useDisclosure y PXDisclosure (HEAD.018)`).

---

### Task 6: Export `@primaxui/ui/state`, SSR suite, bundle budget y CI `timeout-minutes: 30`

**Files:**
- Create: `packages/ui/src/state/index.ts`
- Create: `packages/ui/tests/state-ssr.test.ts`
- Modify: `packages/ui/vite.config.ts`
- Modify: `packages/ui/package.json`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: Tasks 1–5
- Produces: public ESM + `.d.ts` entrypoint `@primaxui/ui/state` (zero `.css`, zero imports from `headless/`/`focus/`/`layers/`), plus `timeout-minutes: 30` in `.github/workflows/ci.yml`.

- [ ] **Step 1: Write failing SSR test** (`// @vitest-environment node`) in `packages/ui/tests/state-ssr.test.ts` verifying Node import, `renderToString` for `PXCollection`, `PXCollectionItem`, `PXFormControl`, `PXDisclosure`, and executing all composables cleanly without DOM globals.
- [ ] **Step 2: Create `packages/ui/src/state/index.ts` and update export/config/CI files** (`timeout-minutes: 30`, `dist/state.js`, `dist/state/index.d.ts`, `UI state` budget `14 * 1024` / `4 * 1024`, negative `@ts-expect-error` for `PXSelectionMode`, isolation check asserting zero `.css` and zero imports from `headless`/`focus`/`layers`).
- [ ] **Step 3: Run full verification** (`prettier --write` on touched files, `format:check`, `lint`, `typecheck`, `pnpm test`, `pnpm pkg:check`, `pnpm check:bundle`, `pnpm check:secrets`, tarball consumer smoke checks `consumer` + `ui-only`, and E2E across Chromium, Firefox, WebKit).
- [ ] **Step 4: Commit** (`feat(state): exportar @primaxui/ui/state y ampliar timeout de CI`).

---

### Task 7: Revisión independiente del branch, correcciones y cierre documental

- [ ] **Step 1:** Lanzar un revisor automatizado de solo lectura sobre el diff `main..HEAD` en `feat/state`.
- [ ] **Step 2:** Resolver cualquier hallazgo crítico o importante con TDD (`RED → GREEN`), re-ejecutar verificación completa afectada y confirmar verde.
- [ ] **Step 3:** Actualizar `primaxui-planning/PROGRESS.md` (76 `COMPLETADA`, 16 `EN_CURSO`, 608 `PENDIENTE`), `primaxui-planning/context/HANDOFF.md` y fichas `head.015`–`head.019` con commits, métricas reales, decisiones y minors diferidos. Commit de cierre documental.
