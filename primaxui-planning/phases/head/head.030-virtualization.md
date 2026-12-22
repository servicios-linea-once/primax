# HEAD.030 — Virtualization

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.029

## Objetivo y alcance
Definir, implementar y verificar Virtualization.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Virtualization en ADR o manifiesto.
- [ ] Implementar Virtualization con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/interactions · commits 3c97d29, 86c17ee, 47ce33d · archivos: packages/ui/src/interactions/virtualization.ts, packages/ui/tests/interactions-virtualization.test.ts, packages/ui/tests/interactions-ssr.test.ts · pruebas: 6/6 interactions-virtualization + 2/2 Node SSR + suite 332/332 + pkg:check 🟢 (14 entrypoints) + check:bundle UI interactions 16 098/16 384 B (gzip 5 007/5 120 B) + E2E Chromium 30/30, Firefox 26/26, WebKit 26/26 (tarball OK en 86c17ee) · revisión automatizada resuelta en 47ce33d (onScroll al montar/cambiar containerRef, validación entera/rango en measureElement y align 'auto' para ítems > viewport) · slm no presente en Linux remoto · siguiente: HEAD.031 (en el mismo bloque; HEAD.034 EN_CURSO, luego HEAD.035+).
