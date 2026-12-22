# ENG.014 — Pass through engine

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ENG.013

## Objetivo y alcance
Definir, implementar y verificar Pass through engine.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Pass through engine en ADR o manifiesto.
- [x] Implementar Pass through engine con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [x] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [x] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [x] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [x] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Antigravity / `8d85ba8`+`e666647`+`a967cdf` (`feat/utils`) / `packages/ui/src/utils/safe.ts`, `packages/ui/src/utils/passThroughEngine.ts`, `packages/ui/tests/utils-pass-through.test.ts` / `utils-pass-through.test.ts` (3/3, `@vitest-environment node`, incl. regresión `reservedMap` con slot `toString`), global `pnpm test` 407/407, `pkg:check` 18 entrypoints, `UI utils` `12 131 / 16 384 B` raw · `3 953 / 5 120 B` gzip, `check:secrets` 0/1020, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `e666647` / Fix Important en `a967cdf` (revisor automatizado `45c5bbeec4451d835ff5cd4dc002d9d2`); `parseStyle`, `onClick: undefined` y case-sensitivity en `mergePassThrough` diferidos como minors. `slm` no presente en Linux remoto / Siguiente fase: `ENG.015`.
