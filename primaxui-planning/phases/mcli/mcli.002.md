# MCLI.002 · Validación y exportación por lotes

**Pendiente** · Entrega 5 · Distribución Vue y calidad

**Requisitos previos** · [MCLI.001](../../phases/mcli/mcli.001.md), [MEX.002](../../phases/mex/mex.002.md), [MEX.003](../../phases/mex/mex.003.md), [MEX.004](../../phases/mex/mex.004.md)

**Skills** · [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md), [primaxui-documentation](../../../primaxui-preparacion/skills/primaxui-documentation/SKILL.md)

## Resultado

Validar proyectos y generar archivos con diagnósticos estables para automatización.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tools/cli/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Con dos proyectos válidos y uno incompatible, identificar cada resultado y devolver fallo agregado sin pisar salidas anteriores.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
