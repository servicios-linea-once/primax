# HEAD.004 — Presence

**Piloto Vue** · Requisitos del piloto — CFG.009. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#head-004) · [ADR-0002](../../decisions/ADR-0002.md).

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.003

## Objetivo y alcance
Definir, implementar y verificar Presence.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Presence en ADR o manifiesto.
- [ ] Implementar Presence con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama `feat/headless-base` · commits `c7540f4`, `3a81d3b`, `27d0180` · archivos: `packages/ui/src/headless/PXPresence.ts`, `packages/ui/tests/headless-presence.test.ts`, `packages/ui/tests/headless-ssr.test.ts` · pruebas: 8/8 `headless-presence.test.ts` + Node SSR + suite 141/141 + E2E 30/30 Chromium + `pkg:check` 🟢 + `check:bundle` OK + tarballs CI OK · revisión independiente realizada (`{ flush: 'sync' }` para reapertura en mismo tick y `forceMount: true→false` corregidos en `27d0180`) · `slm` no presente en entorno Linux remoto · siguiente: `HEAD.005`+.
