# Progreso

**Opción B aprobada** · [Piloto Vue y Motion en paralelo](../docs/superpowers/plans/2026-12-12-primax-motion-vue.md). Siete requisitos de base y once fases de Motion. Opción D autorizada. Piloto implementado localmente, en verificación MQA.001. Las 700 fases conservan sus dependencias de cierre general.

Plan: 700 fases, 310 componentes. Completadas: 140. En curso: 16. Pendientes: 544. Primax Motion incorpora 86 fases (4 completadas, 7 en curso, 75 pendientes). Último cierre: `ICON.027` · [Evidencia de CI](context/HANDOFF.md). Siguiente fase de iconos: `ICON.028`.

[Pasos para cerrar los pendientes de CFG](CFG_PASOS_PENDIENTES.md). El escaneo de referencias locales y la selección de navegador ya están disponibles.

| ID | Estado | Agente | Commit / evidencia |
|---|---|---|---|
| CFG.001 | COMPLETADA | Antigravity | `c97139b` · [Alcance y ADR](phases/cfg/cfg.001-alcance-y-adr.md) · `deps: []`. Arquitectura Vue/Vite alineada; 99/99 unitarias (Vitest `4.1.12`), ESLint `10.17.0`, Prettier, `pkg:check` y 90/90 E2E (Chromium/Firefox/WebKit). |
| CFG.002 | EN_CURSO | Antigravity | [Inventario y avisos](DEPENDENCY_INVENTORY.md) · **539** entradas (**422** manifiestos locales, 3 `MPL-2.0` dev-only, 117 no locales). npm `@primaxui/*` devuelve 404. Pendientes registros oficiales de marca y propiedad org npm. |
| CFG.003 | COMPLETADA | Antigravity | `c97139b` · [Referencias y procedencia](UPSTREAM_REFERENCES.md) · `CheckboxRowSelectionDoc.vue` (PrimeVue `4.5.3`) verificado HTTP 200; sin deps a Nuxt UI/PrimeVue. *(Nota: `deps` lineal incluye `CFG.002` abierta).* |
| CFG.004 | COMPLETADA | Antigravity | `e81af1f` · Matriz Ubuntu/Windows/macOS verde en CI [`51049493180`](https://github.com/servicios-linea-once/primax/actions/runs/51049493180) (`ubuntu-latest`, `windows-latest`, `macos-latest`). *(Dep lineal: `CFG.002`).* |
| CFG.005 | COMPLETADA | Antigravity | `c97139b` · Repositorio en `origin/main` limpio con historial `a663c54` → `c97139b` (sin ramas ni etiquetas extra). *(Dep lineal: `CFG.002`).* |
| CFG.006 | COMPLETADA | Antigravity | `c97139b` · Cinco proyectos, `pnpm-workspace.yaml` con `catalog:`, `minimumReleaseAgeStrict: true` y lockfile (**539** paquetes externos). *(Dep lineal: `CFG.002`).* |
| CFG.007 | COMPLETADA | Antigravity | `c97139b` · `turbo@2.11.17`: 4/4 build (10,5 s) y hit `FULL TURBO` (56 ms) usando el binario nativo de pnpm; tareas `lint`, `format:check`, `tokens:check`, `pkg:check`. *(Dep lineal: `CFG.002`).* |
| CFG.008 | COMPLETADA | Antigravity | `c97139b` · [Contratos estrictos de TypeScript](phases/cfg/cfg.008-typescript-strict.md) · `erasableSyntaxOnly` + `noUncheckedIndexedAccess`; `typecheck` OK en workspace y consumidor. *(Dep lineal: `CFG.002`).* |
| CFG.009 | COMPLETADA | Antigravity | `c97139b` · [Vue y compilación](phases/cfg/cfg.009-vue-3-y-compilaci-n.md) · Tarballs verificados en Vite y Nuxt `4.7.1`; `publint --strict` + `attw` 🟢 en los 3 paquetes. *(Dep lineal: `CFG.002`).* |
| CFG.010 | COMPLETADA | Antigravity | `c97139b` · [Adaptador Vite](phases/cfg/cfg.010-adaptador-vite.md) · Raíz y subdirectorio verificados en Chromium, Firefox y WebKit (90/90 E2E). *(Dep lineal: `CFG.002`).* |
| CFG.011 | COMPLETADA | Antigravity | `c97139b` · [Nuxt y SSR](phases/cfg/cfg.011-adaptador-nuxt-y-ssr.md) · Build y SSR real verificados con Nuxt `4.7.1` / Nitro `2.14.0` usando tarballs (`PXButton`, `PXInput`, `PXTable`, CSS OK). *(Dep lineal: `CFG.002`).* |
| CFG.012 | COMPLETADA | Antigravity | `c97139b` · [Tailwind CSS 4](phases/cfg/cfg.012-tailwind-css-4.md) · `tokens.generated.css` (`4 561 B`) + `palettes.css` (`13 782 B`); UI CSS `13 895 B` raw (`3 425 B` gzip) verificado en Vite y Nuxt `4.7.1`. *(Dep lineal: `CFG.002`).* |
| CFG.013 | COMPLETADA | Antigravity | `c97139b` · [Tailwind Variants](phases/cfg/cfg.013-tailwind-variants.md) · Variantes y `compoundVariants` (`square + size`, `link + block`, `outline + neutral`, `pill`) verificadas. *(Dep lineal: `CFG.002`).* |
| CFG.014 | COMPLETADA | Antigravity | `c97139b` · [Namespace PX y exportaciones](phases/cfg/cfg.014-namespace-px-y-exports.md) · Entradas públicas (`./palettes.css` incl.), `publint --strict` + `attw` 🟢 en los 7 entrypoints JS/TS. *(Dep lineal: `CFG.002`).* |
| CFG.015 | COMPLETADA | Antigravity | `c97139b` · [ESLint y formato](phases/cfg/cfg.015-eslint-y-formato.md) · `eslint@10.17.0` (`0` errores, `0` warnings) y `prettier@3.10.3` (`format:check` verde y en CI). *(Dep lineal: `CFG.002`).* |
| CFG.016 | COMPLETADA | Antigravity | `e81af1f`+tests · [Vitest y cobertura](phases/cfg/cfg.016-vitest-y-cobertura.md) · `vitest@4.1.12` + v8: **103/103** pruebas OK (UI 55, Motion 32, Presets 16). Cobertura v8: Motion `96,41 %` stmts / `99,53 %` líneas (`vue.ts` `98,24 %` / `100 %`, `policy.ts` `100 %`), Presets `100 %`, UI `96,5 %` (previa). *(Dep lineal: `CFG.002`).* |
| CFG.017 | COMPLETADA | Antigravity | `c97139b` · [Playwright y navegadores](phases/cfg/cfg.017-playwright-y-navegadores.md) · `1.66.1` + fix foco WebKit en `PXDialog.vue`: **Chromium 30/30, Firefox 30/30, WebKit 30/30**. *(Dep lineal: `CFG.002`).* |
| CFG.018 | EN_CURSO | Antigravity | [Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) · `storybook@11.0.7` build OK con `addon-a11y`. Pendiente inspección interactiva y lector de pantalla. |
| CFG.019 | COMPLETADA | Antigravity | `e81af1f` · [CI GitHub Actions](phases/cfg/cfg.019-ci-github-actions.md) · Actions fijadas por SHA, caché pnpm, `tokens:check`, `format:check` y `pkg:check`. [`51049493180`](https://github.com/servicios-linea-once/primax/actions/runs/51049493180) **verde en los 3 SO**. *(Deps lineales: `CFG.002`/`018`).* |
| CFG.020 | COMPLETADA | Antigravity | `c97139b` · [Secretos y dependencias](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) · Escaneo ampliado (`0` hallazgos en `871` objetos). `pnpm audit --audit-level high`: `0` críticas, `0` altas, `3` moderadas. *(Deps lineales: `CFG.002`/`018`).* |
| CFG.021 | EN_CURSO | Antigravity | [SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) · `DEPENDENCY_LICENSES.json` (**539** paquetes) y `sbom.cdx.json` (**543** componentes, `valid: true` contra CycloneDX `1.6`). Pendiente revisión legal de 3 `MPL-2.0` dev-only y 117 paquetes opcionales no locales. |
| CFG.022 | COMPLETADA | Antigravity | `c97139b` · [Changesets y distribución](phases/cfg/cfg.022-changesets-y-publicaci-n.md) · `@changesets/cli@3.2.0` OK + plantilla manual `release.yml` con OIDC Trusted Publishing (`dry_run: true`). *(Deps lineales: `CFG.002`/`018`/`021`).* |
| CFG.023 | COMPLETADA | Antigravity | `c97139b` · [Política de dependencias y tamaño](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) · `check:bundle` raw+gzip OK (UI JS `42 006/49 152 B`, UI CSS `13 895/16 384 B`, entry `109 328/118 784 B`, chunks `5 047/8 192 B`). *(Deps lineales: `CFG.002`/`018`/`021`).* |
| CFG.024 | EN_CURSO | Antigravity | [Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) · `PROGRESS`/`HANDOFF` actualizados en Git. Pendiente verificar `slm` en equipo local (no presente en Linux remoto). |
| CFG.025 | COMPLETADA | Antigravity | `c97139b` · [Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) · PrimeVue `4.5.3` `CheckboxRowSelectionDoc.vue` verificado HTTP 200 y criterios propios enlazados a pruebas. *(Deps lineales: `CFG.002`/`018`/`021`/`024`).* |
| DS.001 | COMPLETADA | Antigravity | `c97139b` · Fuente DTCG `2025.10` (`primaxui.tokens.json`) + `build-tokens.mjs` (`tokens:check` OK). *(Deps lineales `CFG.002`/`018`/`021`/`024`).* |
| DS.002 | COMPLETADA | Antigravity | `c97139b` · Siete colores semánticos OKLCH + `--px-on-<color>` por color. *(Deps lineales CFG abiertas).* |
| DS.003 | COMPLETADA | Antigravity | `c97139b` · Personalización de botón, campo, diálogo y tabla (`ui`, `pt`, CSS vars). *(Deps lineales CFG abiertas).* |
| DS.004 | COMPLETADA | Antigravity | `c97139b` · Paleta Tailwind v4 completa (288 tonos) en `@primaxui/ui/palettes.css`. *(Deps lineales CFG abiertas).* |
| DS.005 | COMPLETADA | Antigravity | `c97139b` · Colisión evitada con `--px-tw-neutral-*` y test `package-exports.test.mjs`. *(Deps lineales CFG abiertas).* |
| DS.006 | COMPLETADA | Antigravity | `c97139b` · Escalas 50–950 emitidas desde Tailwind v4 en `palettes.css`. *(Deps lineales CFG abiertas).* |
| DS.007 | COMPLETADA | Antigravity | `c97139b` · Tokens y colores migrados a OKLCH + `light-dark()`. *(Deps lineales CFG abiertas).* |
| DS.008 | COMPLETADA | Antigravity | `c97139b` · Contraste WCAG 2.2 AA verificado en Chromium, Firefox y WebKit (canvas sRGB). *(Deps lineales CFG abiertas).* |
| DS.009 | COMPLETADA | Antigravity | `c97139b` · Solid en `PXButton` con `--px-on-<color>`. Plan `docs/plans/DS.009.md`. *(Deps lineales CFG abiertas).* |
| DS.010 | COMPLETADA | Antigravity | `c97139b` · Outline en `PXButton`, validación 90/90 E2E. Plan `docs/plans/DS.010.md`. *(Deps lineales CFG abiertas).* |
| DS.011 | COMPLETADA | Antigravity | `c97139b` · Soft en `PXButton`, validación 90/90 E2E. Plan `docs/plans/DS.011.md`. *(Deps lineales CFG abiertas).* |
| DS.012 | COMPLETADA | Antigravity | `c97139b` · Subtle en `PXButton`, validación 90/90 E2E. Plan `docs/plans/DS.012.md`. *(Deps lineales CFG abiertas).* |
| DS.013 | COMPLETADA | Antigravity | `c97139b` · Ghost en `PXButton`, validación 90/90 E2E. Plan `docs/plans/DS.013.md`. *(Deps lineales CFG abiertas).* |
| DS.014 | COMPLETADA | Antigravity | `c97139b` · Link en `PXButton`, validación 90/90 E2E. Plan `docs/plans/DS.014.md`. *(Deps lineales CFG abiertas).* |
| DS.015 | COMPLETADA | Antigravity | `c97139b` · Gradient en `PXButton`, validación 90/90 E2E. Plan `docs/plans/DS.015.md`. *(Deps lineales CFG abiertas).* |
| DS.016 | COMPLETADA | Antigravity | `c97139b` · Motor `resolveGradient` (`linear`/`radial`/`conic`, `from`/`via`/`to`, `animated` con `reduced-motion`). *(Deps lineales CFG abiertas).* |
| DS.017 | COMPLETADA | Antigravity | `c97139b` · Escala de 8 tamaños (`2xs`–`3xl`) en `PXButton` y `PXInput`. *(Deps lineales CFG abiertas).* |
| DS.018 | COMPLETADA | Antigravity | `c97139b` · Escala de radios (`none`, `xs`, `sm`, `md`, `lg`, `xl`, `full`, `control`, `panel`). *(Deps lineales CFG abiertas).* |
| DS.019 | COMPLETADA | Antigravity | `c97139b` · 5 densidades (`dense`, `compact`, `default`, `comfortable`, `spacious`) con `--px-density-scale` scoped. *(Deps lineales CFG abiertas).* |
| DS.020 | COMPLETADA | Antigravity | `c97139b` · Sombras (`none`, `xs`, `sm`, `md`, `lg`, `xl`) en tokens DTCG. *(Deps lineales CFG abiertas).* |
| DS.021 | COMPLETADA | Antigravity | `c97139b` · Estados interactivos, foco y bloqueo nativo verificados en 3 motores (90/90 E2E). *(Deps lineales CFG abiertas).* |
| DS.022 | COMPLETADA | Antigravity | `c97139b` · `compoundVariants` (`square + size`, `link + block`, `outline + neutral`) y `pill` verificados. *(Deps lineales CFG abiertas).* |
| DS.023 | COMPLETADA | Antigravity | `c97139b` · `PXResponsive<T>` y `resolveResponsive` SSR-safe integrados en `PXButton` y verificados. *(Deps lineales CFG abiertas).* |
| DS.024 | COMPLETADA | Antigravity | `c97139b` · Slots `ui` tipados en `PXButton`, `PXInput`, `PXDialog` y `PXTable`. *(Deps lineales CFG abiertas).* |
| DS.025 | COMPLETADA | Antigravity | `c97139b` · Pass-through `pt` sanitizado (`resolvePt`) con protección de atributos de seguridad. *(Deps lineales CFG abiertas).* |
| DS.026 | COMPLETADA | Antigravity | `c97139b` · Modo claro dual (`[data-px-theme='light']`, `.light`, `light-dark()`). *(Deps lineales CFG abiertas).* |
| DS.027 | COMPLETADA | Antigravity | `c97139b` · Modo oscuro dual (`[data-px-theme='dark']`, `.dark`, `prefers-color-scheme`). *(Deps lineales CFG abiertas).* |
| DS.028 | COMPLETADA | Antigravity | `c97139b` · `[data-px-contrast='high']`, `prefers-contrast: more` y `forced-colors: active` en los 4 componentes. *(Deps lineales CFG abiertas).* |
| DS.029 | COMPLETADA | Antigravity | `c97139b` · Propiedades lógicas verificadas en RTL dentro de E2E (3 motores). *(Deps lineales CFG abiertas).* |
| DS.030 | COMPLETADA | Antigravity | `c97139b` · i18n sin dependencias (`es`/`en`, `providePXLocale`, `locale`, `messages`, `Intl.Collator` reactivo). *(Deps lineales CFG abiertas).* |
| DS.031 | COMPLETADA | Antigravity | `c97139b` · [Piloto Vue](MOTION_VUE_QA.md) · `reduced-motion` en Motion y degradados animados. *(Deps lineales CFG abiertas).* |
| DS.032 | COMPLETADA | Antigravity | `c97139b` · Core CSS liviano (`tokens.generated.css` `4 561 B`; UI CSS `13 895 B` / gzip `3 425 B`) + `palettes.css` (`13 782 B`) opcional separado. *(Deps lineales CFG abiertas).* |
| HEAD.001 | COMPLETADA | Antigravity | `2f05126`+`27d0180` (`feat/headless-base`) · [PXPrimitive](phases/head/head.001-primitive.md) · `deps: [DS.032]` cerrada. `headless-primitive.test.ts` (11/11) + `headless-ssr.test.ts` (Node SSR). `as` validado + fallback `null`/inválidos, void tags, `asChild` y `resolvePt`. |
| HEAD.002 | COMPLETADA | Antigravity | `1a53ded`+`27d0180` (`feat/headless-base`) · [PXSlot](phases/head/head.002-slot.md) · `deps: [HEAD.001]` cerrada. `headless-slot.test.ts` (11/11) + `headless-ssr.test.ts`. Fusión `class`/`style` (data-URI safe, camel/kebab), chaining `on*` (`/^on[^a-z]/`), `resolvePt`, `patchFlag`/`key` y hermanos. |
| HEAD.003 | COMPLETADA | Antigravity | `9166512`+`27d0180` (`feat/headless-base`) · [PXPortal](phases/head/head.003-portal.md) · `deps: [HEAD.002]` cerrada. `headless-portal.test.ts` (7/7) + `headless-ssr.test.ts`. `Teleport` persistente (`defer: true`), preservación de estado, selector tardío/ausente/malformado. |
| HEAD.004 | COMPLETADA | Antigravity | `c7540f4`+`27d0180` (`feat/headless-base`) · [PXPresence](phases/head/head.004-presence.md) · `deps: [HEAD.003]` cerrada. `headless-presence.test.ts` (8/8) + `headless-ssr.test.ts`. Reutiliza `createPresence`, `{ flush: 'sync' }` contra reapertura en el mismo tick, `forceMount: true→false` y `afterLeave` único. |
| HEAD.005 | COMPLETADA | Antigravity | `438152f`+`b46927a` (`feat/focus-keyboard`) · [Focus management](phases/head/head.005-focus-management.md) · `deps: [HEAD.004]` cerrada. `focus-management.test.ts` (5/5) + `PXDialog.vue` refactorizado (`90/90` E2E 3 motores). `FOCUSABLE_SELECTOR`, `<details>` cerrado, `<summary>`, `contenteditable`, `tabindex` y `restoreFocus`. |
| HEAD.006 | COMPLETADA | Antigravity | `b08c393`+`b46927a` (`feat/focus-keyboard`) · [Focus trap](phases/head/head.006-focus-trap.md) · `deps: [HEAD.005]` cerrada. `focus-trap.test.ts` (8/8). Pila anidada top-down/bottom-up, `wasTop`, `Ctrl+Tab`, `container` `Shift+Tab`, `tabindex` positivo y radios con nombre. |
| HEAD.007 | COMPLETADA | Antigravity | `f3eb3f4`+`b46927a` (`feat/focus-keyboard`) · [Focus scope](phases/head/head.007-focus-scope.md) · `deps: [HEAD.006]` cerrada. `focus-scope.test.ts` (7/7). Pausa/reanudación en plantilla anidada, `mountAutoFocus`/`unmountAutoFocus` cancelables, foco en contenedor vacío y `wasTop`. |
| HEAD.008 | COMPLETADA | Antigravity | `4f348b4`+`b46927a` (`feat/focus-keyboard`) · [Roving focus](phases/head/head.008-roving-focus.md) · `deps: [HEAD.007]` cerrada. `focus-roving.test.ts` (6/6, incl. hidratación multi-ítem sin warnings). Clave `Symbol`, orden DOM reactivo, emisión única, `dir="rtl"` heredado y `Alt+Arrow`. |
| HEAD.009 | COMPLETADA | Antigravity | `3e2a3f8`+`b46927a` (`feat/focus-keyboard`) · [Keyboard navigation](phases/head/head.009-keyboard-navigation.md) · `deps: [HEAD.008]` cerrada. `focus-keyboard.test.ts` (6/6) + `focus-ssr.test.ts`. RTL, `loop`, `PageUp`/`PageDown`, typeahead (módulo negativo, espacios intermedios, timeout y modificadores). |
| HEAD.010 | COMPLETADA | Antigravity | `7929c0d`+`ccf160b` (`feat/layers`) · [Dismissable layer](phases/head/head.010-dismissable-layer.md) · `deps: [HEAD.009]` cerrada. `layers-dismissable.test.ts` (11/11) + `layers-ssr.test.ts`. Pila lógica top-down, `Escape` sin `isComposing`, hermanos sobre `disableOutsidePointerEvents`, `resolvePt` y `UNSAFE_TAGS`. |
| HEAD.011 | COMPLETADA | Antigravity | `ca9e378`+`ccf160b` (`feat/layers`) · [Overlay](phases/head/head.011-overlay.md) · `deps: [HEAD.010]` cerrada. `layers-overlay.test.ts` (6/6) + `layers-ssr.test.ts`. Headless CSS-free, `role="presentation"`, `dismiss` directo, `lockScroll` dinámico, `resolvePt` y `UNSAFE_TAGS`. |
| HEAD.012 | COMPLETADA | Antigravity | `6db9829`+`ccf160b` (`feat/layers`) · [Positioning](phases/head/head.012-positioning.md) · `deps: [HEAD.011]` cerrada. `layers-positioning.test.ts` (10/10) + `layers-ssr.test.ts`. Motor cero-deps (`flip`, `shift`, `offset`, `arrow`, `autoUpdate`), limpieza `--px-arrow-*` y sanitización de rects. |
| HEAD.013 | COMPLETADA | Antigravity | `9c913bf`+`ccf160b` (`feat/layers`) · [Scroll lock](phases/head/head.013-scroll-lock.md) · `deps: [HEAD.012]` cerrada. `layers-scroll-lock.test.ts` (7/7) + `PXDialog.vue` (Chromium `30/30`, Firefox `26/26`, WebKit `26/26`). `WeakMap` ref-counted, resta de bordes horizontales e idempotencia. |
| HEAD.014 | COMPLETADA | Antigravity | `8a5ecc1`+`ccf160b` (`feat/layers`) · [Outside interaction](phases/head/head.014-outside-interaction.md) · `deps: [HEAD.013]` cerrada. `layers-outside.test.ts` (8/8) + `layers-ssr.test.ts`. `composedPath()`, arrastre `click` (`detail: 1`), `pointercancel`, bypass teclado (`detail: 0`) y `focusOutside`. |
| HEAD.015 | COMPLETADA | Antigravity | `9c8486c`+`7b29e20` (`feat/state`) · [Collection](phases/head/head.015-collection.md) · `deps: [HEAD.014]` cerrada. `state-collection.test.ts` (6/6) + `state-ssr.test.ts`. `props.id` reactivo, `setRef` post-mount, índice por `id` único y partición determinista `rootOrder` / Shadow DOM. |
| HEAD.016 | COMPLETADA | Antigravity | `be355c9`+`7b29e20` (`feat/state`) · [Selection](phases/head/head.016-selection.md) · `deps: [HEAD.015]` cerrada. `state-selection.test.ts` (7/7) + `state-ssr.test.ts`. Modos `single`/`multiple`, `disallowEmpty`, `disabled`, `selectRange` y recorte en cambio dinámico `multiple → single`. |
| HEAD.017 | COMPLETADA | Antigravity | `80742af`+`7b29e20` (`feat/state`) · [Form control](phases/head/head.017-form-control.md) · `deps: [HEAD.016]` cerrada. `state-form-control.test.ts` (3/3, incl. plantilla compilada) + `state-ssr.test.ts`. `useId()`, `describedBy` deduplicado, `PXFormControlSnapshot` + `SlotsType`. |
| HEAD.018 | COMPLETADA | Antigravity | `7fefd39`+`7b29e20` (`feat/state`) · [Disclosure](phases/head/head.018-disclosure.md) · `deps: [HEAD.017]` cerrada. `state-disclosure.test.ts` (6/6, incl. plantilla compilada y `Escape` controlado rechazado) + `state-ssr.test.ts`. `PXDisclosureSlotProps` + `SlotsType`. |
| HEAD.019 | COMPLETADA | Antigravity | `856fe02`+`7b29e20` (`feat/state`) · [Controllable state](phases/head/head.019-controllable-state.md) · `deps: [HEAD.018]` cerrada. `state-controllable.test.ts` (4/4) + `state-ssr.test.ts`. `Object.is` (incl. `NaN`/`0`/`-0`), factory diferida y preservación controlado → no controlado. |
| HEAD.020 | COMPLETADA | Antigravity | `866692a`+`b794909` (`feat/a11y`) · [Unique ID SSR](phases/head/head.020-unique-id-ssr.md) · `deps: [HEAD.019]` cerrada. `a11y-unique-id.test.ts` (2/2) + `a11y-ssr.test.ts` (2/2). `usePXId` SSR-safe sobre `useId()`, `createIdGenerator` determinista y `trim()` en `options.prefix`. |
| HEAD.021 | COMPLETADA | Antigravity | `4b6649e`+`b794909` (`feat/a11y`) · [Accessible announcements](phases/head/head.021-accessible-announcements.md) · `deps: [HEAD.020]` cerrada. `a11y-announcer.test.ts` (5/5) + `a11y-ssr.test.ts`. `RegionState` independiente por `polite`/`assertive`, guard `document.body`, normalización en runtime y `PXLiveRegion`. |
| HEAD.022 | COMPLETADA | Antigravity | `e55b639`+`b794909` (`feat/a11y`) · [Visually hidden](phases/head/head.022-visually-hidden.md) · `deps: [HEAD.021]` cerrada. `a11y-visually-hidden.test.ts` (4/4) + `a11y-ssr.test.ts`. `PXVisuallyHidden` CSS-free con `focusable`, reset de `focused` en toggle y `resolvePt`. |
| HEAD.023 | COMPLETADA | Antigravity | `e1e6ec6`+`b794909` (`feat/a11y`) · [Direction provider](phases/head/head.023-direction-provider.md) · `deps: [HEAD.022]` cerrada. `a11y-direction.test.ts` (4/4) + `a11y-ssr.test.ts`. `providePXDirection`, `usePXDirection` (hereda padre ante override vacío/`auto`/inválido) y `PXDirectionProvider`. |
| HEAD.024 | COMPLETADA | Antigravity | `2bb2147`+`b794909` (`feat/a11y`) · [Namespace provider](phases/head/head.024-namespace-provider.md) · `deps: [HEAD.023]` cerrada. `a11y-namespace.test.ts` (3/3) + `a11y-ssr.test.ts`. `sanitizeNamespacePrefix`, `providePXNamespace`, `usePXNamespace` (`cls`/`id`) y `PXNamespaceProvider`. |
| HEAD.025 | COMPLETADA | Antigravity | `a1a90dc`+`5b3456b` (`feat/events`) · [Event management](phases/head/head.025-event-management.md) · `deps: [HEAD.024]` cerrada. `events-management.test.ts` (12/12) + `events-ssr.test.ts` (3/3). `composeEventHandlers`, `createEventBus` (guard `map.get(event) === set` tras `clear()`), `useEventListener`. |
| HEAD.026 | COMPLETADA | Antigravity | `0bd5458`+`5b3456b` (`feat/events`) · [Resize observer](phases/head/head.026-resize-observer.md) · `deps: [HEAD.025]` cerrada. `events-resize-observer.test.ts` (5/5) + `events-ssr.test.ts`. Deduplicación multi-target, fallback `box` y `onCleanup` antes de `observe()`. |
| HEAD.027 | COMPLETADA | Antigravity | `417cdca`+`5b3456b` (`feat/events`) · [Intersection observer](phases/head/head.027-intersection-observer.md) · `deps: [HEAD.026]` cerrada. `events-intersection-observer.test.ts` (6/6) + `events-ssr.test.ts`. `DOMException` `SyntaxError`, `Set` multi-target parcial, `once` por target y `onCleanup` antes de `observe()`. |
| HEAD.028 | COMPLETADA | Antigravity | `e37a7c3`+`5b3456b` (`feat/events`) · [Mutation observer](phases/head/head.028-mutation-observer.md) · `deps: [HEAD.027]` cerrada. `events-mutation-observer.test.ts` (4/4) + `events-ssr.test.ts`. Normalización de opciones, `takeRecords()` y `onCleanup` antes de `observe()`. |
| HEAD.029 | COMPLETADA | Antigravity | `2ece6ae`+`5b3456b` (`feat/events`) · [Drag and drop](phases/head/head.029-drag-and-drop.md) · `deps: [HEAD.028]` cerrada. `events-drag-and-drop.test.ts` (11/11) + `events-ssr.test.ts`. Pointer Events + teclado, `resetState` previo a callbacks, guard SSR `useDropZone`, disable dinámico y `Escape` global. |
| HEAD.030 | COMPLETADA | Antigravity | `3c97d29`+`47ce33d` (`feat/interactions`) · [Virtualization](phases/head/head.030-virtualization.md) · `deps: [HEAD.029]` cerrada. `interactions-virtualization.test.ts` (6/6) + `interactions-ssr.test.ts` (2/2). `computeVirtualRange`, `useVirtualList` 1D (vertical/horizontal, `overscan`, `measureElement` validado, `onScroll` al montar/cambiar `containerRef` y `align: 'auto'` para ítems > viewport). |
| HEAD.031 | COMPLETADA | Antigravity | `26eae12`+`47ce33d` (`feat/interactions`) · [Gestures](phases/head/head.031-gestures.md) · `deps: [HEAD.030]` cerrada. `interactions-gestures.test.ts` (6/6) + `interactions-ssr.test.ts`. `useGestures` (`tap`, `double-tap`, `long-press`, `pan`, `swipe`, `pinch`), `endPan` desde `startPinch`, guard `gen`, limpieza y `watch(disabled)`. |
| HEAD.032 | COMPLETADA | Antigravity | `1a48103`+`47ce33d` (`feat/interactions`) · [Touch](phases/head/head.032-touch.md) · `deps: [HEAD.031]` cerrada. `interactions-touch.test.ts` (4/4) + `interactions-ssr.test.ts`. `computeTouchMetrics`, `useTouch` (`baseIds` ante cambio de par/orden, `resetAndCancel` en `onCleanup` y guard `isDisabled` en `onTouchEnd`). |
| HEAD.033 | COMPLETADA | Antigravity | `bf85763`+`47ce33d` (`feat/interactions`) · [Pointer](phases/head/head.033-pointer.md) · `deps: [HEAD.032]` cerrada. `interactions-pointer.test.ts` (7/7) + `interactions-ssr.test.ts`. `normalizePointerType`, `usePointer` (`cancelAll` en `onCleanup`, guard `isDisabled`, liberación de captura previa y `buildNextSample`). |
| HEAD.034 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local, sin commit. |
| HEAD.035 | COMPLETADA | Antigravity | `1a19646`+`69293ea` (`feat/engine`) · [Layer management](phases/head/head.035-layer-management.md) · `deps: [HEAD.034 EN_CURSO]`. `engine-layers.test.ts` (6/6) + `engine-ssr.test.ts` (2/2). `createLayerManager`, `providePXLayerManager`/`usePXLayerManager`, `useLayer` (niveles semánticos, prevención de ciclos, reparentado, re-registro tras `clear()`/`unregister()` externo y guard SSR sin mutar singleton). |
| HEAD.036 | COMPLETADA | Antigravity | `e9c773b`+`69293ea` (`feat/engine`) · [Z-index](phases/head/head.036-z-index.md) · `deps: [HEAD.035]` cerrada. `engine-z-index.test.ts` (3/3) + `engine-ssr.test.ts`. `DEFAULT_Z_INDEX_BASE`, `createZIndexManager` (8 escalas, `bringToFront`, compactación, `findCollisions` y `Object.hasOwn`). |
| HEAD.037 | COMPLETADA | Antigravity | `ded7aed`+`69293ea` (`feat/engine`) · [Accessibility engine](phases/head/head.037-accessibility-engine.md) · `deps: [HEAD.036]` cerrada. `engine-a11y.test.ts` (7/7) + `engine-ssr.test.ts`. `ariaHideOutside` ref-counted (live regions anidadas y `root` no-op), `resolveAccessibleName` (sin fuga `<option>`), `checkA11yBasics` (`ShadowRoot`/desconectado) y `createA11yEngine`/`useA11yEngine`. |
| ENG.001 | COMPLETADA | Antigravity | `573be97`+`eed0f37` (`feat/core`) · [Core](phases/eng/eng.001-core.md) · `deps: [HEAD.037]` cerrada. `core-config.test.ts` (4/4) + `core-ssr.test.ts`. `createPrimaxConfig`, `providePrimaxConfig`/`usePrimaxConfig`, `deepMerge` (clonado y bloqueo prototipo en objetos nuevos), `isPlainObject`, `isUnsafeKey`, `cx`. |
| ENG.002 | COMPLETADA | Antigravity | `08f1d50`+`eed0f37` (`feat/core`) · [Theme engine](phases/eng/eng.002-theme-engine.md) · `deps: [ENG.001]` cerrada. `core-theme.test.ts` (2/2) + `core-ssr.test.ts`. `createThemeEngine`/`useThemeEngine` (`light`/`dark`/`system` vía `matchMedia` con limpieza en `stop()`, `contrast`, `density`, `syncClasses`, `toggleMode`). |
| ENG.003 | COMPLETADA | Antigravity | `573be97`+`eed0f37` (`feat/core`) · [Token engine](phases/eng/eng.003-token-engine.md) · `deps: [ENG.002]` cerrada. `core-tokens.test.ts` (4/4) + `core-ssr.test.ts`. `createTokenEngine` (trim de segmentos en `hasSafePath`/`resolve`, memo/cap DAG diamante, sanitización CSS en `toCssVars`/`toCssBlock`). |
| ENG.004 | COMPLETADA | Antigravity | `185fd78`+`eed0f37` (`feat/core`) · [Variant engine](phases/eng/eng.004-variant-engine.md) · `deps: [ENG.003]` cerrada. `core-variants.test.ts` (2/2) + `core-ssr.test.ts`. `createVariantEngine` y `createSlotVariants` (`Object.create(null)`, `Object.hasOwn`, booleanos `false` explícitos, `null` rechazado en `matchesCondition`). |
| ENG.005 | COMPLETADA | Antigravity | `dcb9420`+`eed0f37` (`feat/core`) · [Form engine](phases/eng/eng.005-form-engine.md) · `deps: [ENG.004]` cerrada. `core-form.test.ts` (3/3) + `core-ssr.test.ts`. `createFormEngine` (clonado/igualdad `Date`, abort en `reset()` mid-`validate`/`handleSubmit`, `activeSubmits` y guard `fieldGen`). |
| ENG.006 | COMPLETADA | Codex | [Evidencia](phases/eng/eng.006-validation-standard-schema.md). Standard Schema v1 integrado por @primaxui/ui/core. Vitest: 8/8 (adaptador y formulario), incluida validación tardía tras reset. pnpm typecheck correcto. |
| ENG.007 | COMPLETADA | Codex | [Evidencia](phases/eng/eng.007-data-engine.md). Índice local con copia superficial y claves tipadas. Vitest: 7/7, incluidas claves duplicadas, inválidas y ausentes. vue-tsc correcto. |
| ENG.008 | COMPLETADA | Codex | [Evidencia](phases/eng/eng.008-filter-engine.md). Filtros puros con combinación AND, cortocircuito y referencias de fila intactas. Vitest: 2/2 y vue-tsc correcto. |
| ENG.009 | COMPLETADA | Codex | [Evidencia](phases/eng/eng.009-sorting-engine.md). Ordenación estable por criterios, con rechazo de comparadores no finitos. Vitest: 6/6, con regresión de filas `undefined` en `0e17e06`. vue-tsc correcto. |
| ENG.010 | COMPLETADA | Codex | [Evidencia](phases/eng/eng.010-pagination-engine.md). Paginación y entrada ESM @primaxui/ui/data verificadas. Vitest: 9/9 de fase, 395/395 global. Tarballs y E2E: 30/30 con Chromium del sistema. Ver el relevo para la matriz de plataformas. |
| ENG.011 | COMPLETADA | Antigravity | `e8850d8`+`a967cdf` (`feat/utils`) · [Selection engine](phases/eng/eng.011-selection-engine.md) · `deps: [ENG.010]` cerrada. `utils-selection.test.ts` (2/2, `@vitest-environment node`). `createSelectionEngine` (`single`/`multiple`, `disallowEmpty`, `disabled`, `selectAll` en orden del llamador, `selectRange`). |
| ENG.012 | COMPLETADA | Antigravity | `e8850d8`+`a967cdf` (`feat/utils`) · [Calendar engine](phases/eng/eng.012-calendar-engine.md) · `deps: [ENG.011]` cerrada. `utils-calendar.test.ts` (3/3, `@vitest-environment node`). Tuplas UTC `{ year, month, day }`, bisiestos, `min`/`max`, `weekStartsOn`, grid 42 celdas y `createUtcDate` para años `0..99`. |
| ENG.013 | COMPLETADA | Antigravity | `8d85ba8`+`a967cdf` (`feat/utils`) · [Locale engine](phases/eng/eng.013-locale-engine.md) · `deps: [ENG.012]` cerrada. `utils-locale.test.ts` (2/2, `@vitest-environment node`). `createLocaleEngine` (catálogos seguros, interpolación `Object.hasOwn`, `Intl` con fallback; `formatDate(new Date(NaN))` devuelve `'Invalid Date'`). |
| ENG.014 | COMPLETADA | Antigravity | `8d85ba8`+`a967cdf` (`feat/utils`) · [Pass through engine](phases/eng/eng.014-pass-through-engine.md) · `deps: [ENG.013]` cerrada. `utils-pass-through.test.ts` (3/3, `@vitest-environment node`). `resolvePassThrough`, `mergePassThrough`, `resolvePassThroughSlots` (`Object.hasOwn` en `reservedMap`, bloqueo de attrs/URLs/handlers string y claves de prototipo). |
| ENG.015 | COMPLETADA | Antigravity | `9664f08`+`e666647`+`a967cdf` (`feat/utils`) · [Storage engine](phases/eng/eng.015-storage-engine.md) · `deps: [ENG.014]` cerrada. `utils-storage.test.ts` (2/2, `@vitest-environment node`) + `@primaxui/ui/utils` (`12 131 / 16 384 B` raw · `3 953 / 5 120 B` gzip, `pkg:check` 18 entrypoints, `pnpm test` 407/407, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `e666647`). |
| ENG.016 | COMPLETADA | Antigravity | `a158d6b`+`5b925f2` (`feat/runtime`) · [Keyboard engine](phases/eng/eng.016-keyboard-engine.md) · `deps: [ENG.015]` cerrada. `runtime-keyboard.test.ts` (4/4, `@vitest-environment node`). `normalizeKeyCombo`, `matchesKeyCombo`, `isEditableTarget`, `createKeyboardEngine` (`Mod+K`, `'+'`/`'Ctrl++'`/`' '`, scopes, prioridad, secuencias con timeout y reset en match). |
| ENG.017 | COMPLETADA | Antigravity | `8cace2f`+`5b925f2` (`feat/runtime`) · [State engine](phases/eng/eng.017-state-engine.md) · `deps: [ENG.016]` cerrada. `runtime-state.test.ts` (4/4, `@vitest-environment node`). `createStateStore` (pub/sub snapshot, `select`, undo/redo acotado) y `createStateMachine` (transiciones atómicas `reduce` antes de mutar `state`, `Object.hasOwn`). |
| ENG.018 | COMPLETADA | Antigravity | `6bfa968`+`447edc8` (`feat/runtime`) · [Export engine](phases/eng/eng.018-export-engine.md) · `deps: [ENG.017]` cerrada. `runtime-export.test.ts` (2/2, `@vitest-environment node`). `exportToCsv`/`exportToTsv`/`exportToJson` (RFC 4180, BOM opcional, neutralización de fórmulas y serialización segura). |
| ENG.019 | COMPLETADA | Antigravity | `6bfa968`+`447edc8` (`feat/runtime`) · [Responsive engine](phases/eng/eng.019-responsive-engine.md) · `deps: [ENG.018]` cerrada. `runtime-responsive.test.ts` (3/3, `@vitest-environment node`). `DEFAULT_BREAKPOINTS` Tailwind v4, `resolveBreakpoint`, `isBreakpointAtLeast`, `resolveResponsiveValue` (mobile-first falsy-safe), `resolveResponsiveClasses`, `createMediaMatcher`. |
| ENG.020 | COMPLETADA | Antigravity | `7bdd03b`+`447edc8`+`5b925f2` (`feat/runtime`) · [Security utilities](phases/eng/eng.020-security-utilities.md) · `deps: [ENG.019]` cerrada. `runtime-security.test.ts` (4/4, `@vitest-environment node`) + `@primaxui/ui/runtime` (`13 757 / 16 384 B` raw · `4 724 / 5 120 B` gzip, `pkg:check` 19 entrypoints, `pnpm test` 424/424, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `447edc8`). |
| ICON.001 | COMPLETADA | Antigravity | `2c65637`+`50ed0fa` (`feat/icons`) · [Contratos y arquitectura](phases/icon/icon.001-contratos-y-arquitectura.md) · `deps: [ENG.020]` cerrada. `icons-registry.test.ts` (3/3, `@vitest-environment node`). `PXIconFormat`/`PXIconSize`/`PXIconDefinition`/`PXIconAdapter`/`PXIconProviderConfig`, `isUnsafeIconKey`, `parseIconName`. |
| ICON.002 | COMPLETADA | Antigravity | `2c65637`+`50ed0fa` (`feat/icons`) · [Registry](phases/icon/icon.002-registry.md) · `deps: [ICON.001]` cerrada. `icons-registry.test.ts` (3/3, `@vitest-environment node`). `createIconRegistry` (`Map`, colecciones, alias con detección de ciclos y `maxHops: 8`, enriquecimiento `collection`/`name`). |
| ICON.003 | COMPLETADA | Antigravity | `19693bf`+`50ed0fa` (`feat/icons`) · [Provider](phases/icon/icon.003-provider.md) · `deps: [ICON.002]` cerrada. `icons-provider.test.ts` (2/2, `@vitest-environment node`, `renderToString`). `createIconContext`, `providePXIcons`, `usePXIcons`, `PXIconProvider` SSR-safe con herencia sin mutar al padre. |
| ICON.004 | COMPLETADA | Antigravity | `43a0abf`+`50ed0fa` (`feat/icons`) · [Adapter](phases/icon/icon.004-adapter.md) · `deps: [ICON.003]` cerrada. `icons-adapter-resolver.test.ts` (3/3, `@vitest-environment node`). `defineIconAdapter`, `createStaticMapAdapter`, `createSvgBodyAdapter`, `createAdapterManager` (prioridad y aislamiento de errores/rechazos). |
| ICON.005 | COMPLETADA | Antigravity | `43a0abf`+`50ed0fa`+`001e6f2` (`feat/icons`) · [Resolver](phases/icon/icon.005-resolver.md) · `deps: [ICON.004]` cerrada. `icons-adapter-resolver.test.ts` (3/3, incl. regresión fallback async-only) + `@primaxui/ui/icons` (`13 908 / 16 384 B` raw · `3 699 / 5 120 B` gzip, `pkg:check` 20 entrypoints, `pnpm test` 432/432, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `50ed0fa`). |
| ICON.006 | COMPLETADA | Antigravity | `e48ec39`+`b493898` (`feat/icons-runtime`) · [Renderer](phases/icon/icon.006-renderer.md) · `deps: [ICON.005]` cerrada. `icons-renderer.test.ts` (4/4, `@vitest-environment node`, `renderToString`). `PXIcon` VNode SVG allowlist sin `innerHTML`/`v-html`, `inheritAttrs: false`, tamaños `2xs`–`3xl`, filtro comentarios/CDATA y `url(...)` externos, ARIA autoritativo. |
| ICON.007 | COMPLETADA | Antigravity | `ccde961`+`b493898` (`feat/icons-runtime`) · [Loader](phases/icon/icon.007-loader.md) · `deps: [ICON.006]` cerrada. `icons-cache-loader.test.ts` (3/3, `@vitest-environment node`). `createIconLoader` con deduplicación *in-flight*, `WeakMap` de metadatos, `missed` acotado TTL+LRU, epochs de invalidación y bypass de miss con `fallback` no nulo. |
| ICON.008 | COMPLETADA | Antigravity | `ccde961`+`3a298f7` (`feat/icons-runtime`) · [Cache](phases/icon/icon.008-cache.md) · `deps: [ICON.007]` cerrada. `icons-cache-loader.test.ts` (3/3, `@vitest-environment node`). `createIconCache` LRU/TTL acotado en memoria con `get`/`set`/`has`/`delete`/`clear`/`stats` y expiración perezosa. |
| ICON.009 | COMPLETADA | Antigravity | `e43181c`+`3a298f7` (`feat/icons-runtime`) · [Alias semánticos](phases/icon/icon.009-alias-sem-nticos.md) · `deps: [ICON.008]` cerrada. `icons-aliases-fallback.test.ts` (2/2, `@vitest-environment node`). `SEMANTIC_ICON_ALIASES` y `registerSemanticAliases` (omite 6 mapeos identidad en misma colección: 14 misma / 20 cruzada). |
| ICON.010 | COMPLETADA | Antigravity | `e43181c`+`3a298f7`+`b493898` (`feat/icons-runtime`) · [Fallback local original](phases/icon/icon.010-fallback-local-original.md) · `deps: [ICON.009]` cerrada. `icons-aliases-fallback.test.ts` (2/2) + `@primaxui/ui/icons` (`27 299 / 28 672 B` raw · `7 772 / 9 216 B` gzip, `pkg:check` 20 entrypoints, `pnpm test` 441/441, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `3a298f7`). |
| ICON.011 | COMPLETADA | Antigravity | `3af3d34`+`e49a9aa`+`581e095` (`feat/icons-providers`) · [Theme](phases/icon/icon.011-theme.md) · `deps: [ICON.010]` cerrada. `icons-theme-a11y.test.ts` (4/4, `@vitest-environment node`). `DEFAULT_ICON_THEME`, `createIconTheme`, `mergeIconThemes` (preserva `base` ante overrides inválidos), `resolveIconThemeVars`/`Style` con bloqueo de escapes CSS y comentarios. |
| ICON.012 | COMPLETADA | Antigravity | `3af3d34`+`e49a9aa`+`581e095` (`feat/icons-providers`) · [Accesibilidad](phases/icon/icon.012-accesibilidad.md) · `deps: [ICON.011]` cerrada. `icons-theme-a11y.test.ts` (4/4, `@vitest-environment node`). `createIconTitleId`, `resolveIconA11y` (respeta `defaultDecorative: false`), integración en `PXIcon` (`<title>` en SVG/sprite y `aria-label` fallback en `component`/`css`/`font`). |
| ICON.013 | COMPLETADA | Antigravity | `1a43fbe`+`e49a9aa` (`feat/icons-providers`) · [Sanitización SVG](phases/icon/icon.013-sanitizaci-n-svg.md) · `deps: [ICON.012]` cerrada. `icons-sanitize-svg.test.ts` (5/5, `@vitest-environment node`). `sanitizeSvg.ts` compartido con `PXIcon`: `decodeHtmlEntities`, `sanitizeViewBox`, `isSafeSpriteHref`, `extractSvgBodyAndViewBox`, `sanitizeSvg`, skipping de `script`/`style`/`foreignObject`. |
| ICON.014 | COMPLETADA | Antigravity | `79b8b10`+`e49a9aa` (`feat/icons-providers`) · [Proveedor SVG local](phases/icon/icon.014-proveedor-svg-local.md) · `deps: [ICON.013]` cerrada. `icons-providers.test.ts` (3/3, `@vitest-environment node`). `createLocalSvgProvider` sync/lazy con sanitización automática por defecto y aislamiento de errores. |
| ICON.015 | COMPLETADA | Antigravity | `79b8b10`+`e49a9aa`+`581e095` (`feat/icons-providers`) · [Proveedor Vue](phases/icon/icon.015-proveedor-vue.md) · `deps: [ICON.014]` cerrada. `icons-providers.test.ts` (3/3) + `@primaxui/ui/icons` (`37 003 / 40 960 B` raw · `10 191 / 12 288 B` gzip, `pkg:check` 20 entrypoints, `pnpm test` 453/453, `check:secrets` 1 064 / 0, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `e49a9aa`). |
| ICON.016 | COMPLETADA | Antigravity | `6459d1a`+`5ebb2ed`+`26587ba` (`feat/icons-advanced`) · [Proveedor paquetes npm](phases/icon/icon.016-proveedor-paquetes-npm.md) · `deps: [ICON.015]` cerrada. `icons-npm-iconify.test.ts` (5/5, `@vitest-environment node`). `createNpmPackageProvider` (mapa/loader genérico, unwrap `default` con tope/ciclos, sanitización de `PXIconDefinition`, cero deps externas). |
| ICON.017 | COMPLETADA | Antigravity | `6459d1a`+`5ebb2ed`+`26587ba` (`feat/icons-advanced`) · [Proveedor Iconify opcional](phases/icon/icon.017-proveedor-iconify-opcional.md) · `deps: [ICON.016]` cerrada. `icons-npm-iconify.test.ts` (5/5, `@vitest-environment node`). `createIconifyProvider` offline-first, aliases con detección de ciclos, `fetch` inyectable con `redirect: 'error'` y `apiUrl` validado. |
| ICON.018 | COMPLETADA | Antigravity | `74e9f5d`+`5ebb2ed`+`26587ba` (`feat/icons-advanced`) · [Sprite SVG](phases/icon/icon.018-sprite-svg.md) · `deps: [ICON.017]` cerrada. `icons-sprite-css-font.test.ts` (3/3, `@vitest-environment node`). `createSvgSprite` (omisión `<symbol>` vacíos) y `createSpriteIconProvider` (rechaza `#` en `baseHref`, valida `supports()`/`resolve()`). |
| ICON.019 | COMPLETADA | Antigravity | `74e9f5d`+`5ebb2ed`+`26587ba` (`feat/icons-advanced`) · [CSS](phases/icon/icon.019-css.md) · `deps: [ICON.018]` cerrada. `icons-sprite-css-font.test.ts` (3/3, `@vitest-environment node`). `createCssIconProvider` (`prefix`, `classMap`, `isSafeClassName` compartido, SSR con `PXIcon`). |
| ICON.020 | COMPLETADA | Antigravity | `74e9f5d`+`5ebb2ed`+`26587ba` (`feat/icons-advanced`) · [Icon fonts](phases/icon/icon.020-icon-fonts.md) · `deps: [ICON.019]` cerrada. `icons-sprite-css-font.test.ts` (3/3) + `@primaxui/ui/icons` (`48 880 / 49 152 B` raw · `12 580 / 14 336 B` gzip, `pkg:check` 20 entrypoints, `pnpm test` 461/461, `check:secrets` 1 073 / 0, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `26587ba`). |
| ICON.021 | COMPLETADA | Codex | [Proveedor remoto opt-in](phases/icon/icon.021-proveedor-remoto-opt-in.md) · `4fa06e2`, `5224e56`, `9fc52e9` · `icons-remote-custom.test.ts` 13/13. [Firefox y WebKit en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989). |
| ICON.022 | COMPLETADA | Codex | [Proveedor personalizado](phases/icon/icon.022-proveedor-personalizado.md) · `4fa06e2`, `5224e56`, `9fc52e9` · `icons-remote-custom.test.ts` 13/13. [Firefox y WebKit en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989). |
| ICON.023 | COMPLETADA | Codex | [Colecciones múltiples](phases/icon/icon.023-colecciones-m-ltiples.md) · `e662ed6`, `5224e56`, `9fc52e9` · `icons-collections-config.test.ts` 10/10. [Firefox y WebKit en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989). |
| ICON.024 | COMPLETADA | Codex | [Selección default](phases/icon/icon.024-selecci-n-default.md) · `e662ed6`, `5224e56`, `9fc52e9` · `icons-collections-config.test.ts` 10/10. [Firefox y WebKit en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989). |
| ICON.025 | COMPLETADA | Codex | [Configuración global e individual](phases/icon/icon.025-configuraci-n-global-e-individual.md) · `e662ed6`, `5224e56`, `9fc52e9` · `icons-collections-config.test.ts` 10/10. [Firefox y WebKit en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989). |
| ICON.026 | COMPLETADA | Codex | [Lazy loading](phases/icon/icon.026-lazy-loading.md) · `78527e8`, `96142df`, `371735a`, `5e768ca` en `feat/icons-lazy`. 495/495 pruebas, Chromium y exportaciones 30/30. [Firefox y WebKit en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989). |
| ICON.027 | COMPLETADA | Codex | [Tree shaking](phases/icon/icon.027-tree-shaking.md) · `c12d6d4` · Cinco consumidores Vite verificados en workspace y tarball. `parseIconName` pasó de 20 840 a 509 B minificados. |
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
| MOT.001 | COMPLETADA | Antigravity | `e81af1f` · [Contrato y límites](phases/mot/mot.001.md) · `deps: [CFG.001]` cerrada. `motion-boundaries.test.ts` rechaza `@primaxui/motion-studio` y verifica `vue` opcional; `pkg:check` 🟢. |
| MOT.002 | COMPLETADA | Antigravity | `e81af1f` · [Esquema y normalización](phases/mot/mot.002.md) · `deps: [MOT.001, CFG.008]` cerradas. `spec.test.ts` (15 pruebas): doble `normalize` idempotente y rechazo de valores/campos inválidos (`92,3 %` stmts / `100 %` funcs). |
| MOT.003 | COMPLETADA | Antigravity | `e81af1f`+tests · [Política de movimiento](phases/mot/mot.003.md) · `deps: [MOT.002, DS.031]` cerradas. `policy.ts` **100 %** cobertura; `spec.test.ts` + `vue.test.ts` (6 pruebas): reducción en vivo, limpieza de `matchMedia` y bloqueo global `none` no anulable. |
| MOT.004 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local (`controller.ts` 100 % stmts/líneas). Pendiente `deps: [HEAD.034]`. |
| MOT.005 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local (`animate.ts` 94,57 % stmts / 100 % líneas). Dep transitiva `HEAD.034`. |
| MOT.006 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local (`vue.ts` 98,24 % stmts / 100 % líneas). Pendiente `deps: [HEAD.004]`. |
| MOT.007 | EN_CURSO | Codex | [Piloto Vue](MOTION_VUE_QA.md) · Verificación local + 90/90 E2E. Dep transitiva `HEAD.004`/`HEAD.034`. |
| PHY.001 | PENDIENTE | — | — |
| PHY.002 | PENDIENTE | — | — |
| TIM.001 | PENDIENTE | — | — |
| TIM.002 | PENDIENTE | — | — |
| TIM.003 | PENDIENTE | — | — |
| PRE.001 | COMPLETADA | Antigravity | `e81af1f` · [Seis perfiles](phases/pre/pre.001.md) · `deps: [MOT.003]` cerrada. `profiles.test.ts` (14 pruebas, **100 %** cobertura): `smooth` por defecto, 6 perfiles y diagnóstico seguro en `custom` inválido. |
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
