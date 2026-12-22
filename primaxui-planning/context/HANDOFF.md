# Handoff

## 22 de diciembre · `HEAD.035`–`HEAD.037` (`@primaxui/ui/engine`) en `feat/engine`

- **CI previo (`main` `8e718d5`):** corrida [`51144327091`](https://github.com/servicios-linea-once/primax/actions/runs/51144327091) — `ubuntu-latest` **success** (23 pasos), `windows-latest` **success** (23 pasos), `macos-latest` **cancelled** sin ejecutar pasos (`stepsCount: 0`, esperando asignación de runner macOS; conclusión global `failure`).
- **Plan Superpowers ejecutado (Native + TDD + revisor automatizado independiente `c56246126b24b6727ca1c99b8832a79a`):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-engine-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-engine.md). Rama `feat/engine` (base `8e718d5`, pendiente de integración en `main`).
- **Commits:** `05d1d8c` (spec/plan), `e9c773b` (`dom` + `zIndex`), `1a19646` (`layers`), `ded7aed` (`a11yEngine`), `69c1d8a` (export `@primaxui/ui/engine` + budget + `package-exports` + `public-api` + `ui-only` + `ci.yml`), `69293ea` (pase único de correcciones tras revisión automatizada independiente; no revisión humana).
- **Revisión independiente y correcciones (`69293ea`, RED→GREEN — 1 Critical, 5 Important + gaps de prueba):**
  - **Crítico corregido:** `ariaHideOutside` ahora añade a `ancestors` la cadena de ancestros de todo `[aria-live]` / `[data-px-live-region]` dentro de `root`, evitando silenciar regiones live anidadas en `<div id="app">` al abrir un modal teleportado en `<body>`.
  - **Importantes corregidos:** `ariaHideOutside([root])` devuelve no-op en vez de ocultar todos los hijos de `root`; `checkA11yBasics` y `resolveAccessibleName` usan `getRootNode()` / `container` para soportar subárboles desconectados y `ShadowRoot`; `readLabelText` clona `<label>` sin `input, select, textarea` y `resolveAccessibleName` evita el fallback `el.textContent` en controles de formulario (sin fugar texto de `<option>`); `useLayer` verifica `!manager.get(id)` en `sync()` para re-registrarse tras `clear()`/`unregister()` externo; `zIndex.ts` usa `Object.hasOwn(bases, level)` en `allocate()` y `getBase()` contra claves de prototipo (`toString`, `constructor`).
  - **Gaps cubiertos:** ciclo rechazado preservando `parentId` no nulo, ciclo forward-ref en `register()`, `parentId` reactivo y `layer.stop()` directo en `engine-layers.test.ts`; live region anidada, `ariaHideOutside([root])`, subárbol desconectado y `<label><select><option>` en `engine-a11y.test.ts`; `toString`/`constructor` en `engine-z-index.test.ts`.
- **Verificación (`69293ea`):** `prettier --write` + `format:check`, `lint`, `typecheck`, `pnpm test` (**350/350**: `ui` 302/302 en 57 archivos, `motion` 32/32 en 5 archivos, `motion-presets` 16/16 en 3 archivos), `pkg:check` (`publint --strict` + `attw` 🟢 en los **15** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `46 719 / 49 152 B` · `14 074 / 14 336 B` gzip; `UI headless`: `7 841 / 8 192 B` · `3 015 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI layers`: `16 801 / 18 432 B` · `5 612 / 6 144 B` gzip; `UI state`: `12 616 / 14 336 B` · `3 812 / 4 096 B` gzip; `UI a11y`: `9 159 / 12 288 B` · `3 320 / 4 096 B` gzip; `UI events`: `14 632 / 16 384 B` · `4 323 / 5 120 B` gzip; `UI interactions`: `16 098 / 16 384 B` · `5 007 / 5 120 B` gzip; `UI engine`: `14 885 / 16 384 B` · `4 817 / 5 120 B` gzip; `UI CSS`: `13 895 / 16 384 B` · `3 425 / 4 096 B` gzip; playground entry `112 372 / 118 784 B` · `42 041 / 45 056 B` gzip; chunks `5 047 / 8 192 B` · `2 502 / 4 096 B` gzip), `check:secrets` (`979` objetos de texto, `0` hallazgos) y **E2E + exports: Chromium `30/30` (`4` exports + `26` playground), Firefox `26/26`, WebKit `26/26`**. Nota: los consumidores tarball (`consumer` + `ui-only`) se ejecutaron sobre `69c1d8a` (`TARBALL_SMOKE=OK`, sin cambios posteriores en exports/API).
- **Decisiones (`Rulings`, 6 `Declined to judge` del revisor):**
  - Hermano oculto en `ariaHideOutside` anidado (`modalB` bajo el mismo wrapper permanece oculto por `A` hasta cerrar `A`): se mantiene ref-counting puro según spec y test.
  - `ariaHideOutside([])` (lista vacía): se mantiene comportamiento actual (spec en silencio).
  - `duplicate-id` en subárboles ocultos: se reporta siempre igual que linters HTML/a11y estándar.
  - `aria-labelledby` no recursivo: se mantiene `getElementById`/`querySelector` + `textContent` según spec.
  - `layerSeq` monotónico en SSR `useLayer()`: no muta `defaultLayerManager`; se mantiene.
  - Reparentado a `removed.parentId` en `unregister()` aunque no esté registrado: coincide con la redacción literal de la spec.
- **Minors diferidos:** restauración exacta de valor no vacío de `inert` (p. ej. `inert="inert"`); escape de dígito inicial sin `CSS.escape`; `.replace(/\s+/g, ' ').trim()` uniforme en `aria-label`/`aria-labelledby`/`alt`/`textContent`/`title`; `{ ...override, root: override?.root ?? options.root }` en `createA11yEngine.hideOutside`; no añadir no-op cleanup a `activeCleanups` en SSR; incluir `container` en chequeo `duplicate-id`; `role` case-insensitive para `presentation`/`none`; copias superficiales en `layers.value`; `trim()` de `id` en métodos secundarios de `createLayerManager`; evitar `emit()`/`onChange()` no-op en `bringToFront()`; leer `DEFAULT_Z_INDEX_BASE` directamente en fallback SSR de `useLayer()`.
- **Estado del plan (700 fases):** **93 `COMPLETADA`** (`21 CFG + 32 DS + 36 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **591 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/engine` en `main` tras confirmación del usuario; luego abordar **`ENG.001`+** o **`ICON.001`+** (nota: `HEAD.034` sigue `EN_CURSO` en el piloto Motion).

## 22 de diciembre · `HEAD.030`–`HEAD.033` (`@primaxui/ui/interactions`) en `feat/interactions`

- **CI previo (`main` `b452a47`):** corrida [`51137319371`](https://github.com/servicios-linea-once/primax/actions/runs/51137319371) — `ubuntu-latest` **success** (23 pasos), `windows-latest` **success** (23 pasos), `macos-latest` **cancelled** sin ejecutar pasos (`stepsCount: 0`, esperando asignación de runner macOS; conclusión global `failure`).
- **Plan Superpowers ejecutado (Native + TDD + revisor automatizado independiente `694222391264a336542d9db78c09a3d2`):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-interactions-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-interactions.md). Rama `feat/interactions` (base `b452a47`, pendiente de integración en `main`).
- **Commits:** `d214058` (spec/plan), `bf85763` (`dom` + `pointer`), `1a48103` (`touch`), `26eae12` (`gestures`), `3c97d29` (`virtualization`), `86c17ee` (export `@primaxui/ui/interactions` + budget + `package-exports` + `public-api` + `ui-only` + `ci.yml`), `47ce33d` (pase único de correcciones tras revisión automatizada independiente; no revisión humana).
- **Revisión independiente y correcciones (`47ce33d`, RED→GREEN — 2 Critical, 8 Important + fix `align: 'auto'`):**
  - **Críticos corregidos:** `gestures.ts` extrae `endPan()` llamado desde `startPinch()` tanto en `touch.onStart` como en `touch.onMove` (emite `onPanEnd` consistente al interrumpir un pan con pinch); `pointer.ts` (`cancelAll()`) y `touch.ts` (`resetAndCancel()`) ejecutan limpieza en `onCleanup` al cambiar `target`.
  - **Importantes corregidos:** `touch.ts` rastrea `baseIds: [number, number] | null` y reinicia base de pinch si cambian los IDs/orden de dedos; `gestures.ts` calcula `isDoubleTap` y actualiza `lastTapAt` antes de `onTap`, protege `onDoubleTap` con contador de generación `gen` (incrementado en `stop()`) y `!toValue(options.disabled)`, limpia `lastTapAt` en `longPress`/`panStart`/`startPinch`/`onCancel`/`disabled = true`, preserva `pinched = isPinching.value` en `pointer.onDown`, agrega `watch(disabled)` y revalida `toValue(options.disabled)` en el callback de `longPressTimer`; `pointer.ts` y `touch.ts` agregan guard síncrono `isDisabled.value` en `onPointerMove`/`endPointer`/`onTouchEnd` y `pointer.ts` libera captura previa si el mismo `pointerId` reingresa sobre otro elemento; `virtualization.ts` llama `onScroll()` junto a `updateViewport()` al montar/cambiar `containerRef` y `measureElement` rechaza índices no enteros, `< 0` o `>= items.length`.
  - **Ajustes adicionales en `47ce33d`:** `buildNextSample` en `pointer.ts` redujo el bundle de vuelta bajo el presupuesto original (`16 KiB / 5 KiB` gzip) y preserva `prev.pointerType` ante `pe.pointerType` vacío (Minor #3 resuelto); `virtualization.ts` alinea al inicio en `scrollToIndex(..., 'auto')` cuando `size > vp` (evita recortar la parte superior del ítem más alto que el viewport, detectado al ejecutar la suite); el test `ThrowingRO` quedó al final de `describe('useVirtualList')` porque `flushPostFlushCbs` de Vue 3.5 no envuelve `activePostFlushCbs` en `try/finally`.
- **Verificación (`47ce33d`):** `prettier --write` + `format:check`, `lint`, `typecheck`, `pnpm test` (**332/332**: `ui` 284/284 en 53 archivos, `motion` 32/32 en 5 archivos, `motion-presets` 16/16 en 3 archivos), `pkg:check` (`publint --strict` + `attw` 🟢 en los **14** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `46 719 / 49 152 B` · `14 074 / 14 336 B` gzip; `UI headless`: `7 841 / 8 192 B` · `3 015 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI layers`: `16 801 / 18 432 B` · `5 612 / 6 144 B` gzip; `UI state`: `12 616 / 14 336 B` · `3 812 / 4 096 B` gzip; `UI a11y`: `9 159 / 12 288 B` · `3 320 / 4 096 B` gzip; `UI events`: `14 632 / 16 384 B` · `4 323 / 5 120 B` gzip; `UI interactions`: `16 098 / 16 384 B` · `5 007 / 5 120 B` gzip; `UI CSS`: `13 895 / 16 384 B` · `3 425 / 4 096 B` gzip; playground entry `112 372 / 118 784 B` · `42 041 / 45 056 B` gzip; chunks `5 047 / 8 192 B` · `2 502 / 4 096 B` gzip), `check:secrets` (`968` objetos de texto, `0` hallazgos) y **E2E + exports: Chromium `30/30` (`4` exports + `26` playground), Firefox `26/26`, WebKit `26/26`**. Nota: los consumidores tarball (`consumer` + `ui-only`) se ejecutaron sobre `86c17ee` (`TARBALL_SMOKE=OK`, sin cambios posteriores en exports/API).
- **Decisiones (`Rulings`, 5 `Declined to judge` del revisor):**
  - `doubleTap` mantiene verificación solo temporal según spec (`dentro de doubleTapDelayMs`), sin umbral espacial.
  - `useTouch` mantiene fallback `scale: 1` cuando `baseDistance === 0` según spec.
  - `swipe` mantiene `durationMs === 0 || velocity >= swipeVelocity` según spec.
  - `pointerType` conserva el último tipo activo tras soltar hasta el siguiente `pointerdown` (la spec no exige reset).
  - `onTap` sigue disparándose antes de `onDoubleTap` en el segundo tap (`onTap` ×2 + `onDoubleTap` ×1).
- **Minors diferidos:** margen ajustado en `UI interactions` (`286 B` raw / `113 B` gzip libres); `touch.ts` no envuelve `rotation: metrics.angle - baseAngle` en el cruce `±180°`; `pointer.ts` usa `resolveDomElement(target)` en `onPointerDown` en vez de `ev.currentTarget`, listeners de `window` en fase burbuja (`stopPropagation()` hijo en `pointerup`/`pointercancel`) y fallback `new Event('pointercancel')`/`new Event('touchcancel')` sin propiedades de subclase; `virtualization.ts` recorre `O(clampedIndex)` en `scrollToIndex` incluso con `estimateSize` numérico, no recorta `scrollOffset` cuando `items` encoge o `viewportSize` crece sin scroll y `updateViewport()` sobrescribe `initialViewportSize` con `0` si `el.clientHeight === 0`; `gestures.ts` con `swipeThreshold: 0` emite `onSwipe('right')` en tap estacionario de `0 ms`; `interactions-pointer.test.ts` no coloca `nowSpy.mockRestore()` en `finally`/`afterEach`; nota de Vue 3.5: tests con watchers post-flush que lanzan intencionalmente (`ThrowingRO`) deben ejecutarse al final del archivo.
- **Estado del plan (700 fases):** **90 `COMPLETADA`** (`21 CFG + 32 DS + 33 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **594 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/interactions` en `main` tras confirmación del usuario, luego planificar **`HEAD.035`–`HEAD.037`** (`layer management`, `z-index`, `accessibility engine`) o **`ICON.001`+**.

## 22 de diciembre · `HEAD.025`–`HEAD.029` (`@primaxui/ui/events`) en `feat/events`

- **CI previo (`main` `54f1847`):** corrida [`51129353684`](https://github.com/servicios-linea-once/primax/actions/runs/51129353684) — `ubuntu-latest` **success**, `windows-latest` **success**, `macos-latest` **cancelled** sin ejecutar pasos (`steps: []`, ~15 min esperando asignación de runner macOS; conclusión global `failure`).
- **Plan Superpowers ejecutado (Native + TDD + revisor automatizado independiente `2027c715ee99993487972ccfefb1f758`):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-events-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-events.md). Rama `feat/events` (base `54f1847`, pendiente de integración en `main`).
- **Commits:** `ae65826` (spec/plan), `a1a90dc` (`target` + `eventManagement`), `0bd5458` (`resizeObserver`), `417cdca` (`intersectionObserver`), `e37a7c3` (`mutationObserver`), `2ece6ae` (`dragAndDrop`), `f7a20d6` (export `@primaxui/ui/events` + budget + `package-exports` + `public-api` + `ui-only` + `ci.yml`), `5b3456b` (pase único de correcciones tras revisión automatizada independiente; no revisión humana).
- **Revisión independiente y correcciones (`5b3456b`, RED→GREEN — 3 Critical, 8 Important):**
  - **Críticos corregidos:** `finishDrag` ejecuta `resetState()` antes de `zone.drop`/`zone.leave`/`onDragEnd` y `useDropZone.stop()` elimina la zona antes de `clearZone(zone)` (elimina deadlock global, leaks de listeners y doble `onDragEnd`); `intersectionObserver.ts` reconoce `DOMException` con `name === 'SyntaxError'` (no solo `instanceof SyntaxError`); `useDraggable` cancela drag ante `disabled = true` reactivo, ignora segundo `pointerdown` en `pendingStart` y verifica `activeDragSession !== null` al cruzar `threshold`.
  - **Importantes corregidos:** orden `onDragStart` antes de `onDragEnter` en teclado + snapshot de `payload` y guards tras callbacks reentrantes en `dragAndDrop.ts`; `Set<Element>` por observer en `intersectionObserver.ts` para batches parciales multi-target; guard `map.get(event) === set` en `createEventBus` tras `clear()`; guard SSR `typeof document === 'undefined'` en `useDropZone` (sin `watch` ni registro global en Node); revalidación `zone.isDisabled() || !zone.accept(payload)` en `finishDrag` contra carrera en el mismo tick; `onCleanup` antes del bucle `observe()` en los 3 observers; `Escape` global en `window` durante drag de teclado y sin `preventDefault()` durante `pendingStart`.
  - **Cobertura añadida:** `DOMException`, batch parcial, `target` dinámico + `scope.stop()` activo en RO/IO/MO, `observe()` con error no-`TypeError`, `unsub()`/`once` tras `clear()` y `stop()` síncrono en `eventManagement`, `useDropZone` SSR sin `scope.effects`, y regresión completa de `dragAndDrop` (`onDrop` throwing via evento `error`, reentrancia, `activePayload`, `cancel()` mid-drag, `threshold` exacto, `axis: 'y'`, `ArrowUp`, `textarea`/`select`/`contenteditable`, `metaKey`/`altKey`, `pointercancel` con `pointerId` distinto).
- **Verificación (`5b3456b`):** `format:check`, `lint`, `typecheck`, `pnpm test` (**307/307**: `ui` 259/259 en 48 archivos, `motion` 32/32 en 5 archivos, `motion-presets` 16/16 en 3 archivos), `pkg:check` (`publint --strict` + `attw` 🟢 en los **13** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `46 719 / 49 152 B` · `14 074 / 14 336 B` gzip; `UI headless`: `7 841 / 8 192 B` · `3 015 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI layers`: `16 801 / 18 432 B` · `5 612 / 6 144 B` gzip; `UI state`: `12 616 / 14 336 B` · `3 812 / 4 096 B` gzip; `UI a11y`: `9 159 / 12 288 B` · `3 320 / 4 096 B` gzip; `UI events`: `14 632 / 16 384 B` · `4 323 / 5 120 B` gzip; `UI CSS`: `13 895 / 16 384 B` · `3 425 / 4 096 B` gzip; playground entry `112 372 / 118 784 B` · `42 041 / 45 056 B` gzip; chunks `5 047 / 8 192 B` · `2 502 / 4 096 B` gzip), `check:secrets` (`955` objetos de texto, `0` hallazgos) y **E2E + exports: Chromium `30/30` (`4` exports + `26` playground), Firefox `26/26`, WebKit `26/26`**. Nota: los consumidores tarball (`consumer` + `ui-only`) se ejecutaron sobre `f7a20d6` (sin cambios posteriores en exports/API).
- **Decisiones (`Rulings`):**
  - Listeners efímeros de `window` en `dragAndDrop.ts` se adjuntan síncronamente en `pointerdown`/inicio de teclado (mientras listeners persistentes de `target` usan `useEventListener`), porque `useEventListener` usa `flush: 'post'` según spec y perdería `pointermove`/`pointerup` en el mismo tick.
  - `createEventBus.emit` mantiene iteración sobre snapshot `[...set]` según spec (no cancelación en vivo de hermanos si otro listener llama `off()`/`clear()`).
  - En modo teclado con `axis: 'x'`, las flechas ortogonales siguen ciclando zonas compatibles mientras `position`/`delta` se mantienen acotados al eje.
  - `position`/`delta` conservan el último valor tras drop/cancel hasta iniciar el siguiente drag (spec no exige reset).
- **Minors diferidos:** `onPointerDown` sin guard `isEditableTarget`; `readPointerId` con fallback `1` (posible colisión si falta `pointerId`); `findZoneAtPoint` sin `Number.isFinite` sobre rects ni orden `accept` tras hit-test; ausencia de cancelación por `window.blur` en drag de puntero; `activeDropZoneId` capturado en `enter` vs `getId()` en `drop`; `attributeOldValue: false` / `characterDataOldValue: false` activan `attributes`/`characterData` por chequeo `!== undefined`; getter que devuelve `Ref<Document>` en `resolveRoot`; getter de `options` devolviendo `{ once: true }` nuevo re-adjunta listener ya disparado en `useEventListener`; lectura doble de `value.$el` en `target.ts`; segundo arg de mock en `events-resize-observer.test.ts` + gaps menores (`capture` booleano, `eventName = ''`, `target = null` en RO, `void dragProps`/`void dropZoneProps` en `ui-only/App.vue`, regex `internal`/`reducedMotion` en `package-exports.test.mjs`).
- **Estado del plan (700 fases):** **86 `COMPLETADA`** (`21 CFG + 32 DS + 29 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **598 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/events` en `main` tras confirmación del usuario, luego planificar **`HEAD.030`–`HEAD.033`** (`virtualization`, `gestures`, `touch`, `pointer`) o **`ICON.001`+**.

## 22 de diciembre · `HEAD.020`–`HEAD.024` (`@primaxui/ui/a11y`) en `feat/a11y`

- **CI previo (`main` `6f61c05`):** corrida [`51114836604`](https://github.com/servicios-linea-once/primax/actions/runs/51114836604) — **100 % verde en `ubuntu-latest`, `windows-latest` y `macos-latest`** (ya con `timeout-minutes: 30`).
- **Plan Superpowers ejecutado (Native + TDD + revisor automatizado independiente `57683d6002f2a8cad8a95b979f58c8d8`):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-a11y-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-a11y.md). Rama `feat/a11y` (base `6f61c05`, pendiente de integración en `main`).
- **Commits:** `f22ec69` (spec/plan), `2bb2147` (`namespace`), `e1e6ec6` (`direction`), `866692a` (`uniqueId`), `e55b639` (`PXVisuallyHidden`), `4b6649e` (`announcer`/`PXLiveRegion`), `5e4879d` (export `@primaxui/ui/a11y` + budgets + `package-exports` + `public-api` + `ui-only` + `ci.yml`), `b794909` (pase único de correcciones tras revisión automatizada independiente; no revisión humana).
- **Revisión independiente y correcciones (`b794909`, RED→GREEN — 0 Critical, 4 Important):**
  - `announcer.ts`: `RegionState` independiente por nivel (`polite`/`assertive`) para RAF, `clearTimer`, `lastRawMessage` y `useSuffix`; `cancelRegionPending` al reemplazar nodo desconectado; guard `!document.body`; normalización de `politeness` en runtime a `'assertive' | 'polite'`; limpieza de `lastRawMessage`/`useSuffix`/`latestMessage` en `clear()` y `destroy()`.
  - `uniqueId.ts`: `const rawPrefix = options.prefix?.()?.trim()` para evitar que `prefix: '   '` ignore el namespace heredado de `PXNamespaceProvider`.
  - `PXVisuallyHidden.ts`: `watch(() => props.focusable)` resetea `focused.value = false` al desactivar `focusable` (evita revelar contenido tras `true → false → true`).
  - `direction.ts`: `usePXDirection(override)` solo sobrescribe `injected.value` cuando el valor recortado y en minúsculas es estrictamente `'ltr'` o `'rtl'`; vacío, `'auto'` o inválidos heredan la dirección padre.
- **Verificación (`b794909`):** `format:check`, `lint`, `typecheck`, `pnpm test` (**266/266**: `ui` 218/218 en 42 archivos, `motion` 32/32 en 5 archivos, `motion-presets` 16/16 en 3 archivos), `pkg:check` (`publint --strict` + `attw` 🟢 en los **12** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `46 719 / 49 152 B` · `14 074 / 14 336 B` gzip; `UI headless`: `7 841 / 8 192 B` · `3 015 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI layers`: `16 801 / 18 432 B` · `5 612 / 6 144 B` gzip; `UI state`: `12 616 / 14 336 B` · `3 812 / 4 096 B` gzip; `UI a11y`: `9 159 / 12 288 B` · `3 320 / 4 096 B` gzip; `UI CSS`: `13 895 / 16 384 B` · `3 425 / 4 096 B` gzip; playground entry `112 372 / 118 784 B` · `42 041 / 45 056 B` gzip; chunks `5 047 / 8 192 B` · `2 502 / 4 096 B` gzip), `check:secrets` (`940` objetos de texto, `0` hallazgos) y **E2E + exports: Chromium `30/30` (`4` exports + `26` playground), Firefox `26/26`, WebKit `26/26`**. Nota: los consumidores tarball (`consumer` + `ui-only`) se ejecutaron sobre `5e4879d` (sin cambios posteriores en exports/API).
- **Decisión (`Ruling`):** `usePXDirection(override)` hereda `injected.value` ante `''`, `'auto'` o valores inválidos para no pisar accidentalmente un subárbol RTL; diverge ligeramente de la redacción inicial de *Review Focus* del plan (que mencionaba `'ltr'`), mientras `normalizeDirection('auto')` standalone sigue devolviendo `'ltr'`.
- **Minors diferidos:** `[VISUALLY_HIDDEN_STYLE, cleanAttrs.style]` permite sobrescribir el ocultamiento sr-only en `PXVisuallyHidden.ts` y `PXLiveRegion`; `props.message || slots.default?.()` en `PXLiveRegion` oculta el slot por defecto si `message` solo tiene espacios; `sanitizeNamespacePrefix` lanza `TypeError` con entradas no-string en runtime y `cls('')` / `cls('btn', '   ', '   ')` / `id('')` no recortan segmentos vacíos; en `apps/playground/fixtures/ui-only/App.vue`, el skip link `href="#ui-only-name"` apunta al `id` del `<PXFormControl>` renderless en lugar del `<PXInput>`; gaps menores de prueba pendientes (`PXLiveRegion` slot con espacios y attrs reservados, reactividad de `prefix`/`dir`/`id`, fusión `style` string/object y encadenado `onFocusin`/`onFocusout` en `PXVisuallyHidden`, herencia de attrs con `applyDir: true`, `useAnnouncer()` en SSR Node), además de los minors previos (`PXButton.vue` `$attrs.disabled`, Fragment en `PXCollection`, etc.).
- **Estado del plan (700 fases):** **81 `COMPLETADA`** (`21 CFG + 32 DS + 24 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **603 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/a11y` en `main` tras confirmación del usuario, luego planificar **`HEAD.025`–`HEAD.029`** (event management, resize observer, intersection observer, mutation observer, drag and drop) o **`ICON.001`+**.

## 22 de diciembre · `HEAD.015`–`HEAD.019` (`@primaxui/ui/state`) en `feat/state`

- **CI previo (`main` `18040dc`):** corrida [`51098346120`](https://github.com/servicios-linea-once/primax/actions/runs/51098346120) — `ubuntu-latest` **success**, `windows-latest` **success**, `macos-latest` **cancelled** al límite de 15 min (`failure` global). Este bloque sube `timeout-minutes: 15 → 30` en `.github/workflows/ci.yml`.
- **Plan Superpowers ejecutado (Native + TDD + revisor automatizado independiente `6f346962c8440d026be15827dac23691`):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-state-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-state.md). Rama `feat/state` (base `18040dc`, pendiente de integración en `main`).
- **Commits:** `74da002` (spec/plan), `856fe02` (`useControllableState`), `9c8486c` (`createCollection`/`PXCollection`), `be355c9` (`useSelection`), `80742af` (`useFormControl`/`PXFormControl`), `7fefd39` (`useDisclosure`/`PXDisclosure`), `db47b03` (export `@primaxui/ui/state` + CI `timeout-minutes: 30`), `7b29e20` (pase único de correcciones tras revisión automatizada independiente; no revisión humana).
- **Revisión independiente y correcciones (`7b29e20`, RED→GREEN — 1 Critical, 6 Important):**
  - **Crítico corregido (`PXDisclosure`):** slot scoped ahora desempaqueta `ComputedRef`s (`PXDisclosureSlotProps`) con `SlotsType` para evitar volcados `__v_isref` en plantillas Vue (`v-bind="triggerProps"` / `contentProps`); corregido también `fixtures/ui-only/App.vue` (`:open="open" @open-change="open = $event"` sin `@click="open = true"` duplicado).
  - **Importantes corregidos:** `PXFormControl` desempaqueta `{ control: PXFormControlSnapshot }` con `SlotsType`; `PXDisclosure` `handleEscape` verifica `!isOpen.value` tras `nextTick` antes de enfocar el trigger (no roba foco si el modo controlado rechaza cerrar); `PXCollectionItem` reacciona a cambios en `props.id` (`unregister?.()` previo), invalida `orderVersion` al cambiar `setRef` post-mount e indexa por `id` único; `sortEntries` preasigna `rootOrder` en orden de registro y particiona `getRootNode()` / `DOCUMENT_POSITION_DISCONNECTED` (determinista y transitivo en multi-root/Shadow DOM); `useSelection` compara contra `rawState.value` y recorta `rawState` en cambio dinámico `multiple → single` no controlado.
- **Verificación (`7b29e20`):** `format:check`, `lint`, `typecheck`, `pnpm test` (**246/246**: `ui` 198 en 36 archivos, `motion` 32, `motion-presets` 16), `pkg:check` (`publint --strict` + `attw` 🟢 en los **11** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `46 719 / 49 152 B` · `14 074 / 14 336 B` gzip; `UI headless`: `7 841 / 8 192 B` · `3 015 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI layers`: `16 801 / 18 432 B` · `5 612 / 6 144 B` gzip; `UI state`: `12 616 / 14 336 B` · `3 812 / 4 096 B` gzip; `UI CSS`: `13 895 / 16 384 B`; playground entry `112 372 / 118 784 B`; chunks `5 047 / 8 192 B`), `check:secrets` (`926` objetos, `0` hallazgos), **E2E + exports: Chromium `30/30` (`4` exports + `26` playground), Firefox `26/26`, WebKit `26/26`**, y **consumidores tarball (`consumer` + `ui-only`) OK sobre `7b29e20`** (`package-exports` 4/4 + `vue-tsc` + `vite build`).
- **Decisión (`Ruling`):** desempaquetar refs en los slots scoped de `PXDisclosure` (`PXDisclosureSlotProps`) y `PXFormControl` (`PXFormControlSnapshot`) + `SlotsType`, manteniendo `ComputedRef`s en los composables `useDisclosure()` y `useFormControl()` para que las plantillas Vue funcionen con `v-bind` igual que `PXPresence`.
- **Minors diferidos:** `PXCollection`/`PXCollectionItem` sin unwrap de hijo único (Fragment); `name` sin `trim()`, `error: true` sin elemento de error (IDREF colgante), `aria-labelledby` siempre presente y `provide()` sin guard `getCurrentInstance()` en `formControl.ts`; `type="button"`/`disabled` sobre `<div role="button">`, `Enter`/`Space` en hijo interactivo, modificadores/`repeat`, `Space` en `<a href>`, `getElementById` en Shadow DOM y ausencia de `v-model:open` (`update:open`) en `disclosure.ts`; `PXButton.vue` sobrescribe `$attrs.disabled` con `nativeAttrs`; ampliar regex de aislamiento en `package-exports.test.mjs`; gaps menores de prueba (`undefined → controlled → undefined`, `clear()` en `single`, `tabs`/`newlines` en `extraDescribedBy`).
- **Estado del plan (700 fases):** **76 `COMPLETADA`** (`21 CFG + 32 DS + 19 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **608 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/state` en `main` tras confirmación del usuario (y verificar `macos-latest` con el nuevo `timeout-minutes: 30`), luego planificar **`HEAD.020`–`HEAD.024`** (unique-id SSR, accessible announcements, visually hidden, direction provider, namespace provider) o **`ICON.001`+**.

## 22 de diciembre · `HEAD.010`–`HEAD.014` (`@primaxui/ui/layers`) en `feat/layers`

- **CI previo (`main` `2b023ed`):** corrida [`51088587915`](https://github.com/servicios-linea-once/primax/actions/runs/51088587915) — `ubuntu-latest` **success**, `windows-latest` **success**, `macos-latest` **cancelled** (conclusión global `failure`; no se reporta como verde).
- **Plan Superpowers ejecutado (Native + TDD + revisor independiente `a0748feeab31dfda0f80602fa2b257fc`):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-layers-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-layers.md). Rama `feat/layers` (base `2b023ed`, pendiente de integración en `main`).
- **Commits:** `5fb4bd3` (spec/plan), `8a5ecc1` (`outsideInteraction`), `9c913bf` (`scrollLock` + adopción en `PXDialog.vue`), `6db9829` (`positioning` cero-deps + `autoUpdate`), `7929c0d` (`PXDismissableLayer` + `safeTag`), `ca9e378` (`PXOverlay`), `a7fad45` (export `@primaxui/ui/layers`), `ccf160b` (pase único de correcciones tras revisión automatizada independiente; no revisión humana).
- **Revisión independiente y correcciones (`ccf160b`, RED→GREEN — 0 Critical, 7 Important):**
  - `outsideInteraction.ts`: limpieza de `pointerStartedInside` en `pointercancel`, en `click` deshabilitado y bypass para clics de teclado (`detail === 0`); prueba de arrastre actualizada a `detail: 1`.
  - `PXDismissableLayer.ts`: `needsPointerAuto` concedido a capas activas en o por encima de la capa deshabilitadora más alta (resuelve hermanos no anidados); `syncPointerLock()` antes de `syncLayerFlags()` en `watch`; sanitización de `attrs` con `resolvePt`.
  - `PXOverlay.ts` + `safeTag.ts`: sanitización de `attrs` con `resolvePt` y `UNSAFE_TAGS` ampliado (`template`, `title`, `noscript`, `textarea`, `frame`, `frameset`, `applet`, `math`, `svg`, `img`, `input`, void tags).
  - `positioning.ts`: sanitización de rects no finitos (`anchor`, `floating`, `boundary`) y `removeProperty` para `--px-arrow-x`/`--px-arrow-y` obsoletos.
  - `scrollLock.ts`: resta de `borderLeftWidth + borderRightWidth` en contenedores propios (spec actualizada en `ccf160b`).
  - Gaps de prueba cubiertos: traspaso de `Escape` al padre al desmontar hijo, cancelación de `pointerDownOutside`/`focusOutside`/`interactOutside`, `active`/`ignore` dinámicos, `Escape` y `pointerEvents: auto` en hijo teleportado, `cancelAnimationFrame` en `cleanup()`, `scroll` y `RO` cleanup, `boundary` `Element`, fallback sin RAF, `lockScroll` dinámico, y aserción explícita de cero acoplamiento `headless`/`focus` en `package-exports.test.mjs`.
- **Verificación (`ccf160b`):** `format:check`, `lint`, `typecheck`, `pnpm test` (**218/218**: `ui` 170, `motion` 32, `motion-presets` 16), `pkg:check` (`publint --strict` + `attw` 🟢 en los **10** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `46 719 / 49 152 B` · `14 074 / 14 336 B` gzip; `UI headless`: `7 841 / 8 192 B` · `3 015 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI layers`: `16 801 / 18 432 B` · `5 612 / 6 144 B` gzip; `UI CSS`: `13 895 / 16 384 B`; playground entry `112 228 / 118 784 B`; chunks `5 047 / 8 192 B`), `check:secrets` (`912` objetos, `0` hallazgos) y **E2E + exports: Chromium `30/30` (`4` exports + `26` playground), Firefox `26/26`, WebKit `26/26`**. Nota: los consumidores tarball (`consumer` + `ui-only`) se ejecutaron sobre `a7fad45` (sin cambios posteriores en exports/API).
- **Decisiones (`Rulings`):**
  - Presupuesto de `UI layers` ajustado de `16 KiB / 5 KiB` gzip (propuesta inicial) a **`18 KiB / 6 KiB` gzip** (`16 801 B / 5 612 B` reales) tras reutilizar `resolvePt` desde `internal/customization.ts` (chunk compartido `customization-BaullHb4.js` `1.37 kB` / `0.68 kB` gzip) y añadir los endurecimientos de revisión; `headless` y `focus` permanecen dentro de sus límites.
  - `scrollLock.ts` diverge de la fórmula literal inicial del spec para restar bordes horizontales computados en contenedores propios (spec alineada en `ccf160b`).
- **Minors diferidos:** botones no primarios (`button !== 0`) / `ctrlKey` macOS en `outsideInteraction.ts`; documentar `CustomEvent('pointerDownOutside')` con `originalEvent.type === 'click'`; `focusin` sintético hacia `document.body`; unidades no-`px`/`!important`/`box-sizing: content-box` en `scrollLock.ts`; bloqueo en `<html>` cuando `document.documentElement` define `overflow-y: auto`/`scroll`; flecha centrada cuando `floating.width < arrowSize + 2 * arrowPadding`; `ResizeObserver` sobre `options.boundary` cuando es `Element`; `Symbol.for` en `PXDismissableLayer`; chequeo `layerRef.value !== null` en `handleKeydown`; `expose()` del nodo DOM en `PXDismissableLayer`; documentar `ariaHidden: true` + `role="presentation"` en `PXOverlay`.
- **Estado del plan (700 fases):** **71 `COMPLETADA`** (`21 CFG + 32 DS + 14 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **613 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/layers` en `main` tras confirmación del usuario (y verificar `macos-latest` en CI), luego planificar **`HEAD.015`–`HEAD.019`** (collection, selection, form control, disclosure, controllable state) o **`ICON.001`+**.

## 22 de diciembre · `HEAD.005`–`HEAD.009` (`@primaxui/ui/focus`) en `feat/focus-keyboard`

- **CI previo confirmado:** corrida [`51081392220`](https://github.com/servicios-linea-once/primax/actions/runs/51081392220) sobre `main` (`2465e39`) **100 % verde en `ubuntu-latest`, `windows-latest` y `macos-latest`**.
- **Plan Superpowers ejecutado (Native + TDD + revisor independiente):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-focus-keyboard-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-focus-keyboard.md). Rama `feat/focus-keyboard` (base `2465e39`, pendiente de integración en `main`).
- **Commits:** `6879091` (spec/plan), `438152f` (`focusManagement` + refactor en `PXDialog.vue`), `3e2a3f8` (`keyboardNavigation`), `b08c393` (`PXFocusTrap`), `f3eb3f4` (`PXFocusScope`), `4f348b4` (`PXRovingFocus`), `8f4be7b` (export `@primaxui/ui/focus`), `b46927a` (pase único de correcciones tras revisión independiente).
- **Revisión independiente y correcciones (`b46927a`, RED→GREEN):**
  - **Críticos corregidos:** orden de pila correcto en `<PXFocusScope>`/`<PXFocusTrap>` anidados en plantilla (`provide`/`inject` + `onBeforeMount` top-down + inserción antes de descendientes); invalidación reactiva de `orderedEnabled` en `PXRovingFocusGroup` mediante `orderVersion` en `onMounted`.
  - **Importantes corregidos:** `wasTop` al desmontar/desactivar fuera de orden; `Ctrl+Tab`/`Alt+Tab` ignorados, `Shift+Tab` desde `container`, `tabindex` positivo y radios con nombre en `PXFocusTrap`; foco al contenedor en `PXFocusScope` vacío (`trapped` + `autoFocusOnMount`); clave `Symbol`, emisión única `update:modelValue`, herencia `dir="rtl"` y captura `el` en `onFocus`/`onMounted` en `PXRovingFocus`; `FOCUSABLE_SELECTOR` alineado, `<details>` cerrado, `<summary>` huérfano, `contenteditable="FALSE"` y `tabindex` inválido en `focusManagement`; módulo negativo y espacio intermedio en `keyboardNavigation`; hidratación multi-ítem sin warnings y SSR completo en Node.
- **Verificación (`b46927a`):** `format:check`, `lint`, `typecheck`, `pnpm test` (**174/174**: `ui` 126, `motion` 32, `motion-presets` 16), `pkg:check` (`publint --strict` + `attw` 🟢 en los **9** entrypoints), `check:bundle` transitivo (`UI JavaScript`: `44 709 / 49 152 B` · `13 225 / 14 336 B` gzip; `UI headless`: `7 789 / 8 192 B` · `2 930 / 3 072 B` gzip; `UI focus`: `16 609 / 18 432 B` · `5 262 / 6 144 B` gzip; `UI CSS`: `13 895 / 16 384 B`; playground entry `110 332 / 118 784 B`; chunks `5 047 / 8 192 B`), `check:secrets` (`897` objetos, `0` hallazgos) y **E2E 90/90** (**Chromium 30/30, Firefox 30/30, WebKit 30/30**). Nota: los consumidores tarball (`consumer` + `ui-only`) se ejecutaron sobre `8f4be7b` (sin cambios posteriores en exports/API).
- **Decisión de presupuesto (`Ruling`):** `UI focus` ajustado de `12 KiB / 4 KiB` gzip (propuesta inicial) a **`18 KiB / 6 KiB` gzip** (`16 609 B / 5 262 B` reales) para cubrir las 5 primitivas con `<details>`, `tabindex` positivo, radios con nombre y pilas anidadas; `@primaxui/ui/headless` permanece intacto (`7 789 / 8 192 B`).
- **Minors diferidos:** `<KeepAlive>` en `PXFocusTrap`/`PXFocusScope`; validator `CustomEvent` estricto; `expose` types en `.d.ts`; `isHiddenInTree` con `visibility: collapse`/`content-visibility: hidden`/Shadow DOM; `event.isComposing` en `createTypeahead`; `sortByDomOrder` con mezcla `null`/montados; `public-api.ts`/`ui-only/App.vue` más amplios; regex de imports dinámicos en `check-bundle.mjs`.
- **Estado del plan (700 fases):** **66 `COMPLETADA`** (`21 CFG + 32 DS + 9 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **618 `PENDIENTE`**.
- **Siguiente paso:** integrar `feat/focus-keyboard` en `main` tras confirmación del usuario, luego planificar **`HEAD.010`–`HEAD.014`** (dismissable layer, overlay, positioning, scroll lock, outside interaction) o **`ICON.001`+**.

## 22 de diciembre · `HEAD.001`–`HEAD.004` (`@primaxui/ui/headless`) en `feat/headless-base`

- **Plan Superpowers ejecutado (Native + TDD + revisor independiente):** [spec](../../docs/superpowers/specs/2026-12-22-primaxui-headless-base-design.md) · [plan](../../docs/superpowers/plans/2026-12-22-primaxui-headless-base.md). Rama `feat/headless-base` (base `b5324d0`, pendiente de integración en `main` tras confirmación del usuario).
- **Commits:** `b8af637` (spec/plan), `1a53ded` (`PXSlot`), `2f05126` (`PXPrimitive`), `9166512` (`PXPortal`), `c7540f4` (`PXPresence`), `3a81d3b` (export `@primaxui/ui/headless`), `27d0180` (pase único de correcciones tras revisión independiente).
- **Revisión independiente y correcciones (`27d0180`, RED→GREEN):**
  - **Críticos corregidos:** sanitización `resolvePt` + listeners `/^on[^a-z]/` (`on:custom`/`on-kebab`/lowercase `onclick`/`innerHTML`/`javascript:`) en `PXSlot` y `PXPrimitive`; propagación de `patchFlag`/`key` vía `cloneVNode({ ...first, props: null }, merged, true)`; `{ flush: 'sync' }` en `PXPresence` contra reapertura rápida en el mismo tick.
  - **Importantes corregidos:** parser de `style` seguro para `url("data:...;...")`, `undefined` y claves camel/kebab; `Teleport` persistente con `defer: true` y re-resolución en `nextTick` en `PXPortal`; conteo transitivo de chunks compartidos en `scripts/check-bundle.mjs` y `package-exports.test.mjs`; cobertura de `@primaxui/ui/headless` en `public-api.ts`, `fixtures/ui-only/App.vue` y `ci.yml`; pruebas SSR reales en entorno `node` (`headless-ssr.test.ts`); `forceMount: true→false` en `PXPresence`; y `:as="null"` en `PXPrimitive`.
- **Verificación (`27d0180`):** `format:check`, `lint`, `typecheck`, `pnpm test` (**141/141**: `ui` 93, `motion` 32, `motion-presets` 16), `pkg:check` (`publint --strict` + `attw` 🟢 en los 8 entrypoints), `check:bundle` transitivo (`UI JavaScript`: `42 120 / 49 152 B` · `12 231 / 14 336 B` gzip; `UI headless`: `7 789 / 8 192 B` · `2 930 / 3 072 B` gzip; `UI CSS`: `13 895 / 16 384 B`; playground entry `109 328 / 118 784 B`; chunks `5 047 / 8 192 B`), `check:secrets` (`883` objetos, `0` hallazgos), **E2E 30/30 Chromium**, y ambos consumidores CI desde tarball (`consumer` + `ui-only`) OK (`vue-tsc` + `vite build`).
- **Estado del plan (700 fases):** **61 `COMPLETADA`** (`21 CFG + 32 DS + 4 HEAD + 3 MOT + 1 PRE`), **16 `EN_CURSO`**, **623 `PENDIENTE`**.
- **Minors diferidos (registrados en ledger):** forwarding de template `ref` hacia DOM real (revisar en `HEAD.005`–`007`); `VALID_TAG_RE` permite `script`/`style`/`iframe`/`object` (decisión de alcance público); `PXPortal` sin `inheritAttrs: false` ni `SVGElement` en `to`; `PXPresence` `SlotsType` ensancha return type a `any`; nombre del chunk compartido `presence-*.js` incluye `resolvePt`/`resolveResponsive`; clonación de nodos `Text` no vacíos.
- **Siguiente paso:** integrar `feat/headless-base` en `main` cuando el usuario confirme (y verificar CI 3 SO), luego planificar `HEAD.005`–`HEAD.009` (foco y navegación por teclado) o `ICON.001`+.

## 22 de diciembre · Cobertura Motion al 96,41 % y cierre de MOT.001–003 y PRE.001

- **CI confirmado:** corrida [`51049493180`](https://github.com/servicios-linea-once/primax/actions/runs/51049493180) (`e81af1f`) **100 % verde en `ubuntu-latest`, `windows-latest` y `macos-latest`**.
- **Nuevas pruebas en `@primaxui/motion`:**
  - `packages/motion/tests/vue.test.ts`: añadidas pruebas para `systemPreference` (`matchMedia` presente/ausente + `change` + limpieza en `unmount`), composición `fade` + `scale` en `dialog`, `motionHooks` (`onEnter`, `onLeave`, `onEnterCancelled`, `onLeaveCancelled`) y cancelación en `unmount` usando `createApp` (sin warnings de hidratación).
  - `packages/motion/tests/spec.test.ts`: añadida prueba de `resolvePolicy` para perfiles (`cinematic` 500 ms, `minimal` 100 ms) y bloqueo global `none` no anulable por instancia.
- **Cobertura v8 y suite:** `pnpm test` **103/103** (`ui` 55, `motion` 32, `motion-presets` 16). `@primaxui/motion`: **96,41 %** stmts / **90,65 %** branch / **100 %** funcs / **99,53 %** líneas (`policy.ts` **100 %**, `vue.ts` **98,24 %** / **100 %** líneas, `controller.ts` **100 %** / **100 %** líneas). `@primaxui/motion-presets`: **100 %** en todos los módulos. `format:check`, `lint` y `typecheck` en verde.
- **Estado del plan (700 fases):** **57 `COMPLETADA`** (`21 CFG + 32 DS + 3 MOT + 1 PRE`), **17 `EN_CURSO`**, **626 `PENDIENTE`**.
  - **Cerradas sin dependencias pendientes:** `MOT.001`, `MOT.002`, `MOT.003`, `PRE.001`.
  - **17 aún `EN_CURSO`:** 4 `CFG` externas/manuales (`CFG.002`, `018`, `021`, `024`), 6 piloto UI/Headless (`HEAD.004`, `HEAD.034`, `BASIC.006`, `FORM.007`, `DATA.007`, `PRIME.034`) y 7 piloto Motion (`MOT.004`–`007`, `ANI.001`, `ANI.003`, `MQA.001` — dependen de `HEAD.004`/`HEAD.034` y auditoría con lector de pantalla en `MQA.001`).

## 22 de diciembre · Cierre formal de 53 fases (21 CFG + 32 DS)

- **Estado del plan (700 fases):** **53 `COMPLETADA`**, **21 `EN_CURSO`**, **626 `PENDIENTE`** (verificado directamente sobre `PROGRESS.md`).
- **Criterio de cierre:** entregables técnicos propios implementados y verificados sobre `c97139b` (`format:check`, `lint`, `tokens:check`, `typecheck`, `pnpm test` **99/99**, `pkg:check` `publint --strict` + `attw` 🟢, `check:bundle` raw+gzip, `check:secrets` `0` hallazgos, `pnpm audit --audit-level high` `0` críticas / `0` altas / `3` moderadas, **E2E 90/90** Chromium/Firefox/WebKit). No se fabricó revisión humana independiente.
- **Advertencia sobre `deps` lineales:** en `phase-index.json`, `CFG.001`–`CFG.025` y `DS.001`–`DS.032` forman una cadena lineal que atraviesa las 4 fases `CFG` abiertas por bloqueo externo/manual; cada ficha cerrada deja constancia explícita de ello.
- **SBOM revalidado (`CFG.021`):** `primaxui-planning/sbom.cdx.json` (**543** componentes) validado contra CycloneDX `1.6` (`bom-1.6.schema.json`): **`valid: true`**. `DEPENDENCY_INVENTORY.md` sincronizado a **539** paquetes externos (**422** manifiestos locales, **117** no instalados en Linux x64).
- **CI:** corrida [`51032179411`](https://github.com/servicios-linea-once/primax/actions/runs/51032179411) (`ed0aa55`) **verde en 3 SO** (`ubuntu-latest`, `windows-latest`, `macos-latest`). Corrida [`51048259080`](https://github.com/servicios-linea-once/primax/actions/runs/51048259080) (`c97139b`): `ubuntu-latest` **success**, `windows-latest` **success**, `macos-latest` **queued** al momento del cierre.
- **21 fases que permanecen `EN_CURSO`:**
  - **4 `CFG` externas/manuales:** `CFG.002` (registros oficiales de marca + org `@primaxui` en npm), `CFG.018` (inspección interactiva de Storybook + lector de pantalla), `CFG.021` (revisión legal de 3 `MPL-2.0` dev-only + 117 paquetes opcionales no locales), `CFG.024` (`slm` local no presente en Linux remoto).
  - **6 piloto UI/Headless:** `HEAD.004`, `HEAD.034` (dependen de `HEAD.003`/`HEAD.033`), `BASIC.006`, `FORM.007`, `DATA.007`, `PRIME.034` (dependen de `ICON.035`).
  - **11 piloto Primax Motion (ADR-0002):** `MOT.001`–`MOT.007`, `PRE.001`, `ANI.001`, `ANI.003`, `MQA.001` (pendientes de revisión dedicada del piloto; `MOT.001`–`003` y `PRE.001` ya tienen sus dependencias técnicas cerradas).

## 22 de diciembre · DS.022, DS.023 y slots en PXButton (BASIC.006)

- **CI previo:** corrida [`51032179411`](https://github.com/servicios-linea-once/primax/actions/runs/51032179411) (`ed0aa55`) **100 % verde en `ubuntu-latest`, `windows-latest` y `macos-latest`**.
- **DS.022 (Compound variants):** añadidos `square`, `block` y `pill` con `compoundVariants` (`square + size`, `link + block`, `outline + neutral`) en `button.styles.ts` y `.px-button-pill` en `button.css`.
- **DS.023 (Variantes responsive SSR-safe):** añadidos `PXBreakpoint`, `PXResponsive<T>` y `resolveResponsive()` en `packages/ui/src/internal/customization.ts`, integrados en `PXButton` (`size?: PXResponsive<PXSize>`).
- **BASIC.006 (Slots):** añadidos `#leading` y `#trailing` en `PXButton.vue` (el spinner reemplaza `#leading` durante `loading`).
- **Verificación local:** `format:check`, `lint`, `tokens:check`, `typecheck`, `pkg:check` (`publint --strict` + `attw` 🟢), `pnpm test` (**99/99**: `ui` 55, `motion` 28, `motion-presets` 16), `check:bundle` (UI JS `42 006 / 49 152 B` raw · `11 884 / 14 336 B` gzip; UI CSS `13 895 / 16 384 B` raw · `3 425 / 4 096 B` gzip; playground entry `109 328 / 118 784 B`; chunks `5 047 / 8 192 B`), `check:secrets` (`0` hallazgos) y **E2E 90/90** (**Chromium 30/30, Firefox 30/30, WebKit 30/30**).
- Las **32/32** fases `DS` ya tienen implementación y pruebas locales; las únicas fases `CFG` con bloqueos externos/manuales son `CFG.002`, `003`, `018`, `021` y `024`.

## 22 de diciembre · Sistema de Diseño (DS) + Endurecimiento CFG y Arquitectura

Se implementaron y verificaron conjuntamente las mejoras aprobadas de **Sistema de Diseño (`DS.001`–`DS.032`)** y **Configuración/Arquitectura (`CFG`)**:

- **Tokens DTCG 2025.10 y OKLCH:** fuente única en `packages/ui/tokens/primaxui.tokens.json` compilada con `scripts/build-tokens.mjs` (`pnpm tokens:build` / `tokens:check`) a `tokens.generated.css` (`4 561 B`, usando `light-dark()` + `--px-density-scale` en `:root,[data-px-density]`) y entrada opcional `@primaxui/ui/palettes.css` (`13 782 B`, 288 tonos Tailwind v4 con `--px-tw-neutral-*`).
- **Temas, contraste y accesibilidad:** soporte dual `[data-px-theme]` + `.dark` + `prefers-color-scheme`, alto contraste `[data-px-contrast='high']` + `prefers-contrast: more`, `forced-colors: active` en los 4 componentes, y `--px-on-<color>` por color semántico.
- **Escalas, degradados, `ui`/`pt` e i18n:** 8 tamaños (`2xs`–`3xl`), 5 densidades (`dense`, `compact`, `default`, `comfortable`, `spacious`), radios, sombras, motor seguro de degradados (`linear`/`radial`/`conic`, `from`/`via`/`to`, `animated` con `reduced-motion`), slots `ui` + `pt` sanitizado (`resolvePt` bloquea `innerHTML`, `on*` string, `javascript:` y atributos reservados), e i18n sin dependencias (`es`/`en` con `providePXLocale`, `locale` y `messages`).
- **Arquitectura y supply-chain:** `pnpm-workspace.yaml` migrado a `catalog:` + `minimumReleaseAgeStrict: true`; `tsconfig.base.json` endurecido con `erasableSyntaxOnly: true` y `noUncheckedIndexedAccess: true` (guard en `packages/motion/src/animate.ts`); `renovate.json`; `scripts/check-packages.mjs` (`publint --strict` + `attw` en 🟢 para los 3 paquetes y 7 entrypoints JS/TS, con `scripts/prepare-ui-dist.mjs` normalizando `.d.ts`).
- **CI/CD y seguridad:** `.github/workflows/ci.yml` fijado por **commit SHA** (`checkout@v7.0.1`, `setup-node@v7.2.0`, `pnpm/action-setup@v6.1.1`), caché pnpm, `tokens:check`, `format:check` y `pkg:check`; plantilla manual `.github/workflows/release.yml` con **npm Trusted Publishing (OIDC)**; `scripts/check-secrets.mjs` ampliado (Slack, Stripe, Google API, JWT y `.env`).
- **Formato y WebKit:** `prettier --write` aplicado a todo el repo (`format:check` OK) y corregido el bug real de foco de WebKit en `PXDialog.vue` al reabrir rápidamente tras `inert`/`leaving`.
- **Verificación local:** `tokens:check`, `lint`, `format:check`, `typecheck`, `pkg:check` (`publint` + `attw` 🟢), `pnpm test` (**96/96**: `ui` 52, `motion` 28, `motion-presets` 16), `check:bundle` (UI JS `39 969 / 49 152 B` raw · `11 376 / 14 336 B` gzip; UI CSS `13 727 / 16 384 B` raw · `3 382 / 4 096 B` gzip; playground entry `107 955 / 118 784 B`; chunks `5 047 / 8 192 B`), `check:secrets` + `--history` (`0` hallazgos), `pnpm audit --audit-level high` (`0` críticas, `0` altas, `3` moderadas), **E2E 90/90** (**Chromium 30/30, Firefox 30/30, WebKit 30/30**), SBOM actualizado (**543 componentes**).

## 22 de diciembre · CFG.001–CFG.025 · Actualización de herramientas, auditoría y pruebas

Se completó la instalación y verificación de las herramientas pendientes en Linux x64 (`Node v22.23.5`, `pnpm 12.15.0`): `vitest@4.1.12`, `@vitest/coverage-v8@4.1.12`, `jsdom@31.3.0`, `playwright-core@1.66.1`, `eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.77.0`, `eslint-plugin-vue@10.14.0`, `globals@17.15.1`, `prettier@3.10.3`, `turbo@2.11.17`, `@changesets/cli@3.2.0`, `storybook@11.0.7`, `@storybook/vue3-vite@11.0.7` y `@storybook/addon-a11y@11.0.7`.

- **Seguridad y audit (`CFG.020`):** `pnpm audit --audit-level high` pasó con código 0 (**0 críticas, 0 altas, 3 moderadas** en `minimatch`/`glob` vía `@vue/test-utils > js-beautify`). Secretos: 0 hallazgos (`926` árbol / `854` historial).
- **Calidad (`CFG.015`, `CFG.016`, `CFG.018`, `CFG.007`, `CFG.022`):** ESLint 10 (`0` errores), Prettier baseline (`43` archivos), cobertura v8 (`ui` 96,5 %, `motion-presets` 100 %, `motion` 87,95 %), Turbo (`FULL TURBO` en 56 ms), `changeset status` OK y `storybook build` OK.
- **Cross-browser (`CFG.017`) y SSR (`CFG.011`):** Chromium 161 **30/30**, Firefox 162 **30/30**, WebKit 27.2 **29/30** (foco tras reapertura rápida sin WAAPI en `playground.test.mjs:421`). Nuxt `4.7.1` + Nitro `2.14.0` build y SSR verificados con tarballs (`PXButton`, `PXInput`, `PXTable`, CSS OK).
- **SBOM y referencias (`CFG.021`, `CFG.003`, `CFG.025`):** `DEPENDENCY_LICENSES.json` (485 paquetes) y `sbom.cdx.json` (489 componentes) validados contra CycloneDX `1.6` JSON Schema (`valid: true`). PrimeVue `4.5.3` `CheckboxRowSelectionDoc.vue` verificado HTTP 200.
- **CI (`CFG.019`):** `ci.yml` actualizado a `actions/checkout@v7`, `actions/setup-node@v7`, `pnpm/action-setup@v6`, `ubuntu-latest` y paso `pnpm lint`.
- **Pendientes externos:** registros oficiales de marca (OMPI/TMview/USPTO/Indecopi), propiedad de la org `@primaxui` en npm (los paquetes dan 404), revisión interactiva de Storybook + lector de pantalla, caso de foco de WebKit y `slm` local.

## CFG · Reintento de pendientes

Chrome volvió a pasar las 26 comprobaciones y los cuatro controles de exportaciones. Edge no inició la sesión de Playwright. Se incorporó la selección de motor y un escaneo de las referencias Git locales. El ensayo con un token ficticio retirado confirmó la detección histórica. Siguen bloqueados DNS de npm y GitHub, la escritura Git y el daemon de memoria. [Pasos y comandos de cierre](../CFG_PASOS_PENDIENTES.md)


## CFG.001–CFG.025 · Verificación del bloque

Las 25 fases tienen trabajo registrado. Se aprobaron las 86 pruebas unitarias, tipos, compilación, 26 pruebas de Chrome y cuatro verificaciones de exportaciones. Los ensayos de CI, las integraciones que necesitan herramientas ausentes, la auditoría externa y Git siguen abiertos. [Evidencias de configuración](../CFG_VERIFICACION.md)


## CFG.014 · Namespace PX y exportaciones

Los cuatro componentes tienen nombres Vue explícitos. Los límites ESM, tipos, CSS y subrutas privadas de los tres paquetes se verifican desde el playground y desde el consumidor de tarballs. Sigue pendiente la ejecución remota de CI y el registro en Git.


## CFG.013 · Tailwind Variants

El mapa de clases de PXButton usa las uniones públicas como comprobación de TypeScript. Se probaron 147 combinaciones y el borde de tema en outline. Los controles negativos detectaron una variante ausente y una variante ajena. Continúan pendientes CFG.012, CI y Git.


## CFG.012 · Tailwind CSS 4

Se verificó mediante compilaciones de control que las utilidades se detectan solo en components. El CSS distribuido conserva los estilos del sitio consumidor y pesa 8 931 bytes antes de compresión. La verificación en Chrome quedó en la suite. El cierre sigue pendiente de CFG.011, CI y Git.


## CFG.011 · Nuxt y SSR

Se verificó SSR en Node con los cuatro componentes y con el tarball de UI en Vite. El campo hidrata sin advertencias y sigue aceptando edición. La receta Nuxt 4 incluye CSS global y Motion opcional del lado cliente. La ejecución con Nuxt y Nitro continúa pendiente por la resolución DNS del registro npm. Git impidió crear la rama.


## CFG.010 · Adaptador Vite

El build usa una base relativa. La suite confirmó el CSS y la carga diferida de Motion desde /demos/primax/ y cubrió la raíz. Pasaron 25 pruebas de Chrome, la compilación del consumidor desde el tarball de UI y las transformaciones de desarrollo. CI y Git siguen pendientes.


## CFG.009 · Vue 3 y compilación

El consumidor mínimo compila y carga solo UI desde el tarball y emite el CSS público. Se comprobó en Chrome con teclado y foco. El control negativo de la ruta CSS fue rechazado por Vite. La prueba mínima se incluyó en CI y todavía falta su ejecución remota y el registro en Git.


## CFG.008 · Contratos TypeScript

Se verificó TypeScript estricto desde las declaraciones de UI, Motion y Presets. Pasaron vue-tsc, la compilación y 24 pruebas de Chrome. El consumidor de tarballs también pasó tipos. Se verificaron cuatro errores esperados y la detección de strictNullChecks desactivado. Git impidió reservar la rama.


## CFG.007 · Turborepo y caché

Se preparó turbo.json y se contrastaron sus tareas con los manifiestos del workspace. La configuración deja la caché para compilación y conserva la ejecución de las pruebas. Los scripts de pnpm siguen vigentes. El registro npm no respondió por DNS y no se ejecutó Turbo.


## CFG.006 · Workspace pnpm

Se verificaron los cinco proyectos. pnpm aceptó el lockfile y rechazó un desajuste intencional en una copia. Pasaron tipos, 80 pruebas unitarias y 24 en Chrome con las dependencias instaladas. El registro npm sigue inaccesible por DNS. La matriz de CI y Git siguen pendientes.


## CFG.005 · Reinicio Git

El bundle 4f415d5 se clonó y se verificó su único commit raíz. El ensayo de referencias local pasó en un repositorio desechable. El repositorio real conserva 0080eac y origin no respondió. En Windows también pasó el consumo de los tres tarballs con comprobación de tipos y Vite.


## CFG.004 · Entorno multiplataforma

Se configuró Node 24 para Ubuntu, Windows y macOS en CI. Windows local pasó las 80 pruebas unitarias y 24 de Chrome. Pendientes resultados de la matriz, CFG.003 y Git. El repositorio principal está en solo lectura y la resolución de origin falla en este entorno.


## CFG.003 · Procedencia

Se documentaron las referencias funcionales, se comprobó que Nuxt UI y PrimeVue no figuran como dependencias y pasaron 80 pruebas unitarias y 24 en Chrome. Quedan abiertos la revisión histórica de DataTable, CFG.002 y el registro en Git. [Evidencias](../UPSTREAM_REFERENCES.md)

## 12 de diciembre · CFG.002 · Licencias y marca

Se documentó la decisión MIT, se inventariaron 232 paquetes del lockfile y se verificó el contenido de los tres tarballs. Los dos avisos de UI coinciden con los textos instalados. Se verificó el LICENSE MIT con el titular confirmado en los tres tarballs. Pendientes marca, npm, evidencia completa y registro en Git. [Inventario y resultados](../DEPENDENCY_INVENTORY.md)


## 12 de diciembre · CFG.001 · Arquitectura y alcance

ADR-0001, ARCHITECTURE.md y el plan general reflejan el primer consumidor Vue con Vite. Los cuatro componentes, tipos y CSS se comprobaron con la compilación, 80 pruebas unitarias, 24 de Chrome y un control negativo de exports. El repositorio rechazó crear la rama de fase. La verificación se conserva en la [ficha CFG.001](../phases/cfg/cfg.001-alcance-y-adr.md) y el cierre formal queda pendiente.


**Opción B aprobada** · [Piloto Vue y Motion en paralelo](../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md). Siete requisitos de base y once fases de Motion. Opción D autorizada. Piloto implementado localmente, en verificación MQA.001. Las 700 fases conservan sus dependencias de cierre general.

## 12 de diciembre · Primax Motion · Plan para revisión

Se acordaron catálogo de 30 animaciones, cinco paquetes, motor híbrido, Studio profesional, distribución web y local primero, perfil smooth, IA opcional y 14 bloques dentro del monorepo. El [plan maestro](../PRIMAX_MOTION_MASTER_PLAN.md) propone siete entregas y 86 fichas individuales. Las primeras 11 están en verificación. La especificación está en docs/superpowers/specs/2026-12-12-primax-motion-design.md desde la raíz.

La revisión independiente confirmó tres correcciones. Pasaron 80 pruebas unitarias, 24 en Chrome y las 24 de nuevo en un consumidor separado. Faltan la instalación completa del monorepo con acceso a npm y el registro en Git. Ver [evidencias](../MOTION_VUE_QA.md). La copia Git 222b52a se creó antes de esta ampliación y no contiene estos documentos.

## Prioridades del 12 de diciembre · CFG.001, CFG.002, CFG.003, CFG.005, CFG.006 y CFG.019

El usuario aprobó el desarrollo propio del catálogo completo y el uso de Nuxt UI y PrimeVue como referencias funcionales. El ADR-0001 y CFG.025 recogen la decisión. Las fuentes de las 15 skills y el plan maestro se incluyen en la base de arranque.

Se comprobaron los manifiestos directos y se empaquetaron los avisos de Tailwind CSS y Tailwind Variants. npm instaló el tarball en un consumidor de prueba con sus propias dependencias locales de UI. Se reutilizaron Vue, TypeScript y Vite del playground. La verificación de tipos, el build, 26 pruebas de Vitest y 12 comprobaciones de Chrome pasaron. La primera ejecución de CI debe comprobar el lockfile desde un clon limpio.

La carpeta Git del proyecto denegó crear index.lock. No se pudo consultar origin ni el registro npm por DNS. El commit de arranque se prepara en una copia independiente. Antes de promoverlo, comprobar las referencias vigentes y revisar cambios concurrentes. Mantener las fases abiertas hasta verificar sus criterios de cierre.

## 12 de diciembre · DS.009 a DS.015 y BASIC.006

El usuario eligió enlace nativo cuando existe href y botón para las acciones. Se añadieron siete colores y cinco variantes a las dos existentes. Hay ocho planes individuales en docs/plans, matriz de responsabilidades en PLAN_DESARROLLO.md y documentación de PXButton en español e inglés.

Validación local con Playwright Core y Chrome. Pasaron 26 pruebas de Vitest y los cinco recorridos en dos anchos. Los dos ejemplos pasaron vue-tsc. Contacto con el registro npm, CI remota, revisión independiente y commit pendientes. La variante gradient es lineal estática. DS.016 cubre el motor configurable. Para BASIC.006 quedan pendientes la integración del motor de iconos y los slots de inicio y fin.
12 de diciembre de 2026 · Codex · CFG.001 abierta. Vue con Vite confirmado. Laravel después.

Monorepo con packages/ui y apps/playground. PXButton y PXInput en validación. pnpm install --offline --ignore-scripts, pnpm test (5/5) y pnpm build correctos. Pendientes la validación en navegador, el consumo del tarball en un proyecto limpio y la CI. GitHub inaccesible por DNS y .git de solo lectura. Sin commit nuevo.
## Actualización del 12 de diciembre · DATA.007 y PRIME.034

PXTable ordena y pagina datos locales. El usuario eligió seleccionar todas las filas de todas las páginas desde el encabezado. La selección por ID se conserva al ordenar. La demo permite añadir siete participantes y simular carga y error.

Se corrigieron la desincronización de casillas al rechazar cambios desde el padre y el cierre con Escape antes de reabrir PXDialog. pnpm test pasó 15/15 pruebas, incluida hidratación de la tabla. pnpm build compiló biblioteca y playground. vue-tsc validó los cuatro ejemplos de documentación ES/EN.

Prueba puntual con Playwright y Chrome sobre el build a 375 y 1280 px. Se verificaron selección global, paginación, orden con Enter, Escape y retorno de foco durante seis ciclos por tamaño, confirmación, cambio de tema, estados de tabla y selección en RTL. Pendientes automatización persistente en CI, revisión independiente y reconciliar la dependencia ICON.035 antes del cierre formal.

## 12 de diciembre · Playwright, CI y diseño

Se automatizó el flujo de navegador en apps/playground/tests/playground.test.mjs. GitHub Actions se configuró para push, pull request y ejecución manual. El playground incorpora densidad compacta y los cuatro componentes exponen ajustes CSS. La suite comprueba 24 pares de contraste por tema.

pnpm test pasó 15 pruebas y pnpm test:e2e compiló los dos paquetes y pasó en Chrome a 375 y 1280 px. Se utilizó la copia local de playwright-core 1.60.0, declarada como dependencia de desarrollo del playground. La actualización del lockfile fue manual. Se comprobaron los manifiestos y la sintaxis YAML. La red impidió verificar la instalación congelada en limpio y ejecutar GitHub Actions. La prueba adicional de Edge se interrumpió al iniciar el navegador. Pendientes revisión independiente y commit.

