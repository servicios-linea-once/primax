# PRE.002 · Registro de presets y carga selectiva

**Pendiente** · Entrega 2 · Biblioteca y editor inicial

**Requisitos previos** · [PRE.001](../../phases/pre/pre.001.md), [MOT.005](../../phases/mot/mot.005.md)

**Skills** · [primaxui-design-system](../../../primaxui-preparacion/skills/primaxui-design-system/SKILL.md), [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Separar metadatos, fábrica y demo de cada receta. Exponer importaciones individuales y preservar presets de usuario.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-presets`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Importar Fade conserva su receta sin incluir Confetti. Rechazar dos registros con el mismo ID sin alterar el catálogo anterior.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
