# PrimaxUI · 700 fases

Corte del 12 de diciembre de 2026. Consulta [Progreso](PROGRESS.md) para cambios posteriores. Cada ID abre su ficha. La columna general indica los requisitos para el cierre formal. En la columna piloto, “Fuera” indica que la fase queda fuera del piloto Vue y “Inicio” identifica su primera tarea.

**En verificación** · [MQA.001](phases/mqa/mqa.001.md) · [Resultados del piloto](MOTION_VUE_QA.md)

## Índice por bloque

| Bloque | Fases | En curso | Pendientes |
|---|---:|---:|---:|
| [CFG](#cfg) | 25 | 9 | 16 |
| [DS](#ds) | 32 | 12 | 20 |
| [HEAD](#head) | 37 | 2 | 35 |
| [ENG](#eng) | 20 | 0 | 20 |
| [ICON](#icon) | 35 | 0 | 35 |
| [LAY](#lay) | 9 | 0 | 9 |
| [BASIC](#basic) | 19 | 1 | 18 |
| [FORM](#form) | 21 | 1 | 20 |
| [DATA](#data) | 10 | 1 | 9 |
| [NAV](#nav) | 8 | 0 | 8 |
| [OVER](#over) | 8 | 0 | 8 |
| [PAGE](#page) | 23 | 0 | 23 |
| [DASH](#dash) | 10 | 0 | 10 |
| [CHAT](#chat) | 9 | 0 | 9 |
| [EDIT](#edit) | 6 | 0 | 6 |
| [CONTENT](#content) | 11 | 0 | 11 |
| [PRIME](#prime) | 68 | 1 | 67 |
| [ENT](#ent) | 43 | 0 | 43 |
| [ICOMP](#icomp) | 15 | 0 | 15 |
| [CHART](#chart) | 20 | 0 | 20 |
| [LATAM](#latam) | 20 | 0 | 20 |
| [EXTRA](#extra) | 10 | 0 | 10 |
| [SVC](#svc) | 13 | 0 | 13 |
| [THEME](#theme) | 20 | 0 | 20 |
| [BLOCK](#block) | 30 | 0 | 30 |
| [TPL](#tpl) | 30 | 0 | 30 |
| [LAR](#lar) | 23 | 0 | 23 |
| [TOOLS](#tools) | 24 | 0 | 24 |
| [REL](#rel) | 10 | 0 | 10 |
| [FUT](#fut) | 5 | 0 | 5 |
| [MOT](#mot) | 7 | 7 | 0 |
| [PHY](#phy) | 2 | 0 | 2 |
| [TIM](#tim) | 3 | 0 | 3 |
| [PRE](#pre) | 4 | 1 | 3 |
| [ANI](#ani) | 30 | 2 | 28 |
| [MAD](#mad) | 5 | 0 | 5 |
| [MST](#mst) | 11 | 0 | 11 |
| [MEX](#mex) | 4 | 0 | 4 |
| [MCLI](#mcli) | 2 | 0 | 2 |
| [MDT](#mdt) | 2 | 0 | 2 |
| [MAI](#mai) | 4 | 0 | 4 |
| [MMCP](#mmcp) | 3 | 0 | 3 |
| [MDESK](#mdesk) | 3 | 0 | 3 |
| [MQA](#mqa) | 6 | 1 | 5 |

## CFG

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [CFG.001](phases/cfg/cfg.001-alcance-y-adr.md) | Alcance y ADR | En curso | Inicio | Inicio |
| [CFG.002](phases/cfg/cfg.002-auditor-a-de-licencias-y-marcas.md) | Auditoría de licencias y marcas | En curso | CFG.001 | Fuera |
| [CFG.003](phases/cfg/cfg.003-inventario-git-upstream-y-fijaci-n-de-commits.md) | Inventario Git upstream y fijación de commits | En curso | CFG.002 | Fuera |
| [CFG.004](phases/cfg/cfg.004-entorno-windows-linux-macos.md) | Entorno Windows Linux macOS | Pendiente | CFG.003 | Fuera |
| [CFG.005](phases/cfg/cfg.005-repositorio-git-y-ramas.md) | Repositorio Git y ramas | En curso | CFG.004 | Fuera |
| [CFG.006](phases/cfg/cfg.006-monorepo-pnpm-workspace.md) | Monorepo pnpm workspace | En curso | CFG.005 | Fuera |
| [CFG.007](phases/cfg/cfg.007-turborepo-y-cach.md) | Turborepo y caché | Pendiente | CFG.006 | Fuera |
| [CFG.008](phases/cfg/cfg.008-typescript-strict.md) | TypeScript strict | En curso | CFG.007 | CFG.001 |
| [CFG.009](phases/cfg/cfg.009-vue-3-y-compilaci-n.md) | Vue 3 y compilación | En curso | CFG.008 | CFG.008 |
| [CFG.010](phases/cfg/cfg.010-adaptador-vite.md) | Adaptador Vite | Pendiente | CFG.009 | Fuera |
| [CFG.011](phases/cfg/cfg.011-adaptador-nuxt-y-ssr.md) | Adaptador Nuxt y SSR | Pendiente | CFG.010 | Fuera |
| [CFG.012](phases/cfg/cfg.012-tailwind-css-4.md) | Tailwind CSS 4 | Pendiente | CFG.011 | Fuera |
| [CFG.013](phases/cfg/cfg.013-tailwind-variants.md) | Tailwind Variants | Pendiente | CFG.012 | Fuera |
| [CFG.014](phases/cfg/cfg.014-namespace-px-y-exports.md) | Namespace PX- y exports | Pendiente | CFG.013 | Fuera |
| [CFG.015](phases/cfg/cfg.015-eslint-y-formato.md) | ESLint y formato | Pendiente | CFG.014 | Fuera |
| [CFG.016](phases/cfg/cfg.016-vitest-y-cobertura.md) | Vitest y cobertura | Pendiente | CFG.015 | Fuera |
| [CFG.017](phases/cfg/cfg.017-playwright-y-navegadores.md) | Playwright y navegadores | En curso | CFG.016 | CFG.009 |
| [CFG.018](phases/cfg/cfg.018-storybook-y-axe-core.md) | Storybook y axe-core | Pendiente | CFG.017 | Fuera |
| [CFG.019](phases/cfg/cfg.019-ci-github-actions.md) | CI GitHub Actions | En curso | CFG.018 | Fuera |
| [CFG.020](phases/cfg/cfg.020-escaneo-secretos-y-dependencias.md) | Escaneo secretos y dependencias | Pendiente | CFG.019 | Fuera |
| [CFG.021](phases/cfg/cfg.021-sbom-y-avisos-legales.md) | SBOM y avisos legales | Pendiente | CFG.020 | Fuera |
| [CFG.022](phases/cfg/cfg.022-changesets-y-publicaci-n.md) | Changesets y publicación | Pendiente | CFG.021 | Fuera |
| [CFG.023](phases/cfg/cfg.023-pol-tica-de-dependencias-y-presupuesto-bundle.md) | Política de dependencias y presupuesto bundle | Pendiente | CFG.022 | Fuera |
| [CFG.024](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) | Memoria agentes y concurrencia | Pendiente | CFG.023 | Fuera |
| [CFG.025](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) | Referencias funcionales y pruebas de paridad | Pendiente | CFG.024 | Fuera |

## DS

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [DS.001](phases/ds/ds.001-tokens-primitivos.md) | Tokens primitivos | En curso | CFG.025 | Fuera |
| [DS.002](phases/ds/ds.002-tokens-sem-nticos.md) | Tokens semánticos | En curso | DS.001 | Fuera |
| [DS.003](phases/ds/ds.003-tokens-por-componente.md) | Tokens por componente | En curso | DS.002 | Fuera |
| [DS.004](phases/ds/ds.004-paleta-tailwind-completa.md) | Paleta Tailwind completa | Pendiente | DS.003 | Fuera |
| [DS.005](phases/ds/ds.005-colisi-n-neutral-y-tw-neutral.md) | Colisión neutral y tw-neutral | Pendiente | DS.004 | Fuera |
| [DS.006](phases/ds/ds.006-escalas-50-a-950.md) | Escalas 50 a 950 | Pendiente | DS.005 | Fuera |
| [DS.007](phases/ds/ds.007-colores-personalizados-oklch.md) | Colores personalizados OKLCH | Pendiente | DS.006 | Fuera |
| [DS.008](phases/ds/ds.008-contraste-y-accesibilidad-crom-tica.md) | Contraste y accesibilidad cromática | En curso | DS.007 | Fuera |
| [DS.009](phases/ds/ds.009-solid.md) | Solid | En curso | DS.008 | Fuera |
| [DS.010](phases/ds/ds.010-outline.md) | Outline | En curso | DS.009 | Fuera |
| [DS.011](phases/ds/ds.011-soft.md) | Soft | En curso | DS.010 | Fuera |
| [DS.012](phases/ds/ds.012-subtle.md) | Subtle | En curso | DS.011 | Fuera |
| [DS.013](phases/ds/ds.013-ghost.md) | Ghost | En curso | DS.012 | Fuera |
| [DS.014](phases/ds/ds.014-link.md) | Link | En curso | DS.013 | Fuera |
| [DS.015](phases/ds/ds.015-gradient.md) | Gradient | En curso | DS.014 | Fuera |
| [DS.016](phases/ds/ds.016-motor-degradados-lineal-radial-c-nico.md) | Motor degradados lineal radial cónico | Pendiente | DS.015 | Fuera |
| [DS.017](phases/ds/ds.017-tama-os-2xs-a-3xl.md) | Tamaños 2xs a 3xl | Pendiente | DS.016 | Fuera |
| [DS.018](phases/ds/ds.018-radius.md) | Radius | Pendiente | DS.017 | Fuera |
| [DS.019](phases/ds/ds.019-densidad-dense-compact-default-comfortable-spacious.md) | Densidad dense compact default comfortable spacious | Pendiente | DS.018 | Fuera |
| [DS.020](phases/ds/ds.020-sombras.md) | Sombras | Pendiente | DS.019 | Fuera |
| [DS.021](phases/ds/ds.021-estados-interactivos.md) | Estados interactivos | Pendiente | DS.020 | Fuera |
| [DS.022](phases/ds/ds.022-compound-variants.md) | Compound variants | Pendiente | DS.021 | Fuera |
| [DS.023](phases/ds/ds.023-variantes-responsive.md) | Variantes responsive | Pendiente | DS.022 | Fuera |
| [DS.024](phases/ds/ds.024-slots-y-overrides-ui.md) | Slots y overrides ui | Pendiente | DS.023 | Fuera |
| [DS.025](phases/ds/ds.025-pass-through-pt.md) | Pass Through pt | Pendiente | DS.024 | Fuera |
| [DS.026](phases/ds/ds.026-modo-claro.md) | Modo claro | Pendiente | DS.025 | Fuera |
| [DS.027](phases/ds/ds.027-modo-oscuro.md) | Modo oscuro | Pendiente | DS.026 | Fuera |
| [DS.028](phases/ds/ds.028-alto-contraste.md) | Alto contraste | Pendiente | DS.027 | Fuera |
| [DS.029](phases/ds/ds.029-rtl.md) | RTL | Pendiente | DS.028 | Fuera |
| [DS.030](phases/ds/ds.030-internacionalizaci-n.md) | Internacionalización | Pendiente | DS.029 | Fuera |
| [DS.031](phases/ds/ds.031-reduced-motion.md) | Reduced motion | En curso | DS.030 | CFG.008 |
| [DS.032](phases/ds/ds.032-css-est-tico-y-tree-shaking.md) | CSS estático y tree shaking | Pendiente | DS.031 | Fuera |

## HEAD

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [HEAD.001](phases/head/head.001-primitive.md) | Primitive | Pendiente | DS.032 | Fuera |
| [HEAD.002](phases/head/head.002-slot.md) | Slot | Pendiente | HEAD.001 | Fuera |
| [HEAD.003](phases/head/head.003-portal.md) | Portal | Pendiente | HEAD.002 | Fuera |
| [HEAD.004](phases/head/head.004-presence.md) | Presence | En curso | HEAD.003 | CFG.009 |
| [HEAD.005](phases/head/head.005-focus-management.md) | Focus management | Pendiente | HEAD.004 | Fuera |
| [HEAD.006](phases/head/head.006-focus-trap.md) | Focus trap | Pendiente | HEAD.005 | Fuera |
| [HEAD.007](phases/head/head.007-focus-scope.md) | Focus scope | Pendiente | HEAD.006 | Fuera |
| [HEAD.008](phases/head/head.008-roving-focus.md) | Roving focus | Pendiente | HEAD.007 | Fuera |
| [HEAD.009](phases/head/head.009-keyboard-navigation.md) | Keyboard navigation | Pendiente | HEAD.008 | Fuera |
| [HEAD.010](phases/head/head.010-dismissable-layer.md) | Dismissable layer | Pendiente | HEAD.009 | Fuera |
| [HEAD.011](phases/head/head.011-overlay.md) | Overlay | Pendiente | HEAD.010 | Fuera |
| [HEAD.012](phases/head/head.012-positioning.md) | Positioning | Pendiente | HEAD.011 | Fuera |
| [HEAD.013](phases/head/head.013-scroll-lock.md) | Scroll lock | Pendiente | HEAD.012 | Fuera |
| [HEAD.014](phases/head/head.014-outside-interaction.md) | Outside interaction | Pendiente | HEAD.013 | Fuera |
| [HEAD.015](phases/head/head.015-collection.md) | Collection | Pendiente | HEAD.014 | Fuera |
| [HEAD.016](phases/head/head.016-selection.md) | Selection | Pendiente | HEAD.015 | Fuera |
| [HEAD.017](phases/head/head.017-form-control.md) | Form control | Pendiente | HEAD.016 | Fuera |
| [HEAD.018](phases/head/head.018-disclosure.md) | Disclosure | Pendiente | HEAD.017 | Fuera |
| [HEAD.019](phases/head/head.019-controllable-state.md) | Controllable state | Pendiente | HEAD.018 | Fuera |
| [HEAD.020](phases/head/head.020-unique-id-ssr.md) | Unique ID SSR | Pendiente | HEAD.019 | Fuera |
| [HEAD.021](phases/head/head.021-accessible-announcements.md) | Accessible announcements | Pendiente | HEAD.020 | Fuera |
| [HEAD.022](phases/head/head.022-visually-hidden.md) | Visually hidden | Pendiente | HEAD.021 | Fuera |
| [HEAD.023](phases/head/head.023-direction-provider.md) | Direction provider | Pendiente | HEAD.022 | Fuera |
| [HEAD.024](phases/head/head.024-namespace-provider.md) | Namespace provider | Pendiente | HEAD.023 | Fuera |
| [HEAD.025](phases/head/head.025-event-management.md) | Event management | Pendiente | HEAD.024 | Fuera |
| [HEAD.026](phases/head/head.026-resize-observer.md) | Resize observer | Pendiente | HEAD.025 | Fuera |
| [HEAD.027](phases/head/head.027-intersection-observer.md) | Intersection observer | Pendiente | HEAD.026 | Fuera |
| [HEAD.028](phases/head/head.028-mutation-observer.md) | Mutation observer | Pendiente | HEAD.027 | Fuera |
| [HEAD.029](phases/head/head.029-drag-and-drop.md) | Drag and drop | Pendiente | HEAD.028 | Fuera |
| [HEAD.030](phases/head/head.030-virtualization.md) | Virtualization | Pendiente | HEAD.029 | Fuera |
| [HEAD.031](phases/head/head.031-gestures.md) | Gestures | Pendiente | HEAD.030 | Fuera |
| [HEAD.032](phases/head/head.032-touch.md) | Touch | Pendiente | HEAD.031 | Fuera |
| [HEAD.033](phases/head/head.033-pointer.md) | Pointer | Pendiente | HEAD.032 | Fuera |
| [HEAD.034](phases/head/head.034-animation.md) | Animation | En curso | HEAD.033 | CFG.008 |
| [HEAD.035](phases/head/head.035-layer-management.md) | Layer management | Pendiente | HEAD.034 | Fuera |
| [HEAD.036](phases/head/head.036-z-index.md) | Z-index | Pendiente | HEAD.035 | Fuera |
| [HEAD.037](phases/head/head.037-accessibility-engine.md) | Accessibility engine | Pendiente | HEAD.036 | Fuera |

## ENG

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [ENG.001](phases/eng/eng.001-core.md) | Core | Pendiente | HEAD.037 | Fuera |
| [ENG.002](phases/eng/eng.002-theme-engine.md) | Theme engine | Pendiente | ENG.001 | Fuera |
| [ENG.003](phases/eng/eng.003-token-engine.md) | Token engine | Pendiente | ENG.002 | Fuera |
| [ENG.004](phases/eng/eng.004-variant-engine.md) | Variant engine | Pendiente | ENG.003 | Fuera |
| [ENG.005](phases/eng/eng.005-form-engine.md) | Form engine | Pendiente | ENG.004 | Fuera |
| [ENG.006](phases/eng/eng.006-validation-standard-schema.md) | Validation Standard Schema | Pendiente | ENG.005 | Fuera |
| [ENG.007](phases/eng/eng.007-data-engine.md) | Data engine | Pendiente | ENG.006 | Fuera |
| [ENG.008](phases/eng/eng.008-filter-engine.md) | Filter engine | Pendiente | ENG.007 | Fuera |
| [ENG.009](phases/eng/eng.009-sorting-engine.md) | Sorting engine | Pendiente | ENG.008 | Fuera |
| [ENG.010](phases/eng/eng.010-pagination-engine.md) | Pagination engine | Pendiente | ENG.009 | Fuera |
| [ENG.011](phases/eng/eng.011-selection-engine.md) | Selection engine | Pendiente | ENG.010 | Fuera |
| [ENG.012](phases/eng/eng.012-calendar-engine.md) | Calendar engine | Pendiente | ENG.011 | Fuera |
| [ENG.013](phases/eng/eng.013-locale-engine.md) | Locale engine | Pendiente | ENG.012 | Fuera |
| [ENG.014](phases/eng/eng.014-pass-through-engine.md) | Pass through engine | Pendiente | ENG.013 | Fuera |
| [ENG.015](phases/eng/eng.015-storage-engine.md) | Storage engine | Pendiente | ENG.014 | Fuera |
| [ENG.016](phases/eng/eng.016-keyboard-engine.md) | Keyboard engine | Pendiente | ENG.015 | Fuera |
| [ENG.017](phases/eng/eng.017-state-engine.md) | State engine | Pendiente | ENG.016 | Fuera |
| [ENG.018](phases/eng/eng.018-export-engine.md) | Export engine | Pendiente | ENG.017 | Fuera |
| [ENG.019](phases/eng/eng.019-responsive-engine.md) | Responsive engine | Pendiente | ENG.018 | Fuera |
| [ENG.020](phases/eng/eng.020-security-utilities.md) | Security utilities | Pendiente | ENG.019 | Fuera |

## ICON

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [ICON.001](phases/icon/icon.001-contratos-y-arquitectura.md) | Contratos y arquitectura | Pendiente | ENG.020 | Fuera |
| [ICON.002](phases/icon/icon.002-registry.md) | Registry | Pendiente | ICON.001 | Fuera |
| [ICON.003](phases/icon/icon.003-provider.md) | Provider | Pendiente | ICON.002 | Fuera |
| [ICON.004](phases/icon/icon.004-adapter.md) | Adapter | Pendiente | ICON.003 | Fuera |
| [ICON.005](phases/icon/icon.005-resolver.md) | Resolver | Pendiente | ICON.004 | Fuera |
| [ICON.006](phases/icon/icon.006-renderer.md) | Renderer | Pendiente | ICON.005 | Fuera |
| [ICON.007](phases/icon/icon.007-loader.md) | Loader | Pendiente | ICON.006 | Fuera |
| [ICON.008](phases/icon/icon.008-cache.md) | Cache | Pendiente | ICON.007 | Fuera |
| [ICON.009](phases/icon/icon.009-alias-sem-nticos.md) | Alias semánticos | Pendiente | ICON.008 | Fuera |
| [ICON.010](phases/icon/icon.010-fallback-local-original.md) | Fallback local original | Pendiente | ICON.009 | Fuera |
| [ICON.011](phases/icon/icon.011-theme.md) | Theme | Pendiente | ICON.010 | Fuera |
| [ICON.012](phases/icon/icon.012-accesibilidad.md) | Accesibilidad | Pendiente | ICON.011 | Fuera |
| [ICON.013](phases/icon/icon.013-sanitizaci-n-svg.md) | Sanitización SVG | Pendiente | ICON.012 | Fuera |
| [ICON.014](phases/icon/icon.014-proveedor-svg-local.md) | Proveedor SVG local | Pendiente | ICON.013 | Fuera |
| [ICON.015](phases/icon/icon.015-proveedor-vue.md) | Proveedor Vue | Pendiente | ICON.014 | Fuera |
| [ICON.016](phases/icon/icon.016-proveedor-paquetes-npm.md) | Proveedor paquetes npm | Pendiente | ICON.015 | Fuera |
| [ICON.017](phases/icon/icon.017-proveedor-iconify-opcional.md) | Proveedor Iconify opcional | Pendiente | ICON.016 | Fuera |
| [ICON.018](phases/icon/icon.018-sprite-svg.md) | Sprite SVG | Pendiente | ICON.017 | Fuera |
| [ICON.019](phases/icon/icon.019-css.md) | CSS | Pendiente | ICON.018 | Fuera |
| [ICON.020](phases/icon/icon.020-icon-fonts.md) | Icon fonts | Pendiente | ICON.019 | Fuera |
| [ICON.021](phases/icon/icon.021-proveedor-remoto-opt-in.md) | Proveedor remoto opt-in | Pendiente | ICON.020 | Fuera |
| [ICON.022](phases/icon/icon.022-proveedor-personalizado.md) | Proveedor personalizado | Pendiente | ICON.021 | Fuera |
| [ICON.023](phases/icon/icon.023-colecciones-m-ltiples.md) | Colecciones múltiples | Pendiente | ICON.022 | Fuera |
| [ICON.024](phases/icon/icon.024-selecci-n-default.md) | Selección default | Pendiente | ICON.023 | Fuera |
| [ICON.025](phases/icon/icon.025-configuraci-n-global-e-individual.md) | Configuración global e individual | Pendiente | ICON.024 | Fuera |
| [ICON.026](phases/icon/icon.026-lazy-loading.md) | Lazy loading | Pendiente | ICON.025 | Fuera |
| [ICON.027](phases/icon/icon.027-tree-shaking.md) | Tree shaking | Pendiente | ICON.026 | Fuera |
| [ICON.028](phases/icon/icon.028-precarga.md) | Precarga | Pendiente | ICON.027 | Fuera |
| [ICON.029](phases/icon/icon.029-offline.md) | Offline | Pendiente | ICON.028 | Fuera |
| [ICON.030](phases/icon/icon.030-tipado.md) | Tipado | Pendiente | ICON.029 | Fuera |
| [ICON.031](phases/icon/icon.031-integraci-n-tailwind-variants.md) | Integración Tailwind Variants | Pendiente | ICON.030 | Fuera |
| [ICON.032](phases/icon/icon.032-integraci-n-tokens-y-colores.md) | Integración tokens y colores | Pendiente | ICON.031 | Fuera |
| [ICON.033](phases/icon/icon.033-tama-os-y-animaci-n.md) | Tamaños y animación | Pendiente | ICON.032 | Fuera |
| [ICON.034](phases/icon/icon.034-compatibilidad-ssr.md) | Compatibilidad SSR | Pendiente | ICON.033 | Fuera |
| [ICON.035](phases/icon/icon.035-integraci-n-cli-mcp-theme-studio.md) | Integración CLI MCP Theme Studio | Pendiente | ICON.034 | Fuera |

## LAY

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [LAY.001](phases/lay/lay.001-px-app.md) | PX-App | Pendiente | ICON.035 | Fuera |
| [LAY.002](phases/lay/lay.002-px-container.md) | PX-Container | Pendiente | ICON.035 | Fuera |
| [LAY.003](phases/lay/lay.003-px-error.md) | PX-Error | Pendiente | ICON.035 | Fuera |
| [LAY.004](phases/lay/lay.004-px-footer.md) | PX-Footer | Pendiente | ICON.035 | Fuera |
| [LAY.005](phases/lay/lay.005-px-header.md) | PX-Header | Pendiente | ICON.035 | Fuera |
| [LAY.006](phases/lay/lay.006-px-main.md) | PX-Main | Pendiente | ICON.035 | Fuera |
| [LAY.007](phases/lay/lay.007-px-sidebar.md) | PX-Sidebar | Pendiente | ICON.035 | Fuera |
| [LAY.008](phases/lay/lay.008-px-splitter.md) | PX-Splitter | Pendiente | ICON.035 | Fuera |
| [LAY.009](phases/lay/lay.009-px-theme.md) | PX-Theme | Pendiente | ICON.035 | Fuera |

## BASIC

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [BASIC.001](phases/basic/basic.001-px-alert.md) | PX-Alert | Pendiente | ICON.035 | Fuera |
| [BASIC.002](phases/basic/basic.002-px-avatar.md) | PX-Avatar | Pendiente | ICON.035 | Fuera |
| [BASIC.003](phases/basic/basic.003-px-avatargroup.md) | PX-AvatarGroup | Pendiente | ICON.035 | Fuera |
| [BASIC.004](phases/basic/basic.004-px-badge.md) | PX-Badge | Pendiente | ICON.035 | Fuera |
| [BASIC.005](phases/basic/basic.005-px-banner.md) | PX-Banner | Pendiente | ICON.035 | Fuera |
| [BASIC.006](phases/basic/basic.006-px-button.md) | PX-Button | En curso | ICON.035 | Fuera |
| [BASIC.007](phases/basic/basic.007-px-calendar.md) | PX-Calendar | Pendiente | ICON.035 | Fuera |
| [BASIC.008](phases/basic/basic.008-px-card.md) | PX-Card | Pendiente | ICON.035 | Fuera |
| [BASIC.009](phases/basic/basic.009-px-chip.md) | PX-Chip | Pendiente | ICON.035 | Fuera |
| [BASIC.010](phases/basic/basic.010-px-collapsible.md) | PX-Collapsible | Pendiente | ICON.035 | Fuera |
| [BASIC.011](phases/basic/basic.011-px-fieldgroup.md) | PX-FieldGroup | Pendiente | ICON.035 | Fuera |
| [BASIC.012](phases/basic/basic.012-px-icon.md) | PX-Icon | Pendiente | ICON.035 | Fuera |
| [BASIC.013](phases/basic/basic.013-px-kbd.md) | PX-Kbd | Pendiente | ICON.035 | Fuera |
| [BASIC.014](phases/basic/basic.014-px-progress.md) | PX-Progress | Pendiente | ICON.035 | Fuera |
| [BASIC.015](phases/basic/basic.015-px-progressgroup.md) | PX-ProgressGroup | Pendiente | ICON.035 | Fuera |
| [BASIC.016](phases/basic/basic.016-px-separator.md) | PX-Separator | Pendiente | ICON.035 | Fuera |
| [BASIC.017](phases/basic/basic.017-px-skeleton.md) | PX-Skeleton | Pendiente | ICON.035 | Fuera |
| [BASIC.018](phases/basic/basic.018-px-toggle.md) | PX-Toggle | Pendiente | ICON.035 | Fuera |
| [BASIC.019](phases/basic/basic.019-px-togglegroup.md) | PX-ToggleGroup | Pendiente | ICON.035 | Fuera |

## FORM

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [FORM.001](phases/form/form.001-px-checkbox.md) | PX-Checkbox | Pendiente | ICON.035 | Fuera |
| [FORM.002](phases/form/form.002-px-checkboxgroup.md) | PX-CheckboxGroup | Pendiente | ICON.035 | Fuera |
| [FORM.003](phases/form/form.003-px-colorpicker.md) | PX-ColorPicker | Pendiente | ICON.035 | Fuera |
| [FORM.004](phases/form/form.004-px-fileupload.md) | PX-FileUpload | Pendiente | ICON.035 | Fuera |
| [FORM.005](phases/form/form.005-px-form.md) | PX-Form | Pendiente | ICON.035 | Fuera |
| [FORM.006](phases/form/form.006-px-formfield.md) | PX-FormField | Pendiente | ICON.035, FORM.005 | Fuera |
| [FORM.007](phases/form/form.007-px-input.md) | PX-Input | En curso | ICON.035 | Fuera |
| [FORM.008](phases/form/form.008-px-inputdate.md) | PX-InputDate | Pendiente | ICON.035 | Fuera |
| [FORM.009](phases/form/form.009-px-inputmenu.md) | PX-InputMenu | Pendiente | ICON.035 | Fuera |
| [FORM.010](phases/form/form.010-px-inputnumber.md) | PX-InputNumber | Pendiente | ICON.035 | Fuera |
| [FORM.011](phases/form/form.011-px-inputrating.md) | PX-InputRating | Pendiente | ICON.035 | Fuera |
| [FORM.012](phases/form/form.012-px-inputtags.md) | PX-InputTags | Pendiente | ICON.035 | Fuera |
| [FORM.013](phases/form/form.013-px-inputtime.md) | PX-InputTime | Pendiente | ICON.035 | Fuera |
| [FORM.014](phases/form/form.014-px-listbox.md) | PX-Listbox | Pendiente | ICON.035 | Fuera |
| [FORM.015](phases/form/form.015-px-pininput.md) | PX-PinInput | Pendiente | ICON.035 | Fuera |
| [FORM.016](phases/form/form.016-px-radiogroup.md) | PX-RadioGroup | Pendiente | ICON.035 | Fuera |
| [FORM.017](phases/form/form.017-px-select.md) | PX-Select | Pendiente | ICON.035 | Fuera |
| [FORM.018](phases/form/form.018-px-selectmenu.md) | PX-SelectMenu | Pendiente | ICON.035, FORM.007, OVER.005 | Fuera |
| [FORM.019](phases/form/form.019-px-slider.md) | PX-Slider | Pendiente | ICON.035 | Fuera |
| [FORM.020](phases/form/form.020-px-switch.md) | PX-Switch | Pendiente | ICON.035 | Fuera |
| [FORM.021](phases/form/form.021-px-textarea.md) | PX-Textarea | Pendiente | ICON.035 | Fuera |

## DATA

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [DATA.001](phases/data/data.001-px-accordion.md) | PX-Accordion | Pendiente | ICON.035 | Fuera |
| [DATA.002](phases/data/data.002-px-carousel.md) | PX-Carousel | Pendiente | ICON.035 | Fuera |
| [DATA.003](phases/data/data.003-px-chart.md) | PX-Chart | Pendiente | ICON.035, BASIC.012 | Fuera |
| [DATA.004](phases/data/data.004-px-empty.md) | PX-Empty | Pendiente | ICON.035 | Fuera |
| [DATA.005](phases/data/data.005-px-marquee.md) | PX-Marquee | Pendiente | ICON.035 | Fuera |
| [DATA.006](phases/data/data.006-px-scrollarea.md) | PX-ScrollArea | Pendiente | ICON.035 | Fuera |
| [DATA.007](phases/data/data.007-px-table.md) | PX-Table | En curso | ICON.035 | Fuera |
| [DATA.008](phases/data/data.008-px-timeline.md) | PX-Timeline | Pendiente | ICON.035 | Fuera |
| [DATA.009](phases/data/data.009-px-tree.md) | PX-Tree | Pendiente | ICON.035 | Fuera |
| [DATA.010](phases/data/data.010-px-user.md) | PX-User | Pendiente | ICON.035 | Fuera |

## NAV

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [NAV.001](phases/nav/nav.001-px-breadcrumb.md) | PX-Breadcrumb | Pendiente | ICON.035 | Fuera |
| [NAV.002](phases/nav/nav.002-px-commandpalette.md) | PX-CommandPalette | Pendiente | ICON.035 | Fuera |
| [NAV.003](phases/nav/nav.003-px-footercolumns.md) | PX-FooterColumns | Pendiente | ICON.035 | Fuera |
| [NAV.004](phases/nav/nav.004-px-link.md) | PX-Link | Pendiente | ICON.035 | Fuera |
| [NAV.005](phases/nav/nav.005-px-navigationmenu.md) | PX-NavigationMenu | Pendiente | ICON.035 | Fuera |
| [NAV.006](phases/nav/nav.006-px-pagination.md) | PX-Pagination | Pendiente | ICON.035 | Fuera |
| [NAV.007](phases/nav/nav.007-px-stepper.md) | PX-Stepper | Pendiente | ICON.035 | Fuera |
| [NAV.008](phases/nav/nav.008-px-tabs.md) | PX-Tabs | Pendiente | ICON.035 | Fuera |

## OVER

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [OVER.001](phases/over/over.001-px-contextmenu.md) | PX-ContextMenu | Pendiente | ICON.035 | Fuera |
| [OVER.002](phases/over/over.002-px-drawer.md) | PX-Drawer | Pendiente | ICON.035 | Fuera |
| [OVER.003](phases/over/over.003-px-dropdownmenu.md) | PX-DropdownMenu | Pendiente | ICON.035 | Fuera |
| [OVER.004](phases/over/over.004-px-modal.md) | PX-Modal | Pendiente | ICON.035 | Fuera |
| [OVER.005](phases/over/over.005-px-popover.md) | PX-Popover | Pendiente | ICON.035 | Fuera |
| [OVER.006](phases/over/over.006-px-slideover.md) | PX-Slideover | Pendiente | ICON.035 | Fuera |
| [OVER.007](phases/over/over.007-px-toast.md) | PX-Toast | Pendiente | ICON.035 | Fuera |
| [OVER.008](phases/over/over.008-px-tooltip.md) | PX-Tooltip | Pendiente | ICON.035 | Fuera |

## PAGE

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [PAGE.001](phases/page/page.001-px-authform.md) | PX-AuthForm | Pendiente | ICON.035 | Fuera |
| [PAGE.002](phases/page/page.002-px-blogpost.md) | PX-BlogPost | Pendiente | ICON.035 | Fuera |
| [PAGE.003](phases/page/page.003-px-blogposts.md) | PX-BlogPosts | Pendiente | ICON.035 | Fuera |
| [PAGE.004](phases/page/page.004-px-changelogversion.md) | PX-ChangelogVersion | Pendiente | ICON.035 | Fuera |
| [PAGE.005](phases/page/page.005-px-changelogversions.md) | PX-ChangelogVersions | Pendiente | ICON.035 | Fuera |
| [PAGE.006](phases/page/page.006-px-page.md) | PX-Page | Pendiente | ICON.035 | Fuera |
| [PAGE.007](phases/page/page.007-px-pageanchors.md) | PX-PageAnchors | Pendiente | ICON.035 | Fuera |
| [PAGE.008](phases/page/page.008-px-pageaside.md) | PX-PageAside | Pendiente | ICON.035 | Fuera |
| [PAGE.009](phases/page/page.009-px-pagebody.md) | PX-PageBody | Pendiente | ICON.035 | Fuera |
| [PAGE.010](phases/page/page.010-px-pagecard.md) | PX-PageCard | Pendiente | ICON.035 | Fuera |
| [PAGE.011](phases/page/page.011-px-pagecolumns.md) | PX-PageColumns | Pendiente | ICON.035 | Fuera |
| [PAGE.012](phases/page/page.012-px-pagecta.md) | PX-PageCTA | Pendiente | ICON.035 | Fuera |
| [PAGE.013](phases/page/page.013-px-pagefeature.md) | PX-PageFeature | Pendiente | ICON.035 | Fuera |
| [PAGE.014](phases/page/page.014-px-pagegrid.md) | PX-PageGrid | Pendiente | ICON.035 | Fuera |
| [PAGE.015](phases/page/page.015-px-pageheader.md) | PX-PageHeader | Pendiente | ICON.035 | Fuera |
| [PAGE.016](phases/page/page.016-px-pagehero.md) | PX-PageHero | Pendiente | ICON.035 | Fuera |
| [PAGE.017](phases/page/page.017-px-pagelinks.md) | PX-PageLinks | Pendiente | ICON.035 | Fuera |
| [PAGE.018](phases/page/page.018-px-pagelist.md) | PX-PageList | Pendiente | ICON.035 | Fuera |
| [PAGE.019](phases/page/page.019-px-pagelogos.md) | PX-PageLogos | Pendiente | ICON.035 | Fuera |
| [PAGE.020](phases/page/page.020-px-pagesection.md) | PX-PageSection | Pendiente | ICON.035 | Fuera |
| [PAGE.021](phases/page/page.021-px-pricingplan.md) | PX-PricingPlan | Pendiente | ICON.035 | Fuera |
| [PAGE.022](phases/page/page.022-px-pricingplans.md) | PX-PricingPlans | Pendiente | ICON.035 | Fuera |
| [PAGE.023](phases/page/page.023-px-pricingtable.md) | PX-PricingTable | Pendiente | ICON.035 | Fuera |

## DASH

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [DASH.001](phases/dash/dash.001-px-dashboardgroup.md) | PX-DashboardGroup | Pendiente | ICON.035 | Fuera |
| [DASH.002](phases/dash/dash.002-px-dashboardnavbar.md) | PX-DashboardNavbar | Pendiente | ICON.035 | Fuera |
| [DASH.003](phases/dash/dash.003-px-dashboardpanel.md) | PX-DashboardPanel | Pendiente | ICON.035, DASH.001 | Fuera |
| [DASH.004](phases/dash/dash.004-px-dashboardresizehandle.md) | PX-DashboardResizeHandle | Pendiente | ICON.035 | Fuera |
| [DASH.005](phases/dash/dash.005-px-dashboardsearch.md) | PX-DashboardSearch | Pendiente | ICON.035 | Fuera |
| [DASH.006](phases/dash/dash.006-px-dashboardsearchbutton.md) | PX-DashboardSearchButton | Pendiente | ICON.035 | Fuera |
| [DASH.007](phases/dash/dash.007-px-dashboardsidebar.md) | PX-DashboardSidebar | Pendiente | ICON.035 | Fuera |
| [DASH.008](phases/dash/dash.008-px-dashboardsidebarcollapse.md) | PX-DashboardSidebarCollapse | Pendiente | ICON.035 | Fuera |
| [DASH.009](phases/dash/dash.009-px-dashboardsidebartoggle.md) | PX-DashboardSidebarToggle | Pendiente | ICON.035 | Fuera |
| [DASH.010](phases/dash/dash.010-px-dashboardtoolbar.md) | PX-DashboardToolbar | Pendiente | ICON.035 | Fuera |

## CHAT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [CHAT.001](phases/chat/chat.001-px-chatattachment.md) | PX-ChatAttachment | Pendiente | ICON.035 | Fuera |
| [CHAT.002](phases/chat/chat.002-px-chatmessage.md) | PX-ChatMessage | Pendiente | ICON.035 | Fuera |
| [CHAT.003](phases/chat/chat.003-px-chatmessages.md) | PX-ChatMessages | Pendiente | ICON.035, CHAT.002 | Fuera |
| [CHAT.004](phases/chat/chat.004-px-chatpalette.md) | PX-ChatPalette | Pendiente | ICON.035 | Fuera |
| [CHAT.005](phases/chat/chat.005-px-chatprompt.md) | PX-ChatPrompt | Pendiente | ICON.035 | Fuera |
| [CHAT.006](phases/chat/chat.006-px-chatpromptsubmit.md) | PX-ChatPromptSubmit | Pendiente | ICON.035 | Fuera |
| [CHAT.007](phases/chat/chat.007-px-chatreasoning.md) | PX-ChatReasoning | Pendiente | ICON.035 | Fuera |
| [CHAT.008](phases/chat/chat.008-px-chatshimmer.md) | PX-ChatShimmer | Pendiente | ICON.035 | Fuera |
| [CHAT.009](phases/chat/chat.009-px-chattool.md) | PX-ChatTool | Pendiente | ICON.035 | Fuera |

## EDIT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [EDIT.001](phases/edit/edit.001-px-editor.md) | PX-Editor | Pendiente | ICON.035 | Fuera |
| [EDIT.002](phases/edit/edit.002-px-editordraghandle.md) | PX-EditorDragHandle | Pendiente | ICON.035 | Fuera |
| [EDIT.003](phases/edit/edit.003-px-editoremojimenu.md) | PX-EditorEmojiMenu | Pendiente | ICON.035 | Fuera |
| [EDIT.004](phases/edit/edit.004-px-editormentionmenu.md) | PX-EditorMentionMenu | Pendiente | ICON.035 | Fuera |
| [EDIT.005](phases/edit/edit.005-px-editorsuggestionmenu.md) | PX-EditorSuggestionMenu | Pendiente | ICON.035 | Fuera |
| [EDIT.006](phases/edit/edit.006-px-editortoolbar.md) | PX-EditorToolbar | Pendiente | ICON.035 | Fuera |

## CONTENT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [CONTENT.001](phases/content/content.001-px-contentnavigation.md) | PX-ContentNavigation | Pendiente | ICON.035 | Fuera |
| [CONTENT.002](phases/content/content.002-px-contentsearch.md) | PX-ContentSearch | Pendiente | ICON.035 | Fuera |
| [CONTENT.003](phases/content/content.003-px-contentsearchbutton.md) | PX-ContentSearchButton | Pendiente | ICON.035 | Fuera |
| [CONTENT.004](phases/content/content.004-px-contentsurround.md) | PX-ContentSurround | Pendiente | ICON.035 | Fuera |
| [CONTENT.005](phases/content/content.005-px-contenttoc.md) | PX-ContentToc | Pendiente | ICON.035 | Fuera |
| [CONTENT.006](phases/content/content.006-px-colormodeavatar.md) | PX-ColorModeAvatar | Pendiente | ICON.035 | Fuera |
| [CONTENT.007](phases/content/content.007-px-colormodebutton.md) | PX-ColorModeButton | Pendiente | ICON.035 | Fuera |
| [CONTENT.008](phases/content/content.008-px-colormodeimage.md) | PX-ColorModeImage | Pendiente | ICON.035 | Fuera |
| [CONTENT.009](phases/content/content.009-px-colormodeselect.md) | PX-ColorModeSelect | Pendiente | ICON.035 | Fuera |
| [CONTENT.010](phases/content/content.010-px-colormodeswitch.md) | PX-ColorModeSwitch | Pendiente | ICON.035 | Fuera |
| [CONTENT.011](phases/content/content.011-px-localeselect.md) | PX-LocaleSelect | Pendiente | ICON.035 | Fuera |

## PRIME

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [PRIME.001](phases/prime/prime.001-px-autocomplete.md) | PX-AutoComplete | Pendiente | ICON.035 | Fuera |
| [PRIME.002](phases/prime/prime.002-px-cascadeselect.md) | PX-CascadeSelect | Pendiente | ICON.035 | Fuera |
| [PRIME.003](phases/prime/prime.003-px-datepicker.md) | PX-DatePicker | Pendiente | ICON.035 | Fuera |
| [PRIME.004](phases/prime/prime.004-px-floatlabel.md) | PX-FloatLabel | Pendiente | ICON.035 | Fuera |
| [PRIME.005](phases/prime/prime.005-px-iconfield.md) | PX-IconField | Pendiente | ICON.035 | Fuera |
| [PRIME.006](phases/prime/prime.006-px-iftalabel.md) | PX-IftaLabel | Pendiente | ICON.035 | Fuera |
| [PRIME.007](phases/prime/prime.007-px-inputcolor.md) | PX-InputColor | Pendiente | ICON.035 | Fuera |
| [PRIME.008](phases/prime/prime.008-px-inputgroup.md) | PX-InputGroup | Pendiente | ICON.035 | Fuera |
| [PRIME.009](phases/prime/prime.009-px-inputpassword.md) | PX-InputPassword | Pendiente | ICON.035 | Fuera |
| [PRIME.010](phases/prime/prime.010-px-keyfilter.md) | PX-KeyFilter | Pendiente | ICON.035 | Fuera |
| [PRIME.011](phases/prime/prime.011-px-knob.md) | PX-Knob | Pendiente | ICON.035 | Fuera |
| [PRIME.012](phases/prime/prime.012-px-label.md) | PX-Label | Pendiente | ICON.035 | Fuera |
| [PRIME.013](phases/prime/prime.013-px-mask.md) | PX-Mask | Pendiente | ICON.035 | Fuera |
| [PRIME.014](phases/prime/prime.014-px-radiobutton.md) | PX-RadioButton | Pendiente | ICON.035 | Fuera |
| [PRIME.015](phases/prime/prime.015-px-selectbutton.md) | PX-SelectButton | Pendiente | ICON.035 | Fuera |
| [PRIME.016](phases/prime/prime.016-px-togglebutton.md) | PX-ToggleButton | Pendiente | ICON.035 | Fuera |
| [PRIME.017](phases/prime/prime.017-px-treeselect.md) | PX-TreeSelect | Pendiente | ICON.035 | Fuera |
| [PRIME.018](phases/prime/prime.018-px-speeddial.md) | PX-SpeedDial | Pendiente | ICON.035 | Fuera |
| [PRIME.019](phases/prime/prime.019-px-splitbutton.md) | PX-SplitButton | Pendiente | ICON.035 | Fuera |
| [PRIME.020](phases/prime/prime.020-px-datatable.md) | PX-DataTable | Pendiente | ICON.035 | Fuera |
| [PRIME.021](phases/prime/prime.021-px-dataview.md) | PX-DataView | Pendiente | ICON.035 | Fuera |
| [PRIME.022](phases/prime/prime.022-px-orderlist.md) | PX-OrderList | Pendiente | ICON.035 | Fuera |
| [PRIME.023](phases/prime/prime.023-px-organizationchart.md) | PX-OrganizationChart | Pendiente | ICON.035 | Fuera |
| [PRIME.024](phases/prime/prime.024-px-picklist.md) | PX-PickList | Pendiente | ICON.035 | Fuera |
| [PRIME.025](phases/prime/prime.025-px-treetable.md) | PX-TreeTable | Pendiente | ICON.035, DATA.009, DATA.007 | Fuera |
| [PRIME.026](phases/prime/prime.026-px-virtualscroller.md) | PX-VirtualScroller | Pendiente | ICON.035 | Fuera |
| [PRIME.027](phases/prime/prime.027-px-deferredcontent.md) | PX-DeferredContent | Pendiente | ICON.035 | Fuera |
| [PRIME.028](phases/prime/prime.028-px-divider.md) | PX-Divider | Pendiente | ICON.035 | Fuera |
| [PRIME.029](phases/prime/prime.029-px-fieldset.md) | PX-Fieldset | Pendiente | ICON.035 | Fuera |
| [PRIME.030](phases/prime/prime.030-px-panel.md) | PX-Panel | Pendiente | ICON.035 | Fuera |
| [PRIME.031](phases/prime/prime.031-px-toolbar.md) | PX-Toolbar | Pendiente | ICON.035 | Fuera |
| [PRIME.032](phases/prime/prime.032-px-confirmdialog.md) | PX-ConfirmDialog | Pendiente | ICON.035 | Fuera |
| [PRIME.033](phases/prime/prime.033-px-confirmpopup.md) | PX-ConfirmPopup | Pendiente | ICON.035 | Fuera |
| [PRIME.034](phases/prime/prime.034-px-dialog.md) | PX-Dialog | En curso | ICON.035 | Fuera |
| [PRIME.035](phases/prime/prime.035-px-dynamicdialog.md) | PX-DynamicDialog | Pendiente | ICON.035 | Fuera |
| [PRIME.036](phases/prime/prime.036-px-dock.md) | PX-Dock | Pendiente | ICON.035 | Fuera |
| [PRIME.037](phases/prime/prime.037-px-megamenu.md) | PX-MegaMenu | Pendiente | ICON.035 | Fuera |
| [PRIME.038](phases/prime/prime.038-px-menu.md) | PX-Menu | Pendiente | ICON.035 | Fuera |
| [PRIME.039](phases/prime/prime.039-px-menubar.md) | PX-Menubar | Pendiente | ICON.035 | Fuera |
| [PRIME.040](phases/prime/prime.040-px-tieredmenu.md) | PX-TieredMenu | Pendiente | ICON.035 | Fuera |
| [PRIME.041](phases/prime/prime.041-px-message.md) | PX-Message | Pendiente | ICON.035 | Fuera |
| [PRIME.042](phases/prime/prime.042-px-compare.md) | PX-Compare | Pendiente | ICON.035 | Fuera |
| [PRIME.043](phases/prime/prime.043-px-gallery.md) | PX-Gallery | Pendiente | ICON.035 | Fuera |
| [PRIME.044](phases/prime/prime.044-px-animateonscroll.md) | PX-AnimateOnScroll | Pendiente | ICON.035 | Fuera |
| [PRIME.045](phases/prime/prime.045-px-blockui.md) | PX-BlockUI | Pendiente | ICON.035 | Fuera |
| [PRIME.046](phases/prime/prime.046-px-fluid.md) | PX-Fluid | Pendiente | ICON.035 | Fuera |
| [PRIME.047](phases/prime/prime.047-px-focustrap.md) | PX-FocusTrap | Pendiente | ICON.035 | Fuera |
| [PRIME.048](phases/prime/prime.048-px-inplace.md) | PX-Inplace | Pendiente | ICON.035 | Fuera |
| [PRIME.049](phases/prime/prime.049-px-metergroup.md) | PX-MeterGroup | Pendiente | ICON.035 | Fuera |
| [PRIME.050](phases/prime/prime.050-px-progressbar.md) | PX-ProgressBar | Pendiente | ICON.035 | Fuera |
| [PRIME.051](phases/prime/prime.051-px-progressspinner.md) | PX-ProgressSpinner | Pendiente | ICON.035 | Fuera |
| [PRIME.052](phases/prime/prime.052-px-ripple.md) | PX-Ripple | Pendiente | ICON.035 | Fuera |
| [PRIME.053](phases/prime/prime.053-px-scrolltop.md) | PX-ScrollTop | Pendiente | ICON.035 | Fuera |
| [PRIME.054](phases/prime/prime.054-px-styleclass.md) | PX-StyleClass | Pendiente | ICON.035 | Fuera |
| [PRIME.055](phases/prime/prime.055-px-tag.md) | PX-Tag | Pendiente | ICON.035 | Fuera |
| [PRIME.056](phases/prime/prime.056-px-terminal.md) | PX-Terminal | Pendiente | ICON.035 | Fuera |
| [PRIME.057](phases/prime/prime.057-px-inputmask.md) | PX-InputMask | Pendiente | ICON.035 | Fuera |
| [PRIME.058](phases/prime/prime.058-px-password.md) | PX-Password | Pendiente | ICON.035 | Fuera |
| [PRIME.059](phases/prime/prime.059-px-multiselect.md) | PX-MultiSelect | Pendiente | ICON.035 | Fuera |
| [PRIME.060](phases/prime/prime.060-px-paginator.md) | PX-Paginator | Pendiente | ICON.035 | Fuera |
| [PRIME.061](phases/prime/prime.061-px-column.md) | PX-Column | Pendiente | ICON.035 | Fuera |
| [PRIME.062](phases/prime/prime.062-px-columngroup.md) | PX-ColumnGroup | Pendiente | ICON.035 | Fuera |
| [PRIME.063](phases/prime/prime.063-px-row.md) | PX-Row | Pendiente | ICON.035 | Fuera |
| [PRIME.064](phases/prime/prime.064-px-panelmenu.md) | PX-PanelMenu | Pendiente | ICON.035 | Fuera |
| [PRIME.065](phases/prime/prime.065-px-scrollpanel.md) | PX-ScrollPanel | Pendiente | ICON.035 | Fuera |
| [PRIME.066](phases/prime/prime.066-px-galleria.md) | PX-Galleria | Pendiente | ICON.035 | Fuera |
| [PRIME.067](phases/prime/prime.067-px-imagecompare.md) | PX-ImageCompare | Pendiente | ICON.035 | Fuera |
| [PRIME.068](phases/prime/prime.068-px-image.md) | PX-Image | Pendiente | ICON.035 | Fuera |

## ENT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [ENT.001](phases/ent/ent.001-px-datagrid.md) | PX-DataGrid | Pendiente | ICON.035, DATA.007, PRIME.020 | Fuera |
| [ENT.002](phases/ent/ent.002-px-pivottable.md) | PX-PivotTable | Pendiente | ICON.035, ENT.001 | Fuera |
| [ENT.003](phases/ent/ent.003-px-spreadsheet.md) | PX-Spreadsheet | Pendiente | ICON.035, ENT.001 | Fuera |
| [ENT.004](phases/ent/ent.004-px-scheduler.md) | PX-Scheduler | Pendiente | ICON.035, BASIC.007 | Fuera |
| [ENT.005](phases/ent/ent.005-px-gantt.md) | PX-Gantt | Pendiente | ICON.035, BASIC.007 | Fuera |
| [ENT.006](phases/ent/ent.006-px-kanban.md) | PX-Kanban | Pendiente | ICON.035, ENT.007 | Fuera |
| [ENT.007](phases/ent/ent.007-px-taskboard.md) | PX-TaskBoard | Pendiente | ICON.035, BASIC.008 | Fuera |
| [ENT.008](phases/ent/ent.008-px-diagram.md) | PX-Diagram | Pendiente | ICON.035 | Fuera |
| [ENT.009](phases/ent/ent.009-px-flowchart.md) | PX-FlowChart | Pendiente | ICON.035 | Fuera |
| [ENT.010](phases/ent/ent.010-px-mindmap.md) | PX-MindMap | Pendiente | ICON.035 | Fuera |
| [ENT.011](phases/ent/ent.011-px-pdfviewer.md) | PX-PdfViewer | Pendiente | ICON.035 | Fuera |
| [ENT.012](phases/ent/ent.012-px-pdfeditor.md) | PX-PdfEditor | Pendiente | ICON.035, ENT.011 | Fuera |
| [ENT.013](phases/ent/ent.013-px-pdfgenerator.md) | PX-PdfGenerator | Pendiente | ICON.035 | Fuera |
| [ENT.014](phases/ent/ent.014-px-richtexteditor.md) | PX-RichTextEditor | Pendiente | ICON.035, EDIT.001 | Fuera |
| [ENT.015](phases/ent/ent.015-px-markdowneditor.md) | PX-MarkdownEditor | Pendiente | ICON.035 | Fuera |
| [ENT.016](phases/ent/ent.016-px-codeeditor.md) | PX-CodeEditor | Pendiente | ICON.035 | Fuera |
| [ENT.017](phases/ent/ent.017-px-filemanager.md) | PX-FileManager | Pendiente | ICON.035 | Fuera |
| [ENT.018](phases/ent/ent.018-px-imageeditor.md) | PX-ImageEditor | Pendiente | ICON.035 | Fuera |
| [ENT.019](phases/ent/ent.019-px-imagecropper.md) | PX-ImageCropper | Pendiente | ICON.035 | Fuera |
| [ENT.020](phases/ent/ent.020-px-videoplayer.md) | PX-VideoPlayer | Pendiente | ICON.035 | Fuera |
| [ENT.021](phases/ent/ent.021-px-audioplayer.md) | PX-AudioPlayer | Pendiente | ICON.035 | Fuera |
| [ENT.022](phases/ent/ent.022-px-signaturepad.md) | PX-SignaturePad | Pendiente | ICON.035 | Fuera |
| [ENT.023](phases/ent/ent.023-px-qrgenerator.md) | PX-QrGenerator | Pendiente | ICON.035 | Fuera |
| [ENT.024](phases/ent/ent.024-px-qrscanner.md) | PX-QrScanner | Pendiente | ICON.035 | Fuera |
| [ENT.025](phases/ent/ent.025-px-barcodegenerator.md) | PX-BarcodeGenerator | Pendiente | ICON.035 | Fuera |
| [ENT.026](phases/ent/ent.026-px-barcodescanner.md) | PX-BarcodeScanner | Pendiente | ICON.035 | Fuera |
| [ENT.027](phases/ent/ent.027-px-filterbuilder.md) | PX-FilterBuilder | Pendiente | ICON.035, FORM.007, FORM.017 | Fuera |
| [ENT.028](phases/ent/ent.028-px-querybuilder.md) | PX-QueryBuilder | Pendiente | ICON.035, ENT.027 | Fuera |
| [ENT.029](phases/ent/ent.029-px-formbuilder.md) | PX-FormBuilder | Pendiente | ICON.035 | Fuera |
| [ENT.030](phases/ent/ent.030-px-dashboardbuilder.md) | PX-DashboardBuilder | Pendiente | ICON.035, DASH.001 | Fuera |
| [ENT.031](phases/ent/ent.031-px-reportdesigner.md) | PX-ReportDesigner | Pendiente | ICON.035, ENT.032 | Fuera |
| [ENT.032](phases/ent/ent.032-px-reportviewer.md) | PX-ReportViewer | Pendiente | ICON.035 | Fuera |
| [ENT.033](phases/ent/ent.033-px-workflowdesigner.md) | PX-WorkflowDesigner | Pendiente | ICON.035 | Fuera |
| [ENT.034](phases/ent/ent.034-px-maps.md) | PX-Maps | Pendiente | ICON.035 | Fuera |
| [ENT.035](phases/ent/ent.035-px-jsonviewer.md) | PX-JsonViewer | Pendiente | ICON.035 | Fuera |
| [ENT.036](phases/ent/ent.036-px-jsoneditor.md) | PX-JsonEditor | Pendiente | ICON.035 | Fuera |
| [ENT.037](phases/ent/ent.037-px-diffviewer.md) | PX-DiffViewer | Pendiente | ICON.035 | Fuera |
| [ENT.038](phases/ent/ent.038-px-emaileditor.md) | PX-EmailEditor | Pendiente | ICON.035 | Fuera |
| [ENT.039](phases/ent/ent.039-px-documenteditor.md) | PX-DocumentEditor | Pendiente | ICON.035 | Fuera |
| [ENT.040](phases/ent/ent.040-px-notificationcenter.md) | PX-NotificationCenter | Pendiente | ICON.035 | Fuera |
| [ENT.041](phases/ent/ent.041-px-propertygrid.md) | PX-PropertyGrid | Pendiente | ICON.035 | Fuera |
| [ENT.042](phases/ent/ent.042-px-docklayout.md) | PX-DockLayout | Pendiente | ICON.035 | Fuera |
| [ENT.043](phases/ent/ent.043-px-infinitecanvas.md) | PX-InfiniteCanvas | Pendiente | ICON.035 | Fuera |

## ICOMP

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [ICOMP.001](phases/icomp/icomp.001-px-iconbutton.md) | PX-IconButton | Pendiente | ICON.035, BASIC.012, BASIC.006 | Fuera |
| [ICOMP.002](phases/icomp/icomp.002-px-iconpicker.md) | PX-IconPicker | Pendiente | ICON.035, BASIC.012, FORM.007 | Fuera |
| [ICOMP.003](phases/icomp/icomp.003-px-iconselector.md) | PX-IconSelector | Pendiente | ICON.035 | Fuera |
| [ICOMP.004](phases/icomp/icomp.004-px-icongallery.md) | PX-IconGallery | Pendiente | ICON.035 | Fuera |
| [ICOMP.005](phases/icomp/icomp.005-px-iconpreview.md) | PX-IconPreview | Pendiente | ICON.035 | Fuera |
| [ICOMP.006](phases/icomp/icomp.006-px-icongroup.md) | PX-IconGroup | Pendiente | ICON.035 | Fuera |
| [ICOMP.007](phases/icomp/icomp.007-px-iconstack.md) | PX-IconStack | Pendiente | ICON.035 | Fuera |
| [ICOMP.008](phases/icomp/icomp.008-px-iconbadge.md) | PX-IconBadge | Pendiente | ICON.035 | Fuera |
| [ICOMP.009](phases/icomp/icomp.009-px-icontoggle.md) | PX-IconToggle | Pendiente | ICON.035 | Fuera |
| [ICOMP.010](phases/icomp/icomp.010-px-animatedicon.md) | PX-AnimatedIcon | Pendiente | ICON.035 | Fuera |
| [ICOMP.011](phases/icomp/icomp.011-px-brandicon.md) | PX-BrandIcon | Pendiente | ICON.035 | Fuera |
| [ICOMP.012](phases/icomp/icomp.012-px-flagicon.md) | PX-FlagIcon | Pendiente | ICON.035 | Fuera |
| [ICOMP.013](phases/icomp/icomp.013-px-fileicon.md) | PX-FileIcon | Pendiente | ICON.035 | Fuera |
| [ICOMP.014](phases/icomp/icomp.014-px-statusicon.md) | PX-StatusIcon | Pendiente | ICON.035 | Fuera |
| [ICOMP.015](phases/icomp/icomp.015-px-socialicon.md) | PX-SocialIcon | Pendiente | ICON.035 | Fuera |

## CHART

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [CHART.001](phases/chart/chart.001-px-linechart.md) | PX-LineChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.002](phases/chart/chart.002-px-barchart.md) | PX-BarChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.003](phases/chart/chart.003-px-areachart.md) | PX-AreaChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.004](phases/chart/chart.004-px-piechart.md) | PX-PieChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.005](phases/chart/chart.005-px-donutchart.md) | PX-DonutChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.006](phases/chart/chart.006-px-radarchart.md) | PX-RadarChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.007](phases/chart/chart.007-px-scatterchart.md) | PX-ScatterChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.008](phases/chart/chart.008-px-heatmap.md) | PX-Heatmap | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.009](phases/chart/chart.009-px-treemap.md) | PX-TreeMap | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.010](phases/chart/chart.010-px-sankeychart.md) | PX-SankeyChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.011](phases/chart/chart.011-px-gaugechart.md) | PX-GaugeChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.012](phases/chart/chart.012-px-funnelchart.md) | PX-FunnelChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.013](phases/chart/chart.013-px-candlestickchart.md) | PX-CandlestickChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.014](phases/chart/chart.014-px-boxplot.md) | PX-BoxPlot | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.015](phases/chart/chart.015-px-waterfallchart.md) | PX-WaterfallChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.016](phases/chart/chart.016-px-graphchart.md) | PX-GraphChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.017](phases/chart/chart.017-px-geochart.md) | PX-GeoChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.018](phases/chart/chart.018-px-calendarchart.md) | PX-CalendarChart | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.019](phases/chart/chart.019-px-sparkline.md) | PX-Sparkline | Pendiente | ICON.035, DATA.003 | Fuera |
| [CHART.020](phases/chart/chart.020-px-kpicard.md) | PX-KpiCard | Pendiente | ICON.035, DATA.003 | Fuera |

## LATAM

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [LATAM.001](phases/latam/latam.001-px-dniinput.md) | PX-DniInput | Pendiente | ICON.035 | Fuera |
| [LATAM.002](phases/latam/latam.002-px-rucinput.md) | PX-RucInput | Pendiente | ICON.035 | Fuera |
| [LATAM.003](phases/latam/latam.003-px-ceinput.md) | PX-CeInput | Pendiente | ICON.035 | Fuera |
| [LATAM.004](phases/latam/latam.004-px-pasaporteinput.md) | PX-PasaporteInput | Pendiente | ICON.035 | Fuera |
| [LATAM.005](phases/latam/latam.005-px-ubigeoselect.md) | PX-UbigeoSelect | Pendiente | ICON.035 | Fuera |
| [LATAM.006](phases/latam/latam.006-px-currencyinput.md) | PX-CurrencyInput | Pendiente | ICON.035 | Fuera |
| [LATAM.007](phases/latam/latam.007-px-percentageinput.md) | PX-PercentageInput | Pendiente | ICON.035 | Fuera |
| [LATAM.008](phases/latam/latam.008-px-decimalinput.md) | PX-DecimalInput | Pendiente | ICON.035 | Fuera |
| [LATAM.009](phases/latam/latam.009-px-phoneinput.md) | PX-PhoneInput | Pendiente | ICON.035 | Fuera |
| [LATAM.010](phases/latam/latam.010-px-addressinput.md) | PX-AddressInput | Pendiente | ICON.035 | Fuera |
| [LATAM.011](phases/latam/latam.011-px-documenttype.md) | PX-DocumentType | Pendiente | ICON.035 | Fuera |
| [LATAM.012](phases/latam/latam.012-px-taxinput.md) | PX-TaxInput | Pendiente | ICON.035 | Fuera |
| [LATAM.013](phases/latam/latam.013-px-invoiceviewer.md) | PX-InvoiceViewer | Pendiente | ICON.035 | Fuera |
| [LATAM.014](phases/latam/latam.014-px-receiptviewer.md) | PX-ReceiptViewer | Pendiente | ICON.035 | Fuera |
| [LATAM.015](phases/latam/latam.015-px-paymentmethod.md) | PX-PaymentMethod | Pendiente | ICON.035 | Fuera |
| [LATAM.016](phases/latam/latam.016-px-bankselector.md) | PX-BankSelector | Pendiente | ICON.035 | Fuera |
| [LATAM.017](phases/latam/latam.017-px-countryselect.md) | PX-CountrySelect | Pendiente | ICON.035 | Fuera |
| [LATAM.018](phases/latam/latam.018-px-departmentselect.md) | PX-DepartmentSelect | Pendiente | ICON.035 | Fuera |
| [LATAM.019](phases/latam/latam.019-px-provinceselect.md) | PX-ProvinceSelect | Pendiente | ICON.035 | Fuera |
| [LATAM.020](phases/latam/latam.020-px-districtselect.md) | PX-DistrictSelect | Pendiente | ICON.035 | Fuera |

## EXTRA

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [EXTRA.001](phases/extra/extra.001-px-permissionguard.md) | PX-PermissionGuard | Pendiente | ICON.035 | Fuera |
| [EXTRA.002](phases/extra/extra.002-px-roleselector.md) | PX-RoleSelector | Pendiente | ICON.035 | Fuera |
| [EXTRA.003](phases/extra/extra.003-px-auditlog.md) | PX-AuditLog | Pendiente | ICON.035 | Fuera |
| [EXTRA.004](phases/extra/extra.004-px-activityfeed.md) | PX-ActivityFeed | Pendiente | ICON.035 | Fuera |
| [EXTRA.005](phases/extra/extra.005-px-exportbutton.md) | PX-ExportButton | Pendiente | ICON.035 | Fuera |
| [EXTRA.006](phases/extra/extra.006-px-daterangepicker.md) | PX-DateRangePicker | Pendiente | ICON.035 | Fuera |
| [EXTRA.007](phases/extra/extra.007-px-businesshours.md) | PX-BusinessHours | Pendiente | ICON.035 | Fuera |
| [EXTRA.008](phases/extra/extra.008-px-barcodeinput.md) | PX-BarcodeInput | Pendiente | ICON.035 | Fuera |
| [EXTRA.009](phases/extra/extra.009-px-documentselect.md) | PX-DocumentSelect | Pendiente | ICON.035 | Fuera |
| [EXTRA.010](phases/extra/extra.010-px-documentinput.md) | PX-DocumentInput | Pendiente | ICON.035 | Fuera |

## SVC

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [SVC.001](phases/svc/svc.001-confirm-service.md) | Confirm service | Pendiente | ENG.020 | Fuera |
| [SVC.002](phases/svc/svc.002-dynamic-dialog-service.md) | Dynamic dialog service | Pendiente | SVC.001 | Fuera |
| [SVC.003](phases/svc/svc.003-toast-service.md) | Toast service | Pendiente | SVC.002 | Fuera |
| [SVC.004](phases/svc/svc.004-filter-service.md) | Filter service | Pendiente | SVC.003 | Fuera |
| [SVC.005](phases/svc/svc.005-permissions-visual-only.md) | Permissions visual only | Pendiente | SVC.004 | Fuera |
| [SVC.006](phases/svc/svc.006-directiva-tooltip.md) | Directiva tooltip | Pendiente | SVC.005 | Fuera |
| [SVC.007](phases/svc/svc.007-directiva-ripple.md) | Directiva ripple | Pendiente | SVC.006 | Fuera |
| [SVC.008](phases/svc/svc.008-directiva-focus-trap.md) | Directiva focus trap | Pendiente | SVC.007 | Fuera |
| [SVC.009](phases/svc/svc.009-directiva-outside-click.md) | Directiva outside click | Pendiente | SVC.008 | Fuera |
| [SVC.010](phases/svc/svc.010-directiva-loading.md) | Directiva loading | Pendiente | SVC.009 | Fuera |
| [SVC.011](phases/svc/svc.011-directiva-copy.md) | Directiva copy | Pendiente | SVC.010 | Fuera |
| [SVC.012](phases/svc/svc.012-directiva-hotkey.md) | Directiva hotkey | Pendiente | SVC.011 | Fuera |
| [SVC.013](phases/svc/svc.013-directiva-permission.md) | Directiva permission | Pendiente | SVC.012 | Fuera |

## THEME

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [THEME.001](phases/theme/theme.001-default.md) | Default | Pendiente | DS.032 | Fuera |
| [THEME.002](phases/theme/theme.002-modern.md) | Modern | Pendiente | THEME.001 | Fuera |
| [THEME.003](phases/theme/theme.003-enterprise.md) | Enterprise | Pendiente | THEME.002 | Fuera |
| [THEME.004](phases/theme/theme.004-compact.md) | Compact | Pendiente | THEME.003 | Fuera |
| [THEME.005](phases/theme/theme.005-minimal.md) | Minimal | Pendiente | THEME.004 | Fuera |
| [THEME.006](phases/theme/theme.006-material.md) | Material | Pendiente | THEME.005 | Fuera |
| [THEME.007](phases/theme/theme.007-fluent.md) | Fluent | Pendiente | THEME.006 | Fuera |
| [THEME.008](phases/theme/theme.008-finance.md) | Finance | Pendiente | THEME.007 | Fuera |
| [THEME.009](phases/theme/theme.009-ai.md) | AI | Pendiente | THEME.008 | Fuera |
| [THEME.010](phases/theme/theme.010-glass.md) | Glass | Pendiente | THEME.009 | Fuera |
| [THEME.011](phases/theme/theme.011-soft.md) | Soft | Pendiente | THEME.010 | Fuera |
| [THEME.012](phases/theme/theme.012-dark.md) | Dark | Pendiente | THEME.011 | Fuera |
| [THEME.013](phases/theme/theme.013-high-contrast.md) | High Contrast | Pendiente | THEME.012 | Fuera |
| [THEME.014](phases/theme/theme.014-monochrome.md) | Monochrome | Pendiente | THEME.013 | Fuera |
| [THEME.015](phases/theme/theme.015-neon.md) | Neon | Pendiente | THEME.014 | Fuera |
| [THEME.016](phases/theme/theme.016-corporate.md) | Corporate | Pendiente | THEME.015 | Fuera |
| [THEME.017](phases/theme/theme.017-education.md) | Education | Pendiente | THEME.016 | Fuera |
| [THEME.018](phases/theme/theme.018-healthcare.md) | Healthcare | Pendiente | THEME.017 | Fuera |
| [THEME.019](phases/theme/theme.019-ecommerce.md) | Ecommerce | Pendiente | THEME.018 | Fuera |
| [THEME.020](phases/theme/theme.020-pos.md) | POS | Pendiente | THEME.019 | Fuera |

## BLOCK

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [BLOCK.001](phases/block/block.001-authentication.md) | Authentication | Pendiente | ICON.035 | Fuera |
| [BLOCK.002](phases/block/block.002-dashboard.md) | Dashboard | Pendiente | BLOCK.001 | Fuera |
| [BLOCK.003](phases/block/block.003-navigation.md) | Navigation | Pendiente | BLOCK.002 | Fuera |
| [BLOCK.004](phases/block/block.004-sidebar.md) | Sidebar | Pendiente | BLOCK.003 | Fuera |
| [BLOCK.005](phases/block/block.005-header.md) | Header | Pendiente | BLOCK.004 | Fuera |
| [BLOCK.006](phases/block/block.006-footer.md) | Footer | Pendiente | BLOCK.005 | Fuera |
| [BLOCK.007](phases/block/block.007-hero.md) | Hero | Pendiente | BLOCK.006 | Fuera |
| [BLOCK.008](phases/block/block.008-features.md) | Features | Pendiente | BLOCK.007 | Fuera |
| [BLOCK.009](phases/block/block.009-pricing.md) | Pricing | Pendiente | BLOCK.008 | Fuera |
| [BLOCK.010](phases/block/block.010-testimonials.md) | Testimonials | Pendiente | BLOCK.009 | Fuera |
| [BLOCK.011](phases/block/block.011-statistics.md) | Statistics | Pendiente | BLOCK.010 | Fuera |
| [BLOCK.012](phases/block/block.012-cards.md) | Cards | Pendiente | BLOCK.011 | Fuera |
| [BLOCK.013](phases/block/block.013-forms.md) | Forms | Pendiente | BLOCK.012 | Fuera |
| [BLOCK.014](phases/block/block.014-tables.md) | Tables | Pendiente | BLOCK.013 | Fuera |
| [BLOCK.015](phases/block/block.015-ecommerce.md) | Ecommerce | Pendiente | BLOCK.014 | Fuera |
| [BLOCK.016](phases/block/block.016-checkout.md) | Checkout | Pendiente | BLOCK.015 | Fuera |
| [BLOCK.017](phases/block/block.017-profile.md) | Profile | Pendiente | BLOCK.016 | Fuera |
| [BLOCK.018](phases/block/block.018-settings.md) | Settings | Pendiente | BLOCK.017 | Fuera |
| [BLOCK.019](phases/block/block.019-notifications.md) | Notifications | Pendiente | BLOCK.018 | Fuera |
| [BLOCK.020](phases/block/block.020-ai-chat.md) | AI Chat | Pendiente | BLOCK.019 | Fuera |
| [BLOCK.021](phases/block/block.021-erp.md) | ERP | Pendiente | BLOCK.020 | Fuera |
| [BLOCK.022](phases/block/block.022-crm.md) | CRM | Pendiente | BLOCK.021 | Fuera |
| [BLOCK.023](phases/block/block.023-pos.md) | POS | Pendiente | BLOCK.022 | Fuera |
| [BLOCK.024](phases/block/block.024-finance.md) | Finance | Pendiente | BLOCK.023 | Fuera |
| [BLOCK.025](phases/block/block.025-inventory.md) | Inventory | Pendiente | BLOCK.024 | Fuera |
| [BLOCK.026](phases/block/block.026-hrm.md) | HRM | Pendiente | BLOCK.025 | Fuera |
| [BLOCK.027](phases/block/block.027-project-management.md) | Project Management | Pendiente | BLOCK.026 | Fuera |
| [BLOCK.028](phases/block/block.028-error-pages.md) | Error Pages | Pendiente | BLOCK.027 | Fuera |
| [BLOCK.029](phases/block/block.029-empty-states.md) | Empty States | Pendiente | BLOCK.028 | Fuera |
| [BLOCK.030](phases/block/block.030-loading-states.md) | Loading States | Pendiente | BLOCK.029 | Fuera |

## TPL

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [TPL.001](phases/tpl/tpl.001-starter.md) | Starter | Pendiente | BLOCK.030 | Fuera |
| [TPL.002](phases/tpl/tpl.002-admin.md) | Admin | Pendiente | TPL.001 | Fuera |
| [TPL.003](phases/tpl/tpl.003-dashboard.md) | Dashboard | Pendiente | TPL.002 | Fuera |
| [TPL.004](phases/tpl/tpl.004-enterprise.md) | Enterprise | Pendiente | TPL.003 | Fuera |
| [TPL.005](phases/tpl/tpl.005-erp.md) | ERP | Pendiente | TPL.004 | Fuera |
| [TPL.006](phases/tpl/tpl.006-crm.md) | CRM | Pendiente | TPL.005 | Fuera |
| [TPL.007](phases/tpl/tpl.007-pos.md) | POS | Pendiente | TPL.006 | Fuera |
| [TPL.008](phases/tpl/tpl.008-inventory.md) | Inventory | Pendiente | TPL.007 | Fuera |
| [TPL.009](phases/tpl/tpl.009-billing.md) | Billing | Pendiente | TPL.008 | Fuera |
| [TPL.010](phases/tpl/tpl.010-accounting.md) | Accounting | Pendiente | TPL.009 | Fuera |
| [TPL.011](phases/tpl/tpl.011-finance.md) | Finance | Pendiente | TPL.010 | Fuera |
| [TPL.012](phases/tpl/tpl.012-hrm.md) | HRM | Pendiente | TPL.011 | Fuera |
| [TPL.013](phases/tpl/tpl.013-ecommerce.md) | Ecommerce | Pendiente | TPL.012 | Fuera |
| [TPL.014](phases/tpl/tpl.014-saas.md) | SaaS | Pendiente | TPL.013 | Fuera |
| [TPL.015](phases/tpl/tpl.015-ai-chat.md) | AI Chat | Pendiente | TPL.014 | Fuera |
| [TPL.016](phases/tpl/tpl.016-ai-workspace.md) | AI Workspace | Pendiente | TPL.015 | Fuera |
| [TPL.017](phases/tpl/tpl.017-project.md) | Project | Pendiente | TPL.016 | Fuera |
| [TPL.018](phases/tpl/tpl.018-healthcare.md) | Healthcare | Pendiente | TPL.017 | Fuera |
| [TPL.019](phases/tpl/tpl.019-education.md) | Education | Pendiente | TPL.018 | Fuera |
| [TPL.020](phases/tpl/tpl.020-logistics.md) | Logistics | Pendiente | TPL.019 | Fuera |
| [TPL.021](phases/tpl/tpl.021-restaurant.md) | Restaurant | Pendiente | TPL.020 | Fuera |
| [TPL.022](phases/tpl/tpl.022-hotel.md) | Hotel | Pendiente | TPL.021 | Fuera |
| [TPL.023](phases/tpl/tpl.023-landing.md) | Landing | Pendiente | TPL.022 | Fuera |
| [TPL.024](phases/tpl/tpl.024-portfolio.md) | Portfolio | Pendiente | TPL.023 | Fuera |
| [TPL.025](phases/tpl/tpl.025-docs.md) | Docs | Pendiente | TPL.024 | Fuera |
| [TPL.026](phases/tpl/tpl.026-laravel.md) | Laravel | Pendiente | TPL.025 | Fuera |
| [TPL.027](phases/tpl/tpl.027-inertia.md) | Inertia | Pendiente | TPL.026 | Fuera |
| [TPL.028](phases/tpl/tpl.028-rest.md) | REST | Pendiente | TPL.027 | Fuera |
| [TPL.029](phases/tpl/tpl.029-changelog.md) | Changelog | Pendiente | TPL.028 | Fuera |
| [TPL.030](phases/tpl/tpl.030-editor.md) | Editor | Pendiente | TPL.029 | Fuera |

## LAR

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [LAR.001](phases/lar/lar.001-paquete-composer-y-adaptador-frontend.md) | Paquete Composer y adaptador frontend | Pendiente | ICON.035 | Fuera |
| [LAR.002](phases/lar/lar.002-laravel-starter.md) | Laravel Starter | Pendiente | LAR.001 | Fuera |
| [LAR.003](phases/lar/lar.003-inertia.md) | Inertia | Pendiente | LAR.002 | Fuera |
| [LAR.004](phases/lar/lar.004-rest.md) | REST | Pendiente | LAR.003 | Fuera |
| [LAR.005](phases/lar/lar.005-sanctum.md) | Sanctum | Pendiente | LAR.004 | Fuera |
| [LAR.006](phases/lar/lar.006-passport-opcional.md) | Passport opcional | Pendiente | LAR.005 | Fuera |
| [LAR.007](phases/lar/lar.007-reverb.md) | Reverb | Pendiente | LAR.006 | Fuera |
| [LAR.008](phases/lar/lar.008-echo.md) | Echo | Pendiente | LAR.007 | Fuera |
| [LAR.009](phases/lar/lar.009-scramble-y-openapi.md) | Scramble y OpenAPI | Pendiente | LAR.008 | Fuera |
| [LAR.010](phases/lar/lar.010-spatie-permission.md) | Spatie Permission | Pendiente | LAR.009 | Fuera |
| [LAR.011](phases/lar/lar.011-spatie-query-builder.md) | Spatie Query Builder | Pendiente | LAR.010 | Fuera |
| [LAR.012](phases/lar/lar.012-spatie-activitylog.md) | Spatie Activitylog | Pendiente | LAR.011 | Fuera |
| [LAR.013](phases/lar/lar.013-crud-generator.md) | CRUD generator | Pendiente | LAR.012 | Fuera |
| [LAR.014](phases/lar/lar.014-form-generator.md) | Form generator | Pendiente | LAR.013 | Fuera |
| [LAR.015](phases/lar/lar.015-table-generator.md) | Table generator | Pendiente | LAR.014 | Fuera |
| [LAR.016](phases/lar/lar.016-api-client-generator.md) | API client generator | Pendiente | LAR.015 | Fuera |
| [LAR.017](phases/lar/lar.017-errores-422.md) | Errores 422 | Pendiente | LAR.016 | Fuera |
| [LAR.018](phases/lar/lar.018-paginaci-n-remota.md) | Paginación remota | Pendiente | LAR.017 | Fuera |
| [LAR.019](phases/lar/lar.019-filtros-remotos.md) | Filtros remotos | Pendiente | LAR.018 | Fuera |
| [LAR.020](phases/lar/lar.020-mfa.md) | MFA | Pendiente | LAR.019 | Fuera |
| [LAR.021](phases/lar/lar.021-roles-ui.md) | Roles UI | Pendiente | LAR.020 | Fuera |
| [LAR.022](phases/lar/lar.022-multitenancy-opcional.md) | Multitenancy opcional | Pendiente | LAR.021 | Fuera |
| [LAR.023](phases/lar/lar.023-i18n.md) | i18n | Pendiente | LAR.022 | Fuera |

## TOOLS

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [TOOLS.001](phases/tools/tools.001-cli.md) | CLI | Pendiente | ICON.035 | Fuera |
| [TOOLS.002](phases/tools/tools.002-component-registry.md) | Component registry | Pendiente | TOOLS.001 | Fuera |
| [TOOLS.003](phases/tools/tools.003-block-registry.md) | Block registry | Pendiente | TOOLS.002 | Fuera |
| [TOOLS.004](phases/tools/tools.004-template-registry.md) | Template registry | Pendiente | TOOLS.003 | Fuera |
| [TOOLS.005](phases/tools/tools.005-theme-registry.md) | Theme registry | Pendiente | TOOLS.004 | Fuera |
| [TOOLS.006](phases/tools/tools.006-mcp-local.md) | MCP local | Pendiente | TOOLS.005 | Fuera |
| [TOOLS.007](phases/tools/tools.007-mcp-remoto-opt-in.md) | MCP remoto opt-in | Pendiente | TOOLS.006 | Fuera |
| [TOOLS.008](phases/tools/tools.008-agent-skills.md) | Agent Skills | Pendiente | TOOLS.007 | Fuera |
| [TOOLS.009](phases/tools/tools.009-llms-txt.md) | llms.txt | Pendiente | TOOLS.008 | Fuera |
| [TOOLS.010](phases/tools/tools.010-llms-full-txt.md) | llms-full.txt | Pendiente | TOOLS.009 | Fuera |
| [TOOLS.011](phases/tools/tools.011-b-squeda-exacta.md) | Búsqueda exacta | Pendiente | TOOLS.010 | Fuera |
| [TOOLS.012](phases/tools/tools.012-b-squeda-sem-ntica.md) | Búsqueda semántica | Pendiente | TOOLS.011 | Fuera |
| [TOOLS.013](phases/tools/tools.013-theme-studio.md) | Theme Studio | Pendiente | TOOLS.012 | Fuera |
| [TOOLS.014](phases/tools/tools.014-figma-kit-original.md) | Figma kit original | Pendiente | TOOLS.013 | Fuera |
| [TOOLS.015](phases/tools/tools.015-penpot-kit-original.md) | Penpot kit original | Pendiente | TOOLS.014 | Fuera |
| [TOOLS.016](phases/tools/tools.016-block-builder.md) | Block Builder | Pendiente | TOOLS.015 | Fuera |
| [TOOLS.017](phases/tools/tools.017-form-builder.md) | Form Builder | Pendiente | TOOLS.016 | Fuera |
| [TOOLS.018](phases/tools/tools.018-dashboard-builder.md) | Dashboard Builder | Pendiente | TOOLS.017 | Fuera |
| [TOOLS.019](phases/tools/tools.019-inspector.md) | Inspector | Pendiente | TOOLS.018 | Fuera |
| [TOOLS.020](phases/tools/tools.020-migration-tool.md) | Migration tool | Pendiente | TOOLS.019 | Fuera |
| [TOOLS.021](phases/tools/tools.021-accessibility-checker.md) | Accessibility checker | Pendiente | TOOLS.020 | Fuera |
| [TOOLS.022](phases/tools/tools.022-playground.md) | Playground | Pendiente | TOOLS.021 | Fuera |
| [TOOLS.023](phases/tools/tools.023-documentaci-n-es.md) | Documentación ES | Pendiente | TOOLS.022 | Fuera |
| [TOOLS.024](phases/tools/tools.024-documentaci-n-en.md) | Documentación EN | Pendiente | TOOLS.023 | Fuera |

## REL

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [REL.001](phases/rel/rel.001-auditor-a-final-licencias.md) | Auditoría final licencias | Pendiente | TOOLS.024, EXTRA.010, THEME.020, TPL.030, LAR.023, SVC.013, LAY.001, LAY.002, LAY.003, LAY.004, LAY.005, LAY.006, LAY.007, LAY.008, LAY.009, BASIC.001, BASIC.002, BASIC.003, BASIC.004, BASIC.005, BASIC.006, BASIC.007, BASIC.008, BASIC.009, BASIC.010, BASIC.011, BASIC.012, BASIC.013, BASIC.014, BASIC.015, BASIC.016, BASIC.017, BASIC.018, BASIC.019, FORM.001, FORM.002, FORM.003, FORM.004, FORM.005, FORM.006, FORM.007, FORM.008, FORM.009, FORM.010, FORM.011, FORM.012, FORM.013, FORM.014, FORM.015, FORM.016, FORM.017, FORM.018, FORM.019, FORM.020, FORM.021, DATA.001, DATA.002, DATA.003, DATA.004, DATA.005, DATA.006, DATA.007, DATA.008, DATA.009, DATA.010, NAV.001, NAV.002, NAV.003, NAV.004, NAV.005, NAV.006, NAV.007, NAV.008, OVER.001, OVER.002, OVER.003, OVER.004, OVER.005, OVER.006, OVER.007, OVER.008, PAGE.001, PAGE.002, PAGE.003, PAGE.004, PAGE.005, PAGE.006, PAGE.007, PAGE.008, PAGE.009, PAGE.010, PAGE.011, PAGE.012, PAGE.013, PAGE.014, PAGE.015, PAGE.016, PAGE.017, PAGE.018, PAGE.019, PAGE.020, PAGE.021, PAGE.022, PAGE.023, DASH.001, DASH.002, DASH.003, DASH.004, DASH.005, DASH.006, DASH.007, DASH.008, DASH.009, DASH.010, CHAT.001, CHAT.002, CHAT.003, CHAT.004, CHAT.005, CHAT.006, CHAT.007, CHAT.008, CHAT.009, EDIT.001, EDIT.002, EDIT.003, EDIT.004, EDIT.005, EDIT.006, CONTENT.001, CONTENT.002, CONTENT.003, CONTENT.004, CONTENT.005, CONTENT.006, CONTENT.007, CONTENT.008, CONTENT.009, CONTENT.010, CONTENT.011, PRIME.001, PRIME.002, PRIME.003, PRIME.004, PRIME.005, PRIME.006, PRIME.007, PRIME.008, PRIME.009, PRIME.010, PRIME.011, PRIME.012, PRIME.013, PRIME.014, PRIME.015, PRIME.016, PRIME.017, PRIME.018, PRIME.019, PRIME.020, PRIME.021, PRIME.022, PRIME.023, PRIME.024, PRIME.025, PRIME.026, PRIME.027, PRIME.028, PRIME.029, PRIME.030, PRIME.031, PRIME.032, PRIME.033, PRIME.034, PRIME.035, PRIME.036, PRIME.037, PRIME.038, PRIME.039, PRIME.040, PRIME.041, PRIME.042, PRIME.043, PRIME.044, PRIME.045, PRIME.046, PRIME.047, PRIME.048, PRIME.049, PRIME.050, PRIME.051, PRIME.052, PRIME.053, PRIME.054, PRIME.055, PRIME.056, PRIME.057, PRIME.058, PRIME.059, PRIME.060, PRIME.061, PRIME.062, PRIME.063, PRIME.064, PRIME.065, PRIME.066, PRIME.067, PRIME.068, ENT.001, ENT.002, ENT.003, ENT.004, ENT.005, ENT.006, ENT.007, ENT.008, ENT.009, ENT.010, ENT.011, ENT.012, ENT.013, ENT.014, ENT.015, ENT.016, ENT.017, ENT.018, ENT.019, ENT.020, ENT.021, ENT.022, ENT.023, ENT.024, ENT.025, ENT.026, ENT.027, ENT.028, ENT.029, ENT.030, ENT.031, ENT.032, ENT.033, ENT.034, ENT.035, ENT.036, ENT.037, ENT.038, ENT.039, ENT.040, ENT.041, ENT.042, ENT.043, ICOMP.001, ICOMP.002, ICOMP.003, ICOMP.004, ICOMP.005, ICOMP.006, ICOMP.007, ICOMP.008, ICOMP.009, ICOMP.010, ICOMP.011, ICOMP.012, ICOMP.013, ICOMP.014, ICOMP.015, CHART.001, CHART.002, CHART.003, CHART.004, CHART.005, CHART.006, CHART.007, CHART.008, CHART.009, CHART.010, CHART.011, CHART.012, CHART.013, CHART.014, CHART.015, CHART.016, CHART.017, CHART.018, CHART.019, CHART.020, LATAM.001, LATAM.002, LATAM.003, LATAM.004, LATAM.005, LATAM.006, LATAM.007, LATAM.008, LATAM.009, LATAM.010, LATAM.011, LATAM.012, LATAM.013, LATAM.014, LATAM.015, LATAM.016, LATAM.017, LATAM.018, LATAM.019, LATAM.020, EXTRA.001, EXTRA.002, EXTRA.003, EXTRA.004, EXTRA.005, EXTRA.006, EXTRA.007, EXTRA.008, EXTRA.009 | Fuera |
| [REL.002](phases/rel/rel.002-paridad-inventario-upstream.md) | Paridad inventario upstream | Pendiente | REL.001 | Fuera |
| [REL.003](phases/rel/rel.003-regresi-n-visual.md) | Regresión visual | Pendiente | REL.002 | Fuera |
| [REL.004](phases/rel/rel.004-ssr-y-navegadores.md) | SSR y navegadores | Pendiente | REL.003 | Fuera |
| [REL.005](phases/rel/rel.005-rendimiento-y-bundle.md) | Rendimiento y bundle | Pendiente | REL.004 | Fuera |
| [REL.006](phases/rel/rel.006-accesibilidad-wcag-2-2-aa.md) | Accesibilidad WCAG 2.2 AA | Pendiente | REL.005 | Fuera |
| [REL.007](phases/rel/rel.007-seguridad-y-sbom.md) | Seguridad y SBOM | Pendiente | REL.006 | Fuera |
| [REL.008](phases/rel/rel.008-release-candidate.md) | Release candidate | Pendiente | REL.007 | Fuera |
| [REL.009](phases/rel/rel.009-publicaci-n-npm-manual-autorizada.md) | Publicación npm manual autorizada | Pendiente | REL.008 | Fuera |
| [REL.010](phases/rel/rel.010-lanzamiento-y-mantenimiento.md) | Lanzamiento y mantenimiento | Pendiente | REL.009 | Fuera |

## FUT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [FUT.001](phases/fut/fut.001-adr-react-y-next-js.md) | ADR React y Next.js | Pendiente | REL.010 | Fuera |
| [FUT.002](phases/fut/fut.002-port-react-por-componente-y-matriz-paridad.md) | Port React por componente y matriz paridad | Pendiente | FUT.001 | Fuera |
| [FUT.003](phases/fut/fut.003-adr-svelte-y-sveltekit.md) | ADR Svelte y SvelteKit | Pendiente | FUT.002 | Fuera |
| [FUT.004](phases/fut/fut.004-port-svelte-por-componente-y-matriz-paridad.md) | Port Svelte por componente y matriz paridad | Pendiente | FUT.003 | Fuera |
| [FUT.005](phases/fut/fut.005-evaluar-electron-tauri-capacitor-web-components.md) | Evaluar Electron Tauri Capacitor Web Components | Pendiente | FUT.004 | Fuera |

## MOT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MOT.001](phases/mot/mot.001.md) | Contrato y límites del monorepo | En curso | CFG.001 | CFG.001 |
| [MOT.002](phases/mot/mot.002.md) | Esquema y normalización | En curso | MOT.001, CFG.008 | MOT.001, CFG.008 |
| [MOT.003](phases/mot/mot.003.md) | Política de movimiento | En curso | MOT.002, DS.031 | MOT.002, DS.031 |
| [MOT.004](phases/mot/mot.004.md) | Controlador y ciclo de vida | En curso | MOT.002, HEAD.034 | MOT.002, HEAD.034 |
| [MOT.005](phases/mot/mot.005.md) | CSS y Web Animations API | En curso | MOT.003, MOT.004 | MOT.003, MOT.004 |
| [MOT.006](phases/mot/mot.006.md) | Enlace Vue y renderizado inicial | En curso | MOT.005, CFG.009, HEAD.004 | MOT.005, CFG.009, HEAD.004 |
| [MOT.007](phases/mot/mot.007.md) | Integración de los cuatro componentes | En curso | MOT.006, ANI.001, ANI.003, PRE.001 | MOT.006, ANI.001, ANI.003, PRE.001 |

## PHY

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [PHY.001](phases/phy/phy.001.md) | Resorte determinista | Pendiente | MOT.004 | Fuera |
| [PHY.002](phases/phy/phy.002.md) | Interrupción y continuidad | Pendiente | PHY.001, MOT.005 | Fuera |

## TIM

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [TIM.001](phases/tim/tim.001.md) | Pistas y fotogramas clave | Pendiente | MOT.002, MOT.004 | Fuera |
| [TIM.002](phases/tim/tim.002.md) | Reloj y sincronización | Pendiente | TIM.001, MOT.005 | Fuera |
| [TIM.003](phases/tim/tim.003.md) | Timeline con física | Pendiente | TIM.002, PHY.002 | Fuera |

## PRE

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [PRE.001](phases/pre/pre.001.md) | Seis perfiles de movimiento | En curso | MOT.003 | MOT.003 |
| [PRE.002](phases/pre/pre.002.md) | Registro de presets y carga selectiva | Pendiente | PRE.001, MOT.005 | Fuera |
| [PRE.003](phases/pre/pre.003.md) | Temas y respuesta al dispositivo | Pendiente | PRE.002, DS.023 | Fuera |
| [PRE.004](phases/pre/pre.004.md) | Galería y playground | Pendiente | PRE.002, TOOLS.022, ANI.001, ANI.002, ANI.003, ANI.004, ANI.005, ANI.006, ANI.007, ANI.008, ANI.009, ANI.010, ANI.011, ANI.012, ANI.013, ANI.014, ANI.015, ANI.016, ANI.017, ANI.018, ANI.019, ANI.020, ANI.021, ANI.022, ANI.023, ANI.024, ANI.025, ANI.026, ANI.027, ANI.028, ANI.029, ANI.030 | Fuera |

## ANI

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [ANI.001](phases/ani/ani.001.md) | Fade | En curso | MOT.005 | MOT.005 |
| [ANI.002](phases/ani/ani.002.md) | Slide | Pendiente | PRE.002, HEAD.023 | Fuera |
| [ANI.003](phases/ani/ani.003.md) | Scale | En curso | MOT.005 | MOT.005 |
| [ANI.004](phases/ani/ani.004.md) | Zoom | Pendiente | PRE.002, HEAD.031 | Fuera |
| [ANI.005](phases/ani/ani.005.md) | Bounce | Pendiente | PRE.002 | Fuera |
| [ANI.006](phases/ani/ani.006.md) | Spring | Pendiente | PRE.002, PHY.002 | Fuera |
| [ANI.007](phases/ani/ani.007.md) | Ripple | Pendiente | PRE.002, HEAD.033 | Fuera |
| [ANI.008](phases/ani/ani.008.md) | Pulse | Pendiente | PRE.002 | Fuera |
| [ANI.009](phases/ani/ani.009.md) | Shake | Pendiente | PRE.002, HEAD.017 | Fuera |
| [ANI.010](phases/ani/ani.010.md) | Flip | Pendiente | PRE.002 | Fuera |
| [ANI.011](phases/ani/ani.011.md) | Rotate | Pendiente | PRE.002 | Fuera |
| [ANI.012](phases/ani/ani.012.md) | Blur | Pendiente | PRE.002 | Fuera |
| [ANI.013](phases/ani/ani.013.md) | Shimmer | Pendiente | PRE.002 | Fuera |
| [ANI.014](phases/ani/ani.014.md) | Stagger | Pendiente | PRE.002, TIM.002 | Fuera |
| [ANI.015](phases/ani/ani.015.md) | Collapse | Pendiente | PRE.002, HEAD.018, HEAD.026 | Fuera |
| [ANI.016](phases/ani/ani.016.md) | Morph | Pendiente | PRE.002 | Fuera |
| [ANI.017](phases/ani/ani.017.md) | Parallax | Pendiente | PRE.002, HEAD.027 | Fuera |
| [ANI.018](phases/ani/ani.018.md) | Scroll Reveal | Pendiente | PRE.002, HEAD.027 | Fuera |
| [ANI.019](phases/ani/ani.019.md) | Count Up | Pendiente | PRE.002 | Fuera |
| [ANI.020](phases/ani/ani.020.md) | Gradient Motion | Pendiente | PRE.002, DS.016 | Fuera |
| [ANI.021](phases/ani/ani.021.md) | Border Beam | Pendiente | PRE.002 | Fuera |
| [ANI.022](phases/ani/ani.022.md) | Magnetic | Pendiente | PRE.002, HEAD.033 | Fuera |
| [ANI.023](phases/ani/ani.023.md) | Tilt 3D | Pendiente | PRE.002, HEAD.033 | Fuera |
| [ANI.024](phases/ani/ani.024.md) | Confetti | Pendiente | PRE.002 | Fuera |
| [ANI.025](phases/ani/ani.025.md) | Page Transition | Pendiente | PRE.002, MOT.006 | Fuera |
| [ANI.026](phases/ani/ani.026.md) | Layout Transition | Pendiente | PRE.002, HEAD.026, MOT.006 | Fuera |
| [ANI.027](phases/ani/ani.027.md) | Animated Icons | Pendiente | PRE.002, ICON.033 | Fuera |
| [ANI.028](phases/ani/ani.028.md) | Typewriter | Pendiente | PRE.002 | Fuera |
| [ANI.029](phases/ani/ani.029.md) | Skeleton Wave | Pendiente | PRE.002, ANI.013, TIM.002 | Fuera |
| [ANI.030](phases/ani/ani.030.md) | Shared Element | Pendiente | PRE.002, ANI.025, ANI.026 | Fuera |

## MAD

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MAD.001](phases/mad/mad.001.md) | Contrato de adaptación | Pendiente | MOT.005, CFG.023 | Fuera |
| [MAD.002](phases/mad/mad.002.md) | Motion para Vue | Pendiente | MAD.001, MOT.006 | Fuera |
| [MAD.003](phases/mad/mad.003.md) | GSAP | Pendiente | MAD.001, TIM.002 | Fuera |
| [MAD.004](phases/mad/mad.004.md) | Anime.js | Pendiente | MAD.001, TIM.002 | Fuera |
| [MAD.005](phases/mad/mad.005.md) | Lottie | Pendiente | MAD.001 | Fuera |

## MST

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MST.001](phases/mst/mst.001.md) | Documento de proyecto | Pendiente | MOT.002, PRE.001 | Fuera |
| [MST.002](phases/mst/mst.002.md) | Lienzo y reproductor inicial | Pendiente | MST.001, ANI.001, ANI.003, MOT.006 | Fuera |
| [MST.003](phases/mst/mst.003.md) | Persistencia local y recuperación | Pendiente | MST.001, MEX.001 | Fuera |
| [MST.004](phases/mst/mst.004.md) | Historial y edición accesible | Pendiente | MST.002, HEAD.029 | Fuera |
| [MST.005](phases/mst/mst.005.md) | Timeline multicapa | Pendiente | MST.004, TIM.002 | Fuera |
| [MST.006](phases/mst/mst.006.md) | Curvas y física visual | Pendiente | MST.005, TIM.003 | Fuera |
| [MST.007](phases/mst/mst.007.md) | Transformaciones y efectos | Pendiente | MST.005, ANI.016, ANI.020, ANI.023 | Fuera |
| [MST.008](phases/mst/mst.008.md) | Vista adaptable y scroll | Pendiente | MST.002, PRE.003, ANI.017, ANI.018 | Fuera |
| [MST.009](phases/mst/mst.009.md) | Modos básico y avanzado | Pendiente | MST.003, MST.006, MST.007, MST.008, PRE.004 | Fuera |
| [MST.010](phases/mst/mst.010.md) | Studio web offline | Pendiente | MST.009, MEX.002, MEX.003, MEX.004 | Fuera |
| [MST.011](phases/mst/mst.011.md) | Editor embebido en Vue | Pendiente | MST.009, MEX.001 | Fuera |

## MEX

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MEX.001](phases/mex/mex.001.md) | Importación y exportación JSON | Pendiente | MST.001 | Fuera |
| [MEX.002](phases/mex/mex.002.md) | Generación Vue y TypeScript | Pendiente | MEX.001, MOT.006, MST.002 | Fuera |
| [MEX.003](phases/mex/mex.003.md) | Exportación CSS | Pendiente | MEX.001, MOT.005 | Fuera |
| [MEX.004](phases/mex/mex.004.md) | Exportación JavaScript | Pendiente | MEX.001, TIM.002 | Fuera |

## MCLI

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MCLI.001](phases/mcli/mcli.001.md) | Studio local desde CLI | Pendiente | TOOLS.001, MST.010 | Fuera |
| [MCLI.002](phases/mcli/mcli.002.md) | Validación y exportación por lotes | Pendiente | MCLI.001, MEX.002, MEX.003, MEX.004 | Fuera |

## MDT

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MDT.001](phases/mdt/mdt.001.md) | Medición en Studio | Pendiente | MST.005, MOT.004 | Fuera |
| [MDT.002](phases/mdt/mdt.002.md) | DevTools para aplicaciones Vue | Pendiente | MDT.001, TOOLS.019 | Fuera |

## MAI

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MAI.001](phases/mai/mai.001.md) | Propuestas editables y consentimiento | Pendiente | MEX.001, MST.009 | Fuera |
| [MAI.002](phases/mai/mai.002.md) | Proveedor local Ollama | Pendiente | MAI.001 | Fuera |
| [MAI.003](phases/mai/mai.003.md) | Proveedores externos opcionales | Pendiente | MAI.001 | Fuera |
| [MAI.004](phases/mai/mai.004.md) | Generar, ajustar y recomendar | Pendiente | MAI.001, MDT.001, MEX.002 | Fuera |

## MMCP

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MMCP.001](phases/mmcp/mmcp.001.md) | Herramientas MCP locales | Pendiente | TOOLS.006, MEX.001, PRE.004 | Fuera |
| [MMCP.002](phases/mmcp/mmcp.002.md) | Compatibilidad de clientes | Pendiente | MMCP.001, MAI.004 | Fuera |
| [MMCP.003](phases/mmcp/mmcp.003.md) | Conexión remota voluntaria | Pendiente | MMCP.001, TOOLS.007 | Fuera |

## MDESK

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MDESK.001](phases/mdesk/mdesk.001.md) | Viabilidad de Tauri | Pendiente | MST.010, CFG.004 | Fuera |
| [MDESK.002](phases/mdesk/mdesk.002.md) | Aplicación de escritorio | Pendiente | MDESK.001, MST.003 | Fuera |
| [MDESK.003](phases/mdesk/mdesk.003.md) | Validación por plataforma | Pendiente | MDESK.002 | Fuera |

## MQA

| ID | Fase | Estado | Requisitos generales | Requisitos del piloto |
|---|---|---|---|---|
| [MQA.001](phases/mqa/mqa.001.md) | Aceptación del núcleo Vue | En curso | MOT.007, CFG.017 | MOT.007, CFG.017 |
| [MQA.002](phases/mqa/mqa.002.md) | Matriz del catálogo | Pendiente | PRE.004, MQA.001 | Fuera |
| [MQA.003](phases/mqa/mqa.003.md) | Rendimiento y aislamiento | Pendiente | MQA.002, MDT.001, MST.011, CFG.023 | Fuera |
| [MQA.004](phases/mqa/mqa.004.md) | Entrega web y local | Pendiente | MQA.003, MCLI.001, MST.010, MEX.002 | Fuera |
| [MQA.005](phases/mqa/mqa.005.md) | Integraciones opcionales | Pendiente | MQA.004, MAD.002, MAD.003, MAD.004, MAD.005, MAI.002, MAI.003, MAI.004, MMCP.002, MMCP.003, MDT.002, MCLI.002 | Fuera |
| [MQA.006](phases/mqa/mqa.006.md) | Candidato de escritorio | Pendiente | MDESK.003, MQA.004 | Fuera |
