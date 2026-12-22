# HEAD.007 — Focus scope

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.006

## Objetivo y alcance
Definir, implementar y verificar Focus scope.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Focus scope en ADR o manifiesto.
- [ ] Implementar Focus scope con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/focus-keyboard · commits f3eb3f4, 8f4be7b, b46927a · archivos: packages/ui/src/focus/PXFocusScope.ts, packages/ui/tests/focus-scope.test.ts, packages/ui/tests/focus-ssr.test.ts · pruebas: 7/7 focus-scope + Node SSR + suite 174/174 + E2E 90/90 + pkg:check 🟢 · revisión independiente (anidamiento en plantilla, vacío trapped+autoFocusOnMount, wasTop) resuelta en b46927a · slm no presente en Linux remoto · siguiente: HEAD.008 (cerrada en lote) → HEAD.010+.
