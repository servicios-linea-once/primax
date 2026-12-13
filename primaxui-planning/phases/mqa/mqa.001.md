# MQA.001 · Aceptación del núcleo Vue

**Piloto Vue** · Requisitos del piloto — MOT.007, CFG.017. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mqa-001) · [ADR-0002](../../decisions/ADR-0002.md).

**En curso** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.007](../../phases/mot/mot.007.md), [CFG.017](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-code-review](../../../primaxui-preparacion/skills/primaxui-code-review/SKILL.md)

## Resultado

Verificar SSR, hidratación, foco, interrupción, movimiento reducido, tipos y consumo desde paquete local.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `tests/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar datos de prueba reproducibles y registrar entorno, versión y criterios de comparación.

## Prueba de aceptación

Comparar con UI sin Motion. Los cuatro flujos pasan en modo normal y reducido sin importar Studio ni adaptadores.

## Verificación del 12 de diciembre

[Resultados y pendientes](../../MOTION_VUE_QA.md). Se verificaron las tres correcciones de la revisión, el consumo local y los tiempos de fotograma.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
