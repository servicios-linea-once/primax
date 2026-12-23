# PrimaxUI · Diseño de Renderer, Loader, Cache, Alias Semánticos y Fallback Local (`ICON.006`–`ICON.010`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ICON.006` (Renderer `PXIcon`), `ICON.007` (Loader), `ICON.008` (Cache), `ICON.009` (Alias semánticos), `ICON.010` (Fallback local original)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Completar la capa operativa del sistema de íconos dentro de `@primaxui/ui/icons`: renderizado seguro sin `innerHTML` ni `v-html` (`PXIcon`), caché LRU acotada con TTL opcional, loader asíncrono con deduplicación *in-flight*, tabla de alias semánticos reutilizables y un set local mínimo de 16 íconos originales SVG (24×24, trazo `currentColor`, cero dependencias externas).

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Ampliar `packages/ui/src/icons/` y re-exportar todo desde `@primaxui/ui/icons` (CSS-free, ESM + `.d.ts`).
  - Actualizar el presupuesto de `UI icons` en `scripts/check-bundle.mjs` a **`28 KiB` raw / `9 KiB` gzip** (aprobado por el usuario).
  - Mantener **cero dependencias runtime externas** (`vue` solo como peer dependency existente).
  - 100 % SSR-safe (`// @vitest-environment node`, `renderToString` sin `DOMParser` ni `window`/`document`).
- **No-objetivos:**
  - No implementar todavía `ICON.011`–`ICON.035` (temas, sanitizador completo SVG `ICON.013`, proveedores externos Iconify/npm, sprite builder, etc.).
  - No modificar los 4 componentes piloto (`PXButton`, `PXInput`, `PXDialog`, `PXTable`) ni otros subpaths.
- **Anti-objetivos:**
  - No usar `innerHTML` ni `v-html` en `PXIcon` (solo VNodes con elementos y atributos explícitamente permitidos).
  - No permitir prototype pollution en `cache`, `aliases` ni `parseSvgNodes`.
  - No cachear resultados `'missing'` por defecto ni `'fallback'` sobre la clave pedida (evita envenenar caché ante errores temporales).
  - No generar `aria-hidden="true"` cuando el ícono tiene `label` accesible no vacío.

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Mantener en `@primaxui/ui/icons` subiendo presupuesto a `28 KiB / 9 KiB` gzip. | Separar en `@primaxui/ui/icons-kit` duplicaría imports para el caso típico (`PXIcon` + `PXIconProvider`). |
| **Renderizado SVG (`ICON.006`)** | VNodes puros vía parser minimalista SSR-safe con allowlist de etiquetas y atributos (sin `innerHTML`). | `innerHTML`/`v-html` dejaría expuestos XSS hasta `ICON.013` y exigiría sanitización DOM no disponible en Node SSR. |
| **Caché y fallback (`ICON.008`, `ICON.010`)** | Caché LRU acotada con TTL opcional + deduplicación *in-flight* en loader + 16 íconos UI originales mínimos. | 4–6 íconos insuficientes para estados/navegación base; caché sin LRU podría crecer sin límite. |
| **Ejecución** | `Native` (TDD inline + suite completa + smoke tarballs + revisor automatizado independiente de solo lectura al final). | Subagentes por tarea encarecerían 5 módulos cohesivos sobre el mismo subpath. |

## Contratos públicos aprobados

### 1. Cache (`ICON.008` — `packages/ui/src/icons/cache.ts`)
- `PXIconCacheOptions`: `{ maxEntries?: number (default 128); ttlMs?: number; now?: () => number }`.
- `PXIconCache`: `{ get(key): PXIconDefinition | null; set(key, def, ttlMs?): boolean; has(key): boolean; delete(key): boolean; clear(): void; size(): number; keys(): string[] }`.
- `createIconCache(options?)`:
  - `Map`-based LRU: `get()` promueve a MRU; al superar `maxEntries`, descarta la entrada más antigua (si `maxEntries <= 0`, no almacena).
  - Si `expiresAt <= now()`, `get()`/`has()` eliminan la entrada y devuelven `null`/`false`.
  - Rechaza claves vacías o inseguras (`isUnsafeIconKey`).

### 2. Loader (`ICON.007` — `packages/ui/src/icons/loader.ts`)
- `PXIconLoaderOptions`: `{ cache?: PXIconCache; cacheMisses?: boolean (default false); maxCacheEntries?: number; ttlMs?: number }`.
- `PXIconLoader`: `{ cache: PXIconCache; load(input, options?): Promise<PXResolvedIcon>; preload(names, options?): Promise<PromiseSettledResult<PXResolvedIcon>[]>; invalidate(key?): void; getPendingCount(): number }`.
- `createIconLoader(context: PXIconResolverContext, options?)`:
  - Para `input` string válido: primero consulta `cache` (salvo que `resolveOptions` pida fallback específico? No, la caché almacena hits reales `'registry'`/`'adapter'`).
  - Deduplica promesas concurrentes en `inFlight: Map<string, Promise<PXResolvedIcon>>` por clave canónica (con `finally` cleanup).
  - Cachea `'registry'` y `'adapter'` hits (no `'fallback'`; `'missing'` solo si `cacheMisses: true`).
  - Reutiliza `resolveIconAsync` del núcleo (`ICON.005`).

### 3. Alias semánticos (`ICON.009` — `packages/ui/src/icons/aliases.ts`)
- `SEMANTIC_ICON_ALIASES`: mapa inmutable de 20 alias UI base (`confirm`, `accept`, `cancel`, `dismiss`, `success`, `info`, `warning`, `danger`, `error`, `loading`, `search`, `expand`, `collapse`, `prev`, `next`, `add`, `remove`, `menu`, `profile`, `home`).
- `createSemanticAliases(overrides?: Record<string, string>, collection?: string): Record<string, string>`: fusiona `SEMANTIC_ICON_ALIASES` con overrides propios seguros y normaliza destinos sin prefijo a `${collection}:${target}`.
- `registerSemanticAliases(registry: PXIconRegistry, overrides?: Record<string, string>, collection?: string): number`.

### 4. Fallback local original (`ICON.010` — `packages/ui/src/icons/fallback.ts`)
- `FALLBACK_ICONS`: 16 íconos SVG originales minimalistas (`24×24`, `stroke="currentColor"`, `fill="none"`): `check`, `close`, `info`, `warning`, `error`, `search`, `chevron-up`, `chevron-down`, `chevron-left`, `chevron-right`, `plus`, `minus`, `spinner`, `menu`, `user`, `home`.
- `DEFAULT_FALLBACK_ICON`: definición SVG minimalista segura (`info`).
- `registerFallbackIcons(registry: PXIconRegistry, collection?: string): number` (devuelve `16`).
- `createFallbackAdapter(name?: string, collection?: string, priority?: number): PXIconAdapter` (prioridad por defecto `-100`).

### 5. Renderer (`ICON.006` — `packages/ui/src/icons/renderer.ts`)
- `ICON_SIZE_MAP`: `{ '2xs': 12, xs: 14, sm: 16, md: 20, lg: 24, xl: 28, '2xl': 32, '3xl': 40 }`.
- `resolveIconSize(size?: PXIconSize, fallback?: PXIconSize): number`.
- `PXSvgNodeDescriptor`: `{ tag: string; attrs: Record<string, string>; children: PXSvgNodeDescriptor[] }`.
- `parseSvgNodes(body: string): PXSvgNodeDescriptor[]`:
  - Allowlist estricta de etiquetas (`path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, `g`) y atributos seguros de geometría/presentación (bloquea `on*`, `style`, `href`, `xlink:href`, `<script>`, `<foreignObject>`, entidades o URLs peligrosas).
- `PXIcon` (`name: 'PXIcon'`):
  - Props: `name` (`String | Object`), `size` (`String | Number`), `strokeWidth` (`Number`), `label` (`String`), `decorative` (`Boolean | undefined`), `fallback` (`String | Object | null | undefined`), `spin` (`Boolean`), `class` / attrs adicionales vía `inheritAttrs`.
  - Accesibilidad: si `label?.trim()` existe (y `decorative !== true`), renderiza `role="img"` + `aria-label={label.trim()}`; si no, `aria-hidden="true"`.
  - Formatos soportados: `'svg'` (VNodes vía `parseSvgNodes`, cero `innerHTML`), `'sprite'` (`<svg><use href={safeHref}/></svg>` bloqueando protocolos inseguros y protocol-relative), `'component'`, `'css'`, `'font'`, y `null` para `'missing'`.

## Qué queda a criterio del implementador

- Orden de implementación: `cache.ts` → `loader.ts` → `aliases.ts` → `fallback.ts` → `renderer.ts` → exportación, presupuesto `28 KiB / 9 KiB` gzip y verificación completa.
