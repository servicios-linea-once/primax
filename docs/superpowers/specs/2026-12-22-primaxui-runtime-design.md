# PrimaxUI · Diseño de Keyboard, State, Export, Responsive y Security Engines (`ENG.016`–`ENG.020`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ENG.016` (Keyboard engine), `ENG.017` (State engine), `ENG.018` (Export engine), `ENG.019` (Responsive engine), `ENG.020` (Security utilities)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Completar el cuarto y último bloque de motores puros reutilizables de PrimaxUI (`ENG.016`–`ENG.020`) —atajos de teclado y secuencias (`keyboardEngine`), store pub/sub con historial undo/redo y máquina de estados finitos (`stateEngine`), exportación segura CSV/TSV/JSON (`exportEngine`), resolución responsive por breakpoints (`responsiveEngine`) y utilidades de seguridad sin dependencias (`securityUtils`)— dentro de un nuevo subpath CSS-free, Vue-free y cero-dependencias `@primaxui/ui/runtime`. Con este bloque se completa la serie `ENG.001`–`ENG.020` antes de avanzar hacia `ICON.001`–`ICON.035`.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/runtime/` y exportarlo como `@primaxui/ui/runtime` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (sin `vue` en runtime; `peerDependencies: { vue: "^3.5.0" }` existente intacto).
  - Cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `engine/`, `core/`, `data/`, `utils/`, `internal/` o `components/`.
  - Presupuesto inicial para `UI runtime` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
  - 100 % SSR-safe (`// @vitest-environment node`): sin acceso implícito a `window`/`document`/`navigator`.
- **No-objetivos:**
  - No modificar `focus/keyboardNavigation.ts`, `internal/customization.ts`, `utils/*` ni los 4 componentes piloto (`PXButton`, `PXInput`, `PXDialog`, `PXTable`).
  - No añadir exportación binaria (PDF/XLSX) que requeriría dependencias externas.
  - No añadir composables reactivos Vue en este bloque.
  - No implementar todavía `ICON.001`+.
- **Anti-objetivos:**
  - No permitir prototype pollution (`__proto__`, `constructor`, `prototype`) en `securityUtils`, `stateEngine`, `keyboardEngine` ni `responsiveEngine`.
  - No permitir inyección de fórmulas CSV/TSV (`=`, `+`, `-`, `@`, `\t`, `\r`) en `exportEngine`.
  - No permitir URLs peligrosas (`javascript:`, `vbscript:`, `data:`, ni ofuscaciones con espacios/caracteres de control) en `sanitizeUrl`, ni protocol-relative (`//...`) por defecto.
  - No disparar atajos globales cuando el foco está en un control editable (`input`, `textarea`, `select`, `contenteditable`) salvo `allowInEditable: true`.
  - No lanzar excepciones no controladas ante `matchMedia` ausente, `JSON.parse` inválido o referencias circulares en `safeJsonStringify`.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Nuevo subpath aislado `@primaxui/ui/runtime` (`16 KiB / 5 KiB` gzip, cero deps, sin Vue ni CSS). | `@primaxui/ui/utils` solo dispone de `4 253 B` raw / `1 167 B` gzip libres; subir su presupuesto mezclaría dominios. |
| **Reutilización vs aislamiento** | Motores puros cero-deps SSR-safe sin tocar `focus/`, `internal/`, `utils/` ni los 4 pilotos. | Refactorizar `focus/keyboardNavigation.ts` o `internal/customization.ts` ampliaría el alcance y acoplaría chunks. |
| **Alcance de `ENG.017`/`ENG.018`** | Store pub/sub + historial undo/redo opcional y FSM ligera; exportación CSV/JSON/TSV con neutralización de fórmulas (`=`, `+`, `-`, `@`, `\t`, `\r`). | Un store sin FSM o exportación sin protección ante inyección de fórmulas dejaría huecos frecuentes en tablas y diálogos complejos. |
| **Ejecución** | `Native` (TDD inline + suite completa + smoke tarballs + revisor automatizado independiente de solo lectura al final). | Subagentes por tarea encarecerían 5 motores puros pequeños y cohesivos. |

## Contratos públicos aprobados

### 1. Security utilities (`ENG.020` — `packages/ui/src/runtime/securityUtils.ts`)
- `isUnsafeObjectKey(key: string): boolean`: bloquea `'__proto__'`, `'constructor'`, `'prototype'`.
- `stripUnsafeKeys<T>(value: T): T`: clona recursivamente objetos planos y arreglos omitiendo claves inseguras; usa `WeakMap` para tolerar referencias circulares y devuelve primitivos/`Date`/`RegExp` tal cual.
- `safeJsonParse<T = unknown>(raw: string, fallback?: T): T | undefined`: `JSON.parse` seguro con reviver que elimina claves inseguras; devuelve `fallback` ante JSON inválido o no-string.
- `escapeHtml(input: string): string` y `escapeAttr(input: string): string`: escapan `&`, `<`, `>`, `"`, `'`.
- `sanitizeUrl(value: unknown, options?: { allowedProtocols?: readonly string[]; allowProtocolRelative?: boolean }): string | null`:
  - Elimina caracteres de control ASCII (`0x00–0x1F`, `0x7F`) y espacios externos para detectar ofuscaciones (`ja\tvascript:`).
  - Protocolos por defecto: `['http:', 'https:', 'mailto:', 'tel:']`.
  - Acepta rutas relativas seguras (`/`, `./`, `../`, `#`, `?`) y bloquea protocol-relative (`//...` o `\\...`) salvo `allowProtocolRelative: true`.
  - Devuelve el string recortado seguro o `null` si es inválido/inseguro.
- `neutralizeFormula(value: string): string`: si el valor recortado al inicio (ignorando espacios/NBSP) o su primer carácter es `=`, `+`, `-`, `@`, `\t` o `\r`, antepone `'` para evitar ejecución de fórmulas en hojas de cálculo.
- `safeJsonStringify(value: unknown, space?: number): string`: reemplaza referencias circulares por `'[Circular]'`, convierte `bigint` a `string` y omite claves inseguras.

### 2. Keyboard engine (`ENG.016` — `packages/ui/src/runtime/keyboardEngine.ts`)
- `PXKeyEventLike`: `{ key: string; code?: string; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean; metaKey?: boolean; repeat?: boolean; isComposing?: boolean; target?: { tagName?: string; isContentEditable?: boolean; getAttribute?: (name: string) => string | null } | null }`.
- `PXNormalizedCombo`: `{ key: string; ctrl: boolean; shift: boolean; alt: boolean; meta: boolean; signature: string }`.
- `normalizeKeyCombo(combo: string, options?: { platform?: 'mac' | 'other' }): PXNormalizedCombo`:
  - Normaliza alias (`cmd`/`command` → `meta`, `control` → `ctrl`, `option` → `alt`, `esc` → `escape`, `space`/`spacebar` → `' '`, `mod` → `meta` en `'mac'` o `ctrl` en `'other'`).
  - Produce `signature` canónica en orden `ctrl+alt+shift+meta+<key>` en minúsculas.
- `matchesKeyCombo(event: PXKeyEventLike, combo: string, options?: { platform?: 'mac' | 'other' }): boolean`.
- `isEditableTarget(target: PXKeyEventLike['target']): boolean`: detecta `INPUT`, `TEXTAREA`, `SELECT`, `isContentEditable` o `contenteditable=""|"true"|"plaintext-only"`.
- `PXShortcutRegistration`: `{ id: string; combo: string; handler: (event: PXKeyEventLike) => void | boolean; scope?: string; priority?: number; allowInEditable?: boolean; allowRepeat?: boolean; enabled?: boolean }`.
- `createKeyboardEngine(options?: { platform?: 'mac' | 'other'; defaultScope?: string; sequenceTimeoutMs?: number; now?: () => number })`:
  - `register(shortcut)` → función `unregister`.
  - `setScope(scope)` / `getScope()`.
  - `dispatch(event): boolean`: ignora `isComposing`, respeta `repeat` (`allowRepeat: false` por defecto), filtra por `scope` (global `'*'` o activo), `enabled !== false` y `allowInEditable`; ordena por `priority` descendente; soporta secuencias separadas por espacio (p. ej. `'g d'`, timeout default `800 ms`). Devuelve `true` si algún handler coincidió y no retornó `false`.
  - `resetSequence()`, `list()`, `clear()`.

### 3. State engine (`ENG.017` — `packages/ui/src/runtime/stateEngine.ts`)
- `PXStateStoreOptions<S>`: `{ initial: S; historyLimit?: number; equals?: (a: S, b: S) => boolean }`.
- `createStateStore<S>(options: PXStateStoreOptions<S>)`:
  - `get(): S`, `set(next: S): void`, `update(updater: (prev: S) => S): void`, `reset(): void`.
  - `subscribe(listener: (state: S, prev: S) => void): () => void` (itera snapshot seguro ante desuscripciones/suscripciones reentrantes).
  - `select<R>(selector: (state: S) => R, listener: (value: R, prev: R) => void, equals?: (a: R, b: R) => boolean): () => void`.
  - Historial opcional (cuando `historyLimit > 0`): `canUndo()`, `canRedo()`, `undo()`, `redo()`, `clearHistory()`. Al mutar tras un `undo()`, se descarta la pila de `redo`; al superar `historyLimit`, se descarta la entrada más antigua.
  - Comparación por `Object.is` por defecto (no notifica si no cambia).
- `PXMachineConfig<S extends string, E extends string, C>`: `{ initial: S; context: C; states: Record<S, { on?: Partial<Record<E, PXTransition<S, E, C> | S>> }> }`.
- `PXTransition<S, E, C>`: `{ target: S; guard?: (ctx: C, event: E, payload?: unknown) => boolean; reduce?: (ctx: C, event: E, payload?: unknown) => C }`.
- `createStateMachine<S extends string, E extends string, C = undefined>(config)`:
  - `getState(): S`, `getContext(): C`, `can(event: E, payload?: unknown): boolean`, `send(event: E, payload?: unknown): boolean`, `subscribe(listener): () => void`, `reset(): void`.
  - Usa `Object.hasOwn` en `states` y `on` para bloquear claves de prototipo (`toString`, `constructor`).
  - No transiciona si la transición no existe o `guard` devuelve `false`.

### 4. Export engine (`ENG.018` — `packages/ui/src/runtime/exportEngine.ts`)
- Reutiliza `neutralizeFormula` y `safeJsonStringify` desde `./securityUtils`.
- `PXExportColumn<T>`: `{ key: keyof T | string; header?: string; format?: (value: unknown, row: T, index: number) => unknown }`.
- `PXDelimitedExportOptions<T>`: `{ columns?: readonly PXExportColumn<T>[]; delimiter?: string; includeHeader?: boolean (default true); includeBom?: boolean (default false); sanitizeFormulas?: boolean (default true); lineEnding?: '\n' | '\r\n' (default '\r\n') }`.
- `exportToCsv<T extends Record<string, unknown>>(rows: readonly T[], options?: PXDelimitedExportOptions<T>): string`: RFC 4180 (duplica `"`, envuelve campos con delimitador, comillas, `\r` o `\n`), BOM `\uFEFF` opcional, neutralización de fórmulas activa por defecto.
- `exportToTsv<T extends Record<string, unknown>>(rows: readonly T[], options?: Omit<PXDelimitedExportOptions<T>, 'delimiter'>): string`: delega en `exportToCsv` con `delimiter: '\t'`.
- `exportToJson<T>(rows: readonly T[], options?: { pretty?: boolean; space?: number; columns?: readonly PXExportColumn<T>[] }): string`: proyecta columnas si se indican y usa `safeJsonStringify`.
- Lectura segura de propiedades con `Object.hasOwn` y `isUnsafeObjectKey` (si una columna apunta a `__proto__`/`constructor`/`prototype`, devuelve `''` / `undefined`).

### 5. Responsive engine (`ENG.019` — `packages/ui/src/runtime/responsiveEngine.ts`)
- `PXRuntimeBreakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'`.
- `DEFAULT_BREAKPOINTS: Readonly<Record<PXRuntimeBreakpoint, number>>`: `{ base: 0, sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 }` (alineado a Tailwind v4).
- `PXResponsiveInput<T> = T | Partial<Record<PXRuntimeBreakpoint, T>>`.
- `resolveBreakpoint(width: number, breakpoints?: Partial<Record<PXRuntimeBreakpoint, number>>): PXRuntimeBreakpoint`: `NaN`, negativos o no finitos → `'base'`.
- `isBreakpointAtLeast(current: PXRuntimeBreakpoint, target: PXRuntimeBreakpoint): boolean`.
- `resolveResponsiveValue<T>(input: PXResponsiveInput<T>, breakpoint: PXRuntimeBreakpoint): T | undefined`: cascada mobile-first (`2xl → ... → base`), usando `Object.hasOwn` y aceptando valores falsy válidos (`false`, `0`, `''`).
- `resolveResponsiveClasses<T extends string>(input: PXResponsiveInput<T> | undefined, map: Record<T, string>, fallback: T): string`: prefija cada token con `<bp>:` para `sm..2xl` y usa `Object.hasOwn`.
- `createMediaMatcher(query: string, env?: { matchMedia?: (q: string) => { matches: boolean; addEventListener?: (t: 'change', cb: (e: { matches: boolean }) => void) => void; removeEventListener?: (t: 'change', cb: (e: { matches: boolean }) => void) => void } })`: SSR-safe (`matches()` devuelve `false` si `matchMedia` no existe, nunca accede implícitamente a `window`).

## Qué queda a criterio del implementador

- Orden de implementación: `securityUtils` → `keyboardEngine` → `stateEngine` → `exportEngine` → `responsiveEngine` → exportación y validación `@primaxui/ui/runtime`.
- Validación de tamaño de bundle `UI runtime <= 16 KiB raw / 5 KiB gzip` (sin compartir chunks ni importar de otros subpaths).
