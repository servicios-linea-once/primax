# PrimaxUI · Diseño de Capas, Overlay, Posicionamiento y Scroll Lock (`HEAD.010`–`HEAD.014`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.010` (Dismissable layer), `HEAD.011` (Overlay), `HEAD.012` (Positioning), `HEAD.013` (Scroll lock), `HEAD.014` (Outside interaction)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Proveer la infraestructura headless y sin dependencias para capas descartables (`Escape` + interacción exterior), overlays/backdrops, bloqueo de scroll con conteo de referencias y posicionamiento flotante contra el viewport (con `flip`, `shift`, `offset`, `arrow` y `autoUpdate`). Se expone en un nuevo subpath CSS-free `@primaxui/ui/layers` para mantener `@primaxui/ui/headless` (`<= 8 KiB` raw / `<= 3 KiB` gzip) y `@primaxui/ui/focus` (`<= 18 KiB` raw / `<= 6 KiB` gzip) dentro de sus presupuestos, reutilizando `createScrollLock` en `PXDialog.vue` sin alterar su contrato público actual.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/layers/` y exportarlo como `@primaxui/ui/layers` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (no añadir `@floating-ui/dom` ni alterar `pnpm-workspace.yaml` ni SBOM).
  - Mantener `@primaxui/ui/headless` y `@primaxui/ui/focus` dentro de sus presupuestos y sin acoplamiento entre `layers/` y `headless/`/`focus/`.
  - Adoptar `createScrollLock` (`HEAD.013`) en `packages/ui/src/components/dialog/PXDialog.vue` al abrir/cerrar/desmontar, manteniendo `<dialog>.showModal()` y todos sus contratos actuales.
  - Cero acceso a `document`/`window`/`Node`/`ResizeObserver` durante SSR (`// @vitest-environment node`).
  - Presupuesto para el nuevo entrypoint `UI layers` en `scripts/check-bundle.mjs`: `<= 18 KiB` raw / `<= 6 KiB` gzip (contando chunks compartidos transitivos; ajustado tras reutilizar `resolvePt` desde `internal/customization.ts`, ampliar `UNSAFE_TAGS`, restar bordes en `scrollLock`, cubrir hermanos en `disableOutsidePointerEvents` y sanitizar rects no finitos).
- **No-objetivos:**
  - No agregar `closeOnBackdrop` ni modificar el comportamiento de cierre de `PXDialog.vue`.
  - No cubrir casos exóticos de `@floating-ui/dom` como `transform` en contenedores ancestros, iframes entre orígenes o virtual elements complejos en esta fase.
  - No implementar todavía `HEAD.015`–`HEAD.019` (collection, selection, form control, disclosure, controllable state) ni `<KeepAlive>`.
- **Anti-objetivos:**
  - No importar CSS ni usar clases Tailwind dentro de `@primaxui/ui/layers`.
  - No restaurar estilos de scroll (`overflow`/`paddingRight`) mientras siga activa otra instancia que bloquea el mismo elemento.
  - No permitir que una capa padre cierre cuando el usuario interactúa con una capa hija (incluso si la hija está teleportada fuera del subárbol DOM del padre).
  - No producir `NaN` o posiciones invertidas cuando `floating` es más grande que el boundary o llegan opciones numéricas inválidas (`NaN`/`Infinity`).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Alcance** | Bloque completo `HEAD.010`–`HEAD.014`. | Dividir `HEAD.012` dejaría incompleta la base para popovers/menus/tooltips; empezar solo por `HEAD.010`/`014` pospondría scroll lock ya útil en `PXDialog`. |
| **Posicionamiento (`HEAD.012`)** | Motor propio cero-dependencias (`placement`, `offset`, `flip`, `shift`, `arrow`, colisión con viewport, `autoUpdate`). | `@floating-ui/dom` añadiría dependencia runtime, revisión de SBOM y mayor peso; CSS Anchor Positioning aún requiere fallback/polyfill y no cubre jsdom. |
| **Empaquetado** | Nuevo subpath CSS-free `@primaxui/ui/layers` (`packages/ui/src/layers/`). | Ampliar `headless` rompería su límite de `8 KiB / 3 KiB`; ampliar `focus` mezclaría foco/teclado con positioning/scroll lock y superaría `18 KiB`. |
| **Adopción en `PXDialog.vue`** | Adoptar solo `createScrollLock` (`HEAD.013`) manteniendo `showModal()` y contratos actuales. | Añadir `closeOnBackdrop` cambiaría el contrato público de `PXDialog`; dejarlo intacto omitiría reutilización inmediata. |

## Contratos públicos aprobados

### 1. Outside Interaction (`HEAD.014` — `packages/ui/src/layers/outsideInteraction.ts`)
- `isEventInside(event: Event, roots: ReadonlyArray<Element | null | undefined>): boolean` — comprueba `composedPath()` si existe y contiene `Node`s; si no, hace fallback a `root.contains(event.target)`. SSR-safe (`false`).
- `createOutsideInteraction(getContainer: () => Element | null | undefined, options?: PXOutsideInteractionOptions): PXOutsideInteractionController`
  - Opciones: `enabled?: () => boolean` (`true`), `ignore?: () => ReadonlyArray<Element | null | undefined>`, `event?: 'pointerdown' | 'click'` (`'pointerdown'`), `detectFocusOutside?: boolean` (`true`), `onPointerDownOutside?: (event: CustomEvent<{ originalEvent: PointerEvent | MouseEvent }>) => void`, `onFocusOutside?: (event: CustomEvent<{ originalEvent: FocusEvent }>) => void`, `onInteractOutside?: (event: CustomEvent<{ originalEvent: Event }>) => void`.
  - Controlador: `{ start(): void; stop(): void; readonly active: boolean }`.
  - Registra `pointerdown` en fase captura para evitar falsos cierres en `event: 'click'` cuando el arrastre empezó dentro del contenedor y se suelta fuera.
  - `onInteractOutside` se dispara solo si el sub-evento específico (`pointerDownOutside` / `focusOutside`) no fue cancelado con `event.preventDefault()`.

### 2. Scroll Lock (`HEAD.013` — `packages/ui/src/layers/scrollLock.ts`)
- `createScrollLock(target?: () => HTMLElement | null | undefined, options?: PXScrollLockOptions): PXScrollLockController`
  - Opciones: `reserveScrollbarGap?: boolean` (`true`).
  - Controlador: `{ lock(): void; unlock(): void; readonly locked: boolean }`.
  - Conteo de referencias por elemento con `WeakMap<HTMLElement, LockRecord>` (por defecto `document.body`).
  - Guarda y restaura `style.overflow`, `style.paddingRight` y el atributo `data-px-scroll-locked="true"` solo al pasar de `0 → 1` y de `1 → 0`.
  - Calcula compensación de scrollbar con `window.innerWidth - document.documentElement.clientWidth` (para `document.body`) o `Math.max(0, el.offsetWidth - el.clientWidth - borderLeft - borderRight)` (para contenedor específico).
  - Idempotente por instancia y SSR-safe (`locked === false`).
- **Adopción en `PXDialog.vue`:** adquiere `scrollLock.lock()` al abrir (`open === true`) y libera con `scrollLock.unlock()` al cerrar y en `onBeforeUnmount`.

### 3. Dismissable Layer (`HEAD.010` — `packages/ui/src/layers/PXDismissableLayer.ts`)
- Componente `PXDismissableLayer` (`name: 'PXDismissableLayer'`) con pila lógica `layerStack` coordinada vía `provide`/`inject` (`Symbol('PXDismissableLayerContext')`) e inserción ordenada top-down en `onBeforeMount` (para soportar capas anidadas en plantilla y portales teleportados fuera del DOM del padre).
- Props: `as?: string` (`'div'`, validada con fallback `'div'`), `active?: boolean` (`true`), `disableOutsidePointerEvents?: boolean` (`false`), `ignore?: ReadonlyArray<Element | null | undefined>`.
- Emits: `escapeKeyDown: [event: KeyboardEvent]`, `pointerDownOutside: [event: CustomEvent<{ originalEvent: PointerEvent | MouseEvent }>]`, `focusOutside: [event: CustomEvent<{ originalEvent: FocusEvent }>]`, `interactOutside: [event: CustomEvent<{ originalEvent: Event }>]`, `dismiss: [reason: 'escape' | 'pointerdown' | 'focus']`.
- Solo la capa activa en la cima reacciona a `Escape` (ignorando `isComposing` y `defaultPrevented`) o interacción externa.
- Las capas descendientes en el árbol lógico cuentan como "dentro" de sus ancestros aunque se hayan teleportado a `document.body`.
- `disableOutsidePointerEvents: true` gestiona `document.body.style.pointerEvents = 'none'` con conteo de referencias mientras aplica `pointer-events: auto` en la capa activa.
- Expone atributos `data-px-layer=""` y `data-px-layer-active="true"` (solo si es la cima activa).

### 4. Overlay (`HEAD.011` — `packages/ui/src/layers/PXOverlay.ts`)
- Componente headless `PXOverlay` (`name: 'PXOverlay'`), CSS-free.
- Props: `open?: boolean` (`true`), `as?: string` (`'div'`, validada con fallback `'div'`), `lockScroll?: boolean` (`false`), `closeOnClick?: boolean` (`true`), `ariaHidden?: boolean` (`true`).
- Emits: `click: [event: MouseEvent]`, `dismiss: []`.
- Renderiza `null` cuando `open === false`; cuando `open === true` renderiza `role="presentation"`, `data-state="open"` y `aria-hidden="true"` (si `ariaHidden`).
- Emite `dismiss` únicamente cuando `closeOnClick` es `true` y `event.target === event.currentTarget` (los clics en hijos del slot no cierran el overlay).
- Si `lockScroll: true`, reutiliza `createScrollLock` (`HEAD.013`) al abrir/cerrar/desmontar.

### 5. Positioning (`HEAD.012` — `packages/ui/src/layers/positioning.ts`)
- Tipos: `PXPlacementSide` (`'top' | 'right' | 'bottom' | 'left'`), `PXPlacementAlign` (`'start' | 'center' | 'end'`), `PXPlacement` (las 12 combinaciones), `PXPositionRect`, `PXPositionOptions`, `PXPositionResult`.
- `computePositionFromRects(anchor: PXPositionRect, floating: { width: number; height: number }, options?: PXPositionOptions): PXPositionResult` — pura, SSR-safe:
  - Defaults: `placement: 'bottom'`, `offset: 0`, `crossOffset: 0`, `flip: true`, `shift: true`, `padding: 8`, `arrowSize: 0`, `arrowPadding: 4`.
  - Sanitiza opciones numéricas no finitas (`NaN`/`Infinity`) hacia sus defaults.
  - `flip` invierte `side` si desborda el boundary y el lado opuesto cabe mejor (preserva `align`).
  - `shift` ajusta el eje cruzado dentro de `[boundaryMin + padding, boundaryMax - floatingSize - padding]` sin invertir cuando el floating supera el tamaño del boundary.
  - `arrow` calcula `{ x }` o `{ y }` relativo al floating y lo recorta dentro de `[arrowPadding, floatingSize - arrowSize - arrowPadding]`.
- `computeElementPosition(anchor, floating, options?)`: devuelve `PXPositionResult | null` (SSR-safe); si `apply: true`, escribe `transform: translate3d(x, y, 0)`, `data-side`, `data-align` y `--px-arrow-x`/`--px-arrow-y` cuando aplica.
- `autoUpdatePosition(anchor, floating, onUpdate, options?)`: ejecuta actualización inicial, escucha `resize` y `scroll` en captura (`passive: true`), usa `ResizeObserver` si existe, agrupa con `requestAnimationFrame` (con fallback síncrono si no existe) y retorna `cleanup()`.

## Qué queda a criterio del implementador

- Nombres internos de pilas y registros (`layerStack`, `scrollLocks`, `pointerLockCount`, `sanitizeNumber`).
- Orden de implementación (`outsideInteraction` → `scrollLock` + `PXDialog.vue` → `positioning` → `PXDismissableLayer` → `PXOverlay` → exportación/validación de paquete).
