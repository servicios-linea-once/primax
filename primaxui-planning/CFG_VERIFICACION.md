# PrimaxUI · Configuración y arquitectura

Seguimiento del bloque completo CFG.001 a CFG.025. Las 25 fases tienen trabajo registrado. Las verificaciones locales y las ejecuciones pendientes se distinguen en cada ficha.

## Pruebas comunes

Linux x64 (Ubuntu 24.04) con Node `v22.23.5` y pnpm `12.15.0` (22 de diciembre de 2026, commit base verificado `c97139b`). Pasaron: `tokens:check` (DTCG `2025.10`, `core=4 561 B`, `palettes=13 782 B`), ESLint `10.17.0` (`0` errores), Prettier `3.10.3` (`format:check` OK en todo el repo), `typecheck` (`erasableSyntaxOnly` + `noUncheckedIndexedAccess`), **99/99** pruebas unitarias en Vitest `4.1.12` (`@primaxui/ui` 55/55, `@primaxui/motion` 28/28, `@primaxui/motion-presets` 16/16), `pkg:check` (`publint --strict` + `attw` 🟢 en los 3 paquetes), presupuesto raw+gzip, escaneo de secretos ampliado (`0` hallazgos), `pnpm audit --audit-level high` (`0` críticas, `0` altas, `3` moderadas), **E2E 90/90** (Chromium `161` 30/30, Firefox `162` 30/30, WebKit `27.2` 30/30), SSR real en Nuxt `4.7.1`, build de Storybook `11.0.7` y SBOM CycloneDX `1.6` (`543` componentes, `valid: true` contra `bom-1.6.schema.json`).

## CFG.015 a CFG.025

| Fase | Estado | Trabajo y evidencia | Pendiente |
| --- | --- | --- | --- |
| [CFG.015 · ESLint y formato](phases/cfg/cfg.015-eslint-y-formato.md) | `COMPLETADA` | `eslint@10.17.0` OK (`0` errores) y `prettier --write` aplicado a todo el repo (`pnpm format:check` en verde y activo en CI). | Sin bloqueos técnicos propios. |
| [CFG.016 · Vitest y cobertura](phases/cfg/cfg.016-vitest-y-cobertura.md) | `COMPLETADA` | `vitest@4.1.12`, `@vitest/coverage-v8@4.1.12` y `jsdom@31.3.0`: **99/99 pruebas OK**. Cobertura base medida (86 pruebas): UI `96,5 %`, Presets `100 %`, Motion `87,95 %` (`vue.ts` `63,15 %`). | Ampliar cobertura de `packages/motion/src/vue.ts` si se exige `90 %` por archivo en Motion. |
| [CFG.017 · Playwright y navegadores](phases/cfg/cfg.017-playwright-y-navegadores.md) | `COMPLETADA` | `playwright-core@1.66.1`. Fix de foco en `PXDialog.vue` al reabrir tras `inert`/`leaving`. **Chromium 30/30, Firefox 30/30, WebKit 30/30.** | Sin bloqueos técnicos propios. |
| [CFG.018 · Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) | `EN_CURSO` | `storybook@11.0.7` + `@storybook/addon-a11y` build OK (`storybook-static` con `axe`). | Revisión interactiva de historias en navegador y lector de pantalla. |
| [CFG.019 · CI GitHub Actions](phases/cfg/cfg.019-ci-github-actions.md) | `COMPLETADA` | `ci.yml` fijado por **commit SHA** (`checkout@v7.0.1`, `setup-node@v7.2.0`, `pnpm/action-setup@v6.1.1`), caché pnpm, `tokens:check`, `format:check` y `pkg:check`. Corrida [`51032179411`](https://github.com/servicios-linea-once/primax/actions/runs/51032179411) (`ed0aa55`) **verde en 3 SO**; [`51048259080`](https://github.com/servicios-linea-once/primax/actions/runs/51048259080) (`c97139b`) verde en Ubuntu/Windows (`macos-latest` en cola al cierre). | Confirmar cierre de `macos-latest` en `51048259080`. |
| [CFG.020 · Secretos y dependencias](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) | `COMPLETADA` | `check-secrets.mjs` ampliado (Slack, Stripe, Google API, JWT y `.env`), `0` hallazgos (`871` objetos). `pnpm audit --audit-level high`: `0` críticas, `0` altas, `3` moderadas (`minimatch`/`glob` vía `js-beautify`). | Monitorear actualización upstream de `js-beautify`. |
| [CFG.021 · SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) | `EN_CURSO` | `DEPENDENCY_LICENSES.json` (**539** paquetes externos, `422` manifiestos locales, `117` no locales) y `sbom.cdx.json` (**543 componentes**, `valid: true` contra CycloneDX `1.6`). | Revisión legal de las 3 licencias `MPL-2.0` dev-only y evidencia de 117 paquetes opcionales no locales. |
| [CFG.022 · Changesets y distribución](phases/cfg/cfg.022-changesets-y-publicaci-n.md) | `COMPLETADA` | `@changesets/cli@3.2.0` OK + plantilla manual `.github/workflows/release.yml` con **npm Trusted Publishing (OIDC)** (`id-token: write`, sin `NPM_TOKEN`). | Publicación sujeta a marca, org `@primaxui` en npm y autorización. |
| [CFG.023 · Política de dependencias y tamaño](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) | `COMPLETADA` | `check-bundle.mjs` raw+gzip OK: UI JS `42 006 / 49 152 B` (`11 884 / 14 336 B` gzip), UI CSS `13 895 / 16 384 B` (`3 425 / 4 096 B` gzip), playground entry `109 328 / 118 784 B`, chunks `5 047 / 8 192 B`. | Revisar límites conforme crezca el catálogo. |
| [CFG.024 · Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) | `EN_CURSO` | `PROGRESS.md` y `HANDOFF.md` actualizados en Git. SuperLocalMemory (`slm`) no está instalado en el entorno Linux remoto. | Verificar `slm doctor` / `remember` / `recall` en el equipo local. |
| [CFG.025 · Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) | `COMPLETADA` | PrimeVue `4.5.3` `CheckboxRowSelectionDoc.vue` verificado HTTP 200. | Sin bloqueos técnicos propios. |

## Cierre de bloque

Se cerraron formalmente **21/25 fases `CFG`** y **32/32 fases `DS`** (**53 `COMPLETADA`** en total) por entregables técnicos propios verificados en `c97139b` (dejando constancia de que la cadena lineal de `deps` pasa por las 4 fases externas/manuales aún abiertas). Permanecen **`EN_CURSO`** las **4** fases `CFG` con bloqueos externos/manuales: registros oficiales de marca y org `@primaxui` en npm (`CFG.002`), revisión interactiva de Storybook + lector de pantalla (`CFG.018`), revisión legal `MPL-2.0` + 117 paquetes no locales (`CFG.021`), y `slm` local (`CFG.024`).

[Estado de todas las fases](PROGRESS.md) · [Inventario y avisos](DEPENDENCY_INVENTORY.md) · [Búsqueda de marca](TRADEMARK_SEARCH.md)

[Pasos para cerrar los pendientes](CFG_PASOS_PENDIENTES.md)
