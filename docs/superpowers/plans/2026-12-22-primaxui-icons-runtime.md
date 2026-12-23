# PrimaxUI Icon Runtime (`ICON.006`–`ICON.010`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar caché LRU (`cache.ts`), loader con deduplicación *in-flight* (`loader.ts`), alias semánticos (`aliases.ts`), 16 íconos fallback locales originales (`fallback.ts`) y el componente seguro `PXIcon` (`renderer.ts`) dentro de `@primaxui/ui/icons`.

**Architecture:** Cinco módulos cohesivos en `packages/ui/src/icons/` reutilizando `contracts.ts`, `registry.ts`, `adapter.ts`, `resolver.ts` y `provider.ts`. `PXIcon` renderiza SVG exclusivamente mediante VNodes desde un parser minimalista SSR-safe con allowlist estricta (cero `innerHTML`/`v-html`).

**Tech Stack:** TypeScript strict (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`), Vue `3.5` (peer dep), Vitest `4.1.12` (`node`), Vite `7.3.8`, `vue-tsc`, `publint --strict`, `attw`.

**Spec:** `docs/superpowers/specs/2026-12-22-primaxui-icons-runtime-design.md`

## Global Constraints

- Cero dependencias runtime externas nuevas; cero imports desde `internal/`, `components/` ni otros subpaths.
- Cero `innerHTML` / `v-html` en `PXIcon`.
- 100 % SSR-safe (`// @vitest-environment node`, `renderToString` sin `DOMParser`/`window`/`document`).
- Presupuesto de `UI icons` en `scripts/check-bundle.mjs`: `<= 28 KiB` raw / `<= 9 KiB` gzip.
- Compatibilidad total con `publint --strict`, `attw` y `erasableSyntaxOnly`.

## Review Focus

1. `cache`: `maxEntries: 2` debe desalojar la entrada menos usada recientemente (promoviendo en `get`); TTL expirado (`expiresAt <= now()`) debe eliminarse y devolver `null`; claves `__proto__`/`constructor` deben rechazarse.
2. `loader`: dos llamadas concurrentes `load('ext:star')` deben invocar `adapter.load` **una sola vez**; un fallo `'missing'` o `'fallback'` no debe cachearse (salvo `cacheMisses: true` para `'missing'`); una promesa rechazada debe limpiar `inFlight` para permitir reintentos.
3. `aliases`: `createSemanticAliases` con override `__proto__` no debe contaminar `Object.prototype` ni incluir esa clave; `registerSemanticAliases` debe registrar destinos con prefijo de colección válido y resolver en `registry`.
4. `fallback`: los 16 íconos de `FALLBACK_ICONS` deben parsearse limpiamente con `parseSvgNodes` produciendo al menos un nodo SVG válido y sin etiquetas/atributos prohibidos.
5. `renderer`: `parseSvgNodes('<script>alert(1)</script><path d="M1 1" onclick="bad()" style="x"/><foreignObject><div/></foreignObject>')` debe devolver solo `[{ tag: 'path', attrs: { d: 'M1 1' }, children: [] }]`; `PXIcon` con `label="Cerrar"` debe emitir `role="img"` y `aria-label="Cerrar"` sin `aria-hidden`; sin `label` debe emitir `aria-hidden="true"`; `sprite` con `href="javascript:alert(1)"` o `href="//evil.test/s.svg#x"` debe rechazarse.

---

### Task 1: Cache (`ICON.008`) and Loader (`ICON.007`)

**Files:**
- Create: `packages/ui/src/icons/cache.ts`
- Create: `packages/ui/src/icons/loader.ts`
- Test: `packages/ui/tests/icons-cache-loader.test.ts`

**Interfaces:**
- Consumes: `contracts.ts`, `resolver.ts`.
- Produces (`cache.ts`): `PXIconCacheOptions`, `PXIconCache`, `createIconCache`.
- Produces (`loader.ts`): `PXIconLoaderOptions`, `PXIconLoader`, `createIconLoader`.

- [ ] **Step 1: Write the failing test** (`icons-cache-loader.test.ts`): LRU promotion & eviction, TTL expiration, `maxEntries: 0`, unsafe key rejection, concurrent in-flight dedup (1 `adapter.load` call for 2 concurrent `load()`), no caching of `'fallback'`/`'missing'` by default, `cacheMisses: true`, `preload`, `invalidate`, `getPendingCount`.
- [ ] **Step 2: Run test to verify it fails** (`pnpm --filter @primaxui/ui exec vitest run tests/icons-cache-loader.test.ts`).
- [ ] **Step 3: Implement `cache.ts` and `loader.ts`.**
- [ ] **Step 4: Run test to verify it passes.**
- [ ] **Step 5: Commit** (`feat(icons): implementar cache LRU y loader in-flight (ICON.007, ICON.008)`).

### Task 2: Semantic Aliases (`ICON.009`) and Local Fallback Icons (`ICON.010`)

**Files:**
- Create: `packages/ui/src/icons/aliases.ts`
- Create: `packages/ui/src/icons/fallback.ts`
- Test: `packages/ui/tests/icons-aliases-fallback.test.ts`

**Interfaces:**
- Consumes: `contracts.ts`, `registry.ts`, `adapter.ts`.
- Produces (`aliases.ts`): `SEMANTIC_ICON_ALIASES`, `createSemanticAliases`, `registerSemanticAliases`.
- Produces (`fallback.ts`): `FALLBACK_ICONS`, `DEFAULT_FALLBACK_ICON`, `registerFallbackIcons`, `createFallbackAdapter`.

- [ ] **Step 1: Write the failing test** (`icons-aliases-fallback.test.ts`): verify all 20 semantic aliases resolve after registering fallback icons, unsafe override keys are ignored, custom overrides override defaults cleanly, `registerFallbackIcons` registers 16 icons, and `createFallbackAdapter` resolves fallback icons at low priority `-100`.
- [ ] **Step 2: Run test to verify it fails.**
- [ ] **Step 3: Implement `aliases.ts` and `fallback.ts`.**
- [ ] **Step 4: Run test to verify it passes.**
- [ ] **Step 5: Commit** (`feat(icons): implementar alias semanticos y fallbacks locales (ICON.009, ICON.010)`).

### Task 3: Renderer `PXIcon` (`ICON.006`)

**Files:**
- Create: `packages/ui/src/icons/renderer.ts`
- Test: `packages/ui/tests/icons-renderer.test.ts`

**Interfaces:**
- Consumes: `contracts.ts`, `provider.ts`.
- Produces: `ICON_SIZE_MAP`, `PXSvgNodeDescriptor`, `resolveIconSize`, `parseSvgNodes`, `PXIcon`.

- [ ] **Step 1: Write the failing test** (`icons-renderer.test.ts`, SSR `renderToString`):
  - `parseSvgNodes` strips `<script>`, `<foreignObject>`, `<style>`, `on*`, `style`, `href`, keeps allowlisted primitives & attrs, supports nested `<g>` and self-closing tags.
  - All 16 `FALLBACK_ICONS` parse to ≥ 1 safe SVG node.
  - `PXIcon` renders decorative `aria-hidden="true"` by default, `role="img"` + `aria-label` when `label` is set, numeric and token sizes (`2xs`–`3xl`), `sprite` (`#id` allowed, `javascript:` and `//evil` blocked), `component`, `css`, `font`, and empty output when `missing`.
- [ ] **Step 2: Run test to verify it fails.**
- [ ] **Step 3: Implement `renderer.ts`.**
- [ ] **Step 4: Run test to verify it passes.**
- [ ] **Step 5: Commit** (`feat(icons): implementar renderer PXIcon seguro sin innerHTML (ICON.006)`).

### Task 4: Wire exports, update `UI icons` budget (`28 KiB / 9 KiB`), verify & tarball smoke

**Files:**
- Modify: `packages/ui/src/icons/index.ts`
- Modify: `scripts/check-bundle.mjs` (`UI icons`: `28 * 1024` raw, `9 * 1024` gzip)
- Modify: `apps/playground/tests/package-exports.test.mjs` (verify new exports + `PXIcon.name === 'PXIcon'`)
- Modify: `apps/playground/tests/types/public-api.ts`
- Modify: `apps/playground/fixtures/ui-only/App.vue`

- [ ] **Step 1: Re-export all public functions, constants, component `PXIcon`, and types in `packages/ui/src/icons/index.ts`.**
- [ ] **Step 2: Update `scripts/check-bundle.mjs`, `package-exports.test.mjs`, `public-api.ts`, and `fixtures/ui-only/App.vue`.**
- [ ] **Step 3: Run Prettier + full verification suite (`format:check`, `lint`, `typecheck`, `pnpm test`, `pkg:check`, `check:bundle`, `check:secrets`, `test:e2e`, Firefox/WebKit E2E).**
- [ ] **Step 4: Run isolated tarball smoke test (`consumer` + `ui-only`).**
- [ ] **Step 5: Commit export wiring** (`feat(icons): exportar runtime de iconos y PXIcon en @primaxui/ui/icons`).
