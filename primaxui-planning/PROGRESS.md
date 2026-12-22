# Progreso

**Opción B aprobada** · [Piloto Vue y Motion en paralelo](../docs/superpowers/plans/2026-12-12-primax-motion-vue.md). Siete requisitos de base y once fases de Motion. Opción D autorizada. Piloto implementado localmente, en verificación MQA.001. Las 700 fases conservan sus dependencias de cierre general.

Plan: 700 fases, 310 componentes. Completadas: 0. Fase inicial: CFG.001. Primax Motion incorpora 86 fases. Hay 11 en curso y 75 pendientes.

[Pasos para cerrar los pendientes de CFG](CFG_PASOS_PENDIENTES.md). El escaneo de referencias locales y la selección de navegador ya están disponibles.

| ID | Estado | Agente | Commit / evidencia |
|---|---|---|---|
| CFG.001 | EN_CURSO | Codex | [Alcance y ADR](phases/cfg/cfg.001-alcance-y-adr.md) · Arquitectura Vue y Vite alineada. 86 unitarias (Vitest 4.1.12), ESLint 10, Chromium/Firefox 30/30. |
| CFG.002 | EN_CURSO | Codex | [Inventario y avisos](DEPENDENCY_INVENTORY.md) · 485 entradas (368 manifiestos, 3 MPL-2.0 dev-only). npm `@primaxui/*` devuelve 404. Pendientes registros oficiales de marca y org npm. |
| CFG.003 | EN_CURSO | Codex | [Referencias y procedencia](UPSTREAM_REFERENCES.md) · Archivo histórico `CheckboxRowSelectionDoc.vue` (PrimeVue 4.5.3) verificado HTTP 200. Pendiente cierre de CFG.002. |
| CFG.004 | EN_CURSO | Codex | Matriz Windows, Ubuntu y macOS en verde en CI ([`51032179411`](https://github.com/servicios-linea-once/primax/actions/runs/51032179411)). |
| CFG.005 | EN_CURSO | Codex | Commit raíz `a663c54` publicado en `origin/main` (sin ramas ni etiquetas extra). Pendiente cierre formal. |
| CFG.006 | EN_CURSO | Codex | Cinco proyectos, política de scripts y lockfile actualizado (485 entradas) verificados con supply-chain policies. |
| CFG.007 | EN_CURSO | Codex | `turbo@2.11.17` ejecutado: 4/4 build (10,5 s) y hit `FULL TURBO` (56 ms) usando el binario nativo de pnpm. |
| CFG.008 | EN_CURSO | Codex | [Contratos estrictos de TypeScript](phases/cfg/cfg.008-typescript-strict.md) · Workspace y consumidor verificados. |
| CFG.009 | EN_CURSO | Codex | [Vue y compilación](phases/cfg/cfg.009-vue-3-y-compilaci-n.md) · Tarballs verificados en Vite y Nuxt 4.7.1. |
| CFG.010 | EN_CURSO | Codex | [Adaptador Vite](phases/cfg/cfg.010-adaptador-vite.md) · Raíz y subdirectorio verificados en Chromium y Firefox (30/30). |
| CFG.011 | EN_CURSO | Codex | [Nuxt y SSR](phases/cfg/cfg.011-adaptador-nuxt-y-ssr.md) · Build y SSR real verificados con Nuxt `4.7.1` / Nitro `2.14.0` usando tarballs (`PXButton`, `PXInput`, `PXTable`, CSS OK). |
| CFG.012 | EN_CURSO | Codex | [Tailwind CSS 4](phases/cfg/cfg.012-tailwind-css-4.md) · CSS distribuido (8 931 B) verificado en Vite y Nuxt 4.7.1. |
| CFG.013 | EN_CURSO | Codex | [Tailwind Variants](phases/cfg/cfg.013-tailwind-variants.md) · 147 combinaciones verificadas. |
| CFG.014 | EN_CURSO | Codex | [Namespace PX y exportaciones](phases/cfg/cfg.014-namespace-px-y-exports.md) · Entradas públicas y nombres PX verificados. |
| CFG.015 | EN_CURSO | Codex | [ESLint y formato](phases/cfg/cfg.015-eslint-y-formato.md) · `eslint@10.17.0` OK y `prettier --write` aplicado (`format:check` en verde y en CI). |
| CFG.016 | EN_CURSO | Codex | [Vitest y cobertura](phases/cfg/cfg.016-vitest-y-cobertura.md) · `vitest@4.1.12` + v8: **99/99** pruebas OK (UI 55, Motion 28, Presets 16). |
| CFG.017 | EN_CURSO | Codex | [Playwright y navegadores](phases/cfg/cfg.017-playwright-y-navegadores.md) · `1.66.1` + fix foco WebKit en `PXDialog.vue`: **Chromium 30/30, Firefox 30/30, WebKit 30/30**. |
| CFG.018 | EN_CURSO | Codex | [Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) · `storybook@11.0.7` build OK con `addon-a11y`. Pendiente inspección interactiva y lector de pantalla. |
| CFG.019 | EN_CURSO | Codex | [CI GitHub Actions](phases/cfg/cfg.019-ci-github-actions.md) · Actions fijadas por SHA, caché pnpm, `tokens:check`, `format:check` y `pkg:check`. Corrida [`51032179411`](https://github.com/servicios-linea-once/primax/actions/runs/51032179411) en verde (3 SO). |
| CFG.020 | EN_CURSO | Codex | [Secretos y dependencias](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) · Escaneo ampliado (`0` hallazgos). `pnpm audit --audit-level high`: `0` críticas, `0` altas, `3` moderadas. |
| CFG.021 | EN_CURSO | Codex | [SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) · `DEPENDENCY_LICENSES.json` (539 paquetes) y `sbom.cdx.json` (543 componentes) actualizados. |
| CFG.022 | EN_CURSO | Codex | [Changesets y distribución](phases/cfg/cfg.022-changesets-y-publicaci-n.md) · `@changesets/cli@3.2.0` OK + plantilla manual `release.yml` con OIDC Trusted Publishing. |
| CFG.023 | EN_CURSO | Codex | [Política de dependencias y tamaño](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) · `check:bundle` raw+gzip OK en los 4 presupuestos. |
| CFG.024 | EN_CURSO | Codex | [Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) · `PROGRESS`/`HANDOFF` actualizados. `slm` no presente en entorno Linux remoto. |
| CFG.025 | EN_CURSO | Codex | [Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) · PrimeVue `4.5.3` `CheckboxRowSelectionDoc.vue` verificado HTTP 200. |
| DS.001 | EN_CURSO | Codex | Fuente DTCG 2025.10 (`primaxui.tokens.json`) + `build-tokens.mjs`. |
| DS.002 | EN_CURSO | Codex | Siete colores semánticos OKLCH + `--px-on-<color>` por color. |
| DS.003 | EN_CURSO | Codex | Personalización de botón, campo, diálogo y tabla (`ui`, `pt`, CSS vars). |
| DS.004 | EN_CURSO | Codex | Paleta Tailwind v4 completa (288 tonos) en `@primaxui/ui/palettes.css`. |
| DS.005 | EN_CURSO | Codex | Colisión evitada con `--px-tw-neutral-*` y test `package-exports.test.mjs`. |
| DS.006 | EN_CURSO | Codex | Escalas 50–950 emitidas desde Tailwind v4 en `palettes.css`. |
| DS.007 | EN_CURSO | Codex | Tokens y colores migrados a OKLCH + `light-dark()`. |
| DS.008 | EN_CURSO | Codex | Contraste WCAG 2.2 AA verificado en Chromium, Firefox y WebKit (canvas sRGB). |
| DS.009 | EN_CURSO | Codex | Solid en PXButton con `--px-on-<color>`. Plan docs/plans/DS.009.md. |
| DS.010 | EN_CURSO | Codex | Outline en PXButton, validación 90/90 E2E. Plan docs/plans/DS.010.md. |
| DS.011 | EN_CURSO | Codex | Soft en PXButton, validación 90/90 E2E. Plan docs/plans/DS.011.md. |
| DS.012 | EN_CURSO | Codex | Subtle en PXButton, validación 90/90 E2E. Plan docs/plans/DS.012.md. |
| DS.013 | EN_CURSO | Codex | Ghost en PXButton, validación 90/90 E2E. Plan docs/plans/DS.013.md. |
| DS.014 | EN_CURSO | Codex | Link en PXButton, validación 90/90 E2E. Plan docs/plans/DS.014.md. |
| DS.015 | EN_CURSO | Codex | Gradient en PXButton, validación 90/90 E2E. Plan docs/plans/DS.015.md. |
| DS.016 | EN_CURSO | Codex | Motor `resolveGradient` (`linear`/`radial`/`conic`, `from`/`via`/`to`, `animated` con reduced-motion). |
| DS.017 | EN_CURSO | Codex | Escala de 8 tamaños (`2xs`–`3xl`) en `PXButton` y `PXInput`. |
| DS.018 | EN_CURSO | Codex | Escala de radios (`none`, `xs`, `sm`, `md`, `lg`, `xl`, `full`, `control`, `panel`). |
| DS.019 | EN_CURSO | Codex | 5 densidades (`dense`, `compact`, `default`, `comfortable`, `spacious`) con `--px-density-scale` scoped. |
| DS.020 | EN_CURSO | Codex | Sombras (`none`, `xs`, `sm`, `md`, `lg`, `xl`) en tokens DTCG. |
| DS.021 | EN_CURSO | Codex | Estados interactivos, foco y bloqueo nativo verificados en 3 motores. |
| DS.022 | EN_CURSO | Codex | `compoundVariants` (`square + size`, `link + block`, `outline + neutral`) y `pill` verificados. |
| DS.023 | EN_CURSO | Codex | `PXResponsive<T>` y `resolveResponsive` SSR-safe integrados en `PXButton` y verificados. |
| DS.024 | EN_CURSO | Codex | Slots `ui` tipados en `PXButton`, `PXInput`, `PXDialog` y `PXTable`. |
| DS.025 | EN_CURSO | Codex | Pass-through `pt` sanitizado (`resolvePt`) con protección de atributos de seguridad. |
| DS.026 | EN_CURSO | Codex | Modo claro dual (`[data-px-theme='light']`, `.light`, `light-dark()`). |
| DS.027 | EN_CURSO | Codex | Modo oscuro dual (`[data-px-theme='dark']`, `.dark`, `prefers-color-scheme`). |
| DS.028 | EN_CURSO | Codex | `[data-px-contrast='high']`, `prefers-contrast: more` y `forced-colors: active` en los 4 componentes. |
| DS.029 | EN_CURSO | Codex | Propiedades lógicas verificadas en RTL dentro de E2E (3 motores). |
| DS.030 | EN_CURSO | Codex | i18n sin dependencias (`es`/`en`, `providePXLocale`, `locale`, `messages`, `Intl.Collator` reactivo). |
| DS.031 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Reduced motion en Motion y degradados animados. |
| DS.032 | EN_CURSO | Codex | Core CSS liviano (`13 727 B` / gzip `3 382 B`) + `palettes.css` opcional separado. |
| HEAD.001 | PENDIENTE | — | — |
| HEAD.002 | PENDIENTE | — | — |
| HEAD.003 | PENDIENTE | — | — |
| HEAD.004 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| HEAD.005 | PENDIENTE | — | — |
| HEAD.006 | PENDIENTE | — | — |
| HEAD.007 | PENDIENTE | — | — |
| HEAD.008 | PENDIENTE | — | — |
| HEAD.009 | PENDIENTE | — | — |
| HEAD.010 | PENDIENTE | — | — |
| HEAD.011 | PENDIENTE | — | — |
| HEAD.012 | PENDIENTE | — | — |
| HEAD.013 | PENDIENTE | — | — |
| HEAD.014 | PENDIENTE | — | — |
| HEAD.015 | PENDIENTE | — | — |
| HEAD.016 | PENDIENTE | — | — |
| HEAD.017 | PENDIENTE | — | — |
| HEAD.018 | PENDIENTE | — | — |
| HEAD.019 | PENDIENTE | — | — |
| HEAD.020 | PENDIENTE | — | — |
| HEAD.021 | PENDIENTE | — | — |
| HEAD.022 | PENDIENTE | — | — |
| HEAD.023 | PENDIENTE | — | — |
| HEAD.024 | PENDIENTE | — | — |
| HEAD.025 | PENDIENTE | — | — |
| HEAD.026 | PENDIENTE | — | — |
| HEAD.027 | PENDIENTE | — | — |
| HEAD.028 | PENDIENTE | — | — |
| HEAD.029 | PENDIENTE | — | — |
| HEAD.030 | PENDIENTE | — | — |
| HEAD.031 | PENDIENTE | — | — |
| HEAD.032 | PENDIENTE | — | — |
| HEAD.033 | PENDIENTE | — | — |
| HEAD.034 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| HEAD.035 | PENDIENTE | — | — |
| HEAD.036 | PENDIENTE | — | — |
| HEAD.037 | PENDIENTE | — | — |
| ENG.001 | PENDIENTE | — | — |
| ENG.002 | PENDIENTE | — | — |
| ENG.003 | PENDIENTE | — | — |
| ENG.004 | PENDIENTE | — | — |
| ENG.005 | PENDIENTE | — | — |
| ENG.006 | PENDIENTE | — | — |
| ENG.007 | PENDIENTE | — | — |
| ENG.008 | PENDIENTE | — | — |
| ENG.009 | PENDIENTE | — | — |
| ENG.010 | PENDIENTE | — | — |
| ENG.011 | PENDIENTE | — | — |
| ENG.012 | PENDIENTE | — | — |
| ENG.013 | PENDIENTE | — | — |
| ENG.014 | PENDIENTE | — | — |
| ENG.015 | PENDIENTE | — | — |
| ENG.016 | PENDIENTE | — | — |
| ENG.017 | PENDIENTE | — | — |
| ENG.018 | PENDIENTE | — | — |
| ENG.019 | PENDIENTE | — | — |
| ENG.020 | PENDIENTE | — | — |
| ICON.001 | PENDIENTE | — | — |
| ICON.002 | PENDIENTE | — | — |
| ICON.003 | PENDIENTE | — | — |
| ICON.004 | PENDIENTE | — | — |
| ICON.005 | PENDIENTE | — | — |
| ICON.006 | PENDIENTE | — | — |
| ICON.007 | PENDIENTE | — | — |
| ICON.008 | PENDIENTE | — | — |
| ICON.009 | PENDIENTE | — | — |
| ICON.010 | PENDIENTE | — | — |
| ICON.011 | PENDIENTE | — | — |
| ICON.012 | PENDIENTE | — | — |
| ICON.013 | PENDIENTE | — | — |
| ICON.014 | PENDIENTE | — | — |
| ICON.015 | PENDIENTE | — | — |
| ICON.016 | PENDIENTE | — | — |
| ICON.017 | PENDIENTE | — | — |
| ICON.018 | PENDIENTE | — | — |
| ICON.019 | PENDIENTE | — | — |
| ICON.020 | PENDIENTE | — | — |
| ICON.021 | PENDIENTE | — | — |
| ICON.022 | PENDIENTE | — | — |
| ICON.023 | PENDIENTE | — | — |
| ICON.024 | PENDIENTE | — | — |
| ICON.025 | PENDIENTE | — | — |
| ICON.026 | PENDIENTE | — | — |
| ICON.027 | PENDIENTE | — | — |
| ICON.028 | PENDIENTE | — | — |
| ICON.029 | PENDIENTE | — | — |
| ICON.030 | PENDIENTE | — | — |
| ICON.031 | PENDIENTE | — | — |
| ICON.032 | PENDIENTE | — | — |
| ICON.033 | PENDIENTE | — | — |
| ICON.034 | PENDIENTE | — | — |
| ICON.035 | PENDIENTE | — | — |
| LAY.001 | PENDIENTE | — | — |
| LAY.002 | PENDIENTE | — | — |
| LAY.003 | PENDIENTE | — | — |
| LAY.004 | PENDIENTE | — | — |
| LAY.005 | PENDIENTE | — | — |
| LAY.006 | PENDIENTE | — | — |
| LAY.007 | PENDIENTE | — | — |
| LAY.008 | PENDIENTE | — | — |
| LAY.009 | PENDIENTE | — | — |
| BASIC.001 | PENDIENTE | — | — |
| BASIC.002 | PENDIENTE | — | — |
| BASIC.003 | PENDIENTE | — | — |
| BASIC.004 | PENDIENTE | — | — |
| BASIC.005 | PENDIENTE | — | — |
| BASIC.006 | EN_CURSO | Codex | Botón y enlace nativos, slots `#leading`/`#trailing` (spinner reemplaza `#leading` en carga), `square`/`block`/`pill`, `size` responsive. |
| BASIC.007 | PENDIENTE | — | — |
| BASIC.008 | PENDIENTE | — | — |
| BASIC.009 | PENDIENTE | — | — |
| BASIC.010 | PENDIENTE | — | — |
| BASIC.011 | PENDIENTE | — | — |
| BASIC.012 | PENDIENTE | — | — |
| BASIC.013 | PENDIENTE | — | — |
| BASIC.014 | PENDIENTE | — | — |
| BASIC.015 | PENDIENTE | — | — |
| BASIC.016 | PENDIENTE | — | — |
| BASIC.017 | PENDIENTE | — | — |
| BASIC.018 | PENDIENTE | — | — |
| BASIC.019 | PENDIENTE | — | — |
| FORM.001 | PENDIENTE | — | — |
| FORM.002 | PENDIENTE | — | — |
| FORM.003 | PENDIENTE | — | — |
| FORM.004 | PENDIENTE | — | — |
| FORM.005 | PENDIENTE | — | — |
| FORM.006 | PENDIENTE | — | — |
| FORM.007 | EN_CURSO | Codex | PXInput en validación. Pruebas unitarias, SSR y formulario en Chrome. |
| FORM.008 | PENDIENTE | — | — |
| FORM.009 | PENDIENTE | — | — |
| FORM.010 | PENDIENTE | — | — |
| FORM.011 | PENDIENTE | — | — |
| FORM.012 | PENDIENTE | — | — |
| FORM.013 | PENDIENTE | — | — |
| FORM.014 | PENDIENTE | — | — |
| FORM.015 | PENDIENTE | — | — |
| FORM.016 | PENDIENTE | — | — |
| FORM.017 | PENDIENTE | — | — |
| FORM.018 | PENDIENTE | — | — |
| FORM.019 | PENDIENTE | — | — |
| FORM.020 | PENDIENTE | — | — |
| FORM.021 | PENDIENTE | — | — |
| DATA.001 | PENDIENTE | — | — |
| DATA.002 | PENDIENTE | — | — |
| DATA.003 | PENDIENTE | — | — |
| DATA.004 | PENDIENTE | — | — |
| DATA.005 | PENDIENTE | — | — |
| DATA.006 | PENDIENTE | — | — |
| DATA.007 | EN_CURSO | Codex | PXTable local, 7 pruebas específicas y verificación en Chrome. Ver context/HANDOFF.md. |
| DATA.008 | PENDIENTE | — | — |
| DATA.009 | PENDIENTE | — | — |
| DATA.010 | PENDIENTE | — | — |
| NAV.001 | PENDIENTE | — | — |
| NAV.002 | PENDIENTE | — | — |
| NAV.003 | PENDIENTE | — | — |
| NAV.004 | PENDIENTE | — | — |
| NAV.005 | PENDIENTE | — | — |
| NAV.006 | PENDIENTE | — | — |
| NAV.007 | PENDIENTE | — | — |
| NAV.008 | PENDIENTE | — | — |
| OVER.001 | PENDIENTE | — | — |
| OVER.002 | PENDIENTE | — | — |
| OVER.003 | PENDIENTE | — | — |
| OVER.004 | PENDIENTE | — | — |
| OVER.005 | PENDIENTE | — | — |
| OVER.006 | PENDIENTE | — | — |
| OVER.007 | PENDIENTE | — | — |
| OVER.008 | PENDIENTE | — | — |
| PAGE.001 | PENDIENTE | — | — |
| PAGE.002 | PENDIENTE | — | — |
| PAGE.003 | PENDIENTE | — | — |
| PAGE.004 | PENDIENTE | — | — |
| PAGE.005 | PENDIENTE | — | — |
| PAGE.006 | PENDIENTE | — | — |
| PAGE.007 | PENDIENTE | — | — |
| PAGE.008 | PENDIENTE | — | — |
| PAGE.009 | PENDIENTE | — | — |
| PAGE.010 | PENDIENTE | — | — |
| PAGE.011 | PENDIENTE | — | — |
| PAGE.012 | PENDIENTE | — | — |
| PAGE.013 | PENDIENTE | — | — |
| PAGE.014 | PENDIENTE | — | — |
| PAGE.015 | PENDIENTE | — | — |
| PAGE.016 | PENDIENTE | — | — |
| PAGE.017 | PENDIENTE | — | — |
| PAGE.018 | PENDIENTE | — | — |
| PAGE.019 | PENDIENTE | — | — |
| PAGE.020 | PENDIENTE | — | — |
| PAGE.021 | PENDIENTE | — | — |
| PAGE.022 | PENDIENTE | — | — |
| PAGE.023 | PENDIENTE | — | — |
| DASH.001 | PENDIENTE | — | — |
| DASH.002 | PENDIENTE | — | — |
| DASH.003 | PENDIENTE | — | — |
| DASH.004 | PENDIENTE | — | — |
| DASH.005 | PENDIENTE | — | — |
| DASH.006 | PENDIENTE | — | — |
| DASH.007 | PENDIENTE | — | — |
| DASH.008 | PENDIENTE | — | — |
| DASH.009 | PENDIENTE | — | — |
| DASH.010 | PENDIENTE | — | — |
| CHAT.001 | PENDIENTE | — | — |
| CHAT.002 | PENDIENTE | — | — |
| CHAT.003 | PENDIENTE | — | — |
| CHAT.004 | PENDIENTE | — | — |
| CHAT.005 | PENDIENTE | — | — |
| CHAT.006 | PENDIENTE | — | — |
| CHAT.007 | PENDIENTE | — | — |
| CHAT.008 | PENDIENTE | — | — |
| CHAT.009 | PENDIENTE | — | — |
| EDIT.001 | PENDIENTE | — | — |
| EDIT.002 | PENDIENTE | — | — |
| EDIT.003 | PENDIENTE | — | — |
| EDIT.004 | PENDIENTE | — | — |
| EDIT.005 | PENDIENTE | — | — |
| EDIT.006 | PENDIENTE | — | — |
| CONTENT.001 | PENDIENTE | — | — |
| CONTENT.002 | PENDIENTE | — | — |
| CONTENT.003 | PENDIENTE | — | — |
| CONTENT.004 | PENDIENTE | — | — |
| CONTENT.005 | PENDIENTE | — | — |
| CONTENT.006 | PENDIENTE | — | — |
| CONTENT.007 | PENDIENTE | — | — |
| CONTENT.008 | PENDIENTE | — | — |
| CONTENT.009 | PENDIENTE | — | — |
| CONTENT.010 | PENDIENTE | — | — |
| CONTENT.011 | PENDIENTE | — | — |
| PRIME.001 | PENDIENTE | — | — |
| PRIME.002 | PENDIENTE | — | — |
| PRIME.003 | PENDIENTE | — | — |
| PRIME.004 | PENDIENTE | — | — |
| PRIME.005 | PENDIENTE | — | — |
| PRIME.006 | PENDIENTE | — | — |
| PRIME.007 | PENDIENTE | — | — |
| PRIME.008 | PENDIENTE | — | — |
| PRIME.009 | PENDIENTE | — | — |
| PRIME.010 | PENDIENTE | — | — |
| PRIME.011 | PENDIENTE | — | — |
| PRIME.012 | PENDIENTE | — | — |
| PRIME.013 | PENDIENTE | — | — |
| PRIME.014 | PENDIENTE | — | — |
| PRIME.015 | PENDIENTE | — | — |
| PRIME.016 | PENDIENTE | — | — |
| PRIME.017 | PENDIENTE | — | — |
| PRIME.018 | PENDIENTE | — | — |
| PRIME.019 | PENDIENTE | — | — |
| PRIME.020 | PENDIENTE | — | — |
| PRIME.021 | PENDIENTE | — | — |
| PRIME.022 | PENDIENTE | — | — |
| PRIME.023 | PENDIENTE | — | — |
| PRIME.024 | PENDIENTE | — | — |
| PRIME.025 | PENDIENTE | — | — |
| PRIME.026 | PENDIENTE | — | — |
| PRIME.027 | PENDIENTE | — | — |
| PRIME.028 | PENDIENTE | — | — |
| PRIME.029 | PENDIENTE | — | — |
| PRIME.030 | PENDIENTE | — | — |
| PRIME.031 | PENDIENTE | — | — |
| PRIME.032 | PENDIENTE | — | — |
| PRIME.033 | PENDIENTE | — | — |
| PRIME.034 | EN_CURSO | Codex | PXDialog en validación. Escape, foco y reapertura en Chrome. |
| PRIME.035 | PENDIENTE | — | — |
| PRIME.036 | PENDIENTE | — | — |
| PRIME.037 | PENDIENTE | — | — |
| PRIME.038 | PENDIENTE | — | — |
| PRIME.039 | PENDIENTE | — | — |
| PRIME.040 | PENDIENTE | — | — |
| PRIME.041 | PENDIENTE | — | — |
| PRIME.042 | PENDIENTE | — | — |
| PRIME.043 | PENDIENTE | — | — |
| PRIME.044 | PENDIENTE | — | — |
| PRIME.045 | PENDIENTE | — | — |
| PRIME.046 | PENDIENTE | — | — |
| PRIME.047 | PENDIENTE | — | — |
| PRIME.048 | PENDIENTE | — | — |
| PRIME.049 | PENDIENTE | — | — |
| PRIME.050 | PENDIENTE | — | — |
| PRIME.051 | PENDIENTE | — | — |
| PRIME.052 | PENDIENTE | — | — |
| PRIME.053 | PENDIENTE | — | — |
| PRIME.054 | PENDIENTE | — | — |
| PRIME.055 | PENDIENTE | — | — |
| PRIME.056 | PENDIENTE | — | — |
| PRIME.057 | PENDIENTE | — | — |
| PRIME.058 | PENDIENTE | — | — |
| PRIME.059 | PENDIENTE | — | — |
| PRIME.060 | PENDIENTE | — | — |
| PRIME.061 | PENDIENTE | — | — |
| PRIME.062 | PENDIENTE | — | — |
| PRIME.063 | PENDIENTE | — | — |
| PRIME.064 | PENDIENTE | — | — |
| PRIME.065 | PENDIENTE | — | — |
| PRIME.066 | PENDIENTE | — | — |
| PRIME.067 | PENDIENTE | — | — |
| PRIME.068 | PENDIENTE | — | — |
| ENT.001 | PENDIENTE | — | — |
| ENT.002 | PENDIENTE | — | — |
| ENT.003 | PENDIENTE | — | — |
| ENT.004 | PENDIENTE | — | — |
| ENT.005 | PENDIENTE | — | — |
| ENT.006 | PENDIENTE | — | — |
| ENT.007 | PENDIENTE | — | — |
| ENT.008 | PENDIENTE | — | — |
| ENT.009 | PENDIENTE | — | — |
| ENT.010 | PENDIENTE | — | — |
| ENT.011 | PENDIENTE | — | — |
| ENT.012 | PENDIENTE | — | — |
| ENT.013 | PENDIENTE | — | — |
| ENT.014 | PENDIENTE | — | — |
| ENT.015 | PENDIENTE | — | — |
| ENT.016 | PENDIENTE | — | — |
| ENT.017 | PENDIENTE | — | — |
| ENT.018 | PENDIENTE | — | — |
| ENT.019 | PENDIENTE | — | — |
| ENT.020 | PENDIENTE | — | — |
| ENT.021 | PENDIENTE | — | — |
| ENT.022 | PENDIENTE | — | — |
| ENT.023 | PENDIENTE | — | — |
| ENT.024 | PENDIENTE | — | — |
| ENT.025 | PENDIENTE | — | — |
| ENT.026 | PENDIENTE | — | — |
| ENT.027 | PENDIENTE | — | — |
| ENT.028 | PENDIENTE | — | — |
| ENT.029 | PENDIENTE | — | — |
| ENT.030 | PENDIENTE | — | — |
| ENT.031 | PENDIENTE | — | — |
| ENT.032 | PENDIENTE | — | — |
| ENT.033 | PENDIENTE | — | — |
| ENT.034 | PENDIENTE | — | — |
| ENT.035 | PENDIENTE | — | — |
| ENT.036 | PENDIENTE | — | — |
| ENT.037 | PENDIENTE | — | — |
| ENT.038 | PENDIENTE | — | — |
| ENT.039 | PENDIENTE | — | — |
| ENT.040 | PENDIENTE | — | — |
| ENT.041 | PENDIENTE | — | — |
| ENT.042 | PENDIENTE | — | — |
| ENT.043 | PENDIENTE | — | — |
| ICOMP.001 | PENDIENTE | — | — |
| ICOMP.002 | PENDIENTE | — | — |
| ICOMP.003 | PENDIENTE | — | — |
| ICOMP.004 | PENDIENTE | — | — |
| ICOMP.005 | PENDIENTE | — | — |
| ICOMP.006 | PENDIENTE | — | — |
| ICOMP.007 | PENDIENTE | — | — |
| ICOMP.008 | PENDIENTE | — | — |
| ICOMP.009 | PENDIENTE | — | — |
| ICOMP.010 | PENDIENTE | — | — |
| ICOMP.011 | PENDIENTE | — | — |
| ICOMP.012 | PENDIENTE | — | — |
| ICOMP.013 | PENDIENTE | — | — |
| ICOMP.014 | PENDIENTE | — | — |
| ICOMP.015 | PENDIENTE | — | — |
| CHART.001 | PENDIENTE | — | — |
| CHART.002 | PENDIENTE | — | — |
| CHART.003 | PENDIENTE | — | — |
| CHART.004 | PENDIENTE | — | — |
| CHART.005 | PENDIENTE | — | — |
| CHART.006 | PENDIENTE | — | — |
| CHART.007 | PENDIENTE | — | — |
| CHART.008 | PENDIENTE | — | — |
| CHART.009 | PENDIENTE | — | — |
| CHART.010 | PENDIENTE | — | — |
| CHART.011 | PENDIENTE | — | — |
| CHART.012 | PENDIENTE | — | — |
| CHART.013 | PENDIENTE | — | — |
| CHART.014 | PENDIENTE | — | — |
| CHART.015 | PENDIENTE | — | — |
| CHART.016 | PENDIENTE | — | — |
| CHART.017 | PENDIENTE | — | — |
| CHART.018 | PENDIENTE | — | — |
| CHART.019 | PENDIENTE | — | — |
| CHART.020 | PENDIENTE | — | — |
| LATAM.001 | PENDIENTE | — | — |
| LATAM.002 | PENDIENTE | — | — |
| LATAM.003 | PENDIENTE | — | — |
| LATAM.004 | PENDIENTE | — | — |
| LATAM.005 | PENDIENTE | — | — |
| LATAM.006 | PENDIENTE | — | — |
| LATAM.007 | PENDIENTE | — | — |
| LATAM.008 | PENDIENTE | — | — |
| LATAM.009 | PENDIENTE | — | — |
| LATAM.010 | PENDIENTE | — | — |
| LATAM.011 | PENDIENTE | — | — |
| LATAM.012 | PENDIENTE | — | — |
| LATAM.013 | PENDIENTE | — | — |
| LATAM.014 | PENDIENTE | — | — |
| LATAM.015 | PENDIENTE | — | — |
| LATAM.016 | PENDIENTE | — | — |
| LATAM.017 | PENDIENTE | — | — |
| LATAM.018 | PENDIENTE | — | — |
| LATAM.019 | PENDIENTE | — | — |
| LATAM.020 | PENDIENTE | — | — |
| EXTRA.001 | PENDIENTE | — | — |
| EXTRA.002 | PENDIENTE | — | — |
| EXTRA.003 | PENDIENTE | — | — |
| EXTRA.004 | PENDIENTE | — | — |
| EXTRA.005 | PENDIENTE | — | — |
| EXTRA.006 | PENDIENTE | — | — |
| EXTRA.007 | PENDIENTE | — | — |
| EXTRA.008 | PENDIENTE | — | — |
| EXTRA.009 | PENDIENTE | — | — |
| EXTRA.010 | PENDIENTE | — | — |
| SVC.001 | PENDIENTE | — | — |
| SVC.002 | PENDIENTE | — | — |
| SVC.003 | PENDIENTE | — | — |
| SVC.004 | PENDIENTE | — | — |
| SVC.005 | PENDIENTE | — | — |
| SVC.006 | PENDIENTE | — | — |
| SVC.007 | PENDIENTE | — | — |
| SVC.008 | PENDIENTE | — | — |
| SVC.009 | PENDIENTE | — | — |
| SVC.010 | PENDIENTE | — | — |
| SVC.011 | PENDIENTE | — | — |
| SVC.012 | PENDIENTE | — | — |
| SVC.013 | PENDIENTE | — | — |
| THEME.001 | PENDIENTE | — | — |
| THEME.002 | PENDIENTE | — | — |
| THEME.003 | PENDIENTE | — | — |
| THEME.004 | PENDIENTE | — | — |
| THEME.005 | PENDIENTE | — | — |
| THEME.006 | PENDIENTE | — | — |
| THEME.007 | PENDIENTE | — | — |
| THEME.008 | PENDIENTE | — | — |
| THEME.009 | PENDIENTE | — | — |
| THEME.010 | PENDIENTE | — | — |
| THEME.011 | PENDIENTE | — | — |
| THEME.012 | PENDIENTE | — | — |
| THEME.013 | PENDIENTE | — | — |
| THEME.014 | PENDIENTE | — | — |
| THEME.015 | PENDIENTE | — | — |
| THEME.016 | PENDIENTE | — | — |
| THEME.017 | PENDIENTE | — | — |
| THEME.018 | PENDIENTE | — | — |
| THEME.019 | PENDIENTE | — | — |
| THEME.020 | PENDIENTE | — | — |
| BLOCK.001 | PENDIENTE | — | — |
| BLOCK.002 | PENDIENTE | — | — |
| BLOCK.003 | PENDIENTE | — | — |
| BLOCK.004 | PENDIENTE | — | — |
| BLOCK.005 | PENDIENTE | — | — |
| BLOCK.006 | PENDIENTE | — | — |
| BLOCK.007 | PENDIENTE | — | — |
| BLOCK.008 | PENDIENTE | — | — |
| BLOCK.009 | PENDIENTE | — | — |
| BLOCK.010 | PENDIENTE | — | — |
| BLOCK.011 | PENDIENTE | — | — |
| BLOCK.012 | PENDIENTE | — | — |
| BLOCK.013 | PENDIENTE | — | — |
| BLOCK.014 | PENDIENTE | — | — |
| BLOCK.015 | PENDIENTE | — | — |
| BLOCK.016 | PENDIENTE | — | — |
| BLOCK.017 | PENDIENTE | — | — |
| BLOCK.018 | PENDIENTE | — | — |
| BLOCK.019 | PENDIENTE | — | — |
| BLOCK.020 | PENDIENTE | — | — |
| BLOCK.021 | PENDIENTE | — | — |
| BLOCK.022 | PENDIENTE | — | — |
| BLOCK.023 | PENDIENTE | — | — |
| BLOCK.024 | PENDIENTE | — | — |
| BLOCK.025 | PENDIENTE | — | — |
| BLOCK.026 | PENDIENTE | — | — |
| BLOCK.027 | PENDIENTE | — | — |
| BLOCK.028 | PENDIENTE | — | — |
| BLOCK.029 | PENDIENTE | — | — |
| BLOCK.030 | PENDIENTE | — | — |
| TPL.001 | PENDIENTE | — | — |
| TPL.002 | PENDIENTE | — | — |
| TPL.003 | PENDIENTE | — | — |
| TPL.004 | PENDIENTE | — | — |
| TPL.005 | PENDIENTE | — | — |
| TPL.006 | PENDIENTE | — | — |
| TPL.007 | PENDIENTE | — | — |
| TPL.008 | PENDIENTE | — | — |
| TPL.009 | PENDIENTE | — | — |
| TPL.010 | PENDIENTE | — | — |
| TPL.011 | PENDIENTE | — | — |
| TPL.012 | PENDIENTE | — | — |
| TPL.013 | PENDIENTE | — | — |
| TPL.014 | PENDIENTE | — | — |
| TPL.015 | PENDIENTE | — | — |
| TPL.016 | PENDIENTE | — | — |
| TPL.017 | PENDIENTE | — | — |
| TPL.018 | PENDIENTE | — | — |
| TPL.019 | PENDIENTE | — | — |
| TPL.020 | PENDIENTE | — | — |
| TPL.021 | PENDIENTE | — | — |
| TPL.022 | PENDIENTE | — | — |
| TPL.023 | PENDIENTE | — | — |
| TPL.024 | PENDIENTE | — | — |
| TPL.025 | PENDIENTE | — | — |
| TPL.026 | PENDIENTE | — | — |
| TPL.027 | PENDIENTE | — | — |
| TPL.028 | PENDIENTE | — | — |
| TPL.029 | PENDIENTE | — | — |
| TPL.030 | PENDIENTE | — | — |
| LAR.001 | PENDIENTE | — | — |
| LAR.002 | PENDIENTE | — | — |
| LAR.003 | PENDIENTE | — | — |
| LAR.004 | PENDIENTE | — | — |
| LAR.005 | PENDIENTE | — | — |
| LAR.006 | PENDIENTE | — | — |
| LAR.007 | PENDIENTE | — | — |
| LAR.008 | PENDIENTE | — | — |
| LAR.009 | PENDIENTE | — | — |
| LAR.010 | PENDIENTE | — | — |
| LAR.011 | PENDIENTE | — | — |
| LAR.012 | PENDIENTE | — | — |
| LAR.013 | PENDIENTE | — | — |
| LAR.014 | PENDIENTE | — | — |
| LAR.015 | PENDIENTE | — | — |
| LAR.016 | PENDIENTE | — | — |
| LAR.017 | PENDIENTE | — | — |
| LAR.018 | PENDIENTE | — | — |
| LAR.019 | PENDIENTE | — | — |
| LAR.020 | PENDIENTE | — | — |
| LAR.021 | PENDIENTE | — | — |
| LAR.022 | PENDIENTE | — | — |
| LAR.023 | PENDIENTE | — | — |
| TOOLS.001 | PENDIENTE | — | — |
| TOOLS.002 | PENDIENTE | — | — |
| TOOLS.003 | PENDIENTE | — | — |
| TOOLS.004 | PENDIENTE | — | — |
| TOOLS.005 | PENDIENTE | — | — |
| TOOLS.006 | PENDIENTE | — | — |
| TOOLS.007 | PENDIENTE | — | — |
| TOOLS.008 | PENDIENTE | — | — |
| TOOLS.009 | PENDIENTE | — | — |
| TOOLS.010 | PENDIENTE | — | — |
| TOOLS.011 | PENDIENTE | — | — |
| TOOLS.012 | PENDIENTE | — | — |
| TOOLS.013 | PENDIENTE | — | — |
| TOOLS.014 | PENDIENTE | — | — |
| TOOLS.015 | PENDIENTE | — | — |
| TOOLS.016 | PENDIENTE | — | — |
| TOOLS.017 | PENDIENTE | — | — |
| TOOLS.018 | PENDIENTE | — | — |
| TOOLS.019 | PENDIENTE | — | — |
| TOOLS.020 | PENDIENTE | — | — |
| TOOLS.021 | PENDIENTE | — | — |
| TOOLS.022 | PENDIENTE | — | — |
| TOOLS.023 | PENDIENTE | — | — |
| TOOLS.024 | PENDIENTE | — | — |
| REL.001 | PENDIENTE | — | — |
| REL.002 | PENDIENTE | — | — |
| REL.003 | PENDIENTE | — | — |
| REL.004 | PENDIENTE | — | — |
| REL.005 | PENDIENTE | — | — |
| REL.006 | PENDIENTE | — | — |
| REL.007 | PENDIENTE | — | — |
| REL.008 | PENDIENTE | — | — |
| REL.009 | PENDIENTE | — | — |
| REL.010 | PENDIENTE | — | — |
| FUT.001 | PENDIENTE | — | — |
| FUT.002 | PENDIENTE | — | — |
| FUT.003 | PENDIENTE | — | — |
| FUT.004 | PENDIENTE | — | — |
| FUT.005 | PENDIENTE | — | — |
| MOT.001 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| MOT.002 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| MOT.003 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| MOT.004 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| MOT.005 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| MOT.006 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| MOT.007 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| PHY.001 | PENDIENTE | — | — |
| PHY.002 | PENDIENTE | — | — |
| TIM.001 | PENDIENTE | — | — |
| TIM.002 | PENDIENTE | — | — |
| TIM.003 | PENDIENTE | — | — |
| PRE.001 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| PRE.002 | PENDIENTE | — | — |
| PRE.003 | PENDIENTE | — | — |
| PRE.004 | PENDIENTE | — | — |
| ANI.001 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| ANI.002 | PENDIENTE | — | — |
| ANI.003 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| ANI.004 | PENDIENTE | — | — |
| ANI.005 | PENDIENTE | — | — |
| ANI.006 | PENDIENTE | — | — |
| ANI.007 | PENDIENTE | — | — |
| ANI.008 | PENDIENTE | — | — |
| ANI.009 | PENDIENTE | — | — |
| ANI.010 | PENDIENTE | — | — |
| ANI.011 | PENDIENTE | — | — |
| ANI.012 | PENDIENTE | — | — |
| ANI.013 | PENDIENTE | — | — |
| ANI.014 | PENDIENTE | — | — |
| ANI.015 | PENDIENTE | — | — |
| ANI.016 | PENDIENTE | — | — |
| ANI.017 | PENDIENTE | — | — |
| ANI.018 | PENDIENTE | — | — |
| ANI.019 | PENDIENTE | — | — |
| ANI.020 | PENDIENTE | — | — |
| ANI.021 | PENDIENTE | — | — |
| ANI.022 | PENDIENTE | — | — |
| ANI.023 | PENDIENTE | — | — |
| ANI.024 | PENDIENTE | — | — |
| ANI.025 | PENDIENTE | — | — |
| ANI.026 | PENDIENTE | — | — |
| ANI.027 | PENDIENTE | — | — |
| ANI.028 | PENDIENTE | — | — |
| ANI.029 | PENDIENTE | — | — |
| ANI.030 | PENDIENTE | — | — |
| MAD.001 | PENDIENTE | — | — |
| MAD.002 | PENDIENTE | — | — |
| MAD.003 | PENDIENTE | — | — |
| MAD.004 | PENDIENTE | — | — |
| MAD.005 | PENDIENTE | — | — |
| MST.001 | PENDIENTE | — | — |
| MST.002 | PENDIENTE | — | — |
| MST.003 | PENDIENTE | — | — |
| MST.004 | PENDIENTE | — | — |
| MST.005 | PENDIENTE | — | — |
| MST.006 | PENDIENTE | — | — |
| MST.007 | PENDIENTE | — | — |
| MST.008 | PENDIENTE | — | — |
| MST.009 | PENDIENTE | — | — |
| MST.010 | PENDIENTE | — | — |
| MST.011 | PENDIENTE | — | — |
| MEX.001 | PENDIENTE | — | — |
| MEX.002 | PENDIENTE | — | — |
| MEX.003 | PENDIENTE | — | — |
| MEX.004 | PENDIENTE | — | — |
| MCLI.001 | PENDIENTE | — | — |
| MCLI.002 | PENDIENTE | — | — |
| MDT.001 | PENDIENTE | — | — |
| MDT.002 | PENDIENTE | — | — |
| MAI.001 | PENDIENTE | — | — |
| MAI.002 | PENDIENTE | — | — |
| MAI.003 | PENDIENTE | — | — |
| MAI.004 | PENDIENTE | — | — |
| MMCP.001 | PENDIENTE | — | — |
| MMCP.002 | PENDIENTE | — | — |
| MMCP.003 | PENDIENTE | — | — |
| MDESK.001 | PENDIENTE | — | — |
| MDESK.002 | PENDIENTE | — | — |
| MDESK.003 | PENDIENTE | — | — |
| MQA.001 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · 80 unitarias y 24 en Chrome. Revisión y consumidor local verificados. Pendientes instalación completa y Git. |
| MQA.002 | PENDIENTE | — | — |
| MQA.003 | PENDIENTE | — | — |
| MQA.004 | PENDIENTE | — | — |
| MQA.005 | PENDIENTE | — | — |
| MQA.006 | PENDIENTE | — | — |
