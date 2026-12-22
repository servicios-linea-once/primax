# HEAD.021 — Accessible announcements

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.020

## Objetivo y alcance
Definir, implementar y verificar Accessible announcements.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Accessible announcements en ADR o manifiesto.
- [ ] Implementar Accessible announcements con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/a11y · commits 4b6649e, 5e4879d, b794909 · archivos: packages/ui/src/a11y/announcer.ts, packages/ui/tests/a11y-announcer.test.ts, packages/ui/tests/a11y-ssr.test.ts · pruebas: 5/5 a11y-announcer + 2/2 Node SSR + suite 266/266 + pkg:check 🟢 (12 entrypoints) + check:bundle UI a11y 9 159/12 288 B (gzip 3 320/4 096 B) + E2E Chromium 30/30, Firefox 26/26, WebKit 26/26 (tarball OK en 5e4879d) · revisión automatizada resuelta en b794909 (RegionState independiente por polite/assertive, guard document.body, normalización runtime y reset en clear/destroy) · slm no presente en Linux remoto · siguiente: HEAD.022 (cerrada en lote) → HEAD.025+.
