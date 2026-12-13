# MOT.007 · Integración de los cuatro componentes

**Piloto Vue** · Requisitos del piloto — MOT.006, ANI.001, ANI.003, PRE.001. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mot-007) · [ADR-0002](../../decisions/ADR-0002.md).

**Pendiente** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.006](../../phases/mot/mot.006.md), [ANI.001](../../phases/ani/ani.001.md), [ANI.003](../../phases/ani/ani.003.md), [PRE.001](../../phases/pre/pre.001.md)

**Skills** · [primaxui-component](../../../primaxui-preparacion/skills/primaxui-component/SKILL.md), [primaxui-enterprise](../../../primaxui-preparacion/skills/primaxui-enterprise/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md)

## Resultado

Usar una microinteracción de botón, aparición del mensaje del campo, apertura del diálogo y alta de fila en la tabla del playground.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/ui/src/components y apps/playground`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Completar el flujo de participante con teclado en smooth y none. Escape devuelve el foco, el envío es único y la selección entre páginas persiste.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
