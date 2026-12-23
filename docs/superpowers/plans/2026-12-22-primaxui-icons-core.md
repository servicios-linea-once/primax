# PrimaxUI Icon System Core (`ICON.001`–`ICON.005`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar y exportar el núcleo extensible, SSR-safe y cero-dependencias del sistema de íconos (`ICON.001`–`ICON.005`) bajo `@primaxui/ui/icons`.

**Architecture:** Cinco módulos pequeños en `packages/ui/src/icons/` (`contracts.ts`, `registry.ts`, `adapter.ts`, `resolver.ts`, `provider.ts`) más barril `index.ts`. Solo `provider.ts` importa desde `vue` (`provide`/`inject`/`getCurrentInstance`/`defineComponent`). Cero imports desde subpaths previos, `internal/` o `components/`.

**Tech Stack:** TypeScript strict (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vue `3.5` (peer dep en `provider.ts`), Vitest `4.1.12` (entorno `node`), Vite `7.3.8`, `vue-tsc`, `publint --strict`, `attw`.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-icons-core-design.md`

## Global Constraints

- Cero dependencias runtime externas nuevas; no importar `internal/`, `components/` ni otros subpaths (`headless`, `focus`, `layers`, `state`, `a11y`, `events`, `interactions`, `engine`, `core`, `data`, `utils`, `runtime`).
- Solo `provider.ts` puede importar desde `vue`.
- No modificar los 4 componentes piloto ni ningún subpath previo.
- 100 % SSR-safe: todas las pruebas unitarias llevan `// @vitest-environment node`; sin acceso implícito a `window`/`document`.
- Presupuesto de `UI icons` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (con chunks transitivos).
- Compatibilidad total con `publint --strict`, `attw` y `erasableSyntaxOnly`.

## Review Focus

1. `contracts`: `parseIconName('__proto__:x')`, `parseIconName('lucide:__proto__')`, `parseIconName(':check')`, `parseIconName('lucide:')` y `parseIconName('   ')` deben devolver `valid: false`; `parseIconName('  lucide:check  ')` debe devolver `{ collection: 'lucide', name: 'check', canonical: 'lucide:check', valid: true }`.
2. `registry`: alias circulares (`a → b → a`) deben detenerse con `cyclic: true` y `canonical: null` sin stack overflow; `registerCollection('lucide', JSON.parse('{"__proto__":{"bad":1},"ok":{"format":"svg"}}'))` no debe contaminar `Object.prototype` ni registrar `__proto__`; `get('toString')` debe devolver `null`.
3. `adapter`: un adaptador cuya función `supports`, `resolve` o `load` lance/rechace no debe romper la cadena ni impedir que el siguiente adaptador resuelva; `createStaticMapAdapter` con clave `toString` no debe leer `Object.prototype`.
4. `resolver`: un `fallback` string que apunta a un ícono inexistente o a sí mismo no debe provocar recursión infinita; alias en `context.config.aliases` y en `context.registry` deben resolverse sin ciclos; `resolveIconAsync` debe caer en `fallback` o `missing` si `load()` rechaza.
5. `provider`: `usePXIcons()` llamado fuera de `setup()` debe devolver un contexto seguro sin lanzar ni advertir; un `PXIconProvider` anidado debe heredar `registry` y fusionar `aliases` del padre sin mutar al padre.

---

### Task 1: Contracts and Registry (`ICON.001`, `ICON.002`)

**Files:**
- Create: `packages/ui/src/icons/contracts.ts`
- Create: `packages/ui/src/icons/registry.ts`
- Test: `packages/ui/tests/icons-registry.test.ts`

**Interfaces:**
- Produces (`contracts.ts`):
  - `PXIconFormat`, `PXIconSize`, `PXIconDefinition`, `PXIconSource`, `PXIconAdapter`, `PXIconProviderConfig`
  - `DEFAULT_ICON_COLLECTION`, `DEFAULT_ICON_CONFIG`
  - `isUnsafeIconKey(key: string): boolean`
  - `parseIconName(input: string, defaultCollection?: string): PXIconSource`
- Produces (`registry.ts`):
  - `PXAliasResolution`, `PXIconRegistryOptions`, `PXIconRegistry`
  - `createIconRegistry(options?: PXIconRegistryOptions): PXIconRegistry`

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/icons-registry.test.ts`):
  - Assert `parseIconName` parses `'lucide:check'`, `'check'` (uses `defaultCollection`), trims whitespace, and rejects `'__proto__:x'`, `'lucide:__proto__'`, `':check'`, `'lucide:'`, `'   '`, `'a:b:c'`.
  - Assert `createIconRegistry` registers/gets/unregisters icons by canonical name, handles `registerCollection` ignoring unsafe prototype keys, returns `null` for `'toString'`, lists icons and collections, and clears cleanly.
  - Assert `registerAlias` and `resolveAlias` handle multi-hop chains, detect cycles (`a → b → a` → `{ canonical: null, cyclic: true }`), and respect `maxHops`.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/icons-registry.test.ts`
  - Expected: FAIL (module not found).
- [ ] **Step 3: Implement `packages/ui/src/icons/contracts.ts` and `packages/ui/src/icons/registry.ts`.**
- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/icons-registry.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/icons/contracts.ts packages/ui/src/icons/registry.ts packages/ui/tests/icons-registry.test.ts`
  - `git commit -m "feat(icons): implementar contratos y registry (ICON.001, ICON.002)"`

### Task 2: Adapter (`ICON.004`) and Resolver (`ICON.005`)

**Files:**
- Create: `packages/ui/src/icons/adapter.ts`
- Create: `packages/ui/src/icons/resolver.ts`
- Test: `packages/ui/tests/icons-adapter-resolver.test.ts`

**Interfaces:**
- Consumes: `contracts.ts` and `registry.ts` from Task 1.
- Produces (`adapter.ts`):
  - `PXAdapterMatch`, `PXIconAdapterManager`
  - `defineIconAdapter(adapter: PXIconAdapter): PXIconAdapter`
  - `createStaticMapAdapter(name: string, collection: string, icons: Record<string, PXIconDefinition>, priority?: number): PXIconAdapter`
  - `createSvgBodyAdapter(name: string, collection: string, bodies: Record<string, string>, options?: { viewBox?: string; priority?: number }): PXIconAdapter`
  - `createAdapterManager(initial?: readonly PXIconAdapter[]): PXIconAdapterManager`
- Produces (`resolver.ts`):
  - `PXIconResolverContext`, `PXResolveIconOptions`, `PXResolvedIcon`
  - `resolveIcon(input: string | PXIconDefinition, context: PXIconResolverContext, options?: PXResolveIconOptions): PXResolvedIcon`
  - `resolveIconAsync(input: string | PXIconDefinition, context: PXIconResolverContext, options?: PXResolveIconOptions): Promise<PXResolvedIcon>`

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/icons-adapter-resolver.test.ts`):
  - Assert `defineIconAdapter` throws `TypeError` for empty or unsafe names (`'__proto__'`).
  - Assert `createStaticMapAdapter` returns `null` for wrong collection or `'toString'`, and `createSvgBodyAdapter` wraps SVG bodies with default `viewBox: '0 0 24 24'`.
  - Assert `createAdapterManager` orders by `priority` descending, catches throwing `supports`/`resolve` and rejecting `load`, falling through to the next adapter, and supports `unregister`/`clear`.
  - Assert `resolveIcon` handles inline definition, alias chain across `config.aliases` + `registry`, registry hit before adapter hit, adapter hit, single-step fallback (no infinite recursion when fallback is missing or self-referential), circular alias (`cyclicAlias: true`), and `missing`.
  - Assert `resolveIconAsync` calls `adapter.load` when sync misses and handles rejecting `load` gracefully with fallback/missing.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/icons-adapter-resolver.test.ts`
  - Expected: FAIL.
- [ ] **Step 3: Implement `packages/ui/src/icons/adapter.ts` and `packages/ui/src/icons/resolver.ts`.**
- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/icons-adapter-resolver.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/icons/adapter.ts packages/ui/src/icons/resolver.ts packages/ui/tests/icons-adapter-resolver.test.ts`
  - `git commit -m "feat(icons): implementar adapter y resolver (ICON.004, ICON.005)"`

### Task 3: Provider (`ICON.003`)

**Files:**
- Create: `packages/ui/src/icons/provider.ts`
- Test: `packages/ui/tests/icons-provider.test.ts`

**Interfaces:**
- Consumes: `contracts.ts`, `registry.ts`, `adapter.ts`, `resolver.ts`.
- Produces:
  - `PXIconProviderOptions`, `PXIconContext`
  - `createIconContext(options?: PXIconProviderOptions): PXIconContext`
  - `providePXIcons(options?: PXIconProviderOptions): PXIconContext`
  - `usePXIcons(): PXIconContext`
  - `PXIconProvider` (Vue renderless component, `name: 'PXIconProvider'`)

- [ ] **Step 1: Write the failing test** (`packages/ui/tests/icons-provider.test.ts`):
  - Assert `createIconContext()` isolates registries across instances (no shared global state).
  - Assert `usePXIcons()` called outside `setup()` returns a valid default context without throwing.
  - Assert SSR rendering (`renderToString` from `vue/server-renderer`) of nested `PXIconProvider` inherits parent `registry`, merges `aliases` without mutating the parent, overrides `defaultSize`, and resolves icons cleanly.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/icons-provider.test.ts`
  - Expected: FAIL.
- [ ] **Step 3: Implement `packages/ui/src/icons/provider.ts`.**
- [ ] **Step 4: Run test to verify it passes**
  - Run: `pnpm --filter @primaxui/ui exec vitest run tests/icons-provider.test.ts`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add packages/ui/src/icons/provider.ts packages/ui/tests/icons-provider.test.ts`
  - `git commit -m "feat(icons): implementar provider SSR-safe (ICON.003)"`

### Task 4: Export `@primaxui/ui/icons`, bundle budget, package/API checks & full verification

**Files:**
- Create: `packages/ui/src/icons/index.ts`
- Modify: `packages/ui/package.json` (`./icons` export)
- Modify: `packages/ui/vite.config.ts` (`icons: 'src/icons/index.ts'`)
- Modify: `scripts/check-bundle.mjs` (`UI icons`: `16 * 1024` raw, `5 * 1024` gzip)
- Modify: `apps/playground/tests/package-exports.test.mjs` (verify `@primaxui/ui/icons` exports, zero CSS, zero prior subpath coupling)
- Modify: `apps/playground/tests/types/public-api.ts` (type-check exported symbols & negative union checks)
- Modify: `apps/playground/fixtures/ui-only/App.vue` (consume `@primaxui/ui/icons` in isolated tarball fixture)
- Modify: `.github/workflows/ci.yml` (`dist/icons.js` and `dist/icons/index.d.ts`)

- [ ] **Step 1: Create `packages/ui/src/icons/index.ts` re-exporting all public functions, constants, components, and types from Tasks 1–3.**
- [ ] **Step 2: Register `./icons` across all 7 wiring files mirroring `./runtime`.**
- [ ] **Step 3: Run Prettier + full verification suite (`format:check`, `lint`, `typecheck`, `pnpm test`, `pkg:check`, `check:bundle`, `check:secrets`, `test:e2e`, Firefox/WebKit E2E).**
- [ ] **Step 4: Run isolated tarball smoke test (`consumer` + `ui-only`).**
- [ ] **Step 5: Commit export wiring** (`feat(icons): exportar @primaxui/ui/icons con validacion de paquete y bundle`).
