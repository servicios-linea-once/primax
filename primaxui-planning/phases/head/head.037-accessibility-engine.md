# HEAD.037 — Accessibility engine

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: HEAD.036

## Objetivo y alcance
Definir, implementar y verificar Accessibility engine.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Accessibility engine en ADR o manifiesto.
- [ ] Implementar Accessibility engine con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
2026-12-22 · Antigravity · rama feat/engine · commits ded7aed, 69c1d8a, 69293ea · archivos: packages/ui/src/engine/a11yEngine.ts, packages/ui/tests/engine-a11y.test.ts, packages/ui/tests/engine-ssr.test.ts · pruebas: 7/7 engine-a11y + 2/2 Node SSR + suite 350/350 + pkg:check 🟢 (15 entrypoints) + check:bundle UI engine 14 885/16 384 B (gzip 4 817/5 120 B) + E2E Chromium 30/30, Firefox 26/26, WebKit 26/26 (tarball OK en 69c1d8a) · revisión automatizada resuelta en 69293ea (live regions anidadas, root target no-op, subárboles desconectados/ShadowRoot y readLabelText sin fuga de option/textContent) · slm no presente en Linux remoto · siguiente: ENG.001+ / ICON.001+ (HEAD.034 EN_CURSO).
