# PrimaxUI · Plan de Implementación `ICON.016`–`ICON.020`

**Spec de referencia:** [2026-12-22-primaxui-icons-advanced-design.md](../specs/2026-12-22-primaxui-icons-advanced-design.md)
**Rama:** `feat/icons-advanced` (base `cb6f5e4`)
**Subpath:** `@primaxui/ui/icons` (presupuesto `48 KiB` raw / `14 KiB` gzip)
**Ejecución:** Native (TDD `RED → GREEN` inline + verificación completa + smoke tarballs + revisor automatizado independiente de solo lectura + pase único de correcciones)

## Tareas

### Task 1 — `ICON.016` & `ICON.017`: Proveedores npm e Iconify opcional
- **Archivos:** `packages/ui/src/icons/npmPackageProvider.ts`, `packages/ui/src/icons/iconifyProvider.ts`, `packages/ui/tests/icons-npm-iconify.test.ts` (`@vitest-environment node`).
- **TDD:**
  1. Pruebas para `createNpmPackageProvider` (mapa estático, `Component`, SVG string sanitizado, lazy loader `{ default }`, `normalize` custom, errores y claves inseguras).
  2. Pruebas para `createIconifyProvider` (colecciones JSON offline, resolución de aliases con detección de ciclos, `fetch` inyectable solo con `apiUrl` http/https válido, sanitización de `body`, errores HTTP/red/JSON).
  3. Verificar RED → implementar → verificar GREEN.
- **Commit:** `feat(icons): implementar proveedores npm e Iconify opcional (ICON.016, ICON.017)`

### Task 2 — `ICON.018`, `ICON.019` & `ICON.020`: Sprite SVG, CSS e Icon Fonts
- **Archivos:** `packages/ui/src/icons/spriteProvider.ts`, `packages/ui/src/icons/cssProvider.ts`, `packages/ui/src/icons/fontProvider.ts`, `packages/ui/tests/icons-sprite-css-font.test.ts` (`@vitest-environment node`).
- **TDD:**
  1. Pruebas para `createSvgSprite` y `createSpriteIconProvider` (markup `<symbol>` sanitizado, `viewBox`, IDs inválidos/inseguros filtrados, `isSafeSpriteHref`).
  2. Pruebas para `createCssIconProvider` (`prefix`, `classMap`, rechazo de clases inseguras, SSR con `PXIcon`).
  3. Pruebas para `createIconFontProvider` (glíficos string y objeto con `className`/`label`, SSR con `PXIcon`, claves inseguras).
  4. Verificar RED → implementar → verificar GREEN.
- **Commit:** `feat(icons): implementar proveedores sprite SVG, CSS e icon fonts (ICON.018-020)`

### Task 3 — Exportaciones, presupuesto y verificación integral
- **Archivos:** `packages/ui/src/icons/index.ts`, `scripts/check-bundle.mjs` (`48 KiB` raw / `14 KiB` gzip), `apps/playground/tests/package-exports.test.mjs`, `apps/playground/tests/types/public-api.ts`, `apps/playground/fixtures/ui-only/App.vue`.
- **Pasos:** re-exportar API pública, subir presupuesto, ampliar tests de exports/tipos/ui-only, correr suite completa (`format:check`, `lint`, `typecheck`, `pnpm test`, `pnpm build`, `pkg:check`, `check:bundle`, `check:secrets`, Chromium/Firefox/WebKit E2E, tarball smoke `consumer` + `ui-only`).
- **Commit:** `feat(icons): exportar adaptadores npm, iconify, sprite, css y font en @primaxui/ui/icons`

### Task 4 — Revisión independiente, pase único de correcciones y cierre formal
- Subagente `research` (solo lectura, `Model: "inherit"`) sobre `cb6f5e4..HEAD`.
- Corregir hallazgos `Critical` e `Important` con TDD `RED → GREEN` en un solo commit si aplica y re-verificar.
- Actualizar `PROGRESS.md`, `HANDOFF.md` y los 5 archivos `icon.016`–`icon.020`.
- Commit `docs(icons): cerrar formalmente ICON.016-ICON.020`.
