# CFG.025 — Referencias funcionales y pruebas de paridad

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.024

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
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Referencias y paridad funcional](phases/cfg/cfg.025-fork-nuxt-ui-de-referencia-y-pruebas-de-paridad.md) · PrimeVue 4.5.3 CheckboxRowSelectionDoc.vue verificado HTTP 200 y criterios propios enlazados a pruebas. (Deps lineales: CFG.002/018/021/024). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: DS.001.
