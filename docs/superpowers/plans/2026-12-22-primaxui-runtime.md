# PrimaxUI Runtime Engines (`ENG.016`–`ENG.020`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar y exportar los cinco motores puros cero-dependencias `securityUtils`, `keyboardEngine`, `stateEngine`, `exportEngine` y `responsiveEngine` (`ENG.016`–`ENG.020`) bajo `@primaxui/ui/runtime`.

**Architecture:** Cinco módulos pequeños en `packages/ui/src/runtime/` con barril `index.ts`, cero imports desde `vue` ni otros subpaths internos/públicos de `@primaxui/ui`, y pruebas unitarias en entorno `node` (`// @vitest-environment node`). `exportEngine.ts` reutiliza `neutralizeFormula`, `safeJsonStringify` e `isUnsafeObjectKey` desde `./securityUtils`.

**Tech Stack:** TypeScript strict (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vitest `4.1.12` (entorno `node`), Vite `7.3.8`, `vue-tsc`, `publint --strict`, `attw`.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-runtime-design.md`

## Global Constraints

- Cero dependencias runtime; no importar `vue`, `internal/`, `components/` ni otros subpaths (`headless`, `focus`, `layers`, `state`, `a11y`, `events`, `interactions`, `engine`, `core`, `data`, `utils`).
- No modificar `focus/keyboardNavigation.ts`, `internal/customization.ts`, `utils/*` ni los 4 componentes piloto (`PXButton`, `PXInput`, `PXDialog`, `PXTable`).
- 100 % SSR-safe: todas las pruebas unitarias llevan `// @vitest-environment node`; cero acceso implícito a `window`/`document`/`navigator`.
- Presupuesto de `UI runtime` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (con chunks transitivos).
- Compatibilidad total con `publint --strict`, `attw` y `erasableSyntaxOnly` (sin `enum` ni parameter properties).

## Review Focus

1. `securityUtils`: `sanitizeUrl('ja\tvascript:alert(1)')`, `sanitizeUrl('//evil.example/x')` y `sanitizeUrl('data:text/html,<x>')` deben devolver `null`; `stripUnsafeKeys` con referencias circulares no debe lanzar `RangeError`; `safeJsonParse('{"__proto__":{"polluted":1},"a":2}')` no debe contaminar `Object.prototype`.
2. `keyboardEngine`: `dispatch` con `isComposing: true` o foco en `<input>` (sin `allowInEditable: true`) no debe disparar el handler; secuencias como `'g d'` deben resetearse tras `sequenceTimeoutMs`; `register` con claves o scopes iguales a `toString`/`constructor` no debe leer `Object.prototype`.
3. `stateEngine`: un listener que llama a `unsubscribe()` o añade otro listener durante `set()` no debe saltar suscriptores ni lanzar; `undo()` seguido de `set()` debe limpiar `redo`; `createStateMachine` con evento/estado `toString` o `guard` que devuelve `false` no debe transicionar ni lanzar.
4. `exportEngine`: celdas con `=SUM(A1)`, `  +1`, `-1`, `@cmd`, `\t=1` deben neutralizarse con `'` cuando `sanitizeFormulas !== false`; comillas, saltos `\r\n` y comas deben escaparse según RFC 4180; columnas con clave `__proto__` no deben leer el prototipo.
5. `responsiveEngine`: `resolveBreakpoint(NaN)` y `resolveBreakpoint(-10)` deben devolver `'base'`; `resolveResponsiveValue({ base: 0, lg: false }, 'md')` debe respetar falsy `0` (cascada mobile-first); `resolveResponsiveClasses` con clave `toString` no debe leer `Object.prototype`.

---

### Task 1: Security utilities (`ENG.020`)

**Files:**
- Create: `packages/ui/src/runtime/securityUtils.ts`
- Test: `packages/ui/tests/runtime-security.test.ts`

**Interfaces:**
- Consumes: none.
- Produces:
  - `isUnsafeObjectKey(key: string): boolean`
  - `stripUnsafeKeys<T>(value: T): T`
  - `safeJsonParse<T = unknown>(raw: string, fallback?: T): T | undefined`
  - `safeJsonStringify(value: unknown, space?: number): string`
  - `escapeHtml(input: string): string`
  - `escapeAttr(input: string): string`
  - `sanitizeUrl(value: unknown, options?: { allowedProtocols?: readonly string[]; allowProtocolRelative?: boolean }): string | null`
  - `neutralizeFormula(value: string): string`

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/runtime-security.test.ts`):
  - Assert `isUnsafeObjectKey` blocks `__proto__`, `constructor`, `prototype` and allows `name`.
  - Assert `safeJsonParse` strips `__proto__` without polluting `{}` and returns `fallback` for invalid JSON / non-string.
  - Assert `stripUnsafeKeys` strips unsafe keys deeply and handles circular objects without throwing.
  - Assert `safeJsonStringify` replaces circular refs with `'[Circular]'`, stringifies `bigint`, and omits unsafe keys.
  - Assert `escapeHtml` and `escapeAttr` escape `&`, `<`, `>`, `"`, `'`.
  - Assert `sanitizeUrl` allows `https://example.com`, `mailto:a@b.com`, `/path`, `./a`, `#sec`, `?q=1`, blocks `javascript:alert(1)`, `ja\tvascript:alert(1)`, `vbscript:x`, `data:text/html,<x>`, `//evil.example/x` (unless `allowProtocolRelative: true`), and `\\evil.example/x`.
  - Assert `neutralizeFormula` prefixes `'` for `=SUM(A1)`, `  +1`, `-1`, `@cmd`, `\t=1`, `\r=1`, leaves `'ok'` and `'123'` untouched.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-security.test.ts`
  - Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/runtime/securityUtils.ts`** matching the exact interfaces above.
- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-security.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/runtime/securityUtils.ts packages/ui/tests/runtime-security.test.ts`
  - `git commit -m "feat(runtime): implementar securityUtils (ENG.020)"`

### Task 2: Keyboard engine (`ENG.016`)

**Files:**
- Create: `packages/ui/src/runtime/keyboardEngine.ts`
- Test: `packages/ui/tests/runtime-keyboard.test.ts`

**Interfaces:**
- Consumes: `isUnsafeObjectKey` from `./securityUtils`.
- Produces:
  - `PXKeyEventLike`, `PXNormalizedCombo`, `PXShortcutRegistration`, `PXKeyboardEngineOptions`, `PXKeyboardEngine`
  - `normalizeKeyCombo(combo: string, options?: { platform?: 'mac' | 'other' }): PXNormalizedCombo`
  - `matchesKeyCombo(event: PXKeyEventLike, combo: string, options?: { platform?: 'mac' | 'other' }): boolean`
  - `isEditableTarget(target: PXKeyEventLike['target']): boolean`
  - `createKeyboardEngine(options?: PXKeyboardEngineOptions): PXKeyboardEngine`

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/runtime-keyboard.test.ts`):
  - Assert `normalizeKeyCombo('Mod+Shift+K', { platform: 'mac' })` → `meta+shift+k` (canonical order `ctrl+alt+shift+meta+k`), and `platform: 'other'` → `ctrl+shift+k`; aliases `cmd`, `control`, `option`, `esc`, `space`.
  - Assert `matchesKeyCombo` matches accurately and rejects extra modifiers.
  - Assert `dispatch` ignores `isComposing: true`, ignores `repeat: true` unless `allowRepeat: true`, ignores editable targets (`INPUT`, `TEXTAREA`, `SELECT`, `isContentEditable`, `contenteditable="true"`) unless `allowInEditable: true`, respects `scope` (`'*'` vs active) and `priority` descending, and handles handler returning `false`.
  - Assert sequences (`'g d'`) fire within `sequenceTimeoutMs` and reset after timeout.
  - Assert `scope: 'toString'` and `register`/`unregister` do not collide with `Object.prototype`.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-keyboard.test.ts`
  - Expected: FAIL.
- [ ] **Step 3: Implement `packages/ui/src/runtime/keyboardEngine.ts`**.
- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-keyboard.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/runtime/keyboardEngine.ts packages/ui/tests/runtime-keyboard.test.ts`
  - `git commit -m "feat(runtime): implementar keyboardEngine (ENG.016)"`

### Task 3: State engine (`ENG.017`)

**Files:**
- Create: `packages/ui/src/runtime/stateEngine.ts`
- Test: `packages/ui/tests/runtime-state.test.ts`

**Interfaces:**
- Consumes: `isUnsafeObjectKey` from `./securityUtils`.
- Produces:
  - `PXStateStoreOptions<S>`, `PXStateStore<S>`, `PXTransition<S, E, C>`, `PXMachineConfig<S, E, C>`, `PXStateMachine<S, E, C>`
  - `createStateStore<S>(options: PXStateStoreOptions<S>): PXStateStore<S>`
  - `createStateMachine<S extends string, E extends string, C = undefined>(config: PXMachineConfig<S, E, C>): PXStateMachine<S, E, C>`

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/runtime-state.test.ts`):
  - Store: `get`/`set`/`update`/`reset`, `Object.is` skips redundant notifications, `select` notifies only when derived value changes, listener unsubscribing/subscribing during `notify()` iterates snapshot cleanly.
  - History: `historyLimit: 2` caps undo stack, `undo()`/`redo()` step accurately, `set()` after `undo()` clears redo stack, `clearHistory()` resets both stacks.
  - Machine: valid transitions run `guard` and `reduce`, failing `guard` keeps state/context and returns `false`, undeclared event or `'toString'` returns `false` without throwing, `subscribe` and `reset` work cleanly.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-state.test.ts`
  - Expected: FAIL.
- [ ] **Step 3: Implement `packages/ui/src/runtime/stateEngine.ts`**.
- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-state.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/runtime/stateEngine.ts packages/ui/tests/runtime-state.test.ts`
  - `git commit -m "feat(runtime): implementar stateEngine (ENG.017)"`

### Task 4: Export engine (`ENG.018`) and Responsive engine (`ENG.019`)

**Files:**
- Create: `packages/ui/src/runtime/exportEngine.ts`
- Create: `packages/ui/src/runtime/responsiveEngine.ts`
- Test: `packages/ui/tests/runtime-export.test.ts`
- Test: `packages/ui/tests/runtime-responsive.test.ts`

**Interfaces:**
- `exportEngine.ts` consumes: `isUnsafeObjectKey`, `neutralizeFormula`, `safeJsonStringify` from `./securityUtils`.
- `exportEngine.ts` produces:
  - `PXExportColumn<T>`, `PXDelimitedExportOptions<T>`, `PXJsonExportOptions<T>`
  - `exportToCsv<T extends Record<string, unknown>>(rows: readonly T[], options?: PXDelimitedExportOptions<T>): string`
  - `exportToTsv<T extends Record<string, unknown>>(rows: readonly T[], options?: Omit<PXDelimitedExportOptions<T>, 'delimiter'>): string`
  - `exportToJson<T>(rows: readonly T[], options?: PXJsonExportOptions<T>): string`
- `responsiveEngine.ts` consumes: `isUnsafeObjectKey` from `./securityUtils`.
- `responsiveEngine.ts` produces:
  - `PXRuntimeBreakpoint`, `PXResponsiveInput<T>`, `PXMediaMatcher`, `PXMediaQueryLike`
  - `DEFAULT_BREAKPOINTS`
  - `resolveBreakpoint(width: number, breakpoints?: Partial<Record<PXRuntimeBreakpoint, number>>): PXRuntimeBreakpoint`
  - `isBreakpointAtLeast(current: PXRuntimeBreakpoint, target: PXRuntimeBreakpoint): boolean`
  - `resolveResponsiveValue<T>(input: PXResponsiveInput<T>, breakpoint: PXRuntimeBreakpoint): T | undefined`
  - `resolveResponsiveClasses<T extends string>(input: PXResponsiveInput<T> | undefined, map: Record<T, string>, fallback: T): string`
  - `createMediaMatcher(query: string, env?: { matchMedia?: (q: string) => PXMediaQueryLike }): PXMediaMatcher`

- [ ] **Step 1: Write the failing tests** (`runtime-export.test.ts`, `runtime-responsive.test.ts`):
  - Export: RFC 4180 quoting (commas, quotes, `\r\n`), BOM `\uFEFF`, formula neutralization (`=SUM(A1)`, `  +1`, `-1`, `@cmd`, `\t=1`) on by default and opt-out `sanitizeFormulas: false`, `exportToTsv`, `exportToJson` (column projection + `safeJsonStringify` circular refs), `__proto__` column returns empty safely.
  - Responsive: `resolveBreakpoint` for `0`, `639`, `640`, `768`, `1024`, `1280`, `1536`, `NaN`, `-10`, `Infinity`; `isBreakpointAtLeast`; `resolveResponsiveValue` mobile-first cascade preserving falsy `0`/`false`/`''`; `resolveResponsiveClasses` with Tailwind breakpoint prefixes and `toString` safety; `createMediaMatcher` SSR fallback (`false`) and change subscription + `dispose()`.
- [ ] **Step 2: Run tests to verify they fail**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-export.test.ts tests/runtime-responsive.test.ts`
  - Expected: FAIL.
- [ ] **Step 3: Implement `packages/ui/src/runtime/exportEngine.ts` and `packages/ui/src/runtime/responsiveEngine.ts`**.
- [ ] **Step 4: Run tests to verify they pass**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/runtime-export.test.ts tests/runtime-responsive.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/runtime/exportEngine.ts packages/ui/src/runtime/responsiveEngine.ts packages/ui/tests/runtime-export.test.ts packages/ui/tests/runtime-responsive.test.ts`
  - `git commit -m "feat(runtime): implementar exportEngine y responsiveEngine (ENG.018, ENG.019)"`

### Task 5: Export `@primaxui/ui/runtime`, bundle budget, package/API checks & full verification

**Files:**
- Create: `packages/ui/src/runtime/index.ts`
- Modify: `packages/ui/package.json` (`./runtime` export)
- Modify: `packages/ui/vite.config.ts` (`runtime: resolve('src/runtime/index.ts')`)
- Modify: `scripts/check-bundle.mjs` (`UI runtime`: `16 * 1024` raw, `5 * 1024` gzip)
- Modify: `apps/playground/tests/package-exports.test.mjs` (verify `@primaxui/ui/runtime` exports, zero CSS, zero `vue`/prior subpath imports)
- Modify: `apps/playground/tests/types/public-api.ts` (type-check all exported functions/types)
- Modify: `apps/playground/fixtures/ui-only/App.vue` (consume `@primaxui/ui/runtime` in isolated tarball fixture)
- Modify: `.github/workflows/ci.yml` (add `packages/ui/dist/runtime.js` check if other subpaths are listed there)

- [ ] **Step 1: Create `packages/ui/src/runtime/index.ts` re-exporting all public functions and types from the 5 runtime modules.**
- [ ] **Step 2: Register `./runtime` in `package.json`, `vite.config.ts`, `scripts/check-bundle.mjs`, `package-exports.test.mjs`, `public-api.ts`, `fixtures/ui-only/App.vue`, and `ci.yml` (mirroring the exact `./utils` pattern).**
- [ ] **Step 3: Run Prettier + full verification suite:**
  - `pnpm exec prettier --write packages/ui/src/runtime/ packages/ui/tests/runtime-*.test.ts apps/playground/tests/package-exports.test.mjs apps/playground/tests/types/public-api.ts apps/playground/fixtures/ui-only/App.vue scripts/check-bundle.mjs`
  - `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm pkg:check && pnpm check:bundle && pnpm check:secrets && pnpm test:e2e && PX_BROWSER_ENGINE=firefox pnpm --filter @primaxui/playground exec node --test tests/playground.test.mjs && PX_BROWSER_ENGINE=webkit pnpm --filter @primaxui/playground exec node --test tests/playground.test.mjs`
- [ ] **Step 4: Run isolated tarball smoke test (`consumer` + `ui-only`) matching `.github/workflows/ci.yml`.**
- [ ] **Step 5: Commit export wiring** (`feat(runtime): exportar @primaxui/ui/runtime con validacion de paquete y bundle`).
