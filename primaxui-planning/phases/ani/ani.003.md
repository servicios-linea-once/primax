# ANI.003 · Scale

**Piloto Vue** · Requisitos del piloto — MOT.005. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#ani-003) · [ADR-0002](../../decisions/ADR-0002.md).

**Pendiente** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.005](../../phases/mot/mot.005.md)

**Skills** · [primaxui-design-system](../../../primaxui-preparacion/skills/primaxui-design-system/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Variar escala alrededor del centro del diálogo sin desplazar el foco.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-presets/src/effects`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar la receta Scale con variante reducida, cancelación, ejemplo reproducible y carga individual. Registrar sus propiedades compatibles en el catálogo.

## Prueba de aceptación

Abrir y cerrar con Escape durante la transición restaura la escala y el foco. Reducido omite el zoom.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
