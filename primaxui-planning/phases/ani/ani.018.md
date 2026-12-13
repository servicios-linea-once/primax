# ANI.018 · Scroll Reveal

**Pendiente** · Entrega 2 · Biblioteca y editor inicial

**Requisitos previos** · [PRE.002](../../phases/pre/pre.002.md), [HEAD.027](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-design-system](../../../primaxui-preparacion/skills/primaxui-design-system/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Revelar un elemento al entrar en la zona visible con repetición opcional.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-presets/src/effects`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar la receta Scroll Reveal con variante reducida, cancelación, ejemplo reproducible y carga individual. Registrar sus propiedades compatibles en el catálogo.

## Prueba de aceptación

Sin observador, en SSR y con movimiento reducido el contenido es visible. Tras el desmontaje cesa la observación.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.
