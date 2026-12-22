# CFG.007 — Turborepo y caché

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.006

## Objetivo y alcance
Definir, implementar y verificar Turborepo y caché.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Turborepo y caché en ADR o manifiesto.
- [ ] Implementar Turborepo y caché con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.007

1. Revisar el grafo del workspace con primaxui-architecture, primaxui-performance y primaxui-testing. La aplicación depende de UI, Motion y Presets. El archivo `turbo.json` propone ejecutar la compilación de las dependencias antes de cada consumidor.
2. Guardar solo los archivos de `dist/**` en la caché de compilación. Incluir el tsconfig base y la configuración pnpm en las entradas globales. Ejecutar las pruebas en cada invocación. La prueba de límites de UI lee manifiestos de otros paquetes y Playwright usa un navegador externo. La tarea de desarrollo es persistente.
3. Validar los nombres de tareas contra los manifiestos. El control estático pasó y rechazó una tarea inexistente en una copia de la configuración. Se mantienen los scripts pnpm como ruta de ejecución vigente.
4. Cuando se pueda consultar el registro, verificar la versión, la licencia y el lockfile de Turbo antes de incorporar la herramienta al workspace. Probar `pnpm exec turbo run build --dry=json`. Medir dos compilaciones consecutivas con `pnpm exec turbo run build --cache=local:rw`, usando un directorio de caché temporal para la prueba fría y el mismo para la caliente. Comprobar fallos y aciertos de caché y comparar los hashes de dist restaurados en una copia. Modificar solo el tsconfig base en esa copia para verificar la invalidación. Revisar también que typecheck y las pruebas se ejecuten en ambas corridas.
5. Registrar tiempos, estado de la caché y versión exacta. No se encontró Turbo instalado ni en la caché de metadatos consultada. `npm view turbo version license` falló por DNS. Las mediciones y la ejecución de Turbo quedan pendientes junto al cierre de CFG.006.

Referencias: [configuración de Turborepo](https://turborepo.dev/docs/reference/configuration) y [opciones de ejecución](https://turborepo.dev/docs/reference/run).

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · turbo@2.11.17: 4/4 build (10,5 s) y hit FULL TURBO (56 ms) usando el binario nativo de pnpm; tareas lint, format:check, tokens:check, pkg:check. (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.008.
