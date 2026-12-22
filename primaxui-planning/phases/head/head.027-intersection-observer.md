# HEAD.027 — Intersection observer

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.026

## Objetivo y alcance
Definir, implementar y verificar Intersection observer.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Intersection observer en ADR o manifiesto.
- [ ] Implementar Intersection observer con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/events · commits 417cdca, f7a20d6, 5b3456b · archivos: packages/ui/src/events/intersectionObserver.ts, packages/ui/tests/events-intersection-observer.test.ts, packages/ui/tests/events-ssr.test.ts · pruebas: 6/6 events-intersection-observer + 3/3 Node SSR + suite 307/307 + pkg:check 🟢 (13 entrypoints) + check:bundle UI events 14 632/16 384 B (gzip 4 323/5 120 B) + E2E Chromium 30/30, Firefox 26/26, WebKit 26/26 (tarball OK en f7a20d6) · revisión automatizada resuelta en 5b3456b (DOMException SyntaxError, Set multi-target para batches parciales y onCleanup antes de observe()) · slm no presente en Linux remoto · siguiente: HEAD.028 (cerrada en lote) → HEAD.030+.
