# ENG.004 — Variant engine

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ENG.003

## Objetivo y alcance
Definir, implementar y verificar Variant engine.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Variant engine en ADR o manifiesto.
- [ ] Implementar Variant engine con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/core · commits 185fd78, e6b81cc, eed0f37 · archivos: packages/ui/src/core/variantEngine.ts, packages/ui/tests/core-variants.test.ts, packages/ui/tests/core-ssr.test.ts · pruebas: 2/2 core-variants + 1/1 Node SSR + suite 366/366 + pkg:check 🟢 (16 entrypoints) + check:bundle UI core 12 608/16 384 B (gzip 4 018/5 120 B) + E2E Chromium 30/30, Firefox 26/26, WebKit 26/26 (tarball OK en e6b81cc) · revisión automatizada resuelta en eed0f37 (Object.create(null), Object.hasOwn y rechazo de expected null) · slm no presente en Linux remoto · siguiente: ENG.005 (mismo bloque; luego ENG.006–010).
