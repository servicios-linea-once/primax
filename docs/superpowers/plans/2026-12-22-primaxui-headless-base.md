# Headless Base Primitives (`HEAD.001`–`HEAD.004`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `executing-plans` or subagent-driven execution to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement and verify the four unstyled, SSR-safe Vue 3.5 primitives (`PXPrimitive`, `PXSlot`, `PXPortal`, `PXPresence`) exported from `@primaxui/ui/headless` with zero new runtime dependencies.

**Architecture:** Place pure TypeScript render-function components under `packages/ui/src/headless/` with an independent barrel `index.ts` that does **not** import `./style.css`. Reuse `mergeClass` from `../internal/customization` and `createPresence` from `../internal/presence`. Expose `./headless` as a second Vite library entrypoint in `packages/ui/vite.config.ts` and validate it via `publint --strict`, `attw --profile esm-only`, `package-exports.test.mjs`, and `check-bundle.mjs`.

**Tech Stack:** Vue 3.5 (`h`, `cloneVNode`, `Teleport`, `Fragment`, `Comment`, `Text`), TypeScript strict (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vite 7.3, `vue-tsc`, Vitest 4.1 + `@vue/test-utils` + `jsdom` + `@vue/server-renderer`.

**Spec:** [2026-12-22-primaxui-headless-base-design.md](../specs/2026-12-22-primaxui-headless-base-design.md)

## Global Constraints

- Zero new runtime dependencies; `vue` `^3.5.0` remains the only `peerDependency`.
- `@primaxui/ui/headless` must NOT import any `.css` file (`sideEffects: ["**/*.css"]`).
- Explicit Vue component names: `PXPrimitive`, `PXSlot`, `PXPortal`, `PXPresence`.
- Strict TS compatibility: `erasableSyntaxOnly: true` and `noUncheckedIndexedAccess: true`.
- `publint --strict`, `attw --profile esm-only`, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm pkg:check`, `pnpm check:bundle`, and `pnpm test:e2e` must all pass.
- Work in a feature branch (not directly on `main`) unless the user explicitly asks to commit on `main`.
- Bundle budget for new entrypoint `dist/headless.js`: `<= 8 KiB` raw / `<= 3 KiB` gzip.

## Review Focus

1. **`asChild` event handler chaining order:** if both `PXSlot` attrs and the child VNode define `onClick`, both must run (slot handler first, then child handler) — never overwrite either handler.
2. **Non-function `on*` values & comment/whitespace siblings:** passing `onClick: "alert(1)"` or placing HTML comments/newlines before the child in `PXSlot` must neither execute unsafe values nor skip the real child VNode.
3. **Invalid or void `as` tag in `PXPrimitive`:** passing `as: "div onclick=x"` or `as: ""` falls back cleanly to `'div'`; passing `as: "input"` never passes children to `h(...)`.
4. **Missing selector & SSR in `PXPortal`:** passing `to: "#does-not-exist"` or rendering on the server (`renderToString`) must render inline without throwing or leaking Vue Teleport errors.
5. **Rapid reopen in `PXPresence`:** toggling `present: true → false → true` and firing the stale `complete()` token must keep the node mounted and MUST NOT emit `afterLeave`; closing once and calling `complete()` twice must emit `afterLeave` exactly once.

---

### Task 1: `PXSlot` (`HEAD.002`)

**Files:**
- Create: `packages/ui/src/headless/PXSlot.ts`
- Test: `packages/ui/tests/headless-slot.test.ts`

**Interfaces:**
- Consumes: `mergeClass` from `../internal/customization`
- Produces: `export const PXSlot: DefineComponent<Record<string, unknown>>` (explicit `name: 'PXSlot'`, `inheritAttrs: false`)

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/headless-slot.test.ts`)
  - Test merging `class` (both slot and child classes present).
  - Test merging `style` (object/string combination, child property wins on conflict).
  - Test chaining `onClick` handlers in order `['slot', 'child']` and ignoring non-function `onClick` values.
  - Test skipping `Comment` and whitespace `Text` nodes before the real child VNode.
  - Test unwrapping a single-child `Fragment`.
  - Test returning empty output when no valid child VNode exists.
  - Test preserving additional sibling VNodes when multiple children exist (first cloned, siblings intact).

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-slot.test.ts`
  - Expected: FAIL (module `../src/headless/PXSlot` not found).

- [ ] **Step 3: Implement `PXSlot` in `packages/ui/src/headless/PXSlot.ts`**
  - Use `defineComponent({ name: 'PXSlot', inheritAttrs: false, setup(_, { attrs, slots }) { ... } })`.
  - Helper `mergeSlotProps(slotAttrs, childProps)`: merge `class` via `mergeClass`, merge `style` (preserve child override on object keys), chain `on*` functions (`slot → child`), ignore non-function `on*`, let child win on other non-`undefined` attributes.
  - Filter meaningful VNodes skipping `Comment` and whitespace-only `Text`; unwrap single-child `Fragment`.
  - Return `cloneVNode(target, merged, true)` (or `Fragment` with siblings if >1 meaningful VNode).

- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-slot.test.ts`
  - Expected: PASS (all assertions green).

- [ ] **Step 5: Commit**
  - `git add packages/ui/src/headless/PXSlot.ts packages/ui/tests/headless-slot.test.ts`
  - `git commit -m "feat(headless): implementar PXSlot (HEAD.002)"`

---

### Task 2: `PXPrimitive` (`HEAD.001`)

**Files:**
- Create: `packages/ui/src/headless/PXPrimitive.ts`
- Test: `packages/ui/tests/headless-primitive.test.ts`

**Interfaces:**
- Consumes: `PXSlot` from `./PXSlot`
- Produces:
  - `export interface PXPrimitiveProps { as?: string | Component; asChild?: boolean }`
  - `export const PXPrimitive` (explicit `name: 'PXPrimitive'`, `inheritAttrs: false`)

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/headless-primitive.test.ts`)
  - Test default render outputs `<div>` with default slot content and forwarded attrs.
  - Test `as: 'a'` renders `<a>` and `as: CustomComponent` renders the component.
  - Test invalid `as` (`''`, `'div onclick=x'`, `'123'`) falls back safely to `'div'`.
  - Test void tag (`as: 'input'`, `type: 'text'`) renders `<input type="text">` without passing children.
  - Test `asChild: true` delegates to `PXSlot` and merges `class` + chained `onClick` onto child `<button>`.
  - Test SSR (`renderToString`) works cleanly without DOM globals.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-primitive.test.ts`
  - Expected: FAIL (module `../src/headless/PXPrimitive` not found).

- [ ] **Step 3: Implement `PXPrimitive` in `packages/ui/src/headless/PXPrimitive.ts`**
  - Validate string `as` with `/^[a-z][a-z0-9-]*$/`; otherwise fallback to `'div'`.
  - Maintain explicit `VOID_ELEMENTS` `Set<string>`.
  - When `asChild` is `true`, render `h(PXSlot, attrs, slots)`.
  - Otherwise render `h(resolvedTag, attrs, isVoid ? undefined : slots.default?.())`.

- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-primitive.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add packages/ui/src/headless/PXPrimitive.ts packages/ui/tests/headless-primitive.test.ts`
  - `git commit -m "feat(headless): implementar PXPrimitive (HEAD.001)"`

---

### Task 3: `PXPortal` (`HEAD.003`)

**Files:**
- Create: `packages/ui/src/headless/PXPortal.ts`
- Test: `packages/ui/tests/headless-portal.test.ts`

**Interfaces:**
- Consumes: Vue `Teleport`, `ref`, `onMounted`, `watch`
- Produces:
  - `export interface PXPortalProps { to?: string | HTMLElement | null; disabled?: boolean; defer?: boolean }`
  - `export const PXPortal` (explicit `name: 'PXPortal'`)

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/headless-portal.test.ts`)
  - Test default client mount teleports content into `document.body`.
  - Test custom CSS selector target (`#portal-target`) and `HTMLElement` target.
  - Test `disabled: true` and `to: null` render content inline.
  - Test missing selector (`#does-not-exist`) falls back inline without throwing.
  - Test SSR (`renderToString`) renders content inline with zero errors.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-portal.test.ts`
  - Expected: FAIL (module `../src/headless/PXPortal` not found).

- [ ] **Step 3: Implement `PXPortal` in `packages/ui/src/headless/PXPortal.ts`**
  - Track `mounted` ref (always `false` in SSR).
  - Resolve target safely: if `!mounted.value || props.disabled || !props.to`, render `slots.default?.()` inline.
  - For string selectors, resolve with `document.querySelector(props.to)`; if `null`, render inline as safe fallback.
  - Otherwise render `h(Teleport, { to: resolvedTarget, defer: props.defer }, slots.default?.())`.

- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-portal.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add packages/ui/src/headless/PXPortal.ts packages/ui/tests/headless-portal.test.ts`
  - `git commit -m "feat(headless): implementar PXPortal (HEAD.003)"`

---

### Task 4: `PXPresence` (`HEAD.004`)

**Files:**
- Create: `packages/ui/src/headless/PXPresence.ts`
- Test: `packages/ui/tests/headless-presence.test.ts`

**Interfaces:**
- Consumes: `createPresence` from `../internal/presence`
- Produces:
  - `export interface PXPresenceProps { present: boolean; forceMount?: boolean }`
  - `export interface PXPresenceSlotProps { present: boolean; leaving: boolean; complete: () => void }`
  - `export const PXPresence` (explicit `name: 'PXPresence'`, emits `afterLeave`)

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/headless-presence.test.ts`)
  - Test `present: false` without `forceMount` renders nothing (client and SSR).
  - Test `present: true` renders slot with `{ present: true, leaving: false }`.
  - Test transition `true → false` keeps node mounted with `{ present: false, leaving: true }` until `complete()` is called; calling `complete()` twice unmounts and emits `afterLeave` exactly once.
  - Test rapid reopen `true → false → true` invalidates the stale `complete()` callback and does NOT emit `afterLeave` or unmount.
  - Test `forceMount: true` keeps node mounted after `complete()` while emitting `afterLeave` once.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-presence.test.ts`
  - Expected: FAIL (module `../src/headless/PXPresence` not found).

- [ ] **Step 3: Implement `PXPresence` in `packages/ui/src/headless/PXPresence.ts`**
  - Wrap `createPresence` from `../internal/presence`.
  - Maintain `mounted = ref(props.present)`, `leaving = ref(false)`, and `activeToken = 0`.
  - Watch `() => props.present`:
    - `true`: set `activeToken = presence.setOpen(true)`, `mounted.value = true`, `leaving.value = false`.
    - `false`: if `!mounted.value`, return; set `activeToken = presence.setOpen(false)`, `leaving.value = true`.
  - `complete()` captures/passes current `activeToken` into `presence.complete(token)`; inside `onClose` callback set `leaving.value = false`, set `mounted.value = false` (unless `props.forceMount`), and `emit('afterLeave')`.
  - Note: capture `const token = activeToken` inside the slot props passed at render/close time so a stale `complete` callback obtained before reopen passes the stale token!

- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/headless-presence.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add packages/ui/src/headless/PXPresence.ts packages/ui/tests/headless-presence.test.ts`
  - `git commit -m "feat(headless): implementar PXPresence (HEAD.004)"`

---

### Task 5: Public Entrypoint `@primaxui/ui/headless`, Build, Exports & Bundle Check

**Files:**
- Create: `packages/ui/src/headless/index.ts`
- Modify: `packages/ui/vite.config.ts`
- Modify: `packages/ui/package.json`
- Modify: `scripts/check-bundle.mjs`
- Modify: `apps/playground/tests/package-exports.test.mjs`

**Interfaces:**
- Produces: public subpath `@primaxui/ui/headless` exporting `PXPrimitive`, `PXSlot`, `PXPortal`, `PXPresence` and their prop/slot types.

- [ ] **Step 1: Create `packages/ui/src/headless/index.ts`** (no CSS imports)
- [ ] **Step 2: Update `packages/ui/vite.config.ts`** to build both `index` (`src/index.ts`) and `headless` (`src/headless/index.ts`) as ES modules (`fileName: (_format, entryName) => `${entryName}.js``).
- [ ] **Step 3: Update `packages/ui/package.json`** to declare `"./headless": { "types": "./dist/headless/index.d.ts", "import": "./dist/headless.js" }`.
- [ ] **Step 4: Update `scripts/check-bundle.mjs`** to enforce `UI headless` (`8 * 1024` raw / `3 * 1024` gzip).
- [ ] **Step 5: Update `apps/playground/tests/package-exports.test.mjs`** to include `'./headless'` in `@primaxui/ui` `publicEntrypoints` and assert explicit `.name` values for `PXPrimitive`, `PXSlot`, `PXPortal`, `PXPresence`.
- [ ] **Step 6: Verify build, packaging, exports, lint, format, types, unit, bundle, and E2E**
  - Run: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm pkg:check && pnpm check:bundle && pnpm test:e2e`
  - Expected: exit 0 across every check; `publint --strict` **All good!**, `attw` 🟢 on `./` and `./headless`, `UI headless` well under `8 KiB` raw / `3 KiB` gzip.
- [ ] **Step 7: Commit**
  - `git add packages/ui/src/headless/index.ts packages/ui/vite.config.ts packages/ui/package.json scripts/check-bundle.mjs apps/playground/tests/package-exports.test.mjs`
  - `git commit -m "feat(headless): exportar @primaxui/ui/headless con validacion de paquete y bundle"`

---

### Task 6: Planning Docs & Formal Closure of `HEAD.001`–`HEAD.004`

**Files:**
- Modify: `primaxui-planning/PROGRESS.md`
- Modify: `primaxui-planning/context/HANDOFF.md`
- Modify: `primaxui-planning/phases/head/head.001-primitive.md`
- Modify: `primaxui-planning/phases/head/head.002-slot.md`
- Modify: `primaxui-planning/phases/head/head.003-portal.md`
- Modify: `primaxui-planning/phases/head/head.004-presence.md`

- [ ] **Step 1: Verify full test outputs and git SHA** before updating status (no completion claim without fresh output).
- [ ] **Step 2: Update `PROGRESS.md`, `HANDOFF.md`, and the 4 `HEAD` phase files** with commit SHAs, test counts, coverage, bundle size, and verified `pkg:check` / CI evidence.
- [ ] **Step 3: Commit docs**
  - `git commit -m "docs(planning): cerrar HEAD.001-004 tras verificacion completa"`

---

## Self-Review

1. **Spec coverage:** `PXSlot` (Task 1), `PXPrimitive` (Task 2), `PXPortal` (Task 3), `PXPresence` (Task 4), `@primaxui/ui/headless` entrypoint without CSS + `publint`/`attw`/bundle (Task 5), formal closure (Task 6). All spec requirements mapped.
2. **Step scan:** Every task has exact paths, exact signatures, explicit RED→GREEN commands, and unambiguous commit boundaries.
3. **Type consistency:** `PXSlot`, `PXPrimitiveProps`, `PXPortalProps`, `PXPresenceProps`, `PXPresenceSlotProps` match between spec and tasks.
4. **Review Focus:** All 5 failure modes (`onClick` chaining order, non-function `on*`/comments, invalid/void `as`, missing selector/SSR in `PXPortal`, rapid reopen stale token in `PXPresence`) have explicit tests in Tasks 1–4.
5. **Proportion:** Concise task plan, no transcribed implementation bodies.
