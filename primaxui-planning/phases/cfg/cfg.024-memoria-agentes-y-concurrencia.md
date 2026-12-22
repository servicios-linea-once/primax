# CFG.024 — Memoria agentes y concurrencia

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.023

## Objetivo y alcance
Definir, implementar y verificar Memoria agentes y concurrencia.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Memoria agentes y concurrencia en ADR o manifiesto.
- [ ] Implementar Memoria agentes y concurrencia con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan de trabajo y evidencia

- Skills aplicables: primaxui-memory, primaxui-phase-manager.
- Verificación local: SuperLocalMemory 4.2.36 respondió al consultar estado. El daemon denegó el permiso de escritura de su archivo de bloqueo. PROGRESS y HANDOFF contienen el relevo.
- Pendiente: Verificar perfil, agentes y una escritura y recuperación de prueba cuando el daemon pueda operar.
- Cierre: confirmar el precedente de la fase, revisión independiente cuando corresponda y registro en Git.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: EN_CURSO (bloqueo externo/manual) · evidencia: [Memoria y coordinación](phases/cfg/cfg.024-memoria-agentes-y-concurrencia.md) · PROGRESS/HANDOFF actualizados en Git. Pendiente verificar slm en equipo local (no presente en Linux remoto). · SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: cerrar bloqueo externo/manual y reevaluar.
