# ICON.022 — Proveedor personalizado

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ICON.021

## Objetivo y alcance
Definir, implementar y verificar Proveedor personalizado.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Proveedor personalizado en ADR o manifiesto.
- [x] Implementar Proveedor personalizado con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre

- [x] Implementación propia MIT, sin nuevas dependencias ni CSS. Pruebas en Node y validación de tipos públicos, exportaciones y tarballs.
- [x] Revisión independiente de `8f84def..5224e56` y correcciones en `9fc52e9`.
- [x] Dependencia `ICON.021` cerrada. [Firefox y WebKit pasaron en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989) con el código integrado de `9322c15`.

## Checkpoint

Codex · `feat/icons-tooling` · `4fa06e2` (implementación), `5224e56` (exportaciones), `9fc52e9` (correcciones).

`createCustomIconProvider` filtra colecciones, aísla errores de los hooks y valida SVG, clases y sprites después de transformar la definición.

- Código en `packages/ui/src/icons/customProvider.ts` y `packages/ui/src/icons/index.ts`.
- Pruebas reproducibles con `pnpm --filter @primaxui/ui exec vitest run tests/icons-remote-custom.test.ts` (13/13 en el archivo compartido).
- El [relevo](../../context/HANDOFF.md) recoge el presupuesto, las versiones, los resultados y la evidencia de cierre.
- Para revertir el bloque, usar `git revert` en orden inverso sobre los cuatro commits de código. Los commits agrupan varias fases. Para retirar solo esta fase, aislar sus cambios y verificar las dependencias antes de revertirlos.
