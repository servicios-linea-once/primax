# HEAD.010 — Dismissable layer

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.009

## Objetivo y alcance
Definir, implementar y verificar Dismissable layer.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Dismissable layer en ADR o manifiesto.
- [ ] Implementar Dismissable layer con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/layers · commits 7929c0d, a7fad45, ccf160b · archivos: packages/ui/src/layers/PXDismissableLayer.ts, packages/ui/src/layers/safeTag.ts, packages/ui/tests/layers-dismissable.test.ts, packages/ui/tests/layers-ssr.test.ts · pruebas: 11/11 layers-dismissable + Node SSR + suite 218/218 + E2E Chromium 30/30 / Firefox 26/26 / WebKit 26/26 + pkg:check 🟢 (10 entrypoints) + check:bundle OK · revisión automatizada resuelta en ccf160b (hermanos sobre disableOutsidePointerEvents, resolvePt, UNSAFE_TAGS, Escape tras desmontar hijo) · slm no presente en Linux remoto · siguiente: HEAD.011 (cerrada en lote) → HEAD.015+.
