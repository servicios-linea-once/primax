# HEAD.015 — Collection

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.014

## Objetivo y alcance
Definir, implementar y verificar Collection.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Collection en ADR o manifiesto.
- [ ] Implementar Collection con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/state · commits 9c8486c, db47b03, 7b29e20 · archivos: packages/ui/src/state/collection.ts, packages/ui/tests/state-collection.test.ts, packages/ui/tests/state-ssr.test.ts · pruebas: 6/6 state-collection + Node SSR + suite 246/246 + pkg:check 🟢 (11 entrypoints) + tarball OK · revisión automatizada resuelta en 7b29e20 (props.id reactivo, setRef post-mount, índice por id único, partición determinista rootOrder / Shadow DOM) · slm no presente en Linux remoto · siguiente: HEAD.016 (cerrada en lote) → HEAD.020+.
