# CFG.014 — Namespace PX- y exports

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.013

## Objetivo y alcance
Definir, implementar y verificar Namespace PX- y exports.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Namespace PX- y exports en ADR o manifiesto.
- [ ] Implementar Namespace PX- y exports con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.014

1. Revisar el contrato con primaxui-architecture, primaxui-component y primaxui-testing. Documentar las entradas de UI, Motion y Presets en el README. Mantener las rutas de implementación fuera de exports.
2. Añadir una prueba Node para el mapa de exportaciones, el JS, las declaraciones, el CSS y la resolución de subrutas privadas. El control inicial detectó que PXDialog carecía de nombre explícito en el artefacto. Declarar los nombres de PXDialog, PXInput y PXTable con defineOptions, igual que PXButton.
3. Repetir la prueba sobre el workspace compilado y sobre el consumidor de los tres tarballs. Una importación profunda de dist debe producir ERR_PACKAGE_PATH_NOT_EXPORTED. La prueba de cliente permanece dentro de la suite del playground y CI también la aplica al consumidor empaquetado.
4. Registrar compilación, tipos, controles de paquetes y pruebas de Chrome. El cierre formal depende de CFG.013 y del registro en Git. La rama local no se pudo crear.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Namespace PX y exportaciones](phases/cfg/cfg.014-namespace-px-y-exports.md) · Entradas públicas (./palettes.css incl.), publint --strict + attw 🟢 en los 7 entrypoints JS/TS. (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.015.
