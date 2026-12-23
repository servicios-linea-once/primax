# PrimaxUI · Plan de Implementación `ICON.021`–`ICON.025`

**Spec de referencia:** [2026-12-22-primaxui-icons-tooling-design.md](../specs/2026-12-22-primaxui-icons-tooling-design.md)
**Rama:** `feat/icons-tooling` (base `8f84def`)
**Subpath:** `@primaxui/ui/icons` (presupuesto `56 KiB` raw / `16 KiB` gzip)
**Ejecución:** Native (TDD `RED → GREEN` inline + verificación completa + smoke tarballs + revisor automatizado independiente de solo lectura + pase único de correcciones)

## Tareas

### Task 1 — `ICON.021` & `ICON.022`: Proveedor remoto opt-in y personalizado
- **Archivos:** `packages/ui/src/icons/remoteProvider.ts`, `packages/ui/src/icons/customProvider.ts`, `packages/ui/tests/icons-remote-custom.test.ts` (`@vitest-environment node`).
- **TDD:** probar HTTPS obligatorio / `allowHttp: true`, `allowedOrigins`, userinfo/query/hash rechazados, `redirect: 'error'`, timeout, `maxBytes`, sanitización SVG, y `createCustomIconProvider` con hooks `supports`/`resolve`/`load`/`transform` y aislamiento de errores.
- **Commit:** `feat(icons): implementar proveedores remoto opt-in y personalizado (ICON.021, ICON.022)`

### Task 2 — `ICON.023`, `ICON.024` & `ICON.025`: Colecciones múltiples, selección default y configuración
- **Archivos:** `packages/ui/src/icons/collections.ts`, `packages/ui/src/icons/defaults.ts`, `packages/ui/src/icons/config.ts`, `packages/ui/tests/icons-collections-config.test.ts` (`@vitest-environment node`).
- **TDD:** probar `createMultiCollectionManager` (registro/prioridad/alias/unregister/aislamiento), `resolveDefaultCollection`, `resolveDefaultIcon`, `createGlobalIconConfig` y `resolveIconOptions` (precedencia y fallbacks).
- **Commit:** `feat(icons): implementar colecciones multiples, defaults y config (ICON.023-025)`

### Task 3 — Exportaciones, presupuesto y verificación integral
- **Archivos:** `packages/ui/src/icons/index.ts`, `scripts/check-bundle.mjs` (`56 KiB` raw / `16 KiB` gzip), `apps/playground/tests/package-exports.test.mjs`, `apps/playground/tests/types/public-api.ts`, `apps/playground/fixtures/ui-only/App.vue`.
- **Pasos:** re-exportar API pública, subir presupuesto, ejecutar suite completa (`format:check`, `lint`, `typecheck`, `pnpm test`, `pnpm build`, `pkg:check`, `check:bundle`, `check:secrets`, Chromium/Firefox/WebKit E2E y tarball smoke `consumer` + `ui-only`).
- **Commit:** `feat(icons): exportar remoto, personalizado, colecciones y config en @primaxui/ui/icons`

### Task 4 — Revisión independiente, pase único de correcciones y cierre formal
- Subagente `research` (solo lectura, `Model: "inherit"`) sobre `8f84def..HEAD`.
- Corregir hallazgos `Critical` e `Important` con TDD `RED → GREEN` si aplica y re-verificar.
- Actualizar `PROGRESS.md`, `HANDOFF.md` y los 5 archivos `icon.021`–`icon.025`.
- Commit `docs(icons): cerrar formalmente ICON.021-ICON.025`.
