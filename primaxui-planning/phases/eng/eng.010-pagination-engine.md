# ENG.010 — Pagination engine

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ENG.009

## Objetivo y alcance
Definir, implementar y verificar Pagination engine.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Pagination engine en ADR o manifiesto.
- [ ] Implementar Pagination engine con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Codex · Rama `feat/data-engines`. Paginación y entrada ESM @primaxui/ui/data verificadas. Vitest: 9/9 de fase, 395/395 global. Tarballs y E2E: 30/30 con Chromium del sistema. Ver el relevo para la matriz de plataformas. Revisión del diff y pruebas de fase realizadas. Siguiente fase: `ENG.011`. El commit de cierre contiene este checkpoint.
