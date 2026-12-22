# PrimaxUI · Diseño de Colección, Selección, Form Control, Disclosure y Estado Controlable (`HEAD.015`–`HEAD.019`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.015` (Collection), `HEAD.016` (Selection), `HEAD.017` (Form control), `HEAD.018` (Disclosure), `HEAD.019` (Controllable state)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Construir la capa reutilizable y sin dependencias de manejo de estado accesible (`useControllableState`, `createCollection`/`PXCollection`, `useSelection`, `useFormControl`/`PXFormControl` y `useDisclosure`/`PXDisclosure`) en un nuevo subpath CSS-free `@primaxui/ui/state`, preservando intactos los márgenes ajustados de `@primaxui/ui` (`262 B` gzip de margen), `@primaxui/ui/headless` (`57 B` gzip de margen), `@primaxui/ui/focus` y `@primaxui/ui/layers`. Aprovecha el bloque para elevar `timeout-minutes` de `15` a `30` en `.github/workflows/ci.yml` y evitar las cancelaciones en cola de `macos-latest` observadas en las corridas `51088587915` y `51098346120`.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/state/` y exportarlo como `@primaxui/ui/state` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (`peerDependencies: { vue: "^3.5.0" }`) y cero acoplamiento con `headless/`, `focus/` o `layers/`.
  - No modificar `PXInput.vue`, `PXTable.vue` ni `PXRovingFocus.ts` en este bloque (se adoptarán en futuros componentes/refactors dedicados sin arriesgar el margen de `262 B` gzip de `@primaxui/ui`).
  - Elevar `timeout-minutes` de `15` a `30` en `.github/workflows/ci.yml` para `verify` (resolviendo cancelaciones de `macos-latest`).
  - Cero acceso a `document`/`window`/`Node` durante SSR (`// @vitest-environment node`) y uso determinista de Vue 3.5 `useId()`.
  - Presupuesto propuesto para `UI state` en `scripts/check-bundle.mjs`: `<= 14 KiB` raw / `<= 4 KiB` gzip (contando chunks compartidos transitivos).
- **No-objetivos:**
  - No implementar todavía `HEAD.020`–`HEAD.024` (unique-id wrapper, live announcements, visually hidden, direction/namespace providers).
  - No añadir elementos wrapper HTML ni validación `safeTag` innecesaria (los componentes de `state/` son renderless con slots scoped).
- **Anti-objetivos:**
  - No mutar props controlados ni emitir `onChange`/`update:*` redundantes cuando el valor no cambia (`Object.is`).
  - No generar colisiones de IDs en SSR ni doble-toggle de `Disclosure` en `<button>` nativo por escuchar `Enter`/`Space` + `click` simultáneamente.
  - No dejar un comparador DOM no transitivo cuando se mezclan ítems montados y sin montar en `Collection`.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Alcance** | Bloque completo `HEAD.015`–`HEAD.019`. | Dividir en 3+2 dejaría incompleta la base para Form/Select/Accordion/Tabs; ampliar a `HEAD.020` mezclaría alcance innecesario (Vue 3.5 `useId()` ya cubre IDs). |
| **Empaquetado** | Nuevo subpath CSS-free `@primaxui/ui/state`. | Ampliar `headless` o `focus` rompería sus presupuestos (`57 B` gzip restantes en `headless`). |
| **Componentes existentes** | Mantener `PXInput`, `PXTable` y `PXRovingFocus` intactos. | Refactorizarlos ahora añadiría peso al chunk principal de `@primaxui/ui` (`262 B` gzip de margen). |
| **CI macOS** | Subir `timeout-minutes` de `15` a `30` en `.github/workflows/ci.yml`. | Dejarlo en `15` provocaba cancelaciones repetidas de `macos-latest` (`51088587915`, `51098346120`). |

## Contratos públicos aprobados

### 1. Controllable state (`HEAD.019` — `packages/ui/src/state/controllableState.ts`)
- `useControllableState<T>(options: { prop: () => T | undefined; defaultProp: T | (() => T); onChange?: (value: T) => void }): WritableComputedRef<T>`
- Modo controlado cuando `options.prop() !== undefined`: lee `options.prop()`, y en `set(next)` solo llama `onChange(next)` si `!Object.is(current, next)`.
- Modo no controlado cuando `options.prop() === undefined`: inicializa `ref` una sola vez (invocando factory si `defaultProp` es función), actualiza la `ref` y llama `onChange(next)` solo si `!Object.is(current, next)`.
- Si un prop controlado pasa de definido a `undefined`, conserva el último valor observado antes de cambiar a no controlado (evita volver bruscamente al `defaultProp` inicial).

### 2. Collection (`HEAD.015` — `packages/ui/src/state/collection.ts`)
- `PXCollectionItemData<TData = Record<string, unknown>>`: `{ id: string; value: string; disabled: boolean; getElement: () => HTMLElement | null; data?: TData }`.
- `PXCollectionContext<TData>`: `{ register(item): () => void; markMounted(): void; items: ComputedRef<ReadonlyArray<PXCollectionItemData<TData>>>; enabledItems: ComputedRef<ReadonlyArray<PXCollectionItemData<TData>>>; findByValue(value: string): PXCollectionItemData<TData> | undefined; indexOf(value: string, onlyEnabled?: boolean): number }`.
- `createCollection<TData>()` (registro reactivo autónomo), `createCollectionContext<TData>(name?)` (`{ key, provide, inject }` usando `Symbol.for`).
- Comparador de orden DOM transitivo y estable: ítems con nodo `HTMLElement` conectado se ordenan por `compareDocumentPosition`; ítems sin DOM (SSR o no montados aún) conservan orden de registro relativo después de los conectados.
- Componentes renderless: `PXCollection` (`name: 'PXCollection'`, slot default) y `PXCollectionItem` (`name: 'PXCollectionItem'`, props `value: string`, `disabled?: boolean`, `data?: unknown`, registra en `setup()` para SSR, llama `markMounted()` en `onMounted`, expone `{ index, disabled, setRef }`).

### 3. Selection (`HEAD.016` — `packages/ui/src/state/selection.ts`)
- `type PXSelectionMode = 'single' | 'multiple'`.
- `useSelection(options?: { mode?: () => PXSelectionMode; modelValue?: () => readonly string[] | undefined; defaultValue?: readonly string[]; disallowEmpty?: () => boolean; disabled?: () => boolean; onChange?: (values: string[]) => void })`
- Reutiliza `useControllableState` (`HEAD.019`) sobre arreglos deduplicados `string[]`.
- API retornada: `selected`, `selectedSet`, `isSelected(value)`, `select(value)`, `deselect(value)`, `toggle(value)`, `selectRange(from, to, orderedValues)`, `clear()`.
- En modo `'single'`, `select(v)` establece `[v]` y `toggle(v)` respeta `disallowEmpty`. En modo `'multiple'`, `selectRange` une de forma deduplicada el rango `[min(a,b), max(a,b)]` (no-op si `disabled`, modo `'single'` o falta algún extremo). `clear()` mantiene `[selected[0]]` si `disallowEmpty()` es `true` y hay selección previa.

### 4. Form control (`HEAD.017` — `packages/ui/src/state/formControl.ts`)
- Reutiliza Vue 3.5 `useId()` (determinista en SSR) y `provide`/`inject` (`Symbol.for('PXFormControlContext')`).
- `useFormControl(options?)`: `id`, `name`, `required`, `disabled`, `readonly`, `error`, `description`, `extraDescribedBy` (getters opcionales).
- Retorna y provee `PXFormControlContext` con `id`, `labelId`, `descriptionId`, `errorId`, `name`, `required`, `disabled`, `readonly`, `invalid`, `describedBy` (deduplicado) y mapas `controlAttrs`, `labelAttrs`, `descriptionAttrs`, `errorAttrs` (`role: 'alert'`).
- `useFormControlContext()` devuelve el contexto inyectado o `null`.
- Componente renderless `PXFormControl` (`name: 'PXFormControl'`) exponiendo el contexto en slot scoped `{ control }`.

### 5. Disclosure (`HEAD.018` — `packages/ui/src/state/disclosure.ts`)
- Reutiliza `useControllableState` (`HEAD.019`) y Vue 3.5 `useId()`.
- `useDisclosure(options?: { open?: () => boolean | undefined; defaultOpen?: boolean; disabled?: () => boolean; id?: () => string | undefined; closeOnEscape?: () => boolean; onOpenChange?: (open: boolean) => void })`
- Retorna `isOpen`, `triggerId`, `contentId`, `open()`, `close()`, `toggle()` (no-op si `disabled`), `triggerProps` (`id`, `type: 'button'`, `'aria-expanded'`, `'aria-controls'`, `disabled`, `'data-state'`, `onClick`, `onKeydown`) y `contentProps` (`id`, `role: 'region'`, `'aria-labelledby'`, `'data-state'`, `hidden`, `onKeydown`).
- `onKeydown` del trigger solo procesa `Escape` (para no duplicar `click` en `<button>` nativo) y `Enter`/`Space` únicamente si el destino no es un `<button>`/`<a>` nativo; `onKeydown` del contenido cierra con `Escape` cuando `closeOnEscape` es `true` y devuelve foco al trigger si existe en el DOM.
- Componente renderless `PXDisclosure` (`name: 'PXDisclosure'`) exponiendo el estado y props en slot scoped.

## Qué queda a criterio del implementador

- Nombres internos de comparadores y contadores (`sortItems`, `dedupe`, `entryOrder`).
- Orden de tareas (`controllableState` → `collection` → `selection` → `formControl` → `disclosure` → exportación y CI).
