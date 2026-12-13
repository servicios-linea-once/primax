# CFG.007 — Turborepo y caché

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.006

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
Agente / commit / archivos / pruebas / resultados / riesgos / siguiente fase: pendiente. Enviar resumen corto a SuperLocalMemory tras verificarlo; nunca secretos.
