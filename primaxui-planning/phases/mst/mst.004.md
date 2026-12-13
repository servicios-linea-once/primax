# MST.004 · Historial y edición accesible

**Pendiente** · Entrega 3 · Edición avanzada

**Requisitos previos** · [MST.002](../../phases/mst/mst.002.md), [HEAD.029](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Mover y ordenar capas por arrastre o teclado, con deshacer, rehacer y agrupación de operaciones.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-studio`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Un arrastre genera una entrada de historial. Repetirlo con teclado produce el mismo orden. Cancelar devuelve el foco.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
