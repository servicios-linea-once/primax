# PrimaxUI · Diseño de Gestión de Eventos, Observers y Drag & Drop (`HEAD.025`–`HEAD.029`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.025` (Event management), `HEAD.026` (Resize observer), `HEAD.027` (Intersection observer), `HEAD.028` (Mutation observer), `HEAD.029` (Drag and drop)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Proveer las utilidades transversales de eventos, observers del DOM (`ResizeObserver`, `IntersectionObserver`, `MutationObserver`) y primitivas accesibles de Drag & Drop (Pointer Events + teclado) en un nuevo subpath CSS-free y cero-dependencias `@primaxui/ui/events`. Mantiene estrictamente aislados e intactos `@primaxui/ui`, `@primaxui/ui/headless`, `@primaxui/ui/focus`, `@primaxui/ui/layers`, `@primaxui/ui/state` y `@primaxui/ui/a11y`.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/events/` y exportarlo como `@primaxui/ui/events` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (`peerDependencies: { vue: "^3.5.0" }`) y cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/` o `components/`.
  - Superficie pública compuesta solo por composables SSR-safe y utilidades puras (sin wrappers renderless redundantes).
  - Cero acceso a `document`/`window`/`ResizeObserver`/`IntersectionObserver`/`MutationObserver` durante SSR (`// @vitest-environment node`).
  - Recuperación limpia ante entornos sin soporte de observer o configuraciones inválidas (sin lanzar excepciones no controladas).
  - Presupuesto inicial para `UI events` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
- **No-objetivos:**
  - No implementar soporte de archivos nativos del SO ni HTML5 Drag & Drop (`draggable="true"` / `DataTransfer`).
  - No refactorizar `layers/positioning.ts`, `outsideInteraction.ts`, `PXDismissableLayer.ts`, `PXFocusTrap.ts` ni `internal/reducedMotion.ts` en este bloque.
  - No implementar todavía `HEAD.030`–`HEAD.037` (virtualization, gestures, touch, pointer, animation, layer management, z-index, accessibility engine).
- **Anti-objetivos:**
  - No dejar listeners de `window`/`document`, observers ni registros activos de drop zones tras `stop()`, `cancel()` o `onScopeDispose`.
  - No romper eventos cuando un listener llama `off()`/`once()` dentro de `emit()`.
  - No bloquear clics simples con drags accidentales ni capturar pulsaciones dentro de controles editables durante el modo teclado.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Alcance y subpath** | Bloque completo `HEAD.025`–`HEAD.029` en `@primaxui/ui/events` (CSS-free). | Dividir `HEAD.029` fuera fragmentaría un bloque cohesionado (`dragAndDrop` reutiliza `useEventListener`); `@primaxui/ui/events` aísla el bundle. |
| **Motor de Drag & Drop** | Pointer Events + teclado (`Space`/`Enter`, flechas, `Escape`), sin archivos del SO. | HTML5 DnD tiene pobre soporte táctil/móvil y carece de teclado nativo; modo híbrido añadiría superficie `useFileDropZone` fuera de alcance. |
| **Adopción en subpaths previos** | No tocar `layers/`, `focus/`, `state/`, `a11y/` ni `PXDialog.vue`. | `UI JavaScript` tiene `262 B` gzip libres y `UI layers` `532 B`; refactorizar rompería aislamiento. |
| **Superficie pública** | Solo composables SSR-safe + utilidades puras (`16 KiB / 5 KiB` gzip). | Añadir componentes renderless para observers/DnD duplicaría API y peso sin necesidad real. |

## Contratos públicos aprobados

### 1. Helper interno de targets y cleanup (`packages/ui/src/events/target.ts`)
- `type PXMaybeElement = Element | ComponentPublicInstance | null | undefined`.
- `resolveEventTarget(source: MaybeRefOrGetter<EventTarget | ComponentPublicInstance | null | undefined>): EventTarget | null` — resuelve refs/getters, desempaqueta `$el` en instancias Vue y devuelve `null` si no expone `addEventListener`.
- `resolveElement(source: MaybeRefOrGetter<PXMaybeElement>): Element | null` — desempaqueta `$el`, valida `typeof Element !== 'undefined' && value instanceof Element`.
- `registerScopeCleanup(fn: () => void): void` — registra `onScopeDispose(fn)` solo si `getCurrentScope()` está activo (sin warnings fuera de `setup()`/`effectScope()`).

### 2. Event management (`HEAD.025` — `packages/ui/src/events/eventManagement.ts`)
- `composeEventHandlers<E extends Event>(originalHandler?: (event: E) => void, ourHandler?: (event: E) => void, options?: { checkForDefaultPrevented?: boolean }): (event: E) => void` — invoca `originalHandler`, y omite `ourHandler` solo si `checkForDefaultPrevented !== false && event.defaultPrevented`.
- `createEventBus<Events extends Record<string, unknown> = Record<string, unknown>>()` → `{ on, once, off, emit, clear, listenerCount }`:
  - `on(event, handler)` y `once(event, handler)` devuelven función de cancelación `() => void` idempotente.
  - `off(event, handler)` elimina tanto suscripciones `on` como `once` correspondientes a `handler`.
  - `emit(event, payload)` itera sobre una copia de la colección actual y `once` se desuscribe antes de invocar `handler` (seguro ante excepciones o mutaciones durante `emit`).
- `useEventListener(target, event, listener, options?)` → `stop: () => void`:
  - Acepta `target`, `event` y `options` reactivos (`MaybeRefOrGetter`), SSR-safe (no-op cuando `typeof document === 'undefined'`).
  - Adjunta con `{ immediate: true, flush: 'post' }`, limpia el listener anterior al cambiar target/event/options o al ejecutar `stop()` / `onScopeDispose`.
  - Pasa `{ capture }` de forma consistente en `removeEventListener`.

### 3. Resize observer (`HEAD.026` — `packages/ui/src/events/resizeObserver.ts`)
- `PXObserverHandle`: `{ isSupported: boolean; stop: () => void }`.
- `PXResizeObserverOptions`: `{ box?: ResizeObserverBoxOptions; disabled?: MaybeRefOrGetter<boolean> }`.
- `useResizeObserver(target, callback, options?)`:
  - Soporta un único `PXMaybeElement` o un arreglo `readonly PXMaybeElement[]` (filtra `null` y deduplica con `Set`).
  - Valida `box` contra `content-box | border-box | device-pixel-content-box` (valor inválido cae a `content-box`); si `observe(el, { box })` lanza `TypeError`, reintenta `observe(el)` sin `box`.
  - Reacciona a cambios de `target` y `disabled`; desconecta en `stop()` y `onScopeDispose`.

### 4. Intersection observer (`HEAD.027` — `packages/ui/src/events/intersectionObserver.ts`)
- `PXIntersectionObserverOptions`: `Omit<IntersectionObserverInit, 'root'> & { root?: MaybeRefOrGetter<Element | Document | ComponentPublicInstance | null | undefined>; once?: boolean; disabled?: MaybeRefOrGetter<boolean> }`.
- `PXIntersectionObserverHandle`: `{ isSupported: boolean; isIntersecting: Ref<boolean>; stop: () => void }`.
- `useIntersectionObserver(target, callback, options?)`:
  - Soporta un target o arreglo de targets (deduplicado).
  - Filtra/acota `threshold` a números finitos en `[0, 1]` (fallback `0` si queda vacío).
  - Si `new IntersectionObserver` falla con `SyntaxError` por `rootMargin` inválido, reintenta omitiendo `rootMargin`.
  - Con `once: true`, deja de observar cada `entry.target` que intersecta (`unobserve`) y desconecta el observer cuando no quedan targets pendientes.
  - Mantiene `isIntersecting` actualizado a `true` si alguna entrada intersecta, o `false` en caso contrario.

### 5. Mutation observer (`HEAD.028` — `packages/ui/src/events/mutationObserver.ts`)
- `PXMutationObserverOptions`: `MutationObserverInit & { disabled?: MaybeRefOrGetter<boolean> }`.
- `PXMutationObserverHandle`: `{ isSupported: boolean; stop: () => void; takeRecords: () => MutationRecord[] }`.
- `useMutationObserver(target, callback, options?)`:
  - Normaliza opciones para evitar `TypeError`: si `attributeFilter`/`attributeOldValue` está presente y `attributes` es `undefined`, activa `attributes: true`; si `attributes === false`, omite `attributeFilter`/`attributeOldValue`. Mismo criterio para `characterDataOldValue`/`characterData`. Si ninguno de `childList`, `attributes`, `characterData` está activo, activa `childList: true`.
  - `takeRecords()` devuelve `[]` si no hay observer activo.
  - Reacciona a cambios de `target` y `disabled`; desconecta en `stop()` y `onScopeDispose`.

### 6. Drag and drop (`HEAD.029` — `packages/ui/src/events/dragAndDrop.ts`)
- Registro interno en memoria de zonas activas agrupadas por `group` (default `'default'`), con limpieza en `stop()` / `onScopeDispose`.
- `useDraggable<T>(target, options)` (`id`, `data`, `group?`, `disabled?`, `threshold?` default `4`, `axis?` default `'both'`, `keyboardStep?` default `16`, `onDragStart?`, `onDragMove?`, `onDragEnd?`) → `{ isDragging, isKeyboardDragging, position, delta, activeDropZoneId, dragProps, cancel }`.
  - **Pointer Events:** ignora `button !== 0`, `disabled`, `pointerId` distintos y arrastre simultáneo. Activa drag al superar `threshold` (distancia euclidiana `>= threshold`, o inmediato si `threshold <= 0`). Aplica `axis` (`'x'` / `'y'` / `'both'`), hace hit-test por `getBoundingClientRect()` sobre zonas compatibles (`group`, `!disabled`, `accept(payload)`), eligiendo la última registrada en solapamiento. `pointerup` confirma drop (`onDrop` + `onDragEnd(payload, dropZoneId, false)`); `pointercancel`, `Escape`, `cancel()` o desmontaje cancelan (`onDragLeave` + `onDragEnd(payload, null, true)`).
  - **Teclado:** ignora `isComposing`, modificadores (`ctrl`/`meta`/`alt`), `disabled` y focos dentro de `input`/`textarea`/`select`/`contenteditable`. `Space`/`Enter` inicia drag de teclado (seleccionando primera zona compatible si existe); `ArrowRight`/`ArrowDown` y `ArrowLeft`/`ArrowUp` ciclan entre zonas compatibles y actualizan `position`/`delta` con `keyboardStep`; `Space`/`Enter` confirma drop; `Escape` cancela.
  - `dragProps`: `{ draggable: 'false', 'data-px-dragging', 'data-px-drag-disabled', 'aria-disabled' }` (sin imponer `role` ni `aria-grabbed` obsoleto).
  - Reutiliza `useEventListener` internamente.
- `useDropZone<T>(target, options)` (`id`, `group?`, `disabled?`, `accept?`, `onDragEnter?`, `onDragLeave?`, `onDrop?`) → `{ isOver, activePayload, dropZoneProps, stop }`.
  - Si la zona pasa a `disabled` o se desmonta mientras está activa sobre un drag en curso, notifica `onDragLeave` y limpia `activeDropZoneId` en el drag activo.

## Qué queda a criterio del implementador

- Estructura interna exacta de los listeners en `useDraggable` (uso directo de `useEventListener` para `target` y listeners temporales de `window`).
- Orden de tareas (`target` + `eventManagement` → `resizeObserver` → `intersectionObserver` → `mutationObserver` → `dragAndDrop` → exportación).
