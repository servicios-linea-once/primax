# ICON.027 · Plan de implementación

[Diseño](../specs/2026-12-23-primaxui-icons-tree-shaking-design.md) · Ejecución directa con Superpowers y revisión independiente final.

- [x] RED. En `apps/playground/tests/package-exports.test.mjs`, compilar consumidores ESM separados con Vite. Verificar exportaciones reales, tamaño, aislamiento de componentes, datos de respaldo, CSS y código remoto. Ejecutar el test de exportaciones sobre el paquete previo y registrar fallos.
- [x] GREEN. En `packages/ui/src/icons/`, identificar inicializaciones de módulo sin efectos observables, anotar solo las necesarias y conservar los objetos congelados. Recompilar con `pnpm --filter @primaxui/ui build`, repetir el test, ajustar límites con margen y guardar el cambio.
- [x] Validar formato, lint, tipos, pruebas, build, paquetes, presupuesto, secretos, Chromium y smoke de tarballs de CI. Revisar de forma independiente y documentar tamaños y resultados en la ficha de fase, PROGRESS y HANDOFF. Registrar el cierre antes de ICON.028.
