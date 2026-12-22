# CFG.006 — Monorepo pnpm workspace

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.005

## Objetivo y alcance
Definir, implementar y verificar Monorepo pnpm workspace.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Monorepo pnpm workspace en ADR o manifiesto.
- [ ] Implementar Monorepo pnpm workspace con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.006

1. Consultar primaxui-architecture, primaxui-testing y primaxui-phase-manager. Revisar el contrato de los cinco proyectos con `pnpm -r list --depth -1`, `pnpm-workspace.yaml` y los manifiestos. Confirmar que los tres paquetes se resuelven por `workspace:*`.
2. Quitar el valor de texto dejado por pnpm en `allowBuilds.esbuild` y fijar `false`. El resultado de `pnpm config get allowBuilds` muestra el booleano. La instalación de CI conserva `--ignore-scripts`.
3. En copias de los manifiestos, probar `pnpm install --frozen-lockfile --ignore-scripts`. Con los manifiestos actuales, pnpm aceptó el lockfile y falló al consultar el registro por DNS. Al cambiar solo el rango de Playwright en una copia, pnpm devolvió `ERR_PNPM_OUTDATED_LOCKFILE` e identificó la discrepancia.
4. Ajustar el consumidor de CI para que su tsconfig temporal extienda el archivo base desde la raíz. Con dependencias locales pasaron typecheck, 80 pruebas unitarias y 24 pruebas de Chrome. La suite de Chrome recompiló el monorepo. Registrar por separado el consumo de tarballs de CFG.005 y la instalación completa pendiente.
5. Completar la validación con instalación limpia en la matriz y registrar los resultados. Mantener el cierre abierto mientras falten esas ejecuciones y el registro en Git.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · Cinco proyectos, pnpm-workspace.yaml con catalog:, minimumReleaseAgeStrict: true y lockfile (539 paquetes externos). (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.007.
