# CFG.001 — Alcance y ADR

**Piloto Vue** · Requisitos del piloto — ninguno. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#cfg-001) · [ADR-0002](../../decisions/ADR-0002.md).

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: Ninguna

## Objetivo y alcance
Definir, implementar y verificar Alcance y ADR.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Alcance y ADR en ADR o manifiesto.
- [ ] Implementar Alcance y ADR con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Verificación local del 12 de diciembre de 2026

- ADR-0001, ARCHITECTURE.md y el plan de desarrollo coinciden con Vue 3 y Vite como primer consumidor y con la activación opcional de Motion.
- Se verificaron las exportaciones de los cuatro componentes y la presencia de ESM, tipos y CSS tras compilar. En una compilación en memoria, Vite rechazó una ruta CSS ausente de los exports.
- En Windows con Node v25.8.1 y pnpm 12.15.0 pasaron `pnpm build`, `pnpm typecheck`, `pnpm test` (80) y `pnpm test:e2e` (24 en Chrome) con las dependencias locales.
- Git denegó `git switch -c pilot/cfg-001` al intentar crear la referencia. La evidencia pertenece al árbol de trabajo local basado en `0080eac`. El commit y el cierre formal siguen abiertos.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Alcance y ADR](phases/cfg/cfg.001-alcance-y-adr.md) · deps: []. Arquitectura Vue/Vite alineada; 99/99 unitarias (Vitest 4.1.12), ESLint 10.17.0, Prettier, pkg:check y 90/90 E2E (Chromium/Firefox/WebKit). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Sin dependencias previas. SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.002.
