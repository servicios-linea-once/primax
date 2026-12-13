# PHY.002 · Interrupción y continuidad

**Pendiente** · Entrega 3 · Edición avanzada

**Requisitos previos** · [PHY.001](../../phases/phy/phy.001.md), [MOT.005](../../phases/mot/mot.005.md)

**Skills** · [primaxui-headless](../../../primaxui-preparacion/skills/primaxui-headless/SKILL.md), [primaxui-performance](../../../primaxui-preparacion/skills/primaxui-performance/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Conservar posición y velocidad al cambiar de objetivo y aplicar el estado final si se reduce el movimiento.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion/src/physics`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Invertir tres veces sin saltos de posición. Al desmontar no queda un fotograma pendiente.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
