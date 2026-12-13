# TIM.001 · Pistas y fotogramas clave

**Pendiente** · Entrega 3 · Edición avanzada

**Requisitos previos** · [MOT.002](../../phases/mot/mot.002.md), [MOT.004](../../phases/mot/mot.004.md)

**Skills** · [primaxui-headless](../../../primaxui-preparacion/skills/primaxui-headless/SKILL.md), [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Ordenar clips por pista, posición y duración. Definir solapamiento y muestreo de curvas Bézier.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion/src/timeline`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

En dos pistas, el fotograma en 150 ms coincide al reproducir y al buscar. Una superposición incompatible señala pista y tramo.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
