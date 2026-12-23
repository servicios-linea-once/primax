# ICON.001 — Contratos y arquitectura

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ENG.020

## Objetivo y alcance
Definir, implementar y verificar Contratos y arquitectura.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Contratos y arquitectura en ADR o manifiesto.
- [x] Implementar Contratos y arquitectura con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [x] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [x] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [x] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [x] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Antigravity / `2c65637`+`50ed0fa`+`001e6f2` (`feat/icons`) / `packages/ui/src/icons/contracts.ts`, `packages/ui/tests/icons-registry.test.ts` / `icons-registry.test.ts` (3/3, `@vitest-environment node`), global `pnpm test` 432/432, `pkg:check` 20 entrypoints, `UI icons` `13 908 / 16 384 B` raw · `3 699 / 5 120 B` gzip, `check:secrets` 0/1044, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `50ed0fa` / Cero deps externas; revisor automatizado `dad37fd609ccdadadbe42927340987c3` (guard no-string en `defaultCollection` diferido como minor). `slm` no presente en Linux remoto / Siguiente fase: `ICON.002`.
