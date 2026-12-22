# MOT.003 · Política de movimiento

**Piloto Vue** · Requisitos del piloto — MOT.002, DS.031. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mot-003) · [ADR-0002](../../decisions/ADR-0002.md).

**Completada** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.002](../../phases/mot/mot.002.md), [DS.031](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-design-system](../../../primaxui-preparacion/skills/primaxui-design-system/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Resolver la configuración por instancia, componente, tema y aplicación, con preferencias del sistema y límites de rendimiento.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Al cambiar a movimiento reducido en plena ejecución se llega al estado correcto y se libera el observador. Una instancia no puede reactivar un bloqueo global.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.

## Verificación y cierre (22 de diciembre de 2026)

- `deps: ["MOT.002", "DS.031"]` cerradas. Revisión técnica automatizada por agente (sin revisión humana independiente registrada; `slm` no presente en entorno Linux remoto).
- `packages/motion/src/policy.ts`: cobertura v8 **100 %** (`stmts`, `branch`, `funcs`, `lines`).
- `packages/motion/tests/spec.test.ts` + `packages/motion/tests/vue.test.ts` (6 pruebas): reducción en vivo, limpieza de listener `matchMedia` al desmontar, entorno sin `matchMedia`, y precedencia global `none`/`disabled` no anulable por instancia ni SO.

