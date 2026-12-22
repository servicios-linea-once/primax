# HEAD.013 — Scroll lock

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.012

## Objetivo y alcance
Definir, implementar y verificar Scroll lock.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Scroll lock en ADR o manifiesto.
- [ ] Implementar Scroll lock con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/layers · commits 9c913bf, a7fad45, ccf160b · archivos: packages/ui/src/layers/scrollLock.ts, packages/ui/src/components/dialog/PXDialog.vue, packages/ui/tests/layers-scroll-lock.test.ts, packages/ui/tests/layers-ssr.test.ts · pruebas: 7/7 layers-scroll-lock + Node SSR + suite 218/218 + E2E Chromium 30/30 / Firefox 26/26 / WebKit 26/26 + pkg:check 🟢 · revisión automatizada resuelta en ccf160b (resta de bordes horizontales en contenedores propios) · slm no presente en Linux remoto · siguiente: HEAD.014 (cerrada en lote) → HEAD.015+.
