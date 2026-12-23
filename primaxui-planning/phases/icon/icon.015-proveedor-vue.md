# ICON.015 — Proveedor Vue

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ICON.014

## Objetivo y alcance
Definir, implementar y verificar Proveedor Vue.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Proveedor Vue en ADR o manifiesto.
- [x] Implementar Proveedor Vue con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [x] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [x] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [x] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [x] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Antigravity / `79b8b10`+`e49a9aa`+`581e095` (`feat/icons-providers`) / `packages/ui/src/icons/vueProvider.ts`, `packages/ui/src/icons/index.ts`, `packages/ui/tests/icons-providers.test.ts` / `icons-providers.test.ts` (3/3, `@vitest-environment node`), `@primaxui/ui/icons` (`37 003 / 40 960 B` raw · `10 191 / 12 288 B` gzip, `pkg:check` 20 entrypoints, `pnpm test` 453/453, `check:secrets` 1 064 / 0, Chromium 30/30, Firefox 26/26, WebKit 26/26, tarball OK en `e49a9aa`) / Riesgos: sin `slm` en VM; minors diferidos en `HANDOFF.md` / Siguiente: `ICON.016`.
