# ICON.021 — Proveedor remoto opt-in

Estado: EN_CURSO · Origen: Diseño propio · Dependencias: ICON.020

## Objetivo y alcance
Definir, implementar y verificar Proveedor remoto opt-in.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [x] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [x] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [x] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [x] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Proveedor remoto opt-in en ADR o manifiesto.
- [x] Implementar Proveedor remoto opt-in con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [x] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [x] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre

- [x] Implementación propia MIT, sin nuevas dependencias ni CSS. Pruebas en Node y validación de tipos públicos, exportaciones y tarballs.
- [x] Revisión independiente de `8f84def..5224e56` y correcciones en `9fc52e9`.
- [ ] Verificar Firefox y WebKit antes del cierre.

## Checkpoint

Codex · `feat/icons-tooling` · `4fa06e2` (implementación), `5224e56` (exportaciones), `9fc52e9` (correcciones).

`createRemoteIconProvider` exige un transporte inyectado y restringe las solicitudes a los orígenes configurados. Se comprobaron límites de tiempo y bytes, cancelación, redirecciones y saneamiento SVG.

- Código en `packages/ui/src/icons/remoteProvider.ts` y `packages/ui/src/icons/index.ts`.
- Pruebas reproducibles con `pnpm --filter @primaxui/ui exec vitest run tests/icons-remote-custom.test.ts` (13/13 en el archivo compartido).
- El [relevo](../../context/HANDOFF.md) recoge el presupuesto, las versiones, los resultados y los comandos pendientes.
- Para revertir el bloque, usar `git revert` en orden inverso sobre los cuatro commits de código. Los commits agrupan varias fases. Para retirar solo esta fase, aislar sus cambios y verificar las dependencias antes de revertirlos.
