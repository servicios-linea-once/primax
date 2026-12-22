# PrimaxUI · Configuración y arquitectura

Seguimiento del bloque completo CFG.001 a CFG.025. Las 25 fases tienen trabajo registrado. Las verificaciones locales y las ejecuciones pendientes se distinguen en cada ficha.

## Pruebas comunes

Linux x64 (Ubuntu 24.04) con Node `v22.23.5` y pnpm `12.15.0` (22 de diciembre de 2026). Pasaron: ESLint `10.17.0` (`0` errores, `0` warnings), **86/86** pruebas unitarias en Vitest `4.1.12` (`@primaxui/ui` 42/42, `@primaxui/motion` 28/28, `@primaxui/motion-presets` 16/16), build completo de los 4 proyectos, presupuesto de tamaño, escaneo de secretos (`926` objetos del árbol + `854` del historial, `0` hallazgos), `pnpm audit --audit-level high` (`0` críticas, `0` altas, `3` moderadas), E2E **30/30** en Chromium `161`, **30/30** en Firefox `162`, **29/30** en WebKit `27.2`, SSR real en Nuxt `4.7.1`, build de Storybook `11.0.7` y validación del SBOM contra el esquema oficial CycloneDX `1.6`.

## CFG.015 a CFG.025

| Fase | Trabajo y evidencia | Pendiente |
| --- | --- | --- |
| [CFG.015 · ESLint y formato](phases/cfg/cfg.015-eslint-y-formato.md) | `eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.77.0`, `eslint-plugin-vue@10.14.0`, `globals@17.15.1` y `prettier@3.10.3` instalados. `pnpm lint` pasó con **0 errores y 0 warnings** (se corrigió `prefer-const` en `packages/motion/src/vue.ts` y globales de Playwright en `eslint.config.mjs`). | Decidir si se aplica `prettier --write` al baseline de **43 archivos** con diferencias de formato. |
| [CFG.016 · Vitest y cobertura](phases/cfg/cfg.016-vitest-y-cobertura.md) | `vitest@4.1.12`, `@vitest/coverage-v8@4.1.12` y `jsdom@31.3.0` instalados (elimina las 2 críticas de `tinypool` y la alta de `parse5`). Cobertura v8: `@primaxui/ui` **96,5 % stmts / 98,3 % lines** (42/42); `@primaxui/motion-presets` **100 %** (16/16); `@primaxui/motion` **87,95 % stmts / 92,68 % lines** (28/28). | Ampliar cobertura de `packages/motion/src/vue.ts` (`63,15 % stmts / 71,73 % lines`) si se exige 90 % por archivo en Motion. |
| [CFG.017 · Playwright y navegadores](phases/cfg/cfg.017-playwright-y-navegadores.md) | `playwright-core@1.66.1` (soporta Ubuntu 26.04). E2E en Linux: **Chromium 161 (30/30)**, **Firefox 162 (30/30)**, **WebKit 27.2 (29/30)**. | Investigar el fallo de foco en WebKit tras reapertura rápida sin WAAPI (`playground.test.mjs:421`). |
| [CFG.018 · Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) | `storybook@11.0.7`, `@storybook/vue3-vite@11.0.7` y `@storybook/addon-a11y@11.0.7` instalados. `storybook build` completado correctamente generando `storybook-static` (con `axe-CaYb917S.js`). | Revisión interactiva de historias en navegador, hallazgos de axe en tiempo de ejecución y lector de pantalla. |
| [CFG.019 · CI GitHub Actions](phases/cfg/cfg.019-ci-github-actions.md) | `ci.yml` actualizado a `actions/checkout@v7`, `actions/setup-node@v7`, `pnpm/action-setup@v6` (Node 24 nativo), `ubuntu-latest` y paso `pnpm lint`. Corrida previa `50991433514` pasó en macOS y Windows, y solo falló `pnpm audit` en Linux (ahora mitigado). | Confirmar la nueva corrida de CI en verde en los 3 sistemas operativos. |
| [CFG.020 · Secretos y dependencias](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) | Escaneo local: `926` objetos de texto, `0` hallazgos; `--history`: `854` objetos, `0` hallazgos. `pnpm audit --audit-level high`: código 0 (**0 críticas, 0 altas, 3 moderadas** en `minimatch`/`glob` vía `@vue/test-utils > js-beautify`). | Monitorear actualización upstream de `js-beautify` para resolver las 3 moderadas restantes. |
| [CFG.021 · SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) | `DEPENDENCY_LICENSES.json` actualizado a **485** paquetes externos (`368` manifiestos locales, `117` no instalados en Linux x64). `sbom.cdx.json` regenerado (**489 componentes, 490 registros**) y validado contra el esquema oficial **CycloneDX 1.6 JSON Schema** (`valid: true`). | Revisar las 3 licencias `MPL-2.0` solo de dev/build y verificar evidencia de los 117 paquetes de otras plataformas. |
| [CFG.022 · Changesets y distribución](phases/cfg/cfg.022-changesets-y-publicaci-n.md) | `@changesets/cli@3.2.0` instalado; `pnpm exec changeset status` pasó correctamente (`0` paquetes pendientes de bump). | Publicación sujeta a marca, verificación de org `@primaxui` en npm y autorización. |
| [CFG.023 · Política de dependencias y tamaño](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) | `pnpm check:bundle` OK: UI JS `31 493 / 40 960 B`, UI CSS `8 931 / 12 288 B`, playground entry `102 004 / 114 688 B`, chunks diferidos `5 042 / 8 192 B`. | Revisar límites conforme crezca el catálogo. |
| [CFG.024 · Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) | `PROGRESS.md` y `HANDOFF.md` actúan como registro de referencia en Git. SuperLocalMemory (`slm`) no está instalado en este entorno Linux remoto. | Verificar `slm doctor` / `remember` / `recall` en el equipo local cuando el daemon esté operativo. |
| [CFG.025 · Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) | Se verificó HTTP 200 el archivo histórico exacto de PrimeVue `4.5.3`: `apps/showcase/doc/datatable/rowselection/CheckboxRowSelectionDoc.vue` (commit `8600f6a3b2c0f3db78483026e31c3ef42cee8534`). | Sin bloqueos técnicos pendientes en esta referencia. |

## Cierre de bloque

El entorno técnico de CFG quedó verificado en local (build, lint, cobertura, audit, Storybook, Turbo `FULL TURBO` en 56 ms, Nuxt `4.7.1` SSR, SBOM CycloneDX `1.6` válido y E2E en 3 motores). Quedan abiertos: la verificación manual de marca en oficinas oficiales (OMPI/TMview/USPTO/Indecopi) y propiedad de `@primaxui` en npm (`CFG.002`), el caso de foco de WebKit sin WAAPI (`CFG.017`), el formateo Prettier global (`CFG.015`), la revisión interactiva de Storybook (`CFG.018`), la prueba de `slm` local (`CFG.024`) y el resultado final de la nueva corrida de CI (`CFG.019`).

[Estado de todas las fases](PROGRESS.md) · [Inventario y avisos](DEPENDENCY_INVENTORY.md) · [Búsqueda de marca](TRADEMARK_SEARCH.md)

[Pasos para cerrar los pendientes](CFG_PASOS_PENDIENTES.md)
