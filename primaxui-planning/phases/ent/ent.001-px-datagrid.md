# ENT.001 — PX-DataGrid

Estado: PENDIENTE · Origen: Equivalente original de capacidades empresariales · Dependencias: ICON.035, DATA.007, PRIME.020

## Objetivo y alcance
Virtualización bidimensional, edición masiva, selección por rango, teclado, copiar/pegar, columnas y filas congeladas, undo/redo, agrupación, exportación, API remota y conflictos de edición.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Contrato y archivos objetivo (propuestos)
- `packages/ui/src/components/PXDataGrid.vue`, `packages/ui/src/components/PXDataGrid.types.ts`, `packages/ui/src/theme/DataGrid.ts` (módulos especializados podrán mover la ruta mediante ADR).
- `packages/ui/tests/DataGrid.test.ts`, `apps/docs/content/es/components/DataGrid.md`, equivalente en `en`, y ejemplo de playground.
- Export público `PXDataGrid`, etiqueta `px-data-grid`; declarar props, emits, slots y exposición; v-model solo si aplica. Documentar defaults, tipos genéricos y compatibilidad.
- Aplicar `color`, `variant`, `size`, `ui`, `pt` cuando tengan sentido; justificar N/A; usar tokens y alias de iconos, no colecciones fijas.

## Implementación y pruebas específicas
- [ ] Definir matriz de API, estados y casos límite para: Virtualización bidimensional, edición masiva, selección por rango, teclado, copiar/pegar, columnas y filas congeladas, undo/redo, agrupación, exportación, API remota y conflictos de edición.
- [ ] Implementar sobre primitivas propias; comprobar controlled/uncontrolled cuando aplique, slots y eventos.
- [ ] Probar teclado, foco, nombre accesible, RTL, modo oscuro, contraste, reduced motion, touch y responsive según el patrón.
- [ ] Probar SSR/hidratación sin acceso prematuro a DOM, errores y limpieza de listeners/observers.
- [ ] Documentar API completa, ejemplo mínimo y avanzado en ES/EN, y registrar en catálogo/MCP.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Checkpoint
Agente / commit / archivos / pruebas / resultados / riesgos / siguiente fase: pendiente. Enviar resumen corto a SuperLocalMemory tras verificarlo; nunca secretos.
