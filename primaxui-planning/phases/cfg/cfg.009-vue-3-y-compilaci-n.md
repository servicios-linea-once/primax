# CFG.009 — Vue 3 y compilación

**Piloto Vue** · Requisitos del piloto — CFG.008. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#cfg-009) · [ADR-0002](../../decisions/ADR-0002.md).

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.008

## Objetivo y alcance
Definir, implementar y verificar Vue 3 y compilación.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Vue 3 y compilación en ADR o manifiesto.
- [ ] Implementar Vue 3 y compilación con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.009

1. Revisar el límite de UI con primaxui-architecture, primaxui-component y primaxui-testing. La biblioteca expone cuatro componentes, módulos ESM, tipos y CSS. Vue proviene del consumidor. El playground estándar conserva la carga opcional de Motion.
2. Crear un [consumidor Vue mínimo](../../../apps/playground/fixtures/ui-only) que importa los cuatro componentes y la ruta CSS pública. Compilar UI, empaquetarlo con pnpm y usar npm sin red para instalar únicamente ese tarball en una copia. El consumidor reutiliza Vue y las herramientas de la instalación local.
3. Ejecutar vue-tsc y Vite desde el consumidor. Comprobar en el grafo de compilación que los módulos de UI se leen del tarball extraído, que el CSS se emite y que ningún módulo de Motion entra en el bundle. Un control negativo reemplazó el import CSS durante la compilación en memoria. Vite rechazó la ruta no exportada.
4. Probar en Chrome a 375 px. Se verificaron campo, apertura con Enter, cierre con Escape, devolución del foco, fila visible y tokens CSS. Agregar al flujo de CI la compilación aislada del tarball de UI junto al consumidor de los tres paquetes. La ejecución remota queda pendiente.
5. Registrar evidencias locales en PROGRESS y HANDOFF. El cierre general aún depende de CFG.008 y del registro en Git.

## Checkpoint
Agente / commit / archivos / pruebas / resultados / riesgos / siguiente fase: pendiente. Enviar resumen corto a SuperLocalMemory tras verificarlo; nunca secretos.
