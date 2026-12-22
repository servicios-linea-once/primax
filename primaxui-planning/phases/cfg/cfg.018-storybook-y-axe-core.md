# CFG.018 — Storybook y axe-core

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.017

## Objetivo y alcance
Definir, implementar y verificar Storybook y axe-core.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Storybook y axe-core en ADR o manifiesto.
- [ ] Implementar Storybook y axe-core con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan de trabajo y evidencia

- Skills aplicables: primaxui-accessibility, primaxui-component, primaxui-testing.
- Verificación local: Se prepararon una configuración de Storybook Vue con Vite, el addon de accesibilidad y tres historias de PXButton. La suite existente cubre teclado, foco, contraste y movimiento reducido.
- Pendiente: Validar paquetes y fijar versiones compatibles de Storybook y addon-a11y. Compilar y ejecutar las historias, revisar hallazgos y probar con lector de pantalla. Storybook y axe no se ejecutaron.
- Cierre: confirmar el precedente de la fase, revisión independiente cuando corresponda y registro en Git.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: EN_CURSO (bloqueo externo/manual) · evidencia: [Storybook y axe](phases/cfg/cfg.018-storybook-y-axe-core.md) · storybook@11.0.7 build OK con addon-a11y. Pendiente inspección interactiva y lector de pantalla. · SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: cerrar bloqueo externo/manual y reevaluar.
