# PrimaxUI · Diseño de Layer Management, Z-index y Accessibility Engine (`HEAD.035`–`HEAD.037`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.035` (Layer management), `HEAD.036` (Z-index), `HEAD.037` (Accessibility engine)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Proveer un coordinador SSR-safe de capas apilables con niveles semánticos, un gestor de escalas `z-index` con detección de colisiones y un motor ligero de accesibilidad en runtime (`ariaHideOutside` con `inert` + `aria-hidden` ref-counted, seguimiento de modalidad `keyboard`/`pointer`, canal de anuncios desacoplado y diagnóstico básico ARIA) dentro de un nuevo subpath CSS-free y cero-dependencias `@primaxui/ui/engine`. Mantiene estrictamente aislados e intactos todos los subpaths previos (`headless`, `focus`, `layers`, `state`, `a11y`, `events`, `interactions`), `PXDialog.vue`, los tokens CSS base y `HEAD.034` (`EN_CURSO`).

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/engine/` y exportarlo como `@primaxui/ui/engine` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (`peerDependencies: { vue: "^3.5.0" }`) y cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `internal/` o `components/`.
  - Presupuesto inicial para `UI engine` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
  - Cero acceso a `document`/`window`/`Element` y cero mutación del singleton global en SSR (`// @vitest-environment node`).
- **No-objetivos:**
  - No modificar `@primaxui/ui/layers`, `@primaxui/ui/a11y`, `PXDismissableLayer.ts` ni `PXDialog.vue`.
  - No emitir tokens CSS `--px-z-*` en `primaxui.tokens.json` ni `tokens.generated.css`.
  - No tocar `HEAD.034` (piloto Motion `EN_CURSO`).
- **Anti-objetivos:**
  - No permitir bucles infinitos por ciclos en `parentId` ni `parentId` colgantes al eliminar un padre.
  - No silenciar regiones live (`[aria-live]`, `[data-px-live-region]`) ni sobrescribir atributos `aria-hidden`/`inert` previos al cerrar capas anidadas fuera de orden.
  - No reportar falsos positivos en `checkA11yBasics` para imágenes decorativas (`alt=""`) ni controles ocultos (`hidden`, `aria-hidden="true"`, `inert`).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Nuevo subpath CSS-free y aislado `@primaxui/ui/engine` (`16 KiB / 5 KiB` gzip). | `@primaxui/ui/layers` solo tiene `~532 B` gzip libres; dividir en 2 subpaths fragmentaría la integración del bloque. |
| **Capas y Z-index** | `createLayerManager`/`useLayer` con niveles semánticos (`base`, `dropdown`, `sticky`, `overlay`, `modal`, `popover`, `tooltip`, `toast`) + `createZIndexManager` (escalas, `bringToFront`, `reset`, `findCollisions`, sin tokens CSS). | Dejar `HEAD.035` sin niveles/prioridades ni `z-index` perdería trazabilidad; añadir tokens CSS tocaría el core y `tokens:check`. |
| **Motor A11y** | Cero-deps: `ariaHideOutside` ref-counted (`inert` + `aria-hidden`), modalidad `keyboard`/`pointer`, canal de anuncios inyectable y diagnóstico básico ARIA (`resolveAccessibleName`, `checkA11yBasics`). | Modificar `PXDialog.vue` ampliaría riesgo y regresiones E2E fuera del alcance del bloque. |
| **Ejecución** | `Native` (TDD en línea + verificación completa + un revisor automatizado independiente de solo lectura al final). | Subagentes por tarea encarecerían un bloque cohesivo de 4 módulos pequeños. |

## Contratos públicos aprobados

### 1. Helper interno (`packages/ui/src/engine/dom.ts`)
- `type PXEngineTarget = Element | ComponentPublicInstance | null | undefined`.
- `resolveDomElement(source: MaybeRefOrGetter<PXEngineTarget>): Element | null` (una lectura de `$el`, valida `typeof Element !== 'undefined' && value instanceof Element`).
- `registerCleanup(fn: () => void): void` (`if (getCurrentScope()) onScopeDispose(fn)`).
- `isFiniteNumber(value: unknown): value is number`.

### 2. Z-index (`HEAD.036` — `packages/ui/src/engine/zIndex.ts`)
- `type PXLayerLevel = 'base' | 'dropdown' | 'sticky' | 'overlay' | 'modal' | 'popover' | 'tooltip' | 'toast'`.
- `DEFAULT_Z_INDEX_BASE`: `{ base: 0, dropdown: 1000, sticky: 1100, overlay: 1200, modal: 1300, popover: 1400, tooltip: 1500, toast: 1600 }`.
- `createZIndexManager(options?: PXZIndexOptions): PXZIndexManager`:
  - `options`: `{ base?: Partial<Record<PXLayerLevel, number>>; step?: number }` (valores no finitos o negativos caen al default; `step` inválido/`<= 0` cae a `1`).
  - Métodos: `allocate(id, level = 'base')`, `release(id)`, `bringToFront(id)`, `get(id)`, `getLevel(id)`, `getBase(level)`, `list(level?)`, `findCollisions()`, `reset()`.
  - `allocate` es idempotente por `id` en el mismo nivel; si cambia de nivel libera el anterior y reasigna. `id` vacío/espacios se recorta y devuelve `0` sin registrar.
  - Los cursores por nivel se calculan a partir del máximo activo (`max + step`, o `base[level]` si no hay entradas) para evitar crecimiento ilimitado tras liberar capas.
  - `findCollisions()` devuelve `Array<{ value: number; ids: string[] }>` para todo valor compartido por `>= 2` IDs distintos.

### 3. Layer management (`HEAD.035` — `packages/ui/src/engine/layers.ts`)
- `PXLayerRecord`: `{ id: string; level: PXLayerLevel; zIndex: number; parentId: string | null; modal: boolean; order: number; element: Element | null }`.
- `createLayerManager(options?: PXLayerManagerOptions): PXLayerManager`:
  - `options`: `{ zIndex?: PXZIndexManager | PXZIndexOptions; onChange?: (layers: readonly PXLayerRecord[]) => void }`.
  - Estado reactivo: `layers` (`Readonly<Ref<readonly PXLayerRecord[]>>` ordenado por `zIndex` asc, `order` asc), `top` (`Readonly<Ref<PXLayerRecord | null>>`), `topModal` (`Readonly<Ref<PXLayerRecord | null>>`).
  - Métodos: `register(opts?)`, `update(id, patch)`, `unregister(id)`, `bringToFront(id)`, `isTop(id)`, `isTopModal(id)`, `get(id)`, `getDescendants(id)`, `clear()`.
  - Previene auto-referencias y ciclos en `parentId` (ignora cambios que crearían ciclo).
  - `unregister(id)` re-asigna hijos directos al `parentId` del nodo eliminado para evitar referencias colgantes.
  - `clear()` libera únicamente los IDs registrados en este manager (seguro si comparte un `PXZIndexManager` externo).
- `getDefaultLayerManager()`, `providePXLayerManager(manager)`, `usePXLayerManager()` (con guard `getCurrentInstance()`).
- `useLayer(target?, options?)`:
  - `options`: `{ id?, level?, parentId?, modal?, active?, manager? }` (`MaybeRefOrGetter`).
  - Devuelve `{ id, zIndex, isTop, isTopModal, record, bringToFront, style, stop }`.
  - Guard SSR: si `typeof document === 'undefined'` y no se pasa `options.manager`, no muta el singleton global y devuelve valores reactivos seguros (`style: { zIndex: String(base) }`, `isTop: false`, `isTopModal: false`, `record: null`, `stop: () => {}`).

### 4. Accessibility engine (`HEAD.037` — `packages/ui/src/engine/a11yEngine.ts`)
- `ariaHideOutside(targets, options?)`:
  - `options`: `{ root?: Element | null; useInert?: boolean; useAriaHidden?: boolean; skip?: (el: Element) => boolean }` (defaults `useInert: true`, `useAriaHidden: true`, `root: document.body`).
  - Usa `WeakMap<Element, HiddenState>` con conteos separados para `inert` y `aria-hidden`, preservando valores originales exactos al llegar a `0`.
  - Preserva siempre los `targets`, ancestros que contengan targets, `<script>`, `<style>`, `<template>`, `[aria-live]`, `[data-px-live-region]` y elementos aceptados por `skip`.
  - Cleanup idempotente; en SSR (`typeof document === 'undefined'`) devuelve no-op `() => {}`.
- `resolveAccessibleName(el: Element, root?: Document | Element): string`:
  - Resuelve `aria-labelledby` (con `getElementById` o `querySelector`), `aria-label`, `<label for>` / `<label>` ancestro para controles de formulario, `alt` para `<img>`, `textContent` y `title`.
- `checkA11yBasics(root?: Element | null): PXA11yIssue[]`:
  - Códigos: `'duplicate-id' | 'button-name' | 'input-label' | 'img-alt'`.
  - Omite elementos ocultos (`hidden`, `[aria-hidden="true"]`, `[inert]`), imágenes decorativas (`alt=""`, `role="presentation"`, `role="none"`) e `<input type="hidden|button|submit|reset|image">` en la regla `input-label`.
- `createA11yEngine(options?)` + `useA11yEngine(options?)`:
  - `modality`: `Readonly<Ref<'keyboard' | 'pointer' | 'virtual'>>`.
  - `setAnnouncer(handler | null)` y `announce(message, politeness = 'polite'): boolean` (desacoplado de `@primaxui/ui/a11y`; recorta `message`, normaliza `politeness` a `'assertive' | 'polite'`, devuelve `false` si está vacío o no hay handler).
  - `hideOutside(targets, override?)` (rastrea los cleanups creados por la instancia para liberarlos en `stop()`).
  - `audit(root?)` → `checkA11yBasics(root ?? options?.root)`.
  - `start()` / `stop()` idempotentes (escucha `keydown` no-modificador → `'keyboard'` y `pointerdown`/`touchstart` → `'pointer'` en fase captura sobre `document`).

## Qué queda a criterio del implementador

- Orden de tareas (`dom` + `zIndex` → `layers` → `a11yEngine` → exportación y cableado).
- Estructuras internas (`Map`/`Set`/`WeakMap`, `shallowRef`) siempre que se respeten las firmas y límites de peso (`<= 16 KiB / 5 KiB` gzip).
