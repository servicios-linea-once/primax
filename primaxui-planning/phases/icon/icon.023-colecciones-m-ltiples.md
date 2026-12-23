# ICON.023 — Colecciones múltiples

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: ICON.022

## Objetivo y alcance
Definir, implementar y verificar Colecciones múltiples.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Colecciones múltiples en ADR o manifiesto.
- [x] Implementar Colecciones múltiples con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre

- [x] Implementación propia MIT, sin nuevas dependencias ni CSS. Pruebas en Node y validación de tipos públicos, exportaciones y tarballs.
- [x] Revisión independiente de `8f84def..5224e56` y correcciones en `9fc52e9`.
- [ ] Verificar Firefox y WebKit antes del cierre y confirmar el cierre de `ICON.022`.

## Checkpoint

Codex · `feat/icons-tooling` · `e662ed6` (implementación), `5224e56` (exportaciones), `9fc52e9` (correcciones).

`createMultiCollectionManager` resuelve por prioridad con alias locales. Se probaron ciclos, claves heredadas y adaptadores que fallan.

- Código en `packages/ui/src/icons/collections.ts` y `packages/ui/src/icons/index.ts`.
- Pruebas reproducibles con `pnpm --filter @primaxui/ui exec vitest run tests/icons-collections-config.test.ts` (10/10 en el archivo compartido).
- El [relevo](../../context/HANDOFF.md) recoge el presupuesto, las versiones, los resultados y los comandos pendientes.
- Para revertir el bloque, usar `git revert` en orden inverso sobre los cuatro commits de código. Los commits agrupan varias fases. Para retirar solo esta fase, aislar sus cambios y verificar las dependencias antes de revertirlos.
