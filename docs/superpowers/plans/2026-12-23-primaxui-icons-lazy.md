# PXIcon lazy · ICON.026 Implementation Plan

> Ejecutar con Superpowers `executing-plans` y una revisión independiente final, o con `subagent-driven-development` si el usuario elige revisión por tarea. Marcar cada paso al verificarlo.

**Objetivo** — Mostrar el icono solicitado cuando su adaptador termine de cargar, conservando el respaldo durante la espera.

**Arquitectura** — `PXIcon` mantiene la resolución síncrona. Tras el montaje, un cargador por contexto resuelve únicamente nombres ausentes y entrega la definición al renderizador actual.

**Tecnologías** — Vue 3, TypeScript, Vitest en Node y jsdom, Vue Test Utils, Playwright.

**Diseño aprobado** — [Carga diferida de PXIcon](../specs/2026-12-23-primaxui-icons-lazy-design.md) en `5c2c39f`. Rama `feat/icons-lazy`, base `047217c`.

## Condiciones de ejecución

> **Excepción autorizada** — El usuario permitió implementar ICON.026 en la rama aislada mientras ICON.025 sigue en curso. La reserva quedó en `da5ed4f`. El cierre de ambas fases sigue pendiente.

- [ ] Antes de implementar, confirmar el cierre de ICON.025 en [PROGRESS](../../../primaxui-planning/PROGRESS.md). Para las pruebas pendientes de Firefox y WebKit seguir el [relevo](../../../primaxui-planning/context/HANDOFF.md). Actualizar la rama con el cierre y reservar ICON.026 según las reglas del proyecto.
- Mantener `@primaxui/ui/icons` sin CSS ni dependencias nuevas. Límites de 57 344 B sin comprimir y 16 384 B gzip. Margen inicial de 2 346 B y 1 967 B respectivamente.
- Sin red implícita, APIs del navegador en código de producción, nuevos proveedores, precarga masiva ni cambios en ICON.027 y posteriores.

## Riesgos que debe cubrir la revisión

1. El respaldo síncrono cuenta como encontrado y podría impedir la carga del original.
2. La hidratación podría iniciar una consulta antes del montaje.
3. Una respuesta antigua podría reemplazar un nombre más reciente.
4. Dos consumidores del mismo icono podrían compartir por error el respaldo.
5. Dos proveedores con la misma clave podrían compartir datos entre contextos.

## 1. Contrato de PXIcon y primer render

- [x] RED en `packages/ui/tests/icons-renderer.test.ts` (Node) y el nuevo `packages/ui/tests/icons-lazy.test.ts` (jsdom). Montar `PXIconProvider` con un adaptador cuyo `load` sea una promesa controlada. Para `lazy: true`, exigir cero consultas en SSR, hidratación sin avisos, una consulta al montar, respaldo visible y sustitución por el SVG al resolver. Comprobar que `lazy` no aparece como atributo HTML y que se conservan etiqueta, tamaño y saneamiento.
- [x] Probar también sin prop, con `lazy: false`, definición directa, acierto del registro y adaptador síncrono. En cada caso esperar cero llamadas a `load`.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/icons-renderer.test.ts tests/icons-lazy.test.ts`. Confirmar el fallo por ausencia de carga tras el montaje.
- [x] GREEN en `packages/ui/src/icons/renderer.ts`. Declarar `lazy: { type: Boolean, default: false }`. Reutilizar `usePXIcons()` y `context.resolve`. Tras `onMounted`, permitir carga solo para cadenas válidas con origen `missing` o `fallback`. Usar `createIconLoader(context).load(name, { fallback: null })` y una referencia superficial para el resultado. Dar prioridad al acierto síncrono del original.
- [x] Repetir las pruebas hasta que pasen. Guardar en `feat(icons): cargar PXIcon bajo demanda tras el montaje`.

## 2. Cambios reactivos, errores y concurrencia

- [x] RED en `packages/ui/tests/icons-lazy.test.ts`. Invertir el orden de resolución de A y B y exigir que B permanezca. Activar y desactivar `lazy`, desmontar con una consulta pendiente y rechazar una promesa. Comprobar ausencia de errores sin capturar, resultados obsoletos y reintentos automáticos.
- [x] Montar dos instancias con el mismo nombre y respaldos distintos. Exigir una única consulta y respaldos independientes incluso al fallar. Verificar que desmontar una instancia conserva el resultado de la otra y que dos contextos independientes consultan sus propios adaptadores.
- [x] Ejecutar `pnpm --filter @primaxui/ui exec vitest run tests/icons-lazy.test.ts tests/icons-cache-loader.test.ts`. Confirmar que al menos la deduplicación falla antes del cambio.
- [x] GREEN en `packages/ui/src/icons/renderer.ts`. Compartir el cargador con un `WeakMap<PXIconContext, PXIconLoader>` privado. Observar nombre y activación tras montar. Limpiar el resultado al cambiar la entrada e invalidar la entrega anterior mediante la limpieza del observador. Mantener el respaldo local y dejar terminar las consultas compartidas.
- [x] Repetir la suite del paso anterior y la de SSR. Guardar en `feat(icons): aislar cargas tardías y compartir solicitudes por contexto`.

## 3. Contrato distribuido, revisión y cierre

- [x] En `apps/playground/tests/types/public-api.ts` comprobar que `InstanceType<typeof PXIcon>['$props']` acepta `lazy: true` y rechaza un número con `@ts-expect-error`. En `apps/playground/fixtures/ui-only/App.vue` consumir `<PXIcon name="demo:dot" lazy />` sin red. Comprobar tipos con `pnpm typecheck`.
- [x] Formatear los archivos tocados. Ejecutar `pnpm format:check`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm pkg:check`, `pnpm check:bundle`, `pnpm check:secrets` y `pnpm test:e2e`. Ejecutar el smoke de tarballs de `.github/workflows/ci.yml`. Guardar en `test(icons): verificar lazy en consumidores del paquete`.
- [x] Revisar de forma independiente el diff contra la base actualizada. Resolver hallazgos importantes con pruebas de regresión y repetir la verificación. Documentar comandos, conteos, tamaño y commits en `primaxui-planning/PROGRESS.md`, `primaxui-planning/context/HANDOFF.md` y `primaxui-planning/phases/icon/icon.026-lazy-loading.md`.
- [ ] Repetir el playground en Firefox y WebKit según el relevo. Registrar el cierre solo con evidencia completa, antes de pasar a otra fase.
