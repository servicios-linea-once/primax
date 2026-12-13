# MDESK.003 · Validación por plataforma

**Pendiente** · Entrega 7 · Escritorio

**Requisitos previos** · [MDESK.002](../../phases/mdesk/mdesk.002.md)

**Skills** · [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-security](../../../primaxui-preparacion/skills/primaxui-security/SKILL.md), [primaxui-release](../../../primaxui-preparacion/skills/primaxui-release/SKILL.md)

## Resultado

Preparar paquetes candidatos y pruebas de compatibilidad independientes por sistema operativo.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `apps/motion-desktop`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Registrar instalación, apertura, guardado y desinstalación en cada plataforma. Una plataforma no probada queda pendiente.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
