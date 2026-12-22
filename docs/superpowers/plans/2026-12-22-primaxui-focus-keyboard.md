# Focus & Keyboard Primitives (`HEAD.005`–`HEAD.009`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `executing-plans` or subagent-driven execution to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement and verify `HEAD.005`–`HEAD.009` under a dedicated CSS-free `@primaxui/ui/focus` subpath and refactor `PXDialog.vue` to reuse `getFocusableElements()`.

**Architecture:** Place focused TypeScript modules under `packages/ui/src/focus/` with an independent `index.ts` barrel importing zero CSS and zero `headless/` components. Add `focus` as a third ES library entry in `packages/ui/vite.config.ts`. Refactor `PXDialog.vue` to import `getFocusableElements` directly from `../../focus/focusManagement`.

**Tech Stack:** Vue 3.5 (`provide`/`inject`, `onMounted`, `onBeforeUnmount`, `watch`, `h`), TypeScript strict (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vite 7.3, `vue-tsc`, Vitest 4.1 + `@vue/test-utils` + `jsdom` + `@vue/server-renderer`.

**Spec:** [2026-12-22-primaxui-focus-keyboard-design.md](../specs/2026-12-22-primaxui-focus-keyboard-design.md)

## Global Constraints

- Zero new runtime dependencies; `vue` `^3.5.0` remains the only `peerDependency`.
- `@primaxui/ui/focus` must NOT import any `.css` file (`sideEffects: ["**/*.css"]`).
- `@primaxui/ui/headless` must remain `<= 8 KiB` raw / `<= 3 KiB` gzip (transitive).
- New `UI focus` budget in `scripts/check-bundle.mjs`: `<= 12 KiB` raw / `<= 4 KiB` gzip (transitive).
- Explicit Vue component names: `PXFocusTrap`, `PXFocusScope`, `PXRovingFocusGroup`, `PXRovingFocusItem`.
- Work on a dedicated branch (`feat/focus-keyboard`), never directly on `main`.
- Strict TDD (`RED → GREEN`), full suite verification, and one fresh whole-branch code review before closing phases.

## Review Focus

1. **Nested traps and scopes:** activating a child `PXFocusTrap` / `PXFocusScope` must pause the parent so `Tab` and `focusin` never fight each other; unmounting the child must resume the parent and restore focus cleanly.
2. **Detached/disabled `restoreFocus` target:** if the element focused before activation was removed from DOM or disabled, `restoreFocus()` must fail gracefully (or focus `fallback`) without throwing.
3. **RTL arrow reversal & disabled roving items:** in `dir: 'rtl'`, `ArrowLeft` moves forward and `ArrowRight` moves backward; `disabled` items are skipped and never hold `tabindex="0"`.
4. **Typeahead buffer edge cases:** repeated single-letter presses cycle matching items; modifier shortcuts (`Ctrl+K`, `Meta+A`, `Alt+F`) are ignored; buffer clears after `timeoutMs`.
5. **Node SSR safety & `PXDialog` regression:** all exports in `@primaxui/ui/focus` run cleanly under `// @vitest-environment node` with `document`/`window` undefined, and `PXDialog.vue` passes all 30/30 E2E tests (Chromium, Firefox, WebKit) after switching to `getFocusableElements()`.

---

### Task 1: Focus Management (`HEAD.005`) + `PXDialog.vue` Reuse

**Files:**
- Create: `packages/ui/src/focus/focusManagement.ts`
- Modify: `packages/ui/src/components/dialog/PXDialog.vue`
- Test: `packages/ui/tests/focus-management.test.ts`

**Interfaces:**
- Produces: `FOCUSABLE_SELECTOR`, `isFocusableElement`, `getFocusableElements`, `focusElement`, `restoreFocus`

- [ ] **Step 1: Write failing tests** (`packages/ui/tests/focus-management.test.ts`): enabled controls order, skips `disabled`/`hidden`/`inert`/`aria-hidden="true"`/`display:none`/`visibility:hidden`/`type="hidden"`, `includeNegativeTabIndex`, `focusElement`, `restoreFocus` connected vs detached fallback.
- [ ] **Step 2: Run test to verify RED:** `pnpm --filter @primaxui/ui exec vitest run tests/focus-management.test.ts`.
- [ ] **Step 3: Implement `packages/ui/src/focus/focusManagement.ts`** with SSR guards and without `offsetParent`/`getClientRects` checks (jsdom-compatible).
- [ ] **Step 4: Refactor `PXDialog.vue`** lines 81–84 to call `getFocusableElements(element)[0]?.focus()`.
- [ ] **Step 5: Verify GREEN** (`focus-management.test.ts` + `motionComponents.test.ts` + `hydration.test.ts`), format, and commit (`feat(focus): implementar focusManagement y reutilizarlo en PXDialog (HEAD.005)`).

---

### Task 2: Keyboard Navigation & Typeahead (`HEAD.009`)

**Files:**
- Create: `packages/ui/src/focus/keyboardNavigation.ts`
- Test: `packages/ui/tests/focus-keyboard.test.ts`

**Interfaces:**
- Produces: `PXNavOrientation`, `PXNavDirection`, `resolveNavigationIndex`, `matchTypeahead`, `createTypeahead`, `isActivationKey`, `isEscapeKey`

- [ ] **Step 1: Write failing tests** (`packages/ui/tests/focus-keyboard.test.ts`): `horizontal`/`vertical`/`both`, `rtl` reversal, `loop` true/false, `Home`/`End`/`PageUp`/`PageDown`, `count: 0`, `matchTypeahead` case-insensitive + repeated-char cycle + no-match `-1`, `createTypeahead` timeout reset & modifier ignore, activation/escape helpers.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement pure SSR-safe functions in `packages/ui/src/focus/keyboardNavigation.ts`.**
- [ ] **Step 4: Verify GREEN**, format, and commit (`feat(focus): implementar keyboardNavigation y typeahead (HEAD.009)`).

---

### Task 3: Focus Trap (`HEAD.006`)

**Files:**
- Create: `packages/ui/src/focus/PXFocusTrap.ts`
- Test: `packages/ui/tests/focus-trap.test.ts`

**Interfaces:**
- Consumes: `getFocusableElements`, `focusElement`, `restoreFocus` from `./focusManagement`
- Produces: `PXFocusTrapOptions`, `createFocusTrap`, `PXFocusTrap` (`name: 'PXFocusTrap'`)

- [ ] **Step 1: Write failing tests** (`packages/ui/tests/focus-trap.test.ts`): `autoFocus` on mount, `Tab` wraps last → first, `Shift+Tab` wraps first → last, `loop: false` does not wrap, empty trap prevents leaving, external `focusin` pulls back inside, nested trap stack (only top trap handles `Tab`/`focusin`), `restoreFocusOnDeactivate` on deactivate/unmount.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `createFocusTrap` and `PXFocusTrap` in `packages/ui/src/focus/PXFocusTrap.ts`.**
- [ ] **Step 4: Verify GREEN**, format, and commit (`feat(focus): implementar PXFocusTrap con pila anidada (HEAD.006)`).

---

### Task 4: Focus Scope (`HEAD.007`)

**Files:**
- Create: `packages/ui/src/focus/PXFocusScope.ts`
- Test: `packages/ui/tests/focus-scope.test.ts`

**Interfaces:**
- Consumes: `getFocusableElements`, `focusElement`, `restoreFocus` from `./focusManagement`; `createFocusTrap` from `./PXFocusTrap`
- Produces: `PXFocusScopeProps`, `PXFocusScope` (`name: 'PXFocusScope'`)

- [ ] **Step 1: Write failing tests** (`packages/ui/tests/focus-scope.test.ts`): `autoFocusOnMount` fires cancelable `mountAutoFocus` (preventDefault skips focus), `restoreFocusOnUnmount` fires cancelable `unmountAutoFocus`, nested scopes pause parent and resume parent on child unmount, `trapped: true` delegates to `createFocusTrap`.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `PXFocusScope` with module-level scope stack in `packages/ui/src/focus/PXFocusScope.ts`.**
- [ ] **Step 4: Verify GREEN**, format, and commit (`feat(focus): implementar PXFocusScope anidado (HEAD.007)`).

---

### Task 5: Roving Focus (`HEAD.008`)

**Files:**
- Create: `packages/ui/src/focus/PXRovingFocus.ts`
- Test: `packages/ui/tests/focus-roving.test.ts`

**Interfaces:**
- Consumes: `resolveNavigationIndex`, `PXNavOrientation`, `PXNavDirection` from `./keyboardNavigation`
- Produces: `ROVING_FOCUS_KEY`, `PXRovingFocusGroup`, `PXRovingFocusItem`

- [ ] **Step 1: Write failing tests** (`packages/ui/tests/focus-roving.test.ts`): single enabled item holds `tabIndex === 0`, `ArrowRight`/`ArrowLeft` movement + `rtl` reversal + `vertical` mode, skips `disabled` items, `Home`/`End`, `loop: false` bounds, DOM-order sorting when registered out of order, fallback when active item unmounts or becomes disabled.
- [ ] **Step 2: Run test to verify RED.**
- [ ] **Step 3: Implement `PXRovingFocusGroup` and `PXRovingFocusItem` in `packages/ui/src/focus/PXRovingFocus.ts`.**
- [ ] **Step 4: Verify GREEN**, format, and commit (`feat(focus): implementar PXRovingFocusGroup e Item (HEAD.008)`).

---

### Task 6: Public Subpath `@primaxui/ui/focus`, Node SSR Tests, Tarball & CI Coverage

**Files:**
- Create: `packages/ui/src/focus/index.ts`
- Create: `packages/ui/tests/focus-ssr.test.ts` (`// @vitest-environment node`)
- Modify: `packages/ui/vite.config.ts`, `packages/ui/package.json`, `scripts/check-bundle.mjs`, `apps/playground/tests/package-exports.test.mjs`, `apps/playground/tests/types/public-api.ts`, `apps/playground/fixtures/ui-only/App.vue`, `.github/workflows/ci.yml`

- [ ] **Step 1: Create `packages/ui/src/focus/index.ts`** (CSS-free barrel) and `packages/ui/tests/focus-ssr.test.ts`.
- [ ] **Step 2: Register `focus` entry** in `packages/ui/vite.config.ts`, `./focus` export in `packages/ui/package.json`, `UI focus` budget (`12 KiB` raw / `4 KiB` gzip) in `scripts/check-bundle.mjs`, `./focus` + transitive CSS check in `package-exports.test.mjs`, `@primaxui/ui/focus` checks in `public-api.ts`, `ui-only/App.vue`, and `ci.yml`.
- [ ] **Step 3: Run full suite** (`format:check`, `lint`, `typecheck`, `test`, `pkg:check`, `check:bundle`, `check:secrets`, `test:e2e` on Chromium/Firefox/WebKit, plus both tarball consumers).
- [ ] **Step 4: Commit** (`feat(focus): exportar @primaxui/ui/focus con validacion de paquete y bundle`).

---

### Task 7: Whole-Branch Review, Fix Pass & Closure of `HEAD.005`–`HEAD.009`

- [ ] **Step 1:** Dispatch fresh read-only reviewer subagent on full branch diff.
- [ ] **Step 2:** Re-grade and resolve any Critical/Important findings with TDD (`RED → GREEN`) + full suite re-run.
- [ ] **Step 3:** Update `PROGRESS.md`, `HANDOFF.md`, and `head.005`–`head.009` phase files (`66 COMPLETADA`, `15 EN_CURSO`, `619 PENDIENTE`) and commit.

## Self-Review
1. **Spec coverage:** All 5 phases (`HEAD.005`–`009`), `PXDialog.vue` refactor, `@primaxui/ui/focus` subpath, Node SSR tests, bundle/CSS-leak/tarball checks, and independent review mapped cleanly.
2. **Type consistency:** `FOCUSABLE_SELECTOR`, `getFocusableElements`, `resolveNavigationIndex`, `createFocusTrap`, `PXFocusTrap`, `PXFocusScope`, `PXRovingFocusGroup`, `PXRovingFocusItem` match spec and neighboring tasks.
3. **Review Focus:** All 5 failure modes have explicit tasks/tests.
4. **Proportion:** Concise task plan, no transcribed bodies.
