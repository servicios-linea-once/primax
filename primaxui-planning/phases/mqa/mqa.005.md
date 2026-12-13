# MQA.005 · Integraciones opcionales

**Pendiente** · Entrega 6 · Extensiones opcionales

**Requisitos previos** · [MQA.004](../../phases/mqa/mqa.004.md), [MAD.002](../../phases/mad/mad.002.md), [MAD.003](../../phases/mad/mad.003.md), [MAD.004](../../phases/mad/mad.004.md), [MAD.005](../../phases/mad/mad.005.md), [MAI.002](../../phases/mai/mai.002.md), [MAI.003](../../phases/mai/mai.003.md), [MAI.004](../../phases/mai/mai.004.md), [MMCP.002](../../phases/mmcp/mmcp.002.md), [MMCP.003](../../phases/mmcp/mmcp.003.md), [MDT.002](../../phases/mdt/mdt.002.md), [MCLI.002](../../phases/mcli/mcli.002.md)

**Skills** · [primaxui-security](../../../primaxui-preparacion/skills/primaxui-security/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md), [primaxui-release](../../../primaxui-preparacion/skills/primaxui-release/SKILL.md)

## Resultado

Validar cada extensión por separado y el caso de todas las extensiones desactivadas.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tests/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar datos de prueba reproducibles y registrar entorno, versión y criterios de comparación.

## Prueba de aceptación

Publicar internamente la matriz de compatibilidad, costes, licencias y fallos aislados. Mantener disponible el flujo manual local.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
