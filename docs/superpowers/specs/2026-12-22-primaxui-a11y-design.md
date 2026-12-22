# PrimaxUI · Diseño de Utilidades de Accesibilidad, IDs SSR, Dirección y Namespace (`HEAD.020`–`HEAD.024`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.020` (Unique ID SSR), `HEAD.021` (Accessible announcements), `HEAD.022` (Visually hidden), `HEAD.023` (Direction provider), `HEAD.024` (Namespace provider)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Proveer las utilidades transversales de accesibilidad, anuncios `aria-live`, ocultamiento visual accesible (incl. skip links con `focusable`), IDs SSR deterministas, proveedor de dirección RTL/LTR y proveedor de namespace BEM en un nuevo subpath CSS-free y cero-dependencias `@primaxui/ui/a11y`. Mantiene estrictamente aislados e intactos `@primaxui/ui`, `@primaxui/ui/headless`, `@primaxui/ui/focus`, `@primaxui/ui/layers` y `@primaxui/ui/state`.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/a11y/` y exportarlo como `@primaxui/ui/a11y` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (`peerDependencies: { vue: "^3.5.0" }`) y cero acoplamiento con `headless/`, `focus/`, `layers/` o `state/`.
  - Reutilizar `resolvePt` desde `internal/customization.ts` en `PXVisuallyHidden` y `PXLiveRegion` para evitar duplicar sanitización de atributos.
  - Mantener `PXTable.vue` y `PXRovingFocus.ts` intactos para preservar aislamiento y presupuestos existentes.
  - Cero acceso a `document`/`window`/`Node` durante SSR (`// @vitest-environment node`).
  - Presupuesto propuesto para `UI a11y` en `scripts/check-bundle.mjs`: `<= 12 KiB` raw / `<= 4 KiB` gzip (contando chunks compartidos transitivos).
- **No-objetivos:**
  - No implementar todavía `HEAD.025`–`HEAD.029` (event management, resize/intersection/mutation observers, drag and drop).
  - No crear hojas CSS ni clases Tailwind para `VisuallyHidden` o `LiveRegion` (estilos inline canónicos).
- **Anti-objetivos:**
  - No generar colisiones de IDs entre SSR e hidratación.
  - No dejar regiones `aria-live` huérfanas ni timers pendientes tras `destroy()` / `onBeforeUnmount`.
  - No permitir prefijos de namespace con caracteres inválidos de clase/ID ni etiquetas inseguras en `PXVisuallyHidden`.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Alcance** | Bloque completo `HEAD.020`–`HEAD.024`. | Dividir en 3+2 fragmentaría utilidades íntimamente relacionadas (`usePXId` usa `Namespace`, `Announcer` usa `VISUALLY_HIDDEN_STYLE`). |
| **Empaquetado** | Nuevo subpath CSS-free `@primaxui/ui/a11y`. | `@primaxui/ui/state` solo dispone de `284 B` gzip; `@primaxui/ui/headless` solo `57 B`. |
| **Componentes existentes** | Mantener `PXTable` y `PXRovingFocus` intactos. | Conectar `PXRovingFocus.ts` a `DirectionProvider` rompería el aislamiento estricto de `@primaxui/ui/focus`. |
| **`PXVisuallyHidden`** | Prop opcional `focusable` + estilos inline CSS-free. | Hacerlo siempre oculto impediría construir skip links accesibles sin estilos propios. |

## Contratos públicos aprobados

### 1. Namespace provider (`HEAD.024` — `packages/ui/src/a11y/namespace.ts`)
- `PXNamespaceContext`: `{ prefix: ComputedRef<string>; cls(block: string, element?: string, modifier?: string): string; id(suffix: string): string }`.
- Sanitización de `prefix`: elimina caracteres fuera de `[a-zA-Z0-9_-]`, convierte a minúsculas; si queda vacío o no inicia con `[a-z]`, cae a `'px'`.
- `cls('button', 'icon', 'lg')` → `'px-button__icon--lg'`; `cls('button', 'icon')` → `'px-button__icon'`; `cls('button', undefined, 'lg')` → `'px-button--lg'`; `cls('button')` → `'px-button'`.
- `providePXNamespace(prefix?: () => string | undefined)` (guard `getCurrentInstance()`), `usePXNamespace()` (fallback `'px'` sin warnings) y componente renderless `PXNamespaceProvider` (`name: 'PXNamespaceProvider'`, prop `prefix?: string`, `SlotsType<{ default: { namespace: string } }>`, unwrapped).

### 2. Direction provider (`HEAD.023` — `packages/ui/src/a11y/direction.ts`)
- `type PXDirection = 'ltr' | 'rtl'`.
- `normalizeDirection(value: unknown): PXDirection` (`'rtl'` trimmed/case-insensitive → `'rtl'`, resto → `'ltr'`).
- `providePXDirection(dir: () => PXDirection | string | undefined)` (guard `getCurrentInstance()`), `usePXDirection(override?: () => PXDirection | string | undefined): ComputedRef<PXDirection>`.
- Componente `PXDirectionProvider` (`name: 'PXDirectionProvider'`, props `dir?: string` default `'ltr'`, `applyDir?: boolean` default `false`, `SlotsType<{ default: { dir: PXDirection } }>`). Renderless cuando `applyDir` es `false`; envuelve en `<div :dir="dir">` cuando `applyDir` es `true`.

### 3. Unique ID SSR (`HEAD.020` — `packages/ui/src/a11y/uniqueId.ts`)
- `usePXId(options?: { id?: () => string | undefined; prefix?: () => string | undefined }): ComputedRef<string>`: reutiliza Vue 3.5 `useId()`. Si `id` explícito tras `trim()` no está vacío, lo retorna directamente; si no, combina `prefix` sanitizado (fallback `usePXNamespace().prefix.value` o `'px'`) + `-${useId()}`.
- `createIdGenerator(prefix?: string): () => string`: generador secuencial puro SSR-safe (`${safePrefix}-${++seq}`).

### 4. Visually hidden (`HEAD.022` — `packages/ui/src/a11y/PXVisuallyHidden.ts`)
- Constante `VISUALLY_HIDDEN_STYLE` con estilos inline canónicos sr-only (`position: 'absolute'`, `width: '1px'`, `height: '1px'`, `padding: '0'`, `margin: '-1px'`, `overflow: 'hidden'`, `clip: 'rect(0, 0, 0, 0)'`, `clipPath: 'inset(50%)'`, `whiteSpace: 'nowrap'`, `borderWidth: '0'`).
- Componente `PXVisuallyHidden` (`name: 'PXVisuallyHidden'`, `inheritAttrs: false`), props: `as?: string` (allowlist `'span' | 'div' | 'p' | 'label' | 'a' | 'button'`, fallback `'span'`), `focusable?: boolean` (`false`).
- Cuando `focusable: true`, retira `VISUALLY_HIDDEN_STYLE` al recibir `focusin` (en sí o descendiente) y lo restaura cuando `focusout` sale fuera del elemento. Sanitiza `attrs` con `resolvePt`.

### 5. Accessible announcements (`HEAD.021` — `packages/ui/src/a11y/announcer.ts`)
- `type PXAnnouncePoliteness = 'polite' | 'assertive'`.
- `createAnnouncer(options?: { defaultPoliteness?: PXAnnouncePoliteness; clearDelayMs?: number })` → `{ announce(message: string, politeness?: PXAnnouncePoliteness): void; clear(): void; destroy(): void; readonly lastMessage: string }`.
  - SSR-safe (no-op sin `document`).
  - Crea bajo demanda en `document.body` dos nodos ocultos (`VISUALLY_HIDDEN_STYLE`): `data-px-live="polite"` (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) y `data-px-live="assertive"` (`role="alert"`, `aria-live="assertive"`, `aria-atomic="true"`).
  - Permite re-anunciar mensajes consecutivos idénticos limpiando `textContent` y actualizando en el siguiente frame (`requestAnimationFrame`, fallback síncrono con alternancia `\u00A0` si no hay RAF).
  - Cancela timers/RAF y elimina ambos nodos en `destroy()`.
- `useAnnouncer(options?)`: envuelve `createAnnouncer` con `onBeforeUnmount(destroy)` si existe instancia de componente.
- Componente `PXLiveRegion` (`name: 'PXLiveRegion'`, `inheritAttrs: false`): props `message?: string`, `politeness?: PXAnnouncePoliteness` (`'polite'`), `atomic?: boolean` (`true`); usa `VISUALLY_HIDDEN_STYLE`, `role` (`'status'` / `'alert'`) y `resolvePt` sobre `attrs`.

## Qué queda a criterio del implementador

- Nombres internos de claves (`Symbol.for('PXNamespaceContext')`, `Symbol.for('PXDirectionContext')`).
- Orden de tareas (`namespace` → `direction` → `uniqueId` → `visuallyHidden` → `announcer` → exportación).
