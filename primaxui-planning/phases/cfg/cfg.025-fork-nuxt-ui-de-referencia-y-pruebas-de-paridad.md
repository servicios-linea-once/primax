# CFG.025 — Referencias funcionales y pruebas de paridad

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.024

## Objetivo y alcance
Comparar comportamientos públicos de Nuxt UI y PrimeVue mediante pruebas de aceptación propias. Aplicar ADR-0001.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Referencias funcionales y pruebas de paridad en ADR o manifiesto.
- [ ] Implementar Referencias funcionales y pruebas de paridad con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan de trabajo y evidencia

- Skills aplicables: primaxui-architecture, primaxui-testing, primaxui-code-review.
- Verificación local: Se enlazaron los criterios propios de estilo, selección, teclado, foco e hidratación a sus pruebas. Los manifiestos y lockfile mantienen Nuxt UI y PrimeVue como referencias externas.
- Pendiente: Verificar el archivo versionado de DataTable para atribuir la referencia histórica. Los criterios locales siguen comprobados.
- Cierre: confirmar el precedente de la fase, revisión independiente cuando corresponda y registro en Git.

## Checkpoint
Agente / commit / archivos / pruebas / resultados / riesgos / siguiente fase: pendiente. Enviar resumen corto a SuperLocalMemory tras verificarlo; nunca secretos.
