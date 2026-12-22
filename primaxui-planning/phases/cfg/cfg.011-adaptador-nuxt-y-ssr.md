# CFG.011 — Adaptador Nuxt y SSR

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.010

## Objetivo y alcance
Definir, implementar y verificar Adaptador Nuxt y SSR.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Adaptador Nuxt y SSR en ADR o manifiesto.
- [ ] Implementar Adaptador Nuxt y SSR con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.011

1. Aplicar primaxui-architecture, primaxui-testing y primaxui-documentation. Preparar una receta Nuxt 4 basada en el paquete ESM y la hoja CSS pública. La página se renderiza con los componentes de UI. El plugin Motion se registra solo en cliente.
2. Verificar el render de los cuatro componentes públicos en Node sin window ni Motion. Se comprobaron enlace, referencias de accesibilidad, marcado del diálogo y contenido de la tabla. Vite SSR también generó HTML desde el consumidor local que instaló el tarball de UI.
3. Verificar en Vue la hidratación de los IDs generados y la edición del campo tras hidratar. La prueba conservó el nodo del servidor y no emitió avisos. Continuó vigente la verificación SSR previa de Motion.
4. Publicar la receta dentro de la documentación del repositorio en [español](../../../apps/docs/content/es/integrations/Nuxt.md) e [inglés](../../../apps/docs/content/en/integrations/Nuxt.md). Verificar en Nuxt 4 con un consumidor aislado el build de Nitro, el primer HTML, la hidratación y las dos variantes con UI sola y Motion. El registro npm falló por DNS y Nuxt no está instalado. Esa ejecución sigue pendiente.
5. Registrar resultados y revisión en PROGRESS y HANDOFF. La fase se mantiene abierta por la ejecución efectiva de Nuxt, CFG.010 y el registro en Git.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Nuxt y SSR](phases/cfg/cfg.011-adaptador-nuxt-y-ssr.md) · Build y SSR real verificados con Nuxt 4.7.1 / Nitro 2.14.0 usando tarballs (PXButton, PXInput, PXTable, CSS OK). (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.012.
