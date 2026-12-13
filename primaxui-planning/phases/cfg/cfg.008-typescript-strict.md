# CFG.008 — TypeScript strict

**Piloto Vue** · Requisitos del piloto — CFG.001. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#cfg-008) · [ADR-0002](../../decisions/ADR-0002.md).

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: CFG.007

## Objetivo y alcance
Definir, implementar y verificar TypeScript strict.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de TypeScript strict en ADR o manifiesto.
- [ ] Implementar TypeScript strict con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.008

1. Revisar los tsconfig con primaxui-architecture, primaxui-testing y primaxui-phase-manager. UI, Motion, Presets y el playground heredan `strict: true` desde `tsconfig.base.json`. Se mantuvo la configuración compartida y se comprobó TypeScript 5.9.3.
2. Sustituir la comprobación de un número aislado por [pruebas de los contratos de los paquetes](../../../apps/playground/tests/types/public-api.ts). Incluir las pruebas en vue-tsc y copiar el directorio al consumidor de tarballs en CI. Vite utiliza la entrada de la aplicación para compilar y el archivo de pruebas quedó fuera de esa ruta.
3. En una copia temporal quitar las cuatro directivas de error. Se obtuvieron tres TS2322 para duración como texto, duración nula y variante desconocida. La prueba de perfil desconocido produjo TS2345. En otra ejecución con strictNullChecks desactivado, TS2578 detectó la directiva de duración nula ya innecesaria.
4. Ejecutar `pnpm typecheck` y `pnpm test:e2e`. Pasaron tipos, compilación y 24 pruebas de Chrome. También pasó vue-tsc en un consumidor temporal con los tres tarballs instalados. La lista de archivos confirmó que las declaraciones se resolvieron dentro del consumidor.
5. Registrar resultados en PROGRESS y HANDOFF. Continúan pendientes el cierre general de CFG.007, la ejecución de CI y el registro en Git. La prueba del piloto queda reproducible desde el workspace y los paquetes locales.

## Checkpoint
Agente / commit / archivos / pruebas / resultados / riesgos / siguiente fase: pendiente. Enviar resumen corto a SuperLocalMemory tras verificarlo; nunca secretos.
