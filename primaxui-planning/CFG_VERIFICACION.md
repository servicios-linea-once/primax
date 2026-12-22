# PrimaxUI · Configuración y arquitectura

Seguimiento del bloque completo CFG.001 a CFG.025. Las 25 fases tienen trabajo registrado. Las verificaciones locales y las ejecuciones pendientes se distinguen en cada ficha.

## Pruebas comunes

Linux x64 (Ubuntu 24.04) con Node `v22.23.5` y pnpm `12.15.0` (22 de diciembre de 2026). Pasaron: `tokens:check` (DTCG `2025.10`, `core=4 561 B`, `palettes=13 782 B`), ESLint `10.17.0` (`0` errores), Prettier `3.10.3` (`format:check` OK en todo el repo), `typecheck` (`erasableSyntaxOnly` + `noUncheckedIndexedAccess`), **96/96** pruebas unitarias en Vitest `4.1.12` (`@primaxui/ui` 52/52, `@primaxui/motion` 28/28, `@primaxui/motion-presets` 16/16), `pkg:check` (`publint --strict` + `attw` 🟢 en los 3 paquetes), presupuesto raw+gzip, escaneo de secretos ampliado (`0` hallazgos), `pnpm audit --audit-level high` (`0` críticas, `0` altas, `3` moderadas), **E2E 90/90** (Chromium `161` 30/30, Firefox `162` 30/30, WebKit `27.2` 30/30), SSR real en Nuxt `4.7.1`, build de Storybook `11.0.7` y SBOM CycloneDX `1.6` (`543` componentes).

## CFG.015 a CFG.025

| Fase | Trabajo y evidencia | Pendiente |
| --- | --- | --- |
| [CFG.015 · ESLint y formato](phases/cfg/cfg.015-eslint-y-formato.md) | `eslint@10.17.0` OK (`0` errores) y `prettier --write` aplicado a todo el repo (`pnpm format:check` en verde y activo en CI). | Sin bloqueos técnicos pendientes. |
| [CFG.016 · Vitest y cobertura](phases/cfg/cfg.016-vitest-y-cobertura.md) | `vitest@4.1.12`, `@vitest/coverage-v8@4.1.12` y `jsdom@31.3.0`: **96/96 pruebas OK**. Cobertura base: UI `96,5 %`, Presets `100 %`, Motion `87,95 %` (`vue.ts` `63,15 %`). | Ampliar cobertura de `packages/motion/src/vue.ts` si se exige `90 %` por archivo en Motion. |
| [CFG.017 · Playwright y navegadores](phases/cfg/cfg.017-playwright-y-navegadores.md) | `playwright-core@1.66.1`. Fix de foco en `PXDialog.vue` al reabrir tras `inert`/`leaving`. **Chromium 30/30, Firefox 30/30, WebKit 30/30.** | Sin bloqueos técnicos pendientes. |
| [CFG.018 · Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) | `storybook@11.0.7` + `@storybook/addon-a11y` build OK (`storybook-static` con `axe`). | Revisión interactiva de historias en navegador y lector de pantalla. |
| [CFG.019 · CI GitHub Actions](phases/cfg/cfg.019-ci-github-actions.md) | `ci.yml` fijado por **commit SHA** (`checkout@v7.0.1`, `setup-node@v7.2.0`, `pnpm/action-setup@v6.1.1`), caché pnpm, `tokens:check`, `format:check` y `pkg:check`. Corrida previa `50993504537` en verde en los 3 SO. | Confirmar la nueva corrida de CI en verde en los 3 SO. |
| [CFG.020 · Secretos y dependencias](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) | `check-secrets.mjs` ampliado (Slack, Stripe, Google API, JWT y `.env`), `0` hallazgos. `pnpm audit --audit-level high`: `0` críticas, `0` altas, `3` moderadas (`minimatch`/`glob` vía `js-beautify`). | Monitorear actualización upstream de `js-beautify`. |
| [CFG.021 · SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) | `DEPENDENCY_LICENSES.json` (**539** paquetes externos, `422` manifiestos locales, `117` no locales) y `sbom.cdx.json` (**543 componentes**). | Revisar las 3 licencias `MPL-2.0` dev-only y evidencia de plataformas no locales. |
| [CFG.022 · Changesets y distribución](phases/cfg/cfg.022-changesets-y-publicaci-n.md) | `@changesets/cli@3.2.0` OK + plantilla manual `.github/workflows/release.yml` con **npm Trusted Publishing (OIDC)** (`id-token: write`, sin `NPM_TOKEN`). | Publicación sujeta a marca, org `@primaxui` en npm y autorización. |
| [CFG.023 · Política de dependencias y tamaño](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) | `check-bundle.mjs` actualizado a raw+gzip: UI JS `39 969 / 49 152 B` (`11 376 / 14 336 B` gzip), UI CSS `13 727 / 16 384 B` (`3 382 / 4 096 B` gzip), playground entry `107 955 / 118 784 B`, chunks `5 047 / 8 192 B`. | Revisar límites conforme crezca el catálogo. |
| [CFG.024 · Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) | `PROGRESS.md` y `HANDOFF.md` actualizados en Git. SuperLocalMemory (`slm`) no está instalado en el entorno Linux remoto. | Verificar `slm doctor` / `remember` / `recall` en el equipo local. |
| [CFG.025 · Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) | PrimeVue `4.5.3` `CheckboxRowSelectionDoc.vue` verificado HTTP 200. | Sin bloqueos técnicos pendientes. |

## Cierre de bloque

El entorno técnico de CFG y la arquitectura base del Sistema de Diseño (DTCG 2025.10, OKLCH, `light-dark()`, `palettes.css`, `ui`/`pt`, degradados, i18n, `publint`/`attw`, `catalog:`, SHAs en CI, Prettier y 90/90 E2E) quedaron verificados en local. Quedan abiertos los elementos externos/manuales: registros oficiales de marca y org `@primaxui` en npm (`CFG.002`), revisión interactiva de Storybook + lector de pantalla (`CFG.018`), `slm` local (`CFG.024`) y confirmar la corrida de CI de este commit (`CFG.019`).

[Estado de todas las fases](PROGRESS.md) · [Inventario y avisos](DEPENDENCY_INVENTORY.md) · [Búsqueda de marca](TRADEMARK_SEARCH.md)

[Pasos para cerrar los pendientes](CFG_PASOS_PENDIENTES.md)
