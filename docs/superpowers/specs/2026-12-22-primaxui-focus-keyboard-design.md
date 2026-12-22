# PrimaxUI · Diseño de Foco y Navegación por Teclado (`HEAD.005`–`HEAD.009`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.005` (Focus management), `HEAD.006` (Focus trap), `HEAD.007` (Focus scope), `HEAD.008` (Roving focus), `HEAD.009` (Keyboard navigation)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Construir la capa reutilizable de gestión de foco y navegación por teclado (RTL, roving tabindex, traps anidados, scopes con pausa/reanudación y typeahead) con código propio y cero dependencias nuevas, exponiéndola en un subpath dedicado `@primaxui/ui/focus` para mantener `@primaxui/ui/headless` liviano (`<= 8 KiB` raw / `<= 3 KiB` gzip), y centralizar el selector de elementos enfocables ya usado por `PXDialog.vue`.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/focus/` y exportarlo como `@primaxui/ui/focus` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener `@primaxui/ui/headless` dentro de `8 KiB` raw / `3 KiB` gzip sin acoplar `focus/` a `PXSlot`/`PXPortal`/`PXPresence`.
  - Refactorizar `packages/ui/src/components/dialog/PXDialog.vue` para reutilizar `getFocusableElements()` de `HEAD.005` (eliminando el selector duplicado).
  - Cero acceso a `document`/`window`/`Node` durante SSR (`// @vitest-environment node`).
  - Presupuesto para el nuevo entrypoint `UI focus` en `scripts/check-bundle.mjs`: `<= 18 KiB` raw / `<= 6 KiB` gzip (contando chunks compartidos transitivos; ajustado tras incorporar el manejo completo de `<details>`, `tabindex` positivo, radios con nombre y pilas anidadas en plantilla).
- **No-objetivos:**
  - No implementar todavía `HEAD.010`–`HEAD.014` (dismissable layer, overlay, positioning, scroll lock, outside interaction).
  - No crear aún un paquete separado `@primaxui/headless` ni restringir `VALID_TAG_RE` en `PXPrimitive` (pendiente como decisión aparte).
- **Anti-objetivos:**
  - No introducir dependencias runtime ni importar CSS desde `@primaxui/ui/focus`.
  - No filtrar por `offsetParent !== null` ni `getClientRects().length` (rompería entornos jsdom sin layout real).
  - No permitir que una trampa padre o pausada robe el foco a una trampa o scope hijo activo.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Alcance** | `HEAD.005`–`HEAD.009` en bloque cohesionado. | Solo `HEAD.005`–`007` pospondría roving/keyboard muy usados en menús/tabs/toolbars; ampliar hasta `HEAD.014` mezclaría capas visuales/scroll. |
| **Empaquetado** | Subpath dedicado `@primaxui/ui/focus` (`packages/ui/src/focus/`). | Meter todo en `@primaxui/ui/headless` rompería su presupuesto (`7 789 / 8 192 B` actual); nuevo paquete añadiría build/SBOM/tarball innecesario. |
| **Adopción inmediata** | Refactorizar `PXDialog.vue` para consumir `getFocusableElements()` de `HEAD.005`. | Dejar el selector duplicado en `PXDialog.vue` incumpliría reutilización interna y mantendría dos fuentes de verdad. |

## Contratos públicos aprobados

### 1. Focus Management (`HEAD.005` — `packages/ui/src/focus/focusManagement.ts`)
- `FOCUSABLE_SELECTOR: string` — selector canónico para enlaces (`a[href]`, `area[href]`), controles nativos habilitados (`button`, `input` salvo `type="hidden"`, `select`, `textarea`), `summary`, `iframe`, `[contenteditable]` activo y `[tabindex]:not([tabindex="-1"])`.
- `isFocusableElement(el: unknown, options?: { includeNegativeTabIndex?: boolean }): el is HTMLElement` — verifica `HTMLElement`, no `disabled`, no dentro de `[inert]`/`[hidden]`, no `aria-hidden="true"` en sí o ancestro, `display !== 'none'` y `visibility !== 'hidden'`; controla `tabIndex >= 0` salvo `includeNegativeTabIndex: true`.
- `getFocusableElements(container: ParentNode | null | undefined, options?: { includeNegativeTabIndex?: boolean }): HTMLElement[]` — devuelve elementos enfocables en orden DOM (SSR-safe: `[]` si no hay contenedor o no hay DOM).
- `focusElement(target: HTMLElement | null | undefined, options?: FocusOptions): boolean` — enfoca de forma segura y devuelve `document.activeElement === target` (`false` en SSR).
- `restoreFocus(previous: Element | null | undefined, fallback?: HTMLElement | null): boolean` — restaura foco solo si `previous` es `HTMLElement` conectado y enfocable; si no, intenta `fallback`.
- **Adopción en `PXDialog.vue`:** reemplaza `element.querySelector(...)` hard-coded por `getFocusableElements(element)[0]?.focus()`.

### 2. Focus Trap (`HEAD.006` — `packages/ui/src/focus/PXFocusTrap.ts`)
- Composable `createFocusTrap(getContainer: () => HTMLElement | null | undefined, options?: PXFocusTrapOptions)` y componente `PXFocusTrap` (`name: 'PXFocusTrap'`).
- Opciones/props: `active?: boolean` (default `true`), `loop?: boolean` (default `true`), `autoFocus?: boolean` (default `true`), `restoreFocusOnDeactivate?: boolean` (default `true`).
- Pila global de trampas activas: solo la trampa en la cima intercepta `Tab`/`Shift+Tab` y redirige `focusin` externo hacia el contenedor.
- `Tab` al final salta al primero (`Shift+Tab` al inicio salta al último) cuando `loop: true`; si no hay elementos enfocables, previene salir del contenedor.
- Desactivar o desmontar elimina listeners, saca la trampa de la pila y restaura el foco previo si sigue conectado.

### 3. Focus Scope (`HEAD.007` — `packages/ui/src/focus/PXFocusScope.ts`)
- Componente `PXFocusScope` (`name: 'PXFocusScope'`) con pila de scopes anidados (pausa automática del scope padre al montar/activar un hijo y reanudación al desmontar).
- Props: `trapped?: boolean` (default `false`), `loop?: boolean` (default `true`), `autoFocusOnMount?: boolean` (default `false`), `restoreFocusOnUnmount?: boolean` (default `false`).
- Emits: `mountAutoFocus: [event: CustomEvent]`, `unmountAutoFocus: [event: CustomEvent]` (cancelables con `event.preventDefault()`).
- Reutiliza `createFocusTrap` (`HEAD.006`) cuando `trapped: true`.

### 4. Keyboard Navigation (`HEAD.009` — `packages/ui/src/focus/keyboardNavigation.ts`)
- `type PXNavOrientation = 'horizontal' | 'vertical' | 'both'`, `type PXNavDirection = 'ltr' | 'rtl'`.
- `resolveNavigationIndex(key: string, context: { currentIndex: number; count: number; orientation?: PXNavOrientation; dir?: PXNavDirection; loop?: boolean; pageSize?: number }): number | null` — función pura SSR-safe para `ArrowLeft`, `ArrowRight` (invertidas en `rtl`), `ArrowUp`, `ArrowDown`, `Home`, `End`, `PageUp`, `PageDown`.
- `matchTypeahead(labels: readonly string[], query: string, startIndex: number): number` — búsqueda insensible a mayúsculas con ciclo cuando se repite el mismo carácter (`"a"`, `"a"`).
- `createTypeahead(options?: { timeoutMs?: number })` — acumula caracteres imprimibles, ignora `ctrl`/`meta`/`alt`, reinicia buffer tras `timeoutMs` (default `500 ms`).
- `isActivationKey(key: string): boolean` (`Enter`, `' '`) e `isEscapeKey(key: string): boolean` (`Escape`).

### 5. Roving Focus (`HEAD.008` — `packages/ui/src/focus/PXRovingFocus.ts`)
- `PXRovingFocusGroup` (`name: 'PXRovingFocusGroup'`) y `PXRovingFocusItem` (`name: 'PXRovingFocusItem'`) comunicados por `provide`/`inject` (`ROVING_FOCUS_KEY`).
- Props `PXRovingFocusGroup`: `orientation?: PXNavOrientation` (`'horizontal'`), `dir?: PXNavDirection` (`'ltr'`), `loop?: boolean` (`true`), `modelValue?: string | null`. Emite `update:modelValue`.
- Props `PXRovingFocusItem`: `value: string`, `disabled?: boolean` (`false`). Slot scoped `{ tabIndex: number; active: boolean; focus: () => void; onKeydown: (event: KeyboardEvent) => void; onFocus: () => void }`.
- Ordena ítems en orden real del DOM (`compareDocumentPosition`), omite `disabled`, garantiza exactamente un ítem habilitado con `tabindex="0"` y delega el cálculo de tecla a `resolveNavigationIndex` (`HEAD.009`).

## Qué queda a criterio del implementador

- Estructura de nombres internos (`trapStack`, `scopeStack`, `normalizeKey`).
- Orden de tareas (implementar `keyboardNavigation.ts` antes de `PXRovingFocus.ts` para reutilizar `resolveNavigationIndex` sin duplicar lógica).
