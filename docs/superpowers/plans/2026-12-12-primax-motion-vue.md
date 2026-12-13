# PrimaxUI y Motion · Plan de ejecución paralela para Vue

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development after authorization. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo** · Validar el alta de participantes con y sin animaciones antes de completar el catálogo.

**Arquitectura** · UI funciona sola. El motor no importa UI. El consumidor monta el enlace opcional de Vue y selecciona recetas independientes. [ADR-0002](../../../primaxui-planning/decisions/ADR-0002.md) define qué evidencias permiten avanzar.

**Tecnologías** · Vue 3, TypeScript strict, Vite, pnpm, Vitest, Playwright, CSS y WAAPI propios.

**Especificación** · [Diseño de Motion](../specs/2026-12-12-primax-motion-design.md). Estrategia B aprobada. Interfaces, rutas nuevas y tiempos propuestos para el piloto. Opción D autorizada. Piloto implementado localmente, en verificación MQA.001.

## Condiciones comunes

- Solo entrega 1. Sin Studio, proveedores, Laravel, publicación ni dependencias externas nuevas. El sistema y el apagado global prevalecen. Preservar SSR, tipos, CSS estático, teclado y semántica.
- Antes de cambiar código guardar versión de Node y pnpm, commit de referencia, hardware, navegador y resultados de `pnpm build`, `pnpm typecheck`, `pnpm test` y `pnpm test:e2e`. La referencia histórica es 26 pruebas unitarias y 12 comprobaciones de Chrome. Investigar cualquier diferencia.
- Cada tarea usa una rama aislada. Los pasos de prueba se ejecutan antes y después del cambio. Si el requisito ya funciona, comprobar el control negativo en una copia y registrar evidencia sin modificar producción. Ningún fallo por ausencia del ejecutor cuenta como prueba válida.
- En MOT.001 coordinar los manifiestos, el lockfile, los comandos de compilación y test y los puntos de entrada. Cada autor trabaja en su módulo. Un integrador reúne exports y configuración antes de MOT.007. El paquete de UI conserva sus pruebas actuales. El comando raíz de test solo cubre UI.
- En MOT.007 revisar también `packages/ui/src/components/button/PXButton.vue`, `packages/ui/src/components/input/PXInput.vue`, `packages/ui/src/components/dialog/PXDialog.vue` y `packages/ui/src/components/table/PXTable.vue`. Consumir el servicio por inyección opcional, sin importaciones del motor desde UI.
- Al integrar repetir los cuatro comandos de referencia y los dos filtros de pruebas nuevos. Exigir revisión independiente y documentación ES/EN. Si falla una tarea, detener solo sus dependientes, revertir su cambio aislado y repetir la prueba del consumidor. Registrar evidencias en PROGRESS y HANDOFF antes de continuar.

## Orden más temprano por dependencias

Una fila reúne tareas que pueden empezar al mismo nivel. Cada tarea espera solo a los requisitos de su ficha. El resto del catálogo continúa según el índice general.

| Nivel | PrimaxUI | Motion |
| --- | --- | --- |
| 1 | CFG.001 | — |
| 2 | CFG.008 | MOT.001 |
| 3 | CFG.009, DS.031, HEAD.034 | MOT.002 |
| 4 | CFG.017, HEAD.004 | MOT.003, MOT.004 |
| 5 | — | PRE.001, MOT.005 |
| 6 | — | MOT.006, ANI.001, ANI.003 |
| 7 | — | MOT.007 |
| 8 | — | MQA.001 |

<a id="cfg-001"></a>

### [CFG.001 · Alcance y ADR](../../../primaxui-planning/phases/cfg/cfg.001-alcance-y-adr.md)

**Requisitos del piloto** · ninguno  
**Especialidades** · primaxui-architecture, primaxui-phase-manager, primaxui-security  
**Archivos** · `primaxui-planning/decisions/ADR-0001.md`, `packages/ui/package.json`

- [ ] Reservar `pilot/cfg-001` tras verificar los requisitos.
- [ ] Buscar los cuatro exports en packages/ui/src/index.ts y contrastarlos con el ADR. Registrar diferencias sin cambiar la API.
- [ ] Ejecutar `pnpm build` y registrar el fallo esperado o la evidencia existente.
- [ ] UI sola conserva PXButton, PXInput, PXDialog, PXTable y style.css. Registrar la referencia de tamaño compilado y los resultados sin Motion.
- [ ] Repetir `pnpm build` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(CFG.001): Alcance y ADR"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="cfg-008"></a>

### [CFG.008 · TypeScript strict](../../../primaxui-planning/phases/cfg/cfg.008-typescript-strict.md)

**Requisitos del piloto** · CFG.001  
**Especialidades** · primaxui-architecture, primaxui-testing, primaxui-phase-manager  
**Archivos** · `tsconfig.base.json`, `apps/playground/src/motion-types.ts`

- [ ] Reservar `pilot/cfg-008` tras verificar los requisitos.
- [ ] En el consumidor escribir const ms: number = '200'. Exigir TS2322. Si compila, revisar la inclusión del archivo y strict.
- [ ] Ejecutar `pnpm typecheck` y registrar el fallo esperado o la evidencia existente.
- [ ] Usar const ms: number = 200 y conservar el caso inválido bajo @ts-expect-error en una prueba de tipos. Confirmar que quitar el error provoca TS2578.
- [ ] Repetir `pnpm typecheck` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(CFG.008): TypeScript strict"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-001"></a>

### [MOT.001 · Contrato y límites del monorepo](../../../primaxui-planning/phases/mot/mot.001.md)

**Requisitos del piloto** · CFG.001  
**Especialidades** · primaxui-architecture, primaxui-phase-manager, primaxui-memory  
**Archivos** · `packages/motion/package.json`, `packages/motion-presets/package.json`, `packages/ui/tests/motion-boundaries.test.ts`

- [ ] Reservar `pilot/mot-001` tras verificar los requisitos.
- [ ] Probar que la regla de dependencias rechaza @primaxui/motion-studio como dependencia ficticia del núcleo y acepta el grafo real. Debe fallar si la regla permite ambos.
- [ ] Ejecutar `pnpm test` y registrar el fallo esperado o la evidencia existente.
- [ ] Definir paquetes privados ESM, tipos y compilación con herramientas ya aprobadas. Separar ./vue con Vue como peer opcional. La raíz del motor no importa Vue, UI, presets, Studio ni adaptadores. Presets solo consume el contrato. No instalar proveedores.
- [ ] Repetir `pnpm test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.001): Contrato y límites del monorepo"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="cfg-009"></a>

### [CFG.009 · Vue 3 y compilación](../../../primaxui-planning/phases/cfg/cfg.009-vue-3-y-compilaci-n.md)

**Requisitos del piloto** · CFG.008  
**Especialidades** · primaxui-architecture, primaxui-testing, primaxui-phase-manager  
**Archivos** · `apps/playground/src/main.ts`, `apps/playground/vite.config.ts`

- [ ] Reservar `pilot/cfg-009` tras verificar los requisitos.
- [ ] Probar en copia local una ruta CSS inexistente de UI. Vite debe rechazar la importación.
- [ ] Ejecutar `pnpm build` y registrar el fallo esperado o la evidencia existente.
- [ ] Restituir @primaxui/ui/style.css y consumir los cuatro exports desde el paquete compilado. Verificar que el consumidor funciona sin registrar Motion.
- [ ] Repetir `pnpm build` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(CFG.009): Vue 3 y compilación"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="ds-031"></a>

### [DS.031 · Reduced motion](../../../primaxui-planning/phases/ds/ds.031-reduced-motion.md)

**Requisitos del piloto** · CFG.008  
**Especialidades** · primaxui-design-system, primaxui-accessibility, primaxui-testing  
**Archivos** · `packages/ui/src/internal/reducedMotion.ts`, `packages/ui/tests/reducedMotion.test.ts`

- [ ] Reservar `pilot/ds-031` tras verificar los requisitos.
- [ ] Simular matchMedia ausente y luego un evento change de false a true. Exigir una sola notificación tras dos montajes con limpieza intermedia.
- [ ] Ejecutar `pnpm test` y registrar el fallo esperado o la evidencia existente.
- [ ] Definir observeReduced(notify: (value: boolean) => void): () => void. Leer prefers-reduced-motion al montar, emitir el valor actual y retirar el listener al limpiar. En SSR devolver limpieza vacía. Transferir el valor al servicio opcional.
- [ ] Repetir `pnpm test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(DS.031): Reduced motion"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="head-034"></a>

### [HEAD.034 · Animation](../../../primaxui-planning/phases/head/head.034-animation.md)

**Requisitos del piloto** · CFG.008  
**Especialidades** · primaxui-headless, primaxui-testing, primaxui-accessibility  
**Archivos** · `packages/ui/src/internal/animation.ts`, `packages/ui/tests/animation.test.ts`

- [ ] Reservar `pilot/head-034` tras verificar los requisitos.
- [ ] Iniciar dos operaciones sobre la misma propiedad. Completar la antigua después de iniciar la nueva. Su callback debe quedar invalidado.
- [ ] Ejecutar `pnpm test` y registrar el fallo esperado o la evidencia existente.
- [ ] Acordar el puerto estructural Run con finish(): void y cancel(): void. Asociar ejecución por elemento y propiedad con WeakMap. Cancelar la anterior antes de reemplazarla y soltar referencias al desmontar. El motor implementa el puerto sin importar UI.
- [ ] Repetir `pnpm test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(HEAD.034): Animation"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-002"></a>

### [MOT.002 · Esquema y normalización](../../../primaxui-planning/phases/mot/mot.002.md)

**Requisitos del piloto** · MOT.001, CFG.008  
**Especialidades** · primaxui-architecture, primaxui-headless, primaxui-testing  
**Archivos** · `packages/motion/src/spec.ts`, `packages/motion/tests/spec.test.ts`

- [ ] Reservar `pilot/mot-002` tras verificar los requisitos.
- [ ] Con un documento v1 válido de 200 ms comprobar expect(normalize(normalize(spec))).toEqual(normalize(spec)). Para -1, NaN e Infinity exigir error con la ruta durationMs.
- [ ] Ejecutar `pnpm --filter @primaxui/motion test` y registrar el fallo esperado o la evidencia existente.
- [ ] Definir normalize(input: unknown): MotionSpec. Validar version 1, id, target, trigger, recipe, delayMs, durationMs, easing y reduced. Rechazar valores no finitos, tiempos negativos y versiones desconocidas. Conservar cero. Para el piloto aceptar fade y scale con alternativa estática.
- [ ] Repetir `pnpm --filter @primaxui/motion test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.002): Esquema y normalización"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="cfg-017"></a>

### [CFG.017 · Playwright y navegadores](../../../primaxui-planning/phases/cfg/cfg.017-playwright-y-navegadores.md)

**Requisitos del piloto** · CFG.009  
**Especialidades** · primaxui-testing, primaxui-accessibility, primaxui-code-review  
**Archivos** · `apps/playground/tests/playground.test.mjs`

- [ ] Reservar `pilot/cfg-017` tras verificar los requisitos.
- [ ] Comparar el resultado de matchMedia con la preferencia opuesta a la emulada para comprobar que la prueba detecta el desacuerdo.
- [ ] Ejecutar `pnpm test:e2e` y registrar el fallo esperado o la evidencia existente.
- [ ] Usar page.emulateMedia({ reducedMotion: 'reduce' }) y repetir con no-preference en contextos aislados. Confirmar teclado, densidad y tema a 375 y 1280 px en Chrome.
- [ ] Repetir `pnpm test:e2e` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(CFG.017): Playwright y navegadores"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="head-004"></a>

### [HEAD.004 · Presence](../../../primaxui-planning/phases/head/head.004-presence.md)

**Requisitos del piloto** · CFG.009  
**Especialidades** · primaxui-headless, primaxui-testing, primaxui-accessibility  
**Archivos** · `packages/ui/src/internal/presence.ts`, `packages/ui/tests/presence.test.ts`

- [ ] Reservar `pilot/head-004` tras verificar los requisitos.
- [ ] Simular abrir, cerrar, reabrir y completar el cierre antiguo. Exigir que la última apertura siga presente y el foco permanezca dentro.
- [ ] Ejecutar `pnpm test` y registrar el fallo esperado o la evidencia existente.
- [ ] Definir setOpen(open: boolean): number y complete(token: number): void por instancia. Incrementar el token en cada cambio y desmontar solo si coincide con el último cierre. Restaurar foco una vez al disparador vigente.
- [ ] Repetir `pnpm test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(HEAD.004): Presence"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-003"></a>

### [MOT.003 · Política de movimiento](../../../primaxui-planning/phases/mot/mot.003.md)

**Requisitos del piloto** · MOT.002, DS.031  
**Especialidades** · primaxui-accessibility, primaxui-design-system, primaxui-testing  
**Archivos** · `packages/motion/src/policy.ts`, `packages/motion/tests/policy.test.ts`

- [ ] Reservar `pilot/mot-003` tras verificar los requisitos.
- [ ] Resolver una instancia expresiva con bloqueo global y después con reduced activo. Exigir duración cero en ambos casos y al activar reduced durante la ejecución.
- [ ] Ejecutar `pnpm --filter @primaxui/motion test` y registrar el fallo esperado o la evidencia existente.
- [ ] Definir resolvePolicy(layers: readonly Policy[], reduced: boolean): Policy con profile, durationMs y disabled. Combinar aplicación, tema, componente e instancia. Aplicar límites del dispositivo y bloqueo global al final. Al cambiar a reducido invocar finish en las ejecuciones activas y limpiar el registro.
- [ ] Repetir `pnpm --filter @primaxui/motion test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.003): Política de movimiento"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-004"></a>

### [MOT.004 · Controlador y ciclo de vida](../../../primaxui-planning/phases/mot/mot.004.md)

**Requisitos del piloto** · MOT.002, HEAD.034  
**Especialidades** · primaxui-architecture, primaxui-headless, primaxui-testing  
**Archivos** · `packages/motion/src/controller.ts`, `packages/motion/tests/controller.test.ts`

- [ ] Reservar `pilot/mot-004` tras verificar los requisitos.
- [ ] Con reloj simulado avanzar 80 de 200 ms, pausar, avanzar 50 ms y exigir progreso 0.4. Invertir, reanudar y cancelar dos veces. Exigir un único resultado.
- [ ] Ejecutar `pnpm --filter @primaxui/motion test` y registrar el fallo esperado o la evidencia existente.
- [ ] Definir createController(durationMs: number, now: () => number) con play, pause, resume, reverse, seek(ms), finish y cancel. Guardar tiempo acumulado, dirección y resultado finished o cancelled. Un estado terminal ignora llamadas tardías. Cero termina en el mismo ciclo.
- [ ] Repetir `pnpm --filter @primaxui/motion test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.004): Controlador y ciclo de vida"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="pre-001"></a>

### [PRE.001 · Seis perfiles de movimiento](../../../primaxui-planning/phases/pre/pre.001.md)

**Requisitos del piloto** · MOT.003  
**Especialidades** · primaxui-design-system, primaxui-accessibility, primaxui-testing  
**Archivos** · `packages/motion-presets/src/profiles.ts`, `packages/motion-presets/tests/profiles.test.ts`

- [ ] Reservar `pilot/pre-001` tras verificar los requisitos.
- [ ] Verificar que profile() usa smooth, profile('none') dura cero y custom con duración negativa produce diagnóstico y valor seguro.
- [ ] Ejecutar `pnpm --filter @primaxui/motion-presets test` y registrar el fallo esperado o la evidencia existente.
- [ ] Exponer profile(name?: ProfileName, customMs?: number) con durationMs y diagnostic opcional. Proponer none 0, minimal 100, smooth 200, expressive 300 y cinematic 500 ms. Validar custom y aplicar siempre la política de accesibilidad del motor.
- [ ] Repetir `pnpm --filter @primaxui/motion-presets test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(PRE.001): Seis perfiles de movimiento"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-005"></a>

### [MOT.005 · CSS y Web Animations API](../../../primaxui-planning/phases/mot/mot.005.md)

**Requisitos del piloto** · MOT.003, MOT.004  
**Especialidades** · primaxui-architecture, primaxui-headless, primaxui-testing  
**Archivos** · `packages/motion/src/animate.ts`, `packages/motion/tests/animate.test.ts`

- [ ] Reservar `pilot/mot-005` tras verificar los requisitos.
- [ ] Repetir un fundido con y sin Element.animate. Interrumpir sobre un elemento con transform previo. Comparar estilos antes y después y comprobar que no quedan listeners ni temporizadores.
- [ ] Ejecutar `pnpm --filter @primaxui/motion test` y registrar el fallo esperado o la evidencia existente.
- [ ] Implementar animate(el: HTMLElement, frames: Keyframe[], spec: MotionSpec) con el controlador. Usar WAAPI si está disponible, transición CSS para dos extremos y keyframes CSS para secuencias. Guardar estilos propios, restaurarlos al cancelar y evitar que una operación antigua sobrescriba la nueva. Con cero finalizar sin reloj.
- [ ] Repetir `pnpm --filter @primaxui/motion test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.005): CSS y Web Animations API"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-006"></a>

### [MOT.006 · Enlace Vue y renderizado inicial](../../../primaxui-planning/phases/mot/mot.006.md)

**Requisitos del piloto** · MOT.005, CFG.009, HEAD.004  
**Especialidades** · primaxui-architecture, primaxui-headless, primaxui-testing  
**Archivos** · `packages/motion/src/vue.ts`, `packages/motion/tests/vue.test.ts`

- [ ] Reservar `pilot/mot-006` tras verificar los requisitos.
- [ ] Renderizar en Node sin window, hidratar en DOM y alternar dos aperturas antes del fin. Exigir cero avisos de hidratación y un solo cierre efectivo.
- [ ] Ejecutar `pnpm --filter @primaxui/motion test` y registrar el fallo esperado o la evidencia existente.
- [ ] Crear createMotionPlugin() desde ./vue. Proveer un servicio opcional con Symbol.for('primaxui.motion.v1'). Vincular Transition y TransitionGroup mediante hooks JS con done una sola vez y cancelación al desmontar. Conectar presencia mediante el contrato estructural y registrar preferencias solo en cliente.
- [ ] Repetir `pnpm --filter @primaxui/motion test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.006): Enlace Vue y renderizado inicial"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="ani-001"></a>

### [ANI.001 · Fade](../../../primaxui-planning/phases/ani/ani.001.md)

**Requisitos del piloto** · MOT.005  
**Especialidades** · primaxui-design-system, primaxui-accessibility, primaxui-testing  
**Archivos** · `packages/motion-presets/src/fade.ts`, `packages/motion-presets/tests/fade.test.ts`

- [ ] Reservar `pilot/ani-001` tras verificar los requisitos.
- [ ] Probar entrada seguida de salida antes de finalizar. Exigir opacidad restaurada y ausencia de capa invisible. Con reduced el error debe ser visible de inmediato.
- [ ] Ejecutar `pnpm --filter @primaxui/motion-presets test` y registrar el fallo esperado o la evidencia existente.
- [ ] Exportar fade(enter: boolean): Keyframe[] con opacity de 0 a 1 o recorrido inverso. Aplicar sobre el mensaje existente sin alterar anuncios ni desplazar el campo.
- [ ] Repetir `pnpm --filter @primaxui/motion-presets test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(ANI.001): Fade"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="ani-003"></a>

### [ANI.003 · Scale](../../../primaxui-planning/phases/ani/ani.003.md)

**Requisitos del piloto** · MOT.005  
**Especialidades** · primaxui-design-system, primaxui-accessibility, primaxui-testing  
**Archivos** · `packages/motion-presets/src/scale.ts`, `packages/motion-presets/tests/scale.test.ts`

- [ ] Reservar `pilot/ani-003` tras verificar los requisitos.
- [ ] Probar que los extremos se invierten al salir y que cancelar deja intacto el transform original. Verificar Escape y foco en la integración.
- [ ] Ejecutar `pnpm --filter @primaxui/motion-presets test` y registrar el fallo esperado o la evidencia existente.
- [ ] Exportar scale(enter: boolean): Keyframe[] con scale de 0.98 a 1 sobre una capa interior centrada. Invertir al salir. Omitir escala con reduced y mantener el posicionamiento exterior.
- [ ] Repetir `pnpm --filter @primaxui/motion-presets test` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(ANI.003): Scale"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mot-007"></a>

### [MOT.007 · Integración de los cuatro componentes](../../../primaxui-planning/phases/mot/mot.007.md)

**Requisitos del piloto** · MOT.006, ANI.001, ANI.003, PRE.001  
**Especialidades** · primaxui-component, primaxui-enterprise, primaxui-accessibility  
**Archivos** · `apps/playground/src/App.vue`, `apps/playground/src/main.ts`, `apps/playground/tests/playground.test.mjs`

- [ ] Reservar `pilot/mot-007` tras verificar los requisitos.
- [ ] Enviar un nombre vacío, corregir, abrir y cerrar con Escape a mitad de entrada. Reabrir y confirmar dos veces. Exigir un alta, foco restaurado y selección persistente al paginar.
- [ ] Ejecutar `pnpm test:e2e` y registrar el fallo esperado o la evidencia existente.
- [ ] Habilitar el plugin solo en la demo de Motion. Conservar la ruta sin servicio. Usar Scale en el botón de acción, Fade en el error, ambos en el diálogo y Fade al insertar fila por ID. Mantener href nativo, selección global y guardia de save independiente del fin visual.
- [ ] Repetir `pnpm test:e2e` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MOT.007): Integración de los cuatro componentes"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.

<a id="mqa-001"></a>

### [MQA.001 · Aceptación del núcleo Vue](../../../primaxui-planning/phases/mqa/mqa.001.md)

**Requisitos del piloto** · MOT.007, CFG.017  
**Especialidades** · primaxui-testing, primaxui-accessibility, primaxui-code-review  
**Archivos** · `apps/playground/tests/playground.test.mjs`, `packages/motion/tests/vue.test.ts`, `primaxui-planning/PROGRESS.md`

- [ ] Reservar `pilot/mqa-001` tras verificar los requisitos.
- [ ] Comparar UI sola, smooth, none y smooth con preferencia reducida. Forzar en la prueba una fila duplicada y verificar que el recuento la detecta antes de retirar esa perturbación.
- [ ] Ejecutar `pnpm test:e2e` y registrar el fallo esperado o la evidencia existente.
- [ ] Registrar igualdad de datos, foco y anuncios. Repetir el cambio de preferencia en caliente, SSR e hidratación. Empaquetar UI, motor y presets con pnpm pack desde cada paquete. Consumir los tarballs en copia limpia del playground. Comparar bytes y comprobar ausencia de Studio y adaptadores en los módulos compilados.
- [ ] Repetir `pnpm test:e2e` con el caso válido y el negativo. Ambos deben pasar con sus expectativas respectivas.
- [ ] Revisar el diff aislado y registrar solo los cambios propios con `git commit -m "pilot(MQA.001): Aceptación del núcleo Vue"` si hubo cambios. Adjuntar evidencia y revisión aunque solo se haya validado trabajo previo.
