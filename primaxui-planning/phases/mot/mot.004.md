# MOT.004 · Controlador y ciclo de vida

**Piloto Vue** · Requisitos del piloto — MOT.002, HEAD.034. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mot-004) · [ADR-0002](../../decisions/ADR-0002.md).

**Pendiente** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.002](../../phases/mot/mot.002.md), [HEAD.034](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-headless](../../../primaxui-preparacion/skills/primaxui-headless/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Unificar reproducción, pausa, reanudación, inversión, cancelación, finalización y limpieza por elemento y propiedad.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Con reloj simulado, pausar en 80 ms congela el progreso. Cancelar dos veces emite un único resultado y desmontar libera recursos.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
