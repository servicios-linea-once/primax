# PrimaxUI · Diseño de Virtualización, Gestos, Touch y Pointer (`HEAD.030`–`HEAD.033`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.030` (Virtualization), `HEAD.031` (Gestures), `HEAD.032` (Touch), `HEAD.033` (Pointer)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Proveer las primitivas SSR-safe de virtualización 1D, normalización unificada de Pointer Events, soporte táctil/multi-touch y reconocimiento de gestos (`tap`, `double-tap`, `long-press`, `pan`, `swipe`, `pinch`) en un nuevo subpath CSS-free y cero-dependencias `@primaxui/ui/interactions`. Mantiene estrictamente aislados e intactos todos los subpaths previos (`headless`, `focus`, `layers`, `state`, `a11y`, `events`) y los componentes base.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/interactions/` y exportarlo como `@primaxui/ui/interactions` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (`peerDependencies: { vue: "^3.5.0" }`) y cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `internal/` o `components/`.
  - Superficie pública solo de composables SSR-safe y utilidades puras (`computeVirtualRange`, `useVirtualList`, `usePointer`, `useTouch`, `useGestures`, `normalizePointerType`, `computeTouchMetrics`).
  - Arquitectura en capas internas: `pointer.ts` y `touch.ts` alimentan `gestures.ts`.
  - Presupuesto inicial para `UI interactions` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
  - Cero acceso a `document`/`window`/`Element`/`ResizeObserver` en SSR (`// @vitest-environment node`).
- **No-objetivos:**
  - No implementar grid 2D virtualizado ni componentes renderless wrapper (`<PXVirtualList>`).
  - No tocar `@primaxui/ui/events` ni subpaths previos.
  - No implementar todavía `HEAD.034` (piloto Motion `EN_CURSO`), `HEAD.035`–`HEAD.037`.
- **Anti-objetivos:**
  - No emitir `tap` o `long-press` después de un `pinch` multi-touch ni tras moverse más allá de `tapThreshold`.
  - No entrar en bucles de re-medición en `useVirtualList` por diferencias sub-píxel (`< 0.5px`).
  - No dejar listeners de `window`, timers de `long-press` ni `ResizeObserver` activos tras `stop()`, `disabled = true` o `onScopeDispose`.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Nuevo subpath CSS-free `@primaxui/ui/interactions` (`16 KiB / 5 KiB` gzip). | `@primaxui/ui/events` solo tiene `797 B` gzip libres; separar en 2 subpaths fragmentaría la integración del bloque. |
| **Virtualización** | Lista 1D vertical y horizontal, tamaño fijo o estimado + `measureElement` opcional y `overscan`. | Solo tamaño fijo impediría ítems variables; grid 2D excede el alcance necesario. |
| **Capas de entrada** | `pointer.ts` y `touch.ts` alimentan `gestures.ts` sin tocar `@primaxui/ui/events`. | Duplicar manejo de punteros/touch dentro de `gestures.ts` rompería cohesión. |
| **Superficie pública** | Solo composables SSR-safe y funciones puras. | Wrappers renderless añadirían API y peso redundantes. |

## Contratos públicos aprobados

### 1. Helper interno (`packages/ui/src/interactions/dom.ts`)
- `type PXInteractionTarget = Element | ComponentPublicInstance | null | undefined`.
- `resolveDomElement(source: MaybeRefOrGetter<PXInteractionTarget>): Element | null` (una sola lectura de `$el`, valida `typeof Element !== 'undefined' && value instanceof Element`).
- `registerCleanup(fn: () => void): void` (`if (getCurrentScope()) onScopeDispose(fn)`).
- `isFiniteNumber(value: unknown): value is number`.

### 2. Pointer (`HEAD.033` — `packages/ui/src/interactions/pointer.ts`)
- `normalizePointerType(raw: string | undefined): PXPointerKind` (`'mouse' | 'touch' | 'pen' | 'unknown'`).
- `PXPointerSample`: `{ pointerId, pointerType, button, buttons, x, y, startX, startY, deltaX, deltaY, velocityX, velocityY, pressure, isPrimary, timestamp }`.
- `usePointer(target, options?)` (`disabled?`, `capture?` default `false`, `primaryOnly?` default `true`, `onDown?`, `onMove?`, `onUp?`, `onCancel?`) → `{ isDown, pointerType, current, activePointers, stop }`.
  - Ignora `pointerId` ausentes con sentinel `-1` (evita colisión con `pointerId: 1`).
  - `setPointerCapture`/`releasePointerCapture` dentro de `try/catch`.
  - Listeners efímeros de `window` (`pointermove`, `pointerup`, `pointercancel`) adjuntados síncronamente al primer `pointerdown` y desmontados al quedar `pointers.size === 0`.
  - Reset de estado antes de invocar `onUp`/`onCancel`; `watch(isDisabled)` cancela punteros activos limpiamente.
  - Guard SSR `typeof document === 'undefined'` (sin watchers ni registro).

### 3. Touch (`HEAD.032` — `packages/ui/src/interactions/touch.ts`)
- `PXTouchPoint`: `{ id: number; x: number; y: number }`.
- `PXPinchState`: `{ distance: number; angle: number; centerX: number; centerY: number; scale: number; rotation: number }`.
- `computeTouchMetrics(a, b)` → `{ distance, angle, centerX, centerY }` (`angle` en grados vía `atan2`).
- `useTouch(target, options?)` (`disabled?`, `passive?` default `true`, `onStart?`, `onMove?`, `onEnd?`, `onCancel?`) → `{ touches, pinch, isTouching, stop }`.
  - Calcula `scale` (`distance / baseDistance`, fallback `1` si `baseDistance <= 0`) y `rotation` (`angle - baseAngle`) cuando hay `>= 2` toques; reinicia la base cuando bajan de 2.
  - `watch(isDisabled)` limpia estado e invoca `onCancel` con snapshot.
  - Guard SSR `typeof document === 'undefined'`.

### 4. Gestures (`HEAD.031` — `packages/ui/src/interactions/gestures.ts`)
- Compone `usePointer` + `useTouch` internamente.
- Defaults: `tapThreshold: 10`, `doubleTapDelayMs: 300`, `longPressDelayMs: 500`, `swipeThreshold: 40`, `swipeVelocity: 0.25` (valores negativos/no finitos caen al default o `0`).
- Eventos: `onTap`, `onDoubleTap`, `onLongPress`, `onPanStart`, `onPan`, `onPanEnd`, `onSwipe` (`'left' | 'right' | 'up' | 'down'`), `onPinch`.
- Reglas de arbitraje:
  - `pinch` (2+ toques) cancela `longPress`, invalida `tap`/`swipe` del gesto actual y emite `onPinch`.
  - `longPress` invalida `tap`/`doubleTap`/`swipe` al soltar.
  - `pan` inicia al superar `tapThreshold`, cancela `longPress` e invalida `tap`.
  - `swipe` se evalúa al soltar cuando `distance >= swipeThreshold && (durationMs === 0 || velocity >= swipeVelocity)` y no hubo `longPress`/`pinch`.
  - `doubleTap` dispara si un `tap` válido ocurre dentro de `doubleTapDelayMs` respecto al anterior y reinicia el reloj.
  - Limpieza completa de timer de `longPress` en `disabled = true`, `onCancel`, `stop()` y `onScopeDispose`.
  - Guard SSR `typeof document === 'undefined'`.

### 5. Virtualization (`HEAD.030` — `packages/ui/src/interactions/virtualization.ts`)
- `computeVirtualRange(input)` (`count`, `viewportSize`, `scrollOffset`, `estimateSize`, `overscan?` default `3`, `measuredSizes?`) → `{ startIndex, endIndex, totalSize, offsetStart, items }`.
  - `count <= 0` o no finito devuelve `{ startIndex: 0, endIndex: -1, totalSize: 0, offsetStart: 0, items: [] }`.
  - Clampa `scrollOffset`/`viewportSize`/`overscan` a `>= 0` (no finitos → `0`); tamaños inválidos o `<= 0` caen a `1` (o `40` si `estimateSize` numérico es inválido).
  - Ruta O(1) para tamaño fijo sin `measuredSizes`; acumulación exacta para tamaño variable o ítems medidos.
- `useVirtualList<T>(items, options)` (`estimateSize`, `orientation?` default `'vertical'`, `overscan?` default `3`, `initialViewportSize?` default `0`):
  - Devuelve `{ containerRef, virtualItems, totalSize, offsetStart, scrollOffset, viewportSize, measureElement, scrollToIndex, resetMeasurements, containerProps, wrapperProps, stop }`.
  - `measureElement(index, el)` ignora deltas `< 0.5px`, lee `getBoundingClientRect().height` o `.width` según `orientation`.
  - `scrollToIndex(index, align?)` (`'auto' | 'start' | 'center' | 'end'`) clampa índice y ajusta `scrollTop`/`scrollLeft` del contenedor (si existe).
  - `ResizeObserver` con `onCleanup` registrado antes de `observe()` y listener `scroll` pasivo; 100 % SSR-safe usando `initialViewportSize`.

## Qué queda a criterio del implementador

- Orden de tareas (`dom` + `pointer` → `touch` → `gestures` → `virtualization` → exportación).
- Claves internas y optimización de `measuredSizes` vía `shallowRef`.
