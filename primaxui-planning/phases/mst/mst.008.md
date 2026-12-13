# MST.008 · Vista adaptable y scroll

**Pendiente** · Entrega 3 · Edición avanzada

**Requisitos previos** · [MST.002](../../phases/mst/mst.002.md), [PRE.003](../../phases/pre/pre.003.md), [ANI.017](../../phases/ani/ani.017.md), [ANI.018](../../phases/ani/ani.018.md)

**Skills** · [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Simular escritorio, tableta y móvil, desplazamiento, preferencia reducida, tema y RTL.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-studio`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Probar a 375, 768 y 1280 px. Cambiar simulación conserva el documento. La vista reducida muestra la alternativa prevista.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
