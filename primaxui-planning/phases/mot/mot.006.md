# MOT.006 · Enlace Vue y renderizado inicial

**Piloto Vue** · Requisitos del piloto — MOT.005, CFG.009, HEAD.004. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mot-006) · [ADR-0002](../../decisions/ADR-0002.md).

**Pendiente** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.005](../../phases/mot/mot.005.md), [CFG.009](../../PRIMAXUI_MASTER_PLAN.md), [HEAD.004](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-headless](../../../primaxui-preparacion/skills/primaxui-headless/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Conectar Transition y TransitionGroup con presencia, entrada, permanencia y salida. Separar el punto de entrada de Vue.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Renderizar en servidor sin DOM, hidratar sin salto y alternar dos aperturas rápidas. El último estado solicitado prevalece.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
