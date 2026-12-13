# MST.007 · Transformaciones y efectos

**Pendiente** · Entrega 3 · Edición avanzada

**Requisitos previos** · [MST.005](../../phases/mst/mst.005.md), [ANI.016](../../phases/ani/ani.016.md), [ANI.020](../../phases/ani/ani.020.md), [ANI.023](../../phases/ani/ani.023.md)

**Skills** · [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Editar transformaciones 2D y 3D, trazados SVG, degradados y orden de composición en una misma escena.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-studio`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Guardar y reabrir una escena combinada reproduce el orden de transformaciones. Eliminar un efecto conserva los demás.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
