# MQA.004 · Entrega web y local

**Pendiente** · Entrega 5 · Distribución Vue y calidad

**Requisitos previos** · [MQA.003](../../phases/mqa/mqa.003.md), [MCLI.001](../../phases/mcli/mcli.001.md), [MST.010](../../phases/mst/mst.010.md), [MEX.002](../../phases/mex/mex.002.md)

**Skills** · [primaxui-release](../../../primaxui-preparacion/skills/primaxui-release/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-documentation](../../../primaxui-preparacion/skills/primaxui-documentation/SKILL.md)

## Resultado

Verificar instalación limpia, accesibilidad, temas, idiomas, documentación, avisos, compatibilidad y recuperación offline.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tests/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar datos de prueba reproducibles y registrar entorno, versión y criterios de comparación.

## Prueba de aceptación

Un consumidor nuevo compila y abre un proyecto exportado. Adjuntar informe de CI, revisión independiente y excepciones por resolver.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
