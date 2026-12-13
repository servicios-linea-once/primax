# MMCP.002 · Compatibilidad de clientes

**Pendiente** · Entrega 6 · Extensiones opcionales

**Requisitos previos** · [MMCP.001](../../phases/mmcp/mmcp.001.md), [MAI.004](../../phases/mai/mai.004.md)

**Skills** · [primaxui-documentation](../../../primaxui-preparacion/skills/primaxui-documentation/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md), [primaxui-code-review](../../../primaxui-preparacion/skills/primaxui-code-review/SKILL.md)

## Resultado

Documentar y probar el mismo flujo en Codex, Claude Code y Antigravity según las capacidades de cada cliente.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tools/mcp/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Registrar versión y resultado por cliente. Una herramienta ausente produce una indicación clara y alternativa JSON.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
