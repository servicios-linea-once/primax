# MOT.001 · Contrato y límites del monorepo

**Piloto Vue** · Requisitos del piloto — CFG.001. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mot-001) · [ADR-0002](../../decisions/ADR-0002.md).

**Pendiente** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [CFG.001](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-phase-manager](../../../primaxui-preparacion/skills/primaxui-phase-manager/SKILL.md), [primaxui-memory](../../../primaxui-preparacion/skills/primaxui-memory/SKILL.md)

## Resultado

Delimitar los cinco paquetes, los puntos de entrada opcionales y el contrato MotionSpec v1.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Un diagrama de importaciones admite UI sola y Motion solo. Una dependencia desde el núcleo hacia Studio debe fallar en revisión.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
