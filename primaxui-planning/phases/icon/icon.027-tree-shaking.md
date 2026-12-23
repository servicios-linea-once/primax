# ICON.027 — Tree shaking

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: ICON.026

## Contrato y alcance

El consumidor puede importar un único símbolo desde `@primaxui/ui/icons` con la API ESM existente. Ejemplo reproducible en [las pruebas de exportaciones](../../../apps/playground/tests/package-exports.test.mjs). El [diseño](../../../docs/superpowers/specs/2026-12-23-primaxui-icons-tree-shaking-design.md) y el [plan](../../../docs/superpowers/plans/2026-12-23-primaxui-icons-tree-shaking.md) corresponden a la rama `feat/icons-tree-shaking`, base `53f3c9c`.

## Medición por importación

Cada prueba compila en memoria una reexportación ESM independiente con Vite 7.3.8, esbuild, Vue externo y conservación estricta de la exportación. Los tamaños minificados se expresan en bytes y excluyen el runtime de Vue.

| Símbolo | Antes | Después | Gzip antes | Gzip después | Límite minificado |
| --- | ---: | ---: | ---: | ---: | ---: |
| parseIconName | 20 840 | 509 | 7 251 | 317 | 1 024 |
| createIconRegistry | 20 846 | 2 711 | 7 253 | 1 107 | 4 096 |
| createLocalSvgProvider | 22 450 | 4 644 | 7 724 | 2 137 | 6 144 |
| createRemoteIconProvider | 23 226 | 5 405 | 8 259 | 2 667 | 7 168 |
| PXIcon | 20 843 | 19 109 | 7 250 | 6 612 | 20 000 |

## Verificación y cierre

- [x] Codex · `27043a1` (reserva y diseño) y `c12d6d4` (optimización y pruebas). Código propio MIT. Sin cambios en dependencias, avisos, subpaths ni reglas globales de efectos secundarios.
- [x] Las cinco pruebas superaban los límites en la base. Tras anotar las llamadas puras y separar la creación del catálogo de respaldo, pasaron tanto en el workspace como en el tarball. La instancia de respaldo sigue siendo `FALLBACK_ICONS.info` y el catálogo sigue congelado.
- [x] Reproducir con `pnpm build` y `pnpm --filter @primaxui/playground exec node --test tests/package-exports.test.mjs`. El flujo de CI existente ejecuta este archivo también sobre el paquete instalado.
- [x] Revisión independiente estática sin hallazgos. [Resultados y limitaciones](../../context/HANDOFF.md).
- Para revertir el cambio de código y las pruebas asociadas, usar `git revert c12d6d4` y repetir la validación. Siguiente fase de iconos: ICON.028.
