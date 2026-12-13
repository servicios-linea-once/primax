# PRE.001 · Seis perfiles de movimiento

**Piloto Vue** · Requisitos del piloto — MOT.003. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#pre-001) · [ADR-0002](../../decisions/ADR-0002.md).

**Pendiente** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.003](../../phases/mot/mot.003.md)

**Skills** · [primaxui-design-system](../../../primaxui-preparacion/skills/primaxui-design-system/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Definir none, minimal, smooth, expressive, cinematic y custom con tiempos, curvas y distancias por contexto.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-presets`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Sin configuración se obtiene smooth. Con none el resultado es inmediato. Un custom inválido devuelve diagnóstico y valores seguros.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
