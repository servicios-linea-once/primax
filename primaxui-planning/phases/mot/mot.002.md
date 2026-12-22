# MOT.002 · Esquema y normalización

**Piloto Vue** · Requisitos del piloto — MOT.001, CFG.008. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#mot-002) · [ADR-0002](../../decisions/ADR-0002.md).

**Completada** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.001](../../phases/mot/mot.001.md), [CFG.008](../../PRIMAXUI_MASTER_PLAN.md)

**Skills** · [primaxui-architecture](../../../primaxui-preparacion/skills/primaxui-architecture/SKILL.md), [primaxui-headless](../../../primaxui-preparacion/skills/primaxui-headless/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Definir identidad, objetivo, disparador, fases, tiempos, curvas, alternativa reducida y versión del formato.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Una transición de 200 ms conserva sus valores tras normalizar dos veces. Una duración negativa o infinita identifica el campo inválido.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.

## Verificación y cierre (22 de diciembre de 2026)

- `deps: ["MOT.001", "CFG.008"]` cerradas. Revisión técnica automatizada por agente (sin revisión humana independiente registrada; `slm` no presente en entorno Linux remoto).
- `packages/motion/tests/spec.test.ts` (15 pruebas): doble `normalize` idempotente, `0` permitido y rechazo con nombre de campo para `-1`, `Infinity`, `NaN`, `'100'` y campos obligatorios ausentes.
- Cobertura v8 de `spec.ts`: `92,3 %` stmts / `88,88 %` branch / `100 %` funcs / `91,66 %` líneas. `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (`103/103`) en verde.

