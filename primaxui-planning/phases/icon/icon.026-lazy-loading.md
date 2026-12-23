# ICON.026 — Lazy loading

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ICON.025

## Objetivo y alcance

`PXIcon` acepta la prop opcional `lazy`, desactivada por defecto. La [especificación aprobada](../../../docs/superpowers/specs/2026-12-23-primaxui-icons-lazy-design.md) y el [plan TDD](../../../docs/superpowers/plans/2026-12-23-primaxui-icons-lazy.md) cubren la resolución tras el montaje y el aislamiento por contexto.

```vue
<PXIconProvider :initial-adapters="[dotProvider]">
  <PXIcon name="demo:dot" lazy />
</PXIconProvider>
```

El ejemplo completo está en [el consumidor aislado](../../../apps/playground/fixtures/ui-only/App.vue). Su proveedor devuelve un SVG local de forma asíncrona. En SSR se mantiene la salida síncrona. Si falta el icono al montar, cada instancia conserva su propio respaldo hasta recibir una definición válida. Se ignoran entregas obsoletas y se comparten las cargas dentro del mismo contexto.

## Checkpoint

- [x] Codex reservó la fase en `da5ed4f` sobre `feat/icons-lazy` con autorización para avanzar mientras ICON.025 estaba abierta. Diseño propio MIT, sin cambios de dependencias ni avisos.
- [x] `78527e8` y `96142df` implementan el contrato en `packages/ui/src/icons/renderer.ts` reutilizando `createIconLoader` y el renderizador existente.
- [x] `371735a` verifica el tipo booleano y el consumidor del paquete. `5e768ca` corrige el hallazgo de la revisión independiente sobre respuestas inválidas. La caché permite reintentar al reactivar la prop.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/icons-renderer.test.ts tests/icons-lazy.test.ts tests/icons-cache-loader.test.ts` (18/18). El [relevo](../../context/HANDOFF.md) detalla la verificación global.
- [x] ICON.025 cerrada en `c744efe`. [Firefox y WebKit pasaron en Linux](https://github.com/servicios-linea-once/primax/actions/runs/51342765771/job/158617988989) sobre `9322c15`. Siguiente fase: ICON.027.
- Para revertir el código, usar `git revert` sobre `5e768ca`, `371735a`, `96142df` y `78527e8` en ese orden y repetir la suite.
