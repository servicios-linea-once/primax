# Seguridad
Validar entrada y SVG; CSP y SSR seguros; evitar HTML no confiable, proteger datos y secretos, escanear dependencias y commits, mantener SBOM. Reportes de vulnerabilidad por canal privado a definir antes del lanzamiento. No declarar cumplimiento sin evidencia.


## Comprobaciones del workspace

- `pnpm check:secrets` revisa archivos de texto versionados y nuevos que Git no ignora. Ante una coincidencia muestra archivo, línea y tipo, sin reproducir el valor. El conjunto de patrones es acotado. La opción `--history` recorre los blobs alcanzables por las referencias locales. No incluye referencias que no estén disponibles en el clon.
- `pnpm audit --audit-level high` consulta los avisos del registro. Si el registro es inaccesible, la auditoría queda sin resultado.
- El [SBOM CycloneDX del workspace](sbom.cdx.json) deriva de las versiones del lockfile y del [inventario de licencias](DEPENDENCY_LICENSES.json). Incluye herramientas y dependencias condicionales. Para distribución se revisan por separado los contenidos de los tarballs y los avisos que les corresponden.

```powershell
pnpm -r list --lockfile-only --depth Infinity --json > tmp/workspace-tree.json
node scripts/create-sbom.mjs tmp/workspace-tree.json primaxui-planning/sbom.cdx.json
```
