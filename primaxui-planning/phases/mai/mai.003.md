# MAI.003 · Proveedores externos opcionales

**Pendiente** · Entrega 6 · Extensiones opcionales

**Requisitos previos** · [MAI.001](../../phases/mai/mai.001.md)

**Skills** · [primaxui-security](../../../primaxui-preparacion/skills/primaxui-security/SKILL.md), [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Seleccionar proveedor y modelo, mostrar datos enviados y coste disponible, solicitar permiso y limitar contexto.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tools/motion-ai`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Con permiso denegado se generan cero solicitudes. Un tiempo agotado o límite de servicio conserva la edición local.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
