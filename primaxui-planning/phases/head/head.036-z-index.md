# HEAD.036 — Z-index

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.035

## Objetivo y alcance
Definir, implementar y verificar Z-index.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Z-index en ADR o manifiesto.
- [ ] Implementar Z-index con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/engine · commits e9c773b, 69c1d8a, 69293ea · archivos: packages/ui/src/engine/dom.ts, packages/ui/src/engine/zIndex.ts, packages/ui/tests/engine-z-index.test.ts, packages/ui/tests/engine-ssr.test.ts · pruebas: 3/3 engine-z-index + 2/2 Node SSR + suite 350/350 + pkg:check 🟢 (15 entrypoints) + check:bundle UI engine 14 885/16 384 B (gzip 4 817/5 120 B) + E2E Chromium 30/30, Firefox 26/26, WebKit 26/26 (tarball OK en 69c1d8a) · revisión automatizada resuelta en 69293ea (Object.hasOwn contra claves de prototipo toString/constructor) · slm no presente en Linux remoto · siguiente: HEAD.037 (mismo bloque; luego ENG.001+ / ICON.001+).
