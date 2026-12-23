# ENG.020 — Security utilities

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ENG.019

## Objetivo y alcance
Definir, implementar y verificar Security utilities.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Security utilities en ADR o manifiesto.
- [x] Implementar Security utilities con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [x] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [x] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [x] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [x] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Antigravity / `7bdd03b`+`447edc8`+`5b925f2` (`feat/runtime`) / `packages/ui/src/runtime/securityUtils.ts`, `packages/ui/src/runtime/index.ts`, `packages/ui/tests/runtime-security.test.ts` / `runtime-security.test.ts` (4/4, `@vitest-environment node`), global `pnpm test` 424/424, `pkg:check` 19 entrypoints, `UI runtime` `13 757 / 16 384 B` raw · `4 724 / 5 120 B` gzip, `check:secrets` 0/1033, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `447edc8` / Critical + Important corregidos en `5b925f2` (revisor automatizado `808470d041a88ad52f5da06c8309cffd`: bypasses `/\`, `\/` en `sanitizeUrl`, retorno `normalized`, y firma 1-arg de `stripUnsafeKeys`). `slm` no presente en Linux remoto / Siguiente fase: `ICON.001`.
