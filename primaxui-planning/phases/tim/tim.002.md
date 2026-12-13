# TIM.002 · Reloj y sincronización

**Pendiente** · Entrega 3 · Edición avanzada

**Requisitos previos** · [TIM.001](../../phases/tim/tim.001.md), [MOT.005](../../phases/mot/mot.005.md)

**Skills** · [primaxui-headless](../../../primaxui-preparacion/skills/primaxui-headless/SKILL.md), [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Coordinar secuencias, paralelismo, desfases, ciclos, búsqueda, inversión y cambio de velocidad.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion/src/timeline`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Una secuencia de 600 ms termina en 300 ms a velocidad doble. Un salto no duplica eventos. Cancelar el padre detiene los hijos.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
