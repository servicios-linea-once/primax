# PrimaxUI · Diseño de Core, Theme, Token, Variant y Form Engines (`ENG.001`–`ENG.005`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ENG.001` (Core), `ENG.002` (Theme engine), `ENG.003` (Token engine), `ENG.004` (Variant engine), `ENG.005` (Form engine)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Proveer la primera capa de motores reutilizables de PrimaxUI —configuración global/inyección (`core`), motor de temas claro/oscuro/alto contraste/densidad (`themeEngine`), resolución y compilación de tokens con referencias (`tokenEngine`), motor ligero de variantes y `compoundVariants` cero-deps (`variantEngine`) y motor reactivo de formularios con estado por campo (`formEngine`)— en un nuevo subpath CSS-free y cero-dependencias `@primaxui/ui/core`. Mantiene estrictamente aislados e intactos todos los subpaths previos (`headless`, `focus`, `layers`, `state`, `a11y`, `events`, `interactions`, `engine`), `tailwind-variants`, `tokens.generated.css` y los 4 componentes piloto.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/core/` y exportarlo como `@primaxui/ui/core` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (`peerDependencies: { vue: "^3.5.0" }`) y cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `engine/`, `internal/` o `components/`.
  - Presupuesto inicial para `UI core` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
  - 100 % SSR-safe (`// @vitest-environment node`): sin acceso directo a `document`/`window`/`matchMedia` ni mutación global compartida en servidor.
- **No-objetivos:**
  - No modificar `PXButton.vue`, `PXInput.vue`, `PXDialog.vue`, `PXTable.vue` ni `tokens.generated.css`.
  - No reemplazar `tailwind-variants` en los componentes existentes.
  - No implementar todavía `ENG.006` (Standard Schema) ni `ENG.007`–`ENG.020`.
- **Anti-objetivos:**
  - No permitir prototype pollution (`__proto__`, `constructor`, `prototype`) en `deepMerge` de `core` ni en `set`/`resolve` de `tokenEngine`.
  - No entrar en recursión infinita ante referencias circulares `{a.b} → {b.a}` en `tokenEngine`.
  - No dejar listeners de `matchMedia` activos tras `stop()` o `onScopeDispose` en `themeEngine`.
  - No perder estado de validación ni mutar valores iniciales compartidos tras `reset()` en `formEngine`.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Orden** | Estricto: `ENG.001`–`ENG.020` (4 bloques de 5) → `ICON` → `LAY`/`BASIC`. | Adelantar componentes alteraría las dependencias lineales del plan aprobado. |
| **Empaquetado** | Nuevo subpath CSS-free y aislado `@primaxui/ui/core` (`16 KiB / 5 KiB` gzip). | `@primaxui/ui/engine` solo tiene `~1.5 KiB` raw / `303 B` gzip libres; crear un paquete `packages/core/` nuevo añadiría overhead innecesario de tooling/CI. |
| **Alcance** | Cero deps runtime, utilidades puras + composables SSR-safe sin tocar CSS ni componentes piloto. | Conectar a los 4 componentes piloto o `tailwind-variants` ampliaría riesgo y peso fuera del bloque. |
| **Ejecución** | `Native` (TDD en línea + verificación completa + smoke tarballs + revisor automatizado independiente de solo lectura al final). | Subagentes por tarea encarecerían 5 módulos pequeños y cohesivos. |

## Contratos públicos aprobados

### 1. Core (`ENG.001` — `packages/ui/src/core/core.ts`)
- `PXThemeMode = 'light' | 'dark' | 'system'`.
- `PXContrastMode = 'normal' | 'high'`.
- `PXDensityMode = 'dense' | 'compact' | 'default' | 'comfortable' | 'spacious'`.
- `PXCoreConfig`: `{ prefix: string; locale: string; dir: 'ltr' | 'rtl'; theme: PXThemeMode; contrast: PXContrastMode; density: PXDensityMode }`.
- `DEFAULT_CORE_CONFIG`: `{ prefix: 'px', locale: 'es', dir: 'ltr', theme: 'system', contrast: 'normal', density: 'default' }`.
- `isPlainObject(value)`, `deepMerge(base, override)` (bloquea `__proto__`/`constructor`/`prototype`, no muta `base`, ignora `undefined` en `override`).
- `createPrimaxConfig(overrides?)` (retorna objeto congelado superficialmente con valores normalizados/fallback ante inválidos).
- `providePrimaxConfig(config)` / `usePrimaxConfig()` (con guard `getCurrentInstance()`).
- `cx(...inputs)` (une strings, arrays anidados y diccionarios booleanos ignorando falsy).

### 2. Theme engine (`ENG.002` — `packages/ui/src/core/themeEngine.ts`)
- `PXResolvedTheme = 'light' | 'dark'`.
- `PXThemeState`: `{ mode, resolved, contrast, density }`.
- `PXThemeEngineOptions`: `{ mode?, contrast?, density?, target?: Element | null, attribute?: string (default 'data-px-theme'), contrastAttribute?: string (default 'data-px-contrast'), densityAttribute?: string (default 'data-px-density'), syncClasses?: boolean (default false) }`.
- `createThemeEngine(options?)`:
  - `mode`, `resolved`, `contrast`, `density` (`Readonly<Ref<...>>`).
  - `setMode(next)`, `setContrast(next)`, `setDensity(next)`, `toggleMode()` (alterna `light` ↔ `dark` respecto a `resolved`), `apply(target?)`, `stop()`.
  - Resuelve `system` vía `window.matchMedia('(prefers-color-scheme: dark)')` cuando existe; en SSR resuelve a `'light'`.
  - Aplica `data-px-theme`, `data-px-contrast` y `data-px-density` sobre `target ?? document.documentElement` (solo si hay DOM; nunca lanza si `document` no existe). Si `syncClasses` es `true`, alterna clases `.light`/`.dark`.
  - Limpia listener `matchMedia` al llamar `stop()`.
- `useThemeEngine(options?)`: llama `createThemeEngine` y registra `onScopeDispose(() => engine.stop())` si hay scope activo.

### 3. Token engine (`ENG.003` — `packages/ui/src/core/tokenEngine.ts`)
- `PXTokenTree`: `{ [key: string]: string | number | PXTokenTree }`.
- `PXTokenEngineOptions`: `{ tokens?: PXTokenTree; prefix?: string (default 'px') }`.
- `createTokenEngine(options?)`:
  - `flatten()` → `Record<string, string>` (claves con punto `color.primary`, valores raw sin resolver).
  - `get(path)` → valor raw (ignora claves prohibidas `__proto__`/`constructor`/`prototype`).
  - `set(path, value)` → actualiza un token validando segmentos seguros (ignora `path` vacío o con segmentos prohibidos).
  - `resolve(pathOrValue)` → resuelve referencias `{color.primary}` recursivamente detectando ciclos (si hay ciclo o referencia faltante, conserva el literal `{...}` sin lanzar ni entrar en bucle).
  - `resolveAll()` → `Record<string, string>` con todos los tokens resueltos.
  - `toCssVars()` → `Record<string, string>` (`--<prefix>-color-primary`: valor resuelto, normalizando segmentos a kebab-case seguro).
  - `toCssBlock(selector = ':root')` → bloque CSS textual listo para inyectar o probar.

### 4. Variant engine (`ENG.004` — `packages/ui/src/core/variantEngine.ts`)
- `PXVariantMap = Record<string, Record<string, string | readonly string[]>>`.
- `PXCompoundVariant<V>`: `{ [K in keyof V]?: keyof V[K] | readonly (keyof V[K])[] } & { class: string | readonly string[] }`.
- `PXSlotVariantConfig<V, S>`: `{ base?: ...; slots: Record<S, ...>; variants?: V; defaultVariants?: ...; compoundVariants?: ...; compoundSlots?: ... }`.
- `createVariantEngine(config)`:
  - Soporta config de componente simple (`{ base?, variants?, defaultVariants?, compoundVariants? }`) retornando una función `(props?) => string`.
  - Acepta override `{ class?: string | readonly string[] }` en tiempo de llamada.
  - Resuelve `defaultVariants`, normaliza booleanos (`true`→`'true'`, `false`→`'false'`), evalúa `compoundVariants` (soportando arrays de valores OR) y deduplica clases preservando el orden (`last-write` no requerido; simple deduplicación de tokens exactos vía `Set` o `cx` limpio).
  - Exporta también `createSlotVariants(config)` para variantes con slots (`(props?) => Record<S, () => string>` o `Record<S, string>` — aquí `Record<S, string>` puro y sin overhead).

### 5. Form engine (`ENG.005` — `packages/ui/src/core/formEngine.ts`)
- `PXFieldRule<V> = (value: V, values: Record<string, unknown>) => string | null | undefined | Promise<string | null | undefined>`.
- `PXFormEngineOptions<T>`: `{ initialValues: T; rules?: Partial<{ [K in keyof T]: PXFieldRule<T[K]> | readonly PXFieldRule<T[K]>[] }>; validateOn?: 'change' | 'blur' | 'submit' (default 'submit') }`.
- `createFormEngine<T extends Record<string, unknown>>(options)`:
  - Clona profundamente (seguro para primitivos/arrays/objetos planos) `initialValues` al crear y al llamar `reset()`.
  - Estado reactivo: `values` (`Ref<T>`), `errors` (`Readonly<Ref<Partial<Record<keyof T, string>>>>`), `touched` (`Readonly<Ref<Partial<Record<keyof T, boolean>>>>`), `dirty` (`ComputedRef<boolean>`), `isValid` (`ComputedRef<boolean>`), `isSubmitting` (`Readonly<Ref<boolean>>`), `submitCount` (`Readonly<Ref<number>>`).
  - Métodos: `setFieldValue(field, value)`, `touchField(field)`, `setFieldError(field, message)`, `validateField(field)`, `validate()`, `reset(nextInitial?)`, `handleSubmit(onValid, onInvalid?)`.
  - `validate()` y `handleSubmit()` protegen contra carreras async con un contador de generación (`gen`) para que respuestas antiguas no sobrescriban errores recientes ni de un `reset()`.
  - Nota: la integración con **Standard Schema** (`zod`/`valibot`/`arktype`) corresponde a `ENG.006`.

## Qué queda a criterio del implementador

- Orden de tareas (`core` → `themeEngine` → `tokenEngine` → `variantEngine` → `formEngine` → exportación y validación).
- Compartir helper `isUnsafeKey` entre `core.ts` y `tokenEngine.ts` para no duplicar código y mantener `UI core` cómodamente bajo `16 KiB / 5 KiB` gzip.
