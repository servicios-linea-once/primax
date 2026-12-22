# PRE.001 · Seis perfiles de movimiento

**Piloto Vue** · Requisitos del piloto — MOT.003. [Plan de ejecución](../../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md#pre-001) · [ADR-0002](../../decisions/ADR-0002.md).

**Completada** · Entrega 1 · Núcleo Vue

**Requisitos previos** · [MOT.003](../../phases/mot/mot.003.md)

**Skills** · [primaxui-design-system](../../../primaxui-preparacion/skills/primaxui-design-system/SKILL.md), [primaxui-accessibility](../../../primaxui-preparacion/skills/primaxui-accessibility/SKILL.md), [primaxui-testing](../../../primaxui-preparacion/skills/primaxui-testing/SKILL.md)

## Resultado

Definir none, minimal, smooth, expressive, cinematic y custom con tiempos, curvas y distancias por contexto.

## Trabajo previsto

- [ ] Verificar las evidencias de las dependencias y reservar la fase con responsable y rama.
- [ ] Especificar entradas, resultado y fallo esperado en el área propuesta `packages/motion-presets`. Revisar el [contrato compartido](../../../docs/superpowers/specs/2026-12-12-primax-motion-design.md).
- [ ] Preparar primero el caso de aceptación. Validar la modificación por su punto de entrada público y registrar las limitaciones observadas.

## Prueba de aceptación

Sin configuración se obtiene smooth. Con none el resultado es inmediato. Un custom inválido devuelve diagnóstico y valores seguros.

## Cierre

- [ ] Adjuntar resultados reproducibles, revisión independiente y documentación ES/EN aplicable. En caso de regresión, revertir el cambio aislado y repetir la prueba de su consumidor.
- [ ] Registrar commit, evidencia y riesgos en [PROGRESS](../../PROGRESS.md) y [HANDOFF](../../context/HANDOFF.md). Consultar el [plan maestro de Motion](../../PRIMAX_MOTION_MASTER_PLAN.md) para la siguiente entrega.

## Verificación y cierre (22 de diciembre de 2026)

- `deps: ["MOT.003"]` cerrada. Revisión técnica automatizada por agente (sin revisión humana independiente registrada; `slm` no presente en entorno Linux remoto).
- `packages/motion-presets/tests/profiles.test.ts` (14 pruebas): `smooth` por defecto (`200 ms`), `none` (`0 ms`), `minimal` (`100 ms`), `expressive` (`300 ms`), `cinematic` (`500 ms`), `custom` válido, y fallback seguro + diagnóstico para valores inválidos (`undefined`, `-1`, `NaN`, `Infinity`, `-Infinity`).
- Cobertura v8 de `@primaxui/motion-presets`: **100 %** en todos los módulos (`profiles.ts`, `fade.ts`, `scale.ts`).

