# MDT.001 · Medición en Studio

**Pendiente** · Entrega 4 · Studio web y local

**Requisitos previos** · [MST.005](../../phases/mst/mst.005.md), [MOT.004](../../phases/mot/mot.004.md)

**Skills** · [primaxui-performance](../../../primaxui-preparacion/skills/primaxui-performance/SKILL.md), [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Contabilizar tiempos, pistas, fotogramas tardíos y cancelaciones con instrumentación local activable.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tools/devtools/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Un guion con dos pistas y una cancelación muestra los recuentos correctos. Apagar la medición libera la suscripción.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
