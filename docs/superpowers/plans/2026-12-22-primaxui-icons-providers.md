# PrimaxUI · Plan de Implementación `ICON.011`–`ICON.015`

**Spec de referencia:** [2026-12-22-primaxui-icons-providers-design.md](../specs/2026-12-22-primaxui-icons-providers-design.md)
**Rama:** `feat/icons-providers` (base `6e7ce8d`)
**Subpath:** `@primaxui/ui/icons` (presupuesto `40 KiB` raw / `12 KiB` gzip)
**Ejecución:** Native (TDD `RED → GREEN` inline + verificación completa + smoke tarballs + revisor automatizado independiente de solo lectura + pase único de correcciones)

## Tareas

### Task 1 — `ICON.013`: Sanitización SVG (`sanitizeSvg.ts`) + refactor de `renderer.ts`
- **Archivos:** `packages/ui/src/icons/sanitizeSvg.ts`, `packages/ui/src/icons/renderer.ts`, `packages/ui/tests/icons-sanitize-svg.test.ts` (`@vitest-environment node`).
- **TDD:**
  1. Escribir pruebas unitarias para: decodificación de entidades numéricas/hex/nombradas (`java&#x73;cript:`, `&#106;avascript:`), `sanitizeViewBox` válido/inválido, `isSafeSpriteHref` con entidades/protocol-relative/`javascript:`, `parseSvgNodes` con comentarios/CDATA/`<script>`/`<style>` anidados/literal sin cierre/`url(...)` externos, `extractSvgBodyAndViewBox` y `sanitizeSvg`.
  2. Verificar RED.
  3. Implementar `sanitizeSvg.ts` y reutilizarlo en `renderer.ts` (preservando la ausencia literal de `innerHTML` en el bundle).
  4. Verificar GREEN (`icons-sanitize-svg.test.ts` + `icons-renderer.test.ts`).
- **Commit:** `feat(icons): extraer sanitizacion SVG segura y reutilizarla en PXIcon (ICON.013)`

### Task 2 — `ICON.011` & `ICON.012`: Theme (`theme.ts`) y Accesibilidad (`a11y.ts`)
- **Archivos:** `packages/ui/src/icons/theme.ts`, `packages/ui/src/icons/a11y.ts`, `packages/ui/src/icons/renderer.ts` (integrar `resolveIconA11y`), `packages/ui/tests/icons-theme-a11y.test.ts` (`@vitest-environment node`).
- **TDD:**
  1. Escribir pruebas unitarias para `createIconTheme`, `resolveIconThemeVars`, `resolveIconThemeStyle`, `mergeIconThemes` (tokens `--px-icon-*`, validación/fallback ante valores inválidos o inseguros) y `resolveIconA11y` / `createIconTitleId` (decorativo vs etiquetado, `titleId` seguro, `focusable="false"`, `defaultDecorative`).
  2. Verificar RED.
  3. Implementar `theme.ts` y `a11y.ts`, integrar `resolveIconA11y` en `PXIcon`.
  4. Verificar GREEN (`icons-theme-a11y.test.ts` + `icons-renderer.test.ts`).
- **Commit:** `feat(icons): implementar theme y helpers de accesibilidad (ICON.011, ICON.012)`

### Task 3 — `ICON.014` & `ICON.015`: Proveedor SVG local (`localSvgProvider.ts`) y Proveedor Vue (`vueProvider.ts`)
- **Archivos:** `packages/ui/src/icons/localSvgProvider.ts`, `packages/ui/src/icons/vueProvider.ts`, `packages/ui/tests/icons-providers.test.ts` (`@vitest-environment node`).
- **TDD:**
  1. Escribir pruebas unitarias para:
     - `createLocalSvgProvider`: SVG string síncrono, `<svg viewBox="...">...</svg>` completo, sanitización por defecto (`<script>`/`onload` eliminados), `sanitize: false` opcional, loader lazy async `() => Promise<string>`, errores/rechazos aislados (`null`), claves inseguras bloqueadas.
     - `createVueIconProvider`: componente Vue objeto síncrono en `resolve()`, loader async `() => Promise<Component | { default: Component }>` en `load()`, errores/rechazos aislados (`null`), claves inseguras bloqueadas, SSR con `PXIcon` (`renderToString`).
  2. Verificar RED.
  3. Implementar `localSvgProvider.ts` y `vueProvider.ts`.
  4. Verificar GREEN (`icons-providers.test.ts`).
- **Commit:** `feat(icons): implementar proveedores SVG local y Vue (ICON.014, ICON.015)`

### Task 4 — Exportaciones, presupuesto y verificación integral
- **Archivos:** `packages/ui/src/icons/index.ts`, `scripts/check-bundle.mjs` (`UI icons` a `40 KiB` raw / `12 KiB` gzip), `apps/playground/tests/package-exports.test.mjs`, `apps/playground/tests/types/public-api.ts`, `apps/playground/fixtures/ui-only/App.vue`.
- **Pasos:**
  1. Re-exportar API pública de `sanitizeSvg`, `theme`, `a11y`, `localSvgProvider` y `vueProvider` en `packages/ui/src/icons/index.ts`.
  2. Actualizar presupuesto de `UI icons` en `scripts/check-bundle.mjs` a `40 * 1024` raw / `12 * 1024` gzip.
  3. Añadir assertions en `package-exports.test.mjs`, `public-api.ts` y `fixtures/ui-only/App.vue`.
  4. Ejecutar suite completa: `format:check`, `lint`, `typecheck`, `pnpm test`, `pnpm build`, `pkg:check`, `check:bundle`, `check:secrets`, `pnpm test:e2e`, tarball smoke (`consumer` + `ui-only`).
- **Commit:** `feat(icons): exportar theme, a11y, sanitizeSvg y proveedores en @primaxui/ui/icons`

### Task 5 — Revisión independiente, pase único de correcciones y cierre formal
- Invocar subagente `research` (solo lectura, `Model: "inherit"`) sobre `6e7ce8d..HEAD`.
- Corregir todos los hallazgos `Critical` e `Important` con TDD `RED → GREEN` en un solo commit `fix(icons): ...` si aplica y re-verificar.
- Actualizar `PROGRESS.md`, `HANDOFF.md` y los 5 archivos `icon.011`–`icon.015`.
- Commit `docs(icons): cerrar formalmente ICON.011-ICON.015`.
