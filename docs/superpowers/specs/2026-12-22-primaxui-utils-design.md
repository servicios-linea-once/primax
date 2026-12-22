# PrimaxUI · Diseño de Selection, Calendar, Locale, Pass-Through y Storage Engines (`ENG.011`–`ENG.015`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ENG.011` (Selection engine), `ENG.012` (Calendar engine), `ENG.013` (Locale engine), `ENG.014` (Pass through engine), `ENG.015` (Storage engine)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Completar la segunda tanda de motores reutilizables puros de PrimaxUI —selección (`selectionEngine`), calendario gregoriano UTC (`calendarEngine`), internacionalización y formateo `Intl` (`localeEngine`), fusión/sanitización de atributos pass-through (`passThroughEngine`) y almacenamiento seguro con fallback en memoria para SSR (`storageEngine`)— dentro de un nuevo subpath CSS-free y cero-dependencias `@primaxui/ui/utils`. Mantiene estrictamente aislados e intactos todos los subpaths previos (`headless`, `focus`, `layers`, `state`, `a11y`, `events`, `interactions`, `engine`, `core`, `data`), `internal/` y los 4 componentes piloto.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/utils/` y exportarlo como `@primaxui/ui/utils` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime** (ni siquiera requiere `vue` en runtime para estos 5 motores puros; `peerDependencies: { vue: "^3.5.0" }` existente del paquete intacto).
  - Cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `engine/`, `core/`, `data/`, `internal/` o `components/`.
  - Presupuesto inicial para `UI utils` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
  - 100 % SSR-safe (`// @vitest-environment node`): sin acceso directo a `window`/`localStorage`/`sessionStorage`/`document`.
- **No-objetivos:**
  - No modificar `state/selection.ts`, `internal/locale.ts`, `internal/customization.ts` ni los 4 componentes piloto.
  - No implementar múltiples sistemas de calendario no gregorianos (islámico/hebreo) en `calendarEngine`.
  - No añadir adaptadores reactivos Vue (composables) en este bloque.
  - No implementar todavía `ENG.016`–`ENG.020`.
- **Anti-objetivos:**
  - No permitir prototype pollution (`__proto__`, `constructor`, `prototype`) en `localeEngine` ni `passThroughEngine`.
  - No permitir inyección de atributos peligrosos (`innerHTML`, `outerHTML`, `srcdoc`, `formaction`, `on*` string, URLs `javascript:`/`data:`) en `passThroughEngine`.
  - No depender de la zona horaria local en `calendarEngine` (cálculos estrictamente en UTC para evitar saltos por DST).
  - No lanzar excepciones no controladas en `storageEngine` ante JSON corrupto, `SecurityError` o `QuotaExceededError`.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Nuevo subpath CSS-free y aislado `@primaxui/ui/utils` (`16 KiB / 5 KiB` gzip). | `@primaxui/ui/core` solo tiene `~828 B` gzip libres; `@primaxui/ui/data` está dimensionado para operaciones de filas (`2 KiB / 1 KiB` gzip). |
| **Reutilización vs aislamiento** | Motores puros cero-deps y SSR-safe sin acoplar a `internal/`. | Importar `resolvePt`/`locale` desde `internal/` acoplaría el subpath público puro a chunks internos. |
| **Calendario** | Gregoriano UTC con tuplas `{ year, month, day }`, bisiestos, `min`/`max`, `weekStartsOn`. | Calendarios no gregorianos vía `Intl.DateTimeFormat` aumentarían complejidad y peso sin requisito actual. |
| **Ejecución** | `Native` (TDD en línea + verificación completa + smoke tarballs + revisor automatizado independiente de solo lectura al final). | Subagentes por tarea encarecerían 5 motores puros pequeños y cohesivos. |

## Contratos públicos aprobados

### 1. Selection engine (`ENG.011` — `packages/ui/src/utils/selectionEngine.ts`)
- `type PXEngineSelectionMode = 'single' | 'multiple'`.
- `PXSelectionEngineOptions<K>`: `{ mode?: PXEngineSelectionMode; initial?: readonly K[]; disallowEmpty?: boolean; disabled?: boolean }`.
- `createSelectionEngine<K extends string | number = string>(options?)`:
  - `getSelected(): K[]` (copia), `getSet(): ReadonlySet<K>`, `getMode()`, `isSelected(key)`, `isDisabled()`, `count()`.
  - `select(key)`, `deselect(key)`, `toggle(key)`, `selectAll(keys)`, `selectRange(from, to, orderedKeys)`, `clear()`, `setMode(mode)` (recorta a 1 si pasa a `'single'`), `setDisabled(flag)`, `replace(keys)`.
  - Respeta `disabled` (no-op en mutaciones) y `disallowEmpty` (no permite deseleccionar el último elemento en `deselect`/`toggle`/`clear`, salvo `replace([])` que también respeta `disallowEmpty`).
  - Deduplica preservando orden de inserción. `selectRange` en `'single'` selecciona solo `to` si existe en `orderedKeys` (o si `from`/`to` no existen en `orderedKeys`, no-op).

### 2. Calendar engine (`ENG.012` — `packages/ui/src/utils/calendarEngine.ts`)
- `PXCalendarDate`: `{ year: number; month: number; day: number }` (`month` 1–12, `day` 1–31).
- `PXCalendarDay`: `{ date: PXCalendarDate; iso: string; inCurrentMonth: boolean; isToday: boolean; isDisabled: boolean; isSelected: boolean; isInRange: boolean }`.
- `PXCalendarGridOptions`: `{ year: number; month: number; weekStartsOn?: 0|1|2|3|4|5|6 (default 1 lunes); today?: PXCalendarDate | null; selected?: PXCalendarDate | readonly PXCalendarDate[] | null; range?: { start: PXCalendarDate; end: PXCalendarDate } | null; min?: PXCalendarDate | null; max?: PXCalendarDate | null; isDateDisabled?: (date: PXCalendarDate) => boolean }`.
- Funciones puras (estrictamente UTC):
  - `isLeapYear(year)`, `daysInMonth(year, month)`, `isValidCalendarDate(date)`, `formatIsoDate(date)`, `parseIsoDate(iso)` (estricto `YYYY-MM-DD`, rechaza fechas imposibles como `2026-02-29`).
  - `compareCalendarDates(a, b)` (`-1 | 0 | 1`), `addDays(date, amount)`, `addMonths(date, amount)` (clampa el día al último del mes destino, p. ej. `2026-01-31 + 1 mes → 2026-02-28`).
  - `isDateInBounds(date, min?, max?)`.
  - `buildMonthGrid(options)` → `PXCalendarDay[]` de exactamente **42** celdas (`6×7`) en orden de semana a partir de `weekStartsOn`.

### 3. Locale engine (`ENG.013` — `packages/ui/src/utils/localeEngine.ts`)
- `PXLocaleDictionary = Record<string, string>`.
- `PXLocaleEngineOptions`: `{ locale?: string (default 'es'); fallbackLocale?: string (default 'es'); messages?: Record<string, PXLocaleDictionary> }`.
- `createLocaleEngine(options?)`:
  - `getLocale()`, `setLocale(next)` (normaliza/ignora vacío), `registerMessages(locale, dict)` (ignora claves inseguras `__proto__`/`constructor`/`prototype`).
  - `t(key, params?)`: busca en `locale`, luego `fallbackLocale`, luego devuelve `key`; interpola `{param}` usando solo propiedades propias (`Object.hasOwn`).
  - `formatNumber(value, opts?)`, `formatCurrency(value, currency, opts?)`, `formatDate(value, opts?)`, `compareStrings(a, b, opts?)` (vía `Intl`, con caché por locale+opciones y fallback seguro ante `RangeError` de locale/moneda inválida).

### 4. Pass-through engine (`ENG.014` — `packages/ui/src/utils/passThroughEngine.ts`)
- `PXPassThroughInput = Record<string, unknown>`.
- `PXPassThroughSlotMap = Record<string, PXPassThroughInput | undefined>`.
- `resolvePassThrough(attrs?, reserved?)`:
  - Bloquea `innerhtml`, `outerhtml`, `srcdoc`, `formaction` (case-insensitive) y cualquier clave en `reserved`.
  - Bloquea handlers `on*` cuyo valor sea `string`.
  - Valida `href`, `src`, `action` contra protocolos permitidos (`http:`, `https:`, `mailto:`, `tel:` y rutas relativas válidas); rechaza `javascript:`, `vbscript:`, `data:`.
  - Bloquea `__proto__`, `constructor`, `prototype`.
- `mergePassThrough(...layers)`:
  - Fusión segura en orden: concatena `class`, combina `style` (string/objeto plano), encadena handlers `on[A-Z]*` en orden de llamada, y sanitiza cada capa.
- `resolvePassThroughSlots(base?, override?, reservedMap?)` → fusión por slot usando `Object.create(null)`.

### 5. Storage engine (`ENG.015` — `packages/ui/src/utils/storageEngine.ts`)
- `PXStorageAdapter`: `{ getItem(key): string | null; setItem(key, value): void; removeItem(key): void; clear?(): void; keys?(): string[] }`.
- `PXStorageEngineOptions`: `{ adapter?: PXStorageAdapter | null; prefix?: string (default 'px:'); defaultTtlMs?: number; now?: () => number }`.
- `createMemoryStorage()` → adaptador en memoria basado en `Map` (SSR-safe).
- `createStorageEngine(options?)`:
  - Usa `options.adapter` si se provee; si es `null`/`undefined`, usa `createMemoryStorage()`. *(Nunca accede a `window.localStorage` implícitamente si no se le pasa, evitando fugas entre requests SSR; exporta helper `getBrowserStorage(kind: 'local' | 'session')` que devuelve el adaptador nativo dentro de `try/catch` o `createMemoryStorage()` si no existe.)*
  - `get<T>(key, fallback?)`: deserializa JSON seguro, descarta y elimina si está expirado (`expiresAt <= now()`) o corrupto, devuelve `fallback` (o `undefined`).
  - `set<T>(key, value, ttlMs?)`: envuelve `{ v: value, exp?: number }`; si `setItem` lanza (p. ej. `QuotaExceededError` / `SecurityError`), devuelve `false` sin lanzar.
  - `remove(key)`, `has(key)` (respetando expiración), `clear()` (elimina solo claves con `prefix` si `keys()` existe), `keys()` (claves lógicas sin prefijo).

## Qué queda a criterio del implementador

- Orden de tareas (`selection` → `calendar` → `locale` → `passThrough` → `storage` → exportación y validación).
- Helper interno pequeño `isUnsafeKey` compartido en `packages/ui/src/utils/safe.ts` para no duplicarlo entre `localeEngine` y `passThroughEngine`.
