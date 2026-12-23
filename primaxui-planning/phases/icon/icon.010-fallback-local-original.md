# ICON.010 — Fallback local original

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ICON.009

## Objetivo y alcance
Definir, implementar y verificar Fallback local original.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Fallback local original en ADR o manifiesto.
- [x] Implementar Fallback local original con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [x] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [x] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [x] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [x] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Antigravity / `e43181c`+`3a298f7`+`b493898` (`feat/icons-runtime`) / `packages/ui/src/icons/fallback.ts`, `packages/ui/src/icons/index.ts`, `packages/ui/tests/icons-aliases-fallback.test.ts` / `icons-aliases-fallback.test.ts` (2/2) + `parseSvgNodes` audit (16/16), global `pnpm test` 441/441, `pkg:check` 20 entrypoints, `UI icons` `27 299 / 28 672 B` raw · `7 772 / 9 216 B` gzip, `check:secrets` 0/1054, Chromium `30/30`, Firefox `26/26`, WebKit `26/26`, tarball OK en `3a298f7` / 16 íconos SVG originales minimalistas `24×24`; revisor automatizado `3185c957668aef3ea52b2c40752ee065`. `slm` no presente en Linux remoto / Siguiente fase: `ICON.011`.
