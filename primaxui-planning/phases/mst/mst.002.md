# MST.002 · Lienzo y reproductor inicial

**Pendiente** · Entrega 2 · Biblioteca y editor inicial

**Requisitos previos** · [MST.001](../../phases/mst/mst.001.md), [ANI.001](../../phases/ani/ani.001.md), [ANI.003](../../phases/ani/ani.003.md), [MOT.006](../../phases/mot/mot.006.md)

**Skills** · [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Cargar una escena de botón y diálogo y editar duración, distancia y curva en vista previa inmediata.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-studio`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Cambiar de 200 a 120 ms actualiza una sola previsualización. Detenerla restaura los valores originales.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
