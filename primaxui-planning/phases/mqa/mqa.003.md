# MQA.003 · Rendimiento y aislamiento

**Pendiente** · Entrega 5 · Distribución Vue y calidad

**Requisitos previos** · [MQA.002](../../phases/mqa/mqa.002.md), [MDT.001](../../phases/mdt/mdt.001.md), [MST.011](../../phases/mst/mst.011.md), [CFG.023](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-performance](../../../primaxui-preparacion/skills/primaxui-performance/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md), [primaxui-code-review](../../../primaxui-preparacion/skills/primaxui-code-review/SKILL.md)

## Resultado

Medir tamaño comprimido, latencia, memoria y coste de fotogramas en UI sola, núcleo, catálogo y editor.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tests/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar datos de prueba reproducibles y registrar entorno, versión y criterios de comparación.

## Prueba de aceptación

Comparar cinco repeticiones por escenario en el mismo equipo y comprobar el presupuesto aprobado. Detectar importaciones opcionales accidentales.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
