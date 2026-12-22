# CFG.021 — SBOM y avisos legales

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.020

## Objetivo y alcance
Definir, implementar y verificar SBOM y avisos legales.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de SBOM y avisos legales en ADR o manifiesto.
- [ ] Implementar SBOM y avisos legales con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan de trabajo y evidencia

- Skills aplicables: primaxui-release, primaxui-security, primaxui-documentation.
- Verificación local: SBOM CycloneDX 1.6 preliminar de 236 componentes, 232 externos más cuatro del workspace. Se verificaron las referencias internas y la generación determinista con los datos locales.
- Pendiente: Validar el documento contra el esquema externo y revisar evidencia de licencias y distribución por tarball. El inventario incluye herramientas, paquetes condicionales y aristas combinadas por versión.
- Cierre: confirmar el precedente de la fase, revisión independiente cuando corresponda y registro en Git.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: EN_CURSO (bloqueo externo/manual) · evidencia: [SBOM y avisos](phases/cfg/cfg.021-sbom-y-avisos-legales.md) · DEPENDENCY_LICENSES.json (539 paquetes) y sbom.cdx.json (543 componentes, valid: true contra CycloneDX 1.6). Pendiente revisión legal de 3 MPL-2.0 dev-only y 117 paquetes opcionales no locales. · SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: cerrar bloqueo externo/manual y reevaluar.
