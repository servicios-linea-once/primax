# ICON.027 · Importaciones selectivas de iconos

Optimizar la entrada ESM existente `@primaxui/ui/icons`. Al reexportar solo `parseIconName`, Vite 7.3.8 conserva 20 840 B minificados en la base `53f3c9c`, incluidos dos componentes Vue. La medición usa esbuild, Vue externo y preservación estricta de la exportación.

Se eligió conservar la API y eliminar las inicializaciones descartables mediante anotaciones de pureza locales. Crear subpaths exigiría cambios a los consumidores. Limitarse a medir dejaría intacto el coste actual. No modificar las reglas globales de efectos secundarios, CSS, dependencias ni el presupuesto de la entrada completa de 57 344 B sin comprimir y 16 384 B gzip.

Verificar en builds independientes el analizador, el registro, los proveedores local y remoto y PXIcon. Preservar las exportaciones, el saneamiento, el comportamiento SSR y la identidad del icono de respaldo. Las pruebas deben funcionar en el monorepo y sobre el paquete instalado desde tarball.
