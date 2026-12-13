# MAI.001 · Propuestas editables y consentimiento

**Pendiente** · Entrega 6 · Extensiones opcionales

**Requisitos previos** · [MEX.001](../../phases/mex/mex.001.md), [MST.009](../../phases/mst/mst.009.md)

**Skills** · [primaxui-security](../../../primaxui-preparacion/skills/primaxui-security/SKILL.md), [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Separar solicitud, respuesta estructurada, validación, comparación, aceptación y deshacer. Permitir desactivar IA.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tools/motion-ai`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Descartar una propuesta deja el proyecto idéntico. Aceptar crea una operación reversible. Con IA apagada el editor funciona offline.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
