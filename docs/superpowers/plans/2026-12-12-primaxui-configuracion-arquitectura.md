# PrimaxUI · Plan de ejecución de Configuración y Arquitectura

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Track each step with the checkboxes.

**Objetivo** · Cerrar el primer bloque CFG con arquitectura verificable, política MIT y procedencia documentada.

**Arquitectura** · Vue 3 y Vite validan el contrato público de UI. El playground activa Motion por su entrada Vue, con presets opcionales. Los registros de licencias y procedencia acompañan los artefactos que se preparen para distribuir.

**Tecnologías** · Vue 3, TypeScript strict, Vite, pnpm 12.15.0, PowerShell, Vitest y Playwright.

**Especificación** · [Diseño aprobado](../specs/2026-12-12-primaxui-configuracion-arquitectura-design.md).

## Condiciones comunes

- PrimaxUI desarrolla el catálogo con código propio. Nuxt UI y PrimeVue sirven de referencias funcionales.
- El primer consumidor es Vue 3 con Vite. Laravel se aborda en una entrega posterior.
- MIT se aplicará a todo el código propio que se publique, incluidos UI, Motion, presets, Studio y los adaptadores propios. Las dependencias y recursos de terceros conservan su licencia y avisos.
- La secuencia del índice es CFG.001 → CFG.002 → CFG.003. Registrar evidencia por fase en [PROGRESS](../../../primaxui-planning/PROGRESS.md) y [HANDOFF](../../../primaxui-planning/context/HANDOFF.md).
- Antes de cada fase consultar `git status --short`. Usar rama de fase si Git permite escribir. Si Git sigue bloqueado, registrar la evidencia como local y mantener el estado de cierre abierto. Preparar cambios para el commit de su fase, sin incluir archivos ajenos.
- La instalación limpia completa corresponde al monorepo. Distinguir sus resultados de los del consumidor empaquetado. La publicación sigue su fase y autorización propias.

## Tarea 1 · CFG.001 · Alcance y ADR

**Requisitos** · Ninguno. **Skills** · primaxui-architecture, primaxui-phase-manager, primaxui-testing.

**Archivos** · Actualizar `primaxui-planning/decisions/ADR-0001.md`, `primaxui-planning/ARCHITECTURE.md` y la sección de integración inicial en `PLAN_DESARROLLO.md`. Revisar `packages/ui/src/index.ts`, `packages/ui/package.json`, `packages/motion/package.json` y `apps/playground/src/main.ts`.

**Entrada** · Primer consumidor confirmado y contratos ya implementados. **Salida** · ADR con cuatro componentes, tipos, hoja CSS y ruta opcional de Motion.

- [ ] Registrar `node --version`, `pnpm --version` y el estado inicial de Git. Comparar el ADR con el código y registrar discrepancias, incluida la descripción condicional sobre Nuxt y Laravel del plan general.
- [ ] Compilar la base y comprobar el contrato público con el siguiente control. Para verificar el control negativo, usar una copia temporal del consumidor e intentar importar una ruta CSS inexistente. Vite debe rechazarla.

```powershell
pnpm build
if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación' }
$ui = Get-Content packages/ui/package.json -Raw | ConvertFrom-Json
$entry = Get-Content packages/ui/src/index.ts -Raw
foreach ($component in 'PXButton','PXInput','PXDialog','PXTable') {
  if ($entry -notmatch "default as $component\b") { throw "Falta $component" }
}
foreach ($file in $ui.exports.'.'.types, $ui.exports.'.'.import, $ui.exports.'./style.css') {
  if (-not (Test-Path (Join-Path packages/ui $file))) { throw "Falta $file" }
}
```

- [ ] Documentar `@primaxui/ui` con los cuatro componentes, los tipos y `@primaxui/ui/style.css`. Registrar `observeReduced` como export auxiliar usado por el piloto. Incorporar el siguiente mapa en ARCHITECTURE.md, con dirección de consumo:

```text
playground → @primaxui/ui → Vue
playground → @primaxui/motion/vue (opcional)
playground → @primaxui/motion-presets (opcional)
```

- [ ] Alinear el alcance con Vue y Vite primero. Registrar SSR e hidratación del enlace Vue entre las evidencias existentes de Motion. Verificar que UI sola funciona, que la ruta animada se carga de forma explícita y que Studio, los adaptadores y Laravel pertenecen a entregas posteriores.
- [ ] Ejecutar `pnpm typecheck`, `pnpm test` y `pnpm test:e2e`. Usar `$env:PX_BROWSER_CHANNEL = 'chrome'` si se ejecuta con Chrome instalado. Confirmar enlace nativo de PXButton, selección global y persistente de PXTable, formulario y foco, y las rutas con y sin movimiento. Registrar versiones, resultados y discrepancias.
- [ ] Revisar las tres modificaciones documentales frente a ADR-0001 y ADR-0002. Registrar evidencia en PROGRESS y HANDOFF. Commit previsto `docs(cfg.001): concretar arquitectura y alcance de Vue`.

## Tarea 2 · CFG.002 · Licencias, avisos y marca

**Requisitos** · CFG.001. **Skills** · primaxui-security, primaxui-release, primaxui-documentation.

**Archivos** · Actualizar `primaxui-planning/LICENSE_POLICY.md`, `primaxui-planning/DEPENDENCY_INVENTORY.md` y los avisos aplicables de `packages/ui/THIRD_PARTY_NOTICES.md`. Preparar `LICENSE` y los metadatos de los tres manifiestos en `packages/ui`, `packages/motion` y `packages/motion-presets`.

**Entrada** · Alcance del ADR, lockfile, tarballs y política MIT aprobada. **Salida** · Registro con nombre, versión, uso, licencia, aviso, evidencia y estado por entrada, y revisión separada de marca y nombre npm.

- [ ] Verificar el titular y año con documentación existente. Si no se puede determinar el titular, preguntarlo antes de redactar el archivo definitivo. Avanzar en paralelo con el inventario y los avisos.
- [ ] En una copia limpia, ejecutar `pnpm install --frozen-lockfile --ignore-scripts`. Registrar el resultado. Luego usar `pnpm -r list --depth Infinity --json` para contrastar el inventario con `pnpm-lock.yaml`. Si la instalación falla, extraer del lockfile la lista resuelta y distinguir las entradas verificadas de las que siguen sin evidencia.
- [ ] Revisar los manifiestos y los textos de licencia de las versiones resueltas. Registrar si cada paquete se distribuye dentro del artefacto, lo aporta el consumidor o se usa en desarrollo. Preparar un inventario legible por máquina para la revisión posterior del SBOM. Incluir las dependencias transitivas relevantes y comprobar qué código y recursos aparecen en los paquetes.
- [ ] Actualizar LICENSE_POLICY.md con la decisión aprobada. Usar el texto MIT de una fuente oficial para `LICENSE` e incorporar los datos de titularidad confirmados. Declarar `"license": "MIT"` en cada paquete propio preparado. Adjuntar a cada tarball el texto y los avisos aplicables. Conservar los valores existentes de `private`.
- [ ] Ejecutar `pnpm build` y `pnpm --filter @primaxui/ui pack --pack-destination "$PWD/tmp/cfg-002"`. Repetir con los filtros `@primaxui/motion` y `@primaxui/motion-presets`. Listar los archivos de cada tarball con `tar -tf` y comprobar la presencia de la licencia, avisos requeridos y entradas compiladas. En una copia del inventario, retirar la evidencia de una dependencia distribuida y comprobar que la revisión la clasifica como pendiente.
- [ ] Consultar el registro npm para el nombre propuesto y la fuente oficial de marcas para el mercado acordado. Registrar consulta, fecha, ámbito y coincidencias. Si el alcance territorial requiere una decisión y el repositorio no lo indica, consultarlo sin pausar la auditoría técnica.
- [ ] Registrar resultados en PROGRESS y HANDOFF. Commit previsto `docs(cfg.002): documentar licencia y avisos de PrimaxUI`.

## Tarea 3 · CFG.003 · Referencias y procedencia

**Requisitos** · CFG.002. **Skills** · primaxui-architecture, primaxui-security, primaxui-code-review.

**Archivos** · Crear `primaxui-planning/UPSTREAM_REFERENCES.md`. Vincularlo desde `primaxui-planning/DEPENDENCY_INVENTORY.md` y la ficha CFG.003.

**Entrada** · Inventario y avisos de CFG.002. **Salida** · Registro separado por uso funcional o incorporación autorizada.

- [ ] Para cada referencia realmente consultada, registrar proyecto, URL, etiqueta o commit, fecha, ruta o sección, comportamiento observado y uso. Asociar la versión al artefacto consultado. Si un material histórico carece de versión comprobable, registrar el hecho y volver a verificar el comportamiento en una revisión identificable.
- [ ] Contrastar el contrato del paquete y los componentes propios con el inventario existente. Revisar manifiestos y lockfile para distinguir una referencia documental de una dependencia. Para cada aporte incorporado, registrar archivo, licencia, titularidad, avisos, modificaciones y aprobación. Para una referencia funcional registrar el criterio observable implementado y la prueba asociada.
- [ ] Revisar casos positivos y negativos. La fila de referencia funcional con versión y criterio debe resultar trazable. En una copia del registro, la fila de incorporación sin origen o licencia debe quedar incompleta e impedir aceptar ese aporte. No afirmar procedencia histórica a partir de una similitud visual.
- [ ] Comprobar enlaces y referencias, registrar la revisión en PROGRESS y HANDOFF, y preparar el commit `docs(cfg.003): registrar referencias y procedencia`.
