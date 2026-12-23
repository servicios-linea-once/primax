# PrimaxUI · Diseño de Proveedor Remoto Opt-In, Personalizado, Colecciones Múltiples, Selección Default y Configuración (`ICON.021`–`ICON.025`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ICON.021` (Proveedor remoto opt-in), `ICON.022` (Proveedor personalizado), `ICON.023` (Colecciones múltiples), `ICON.024` (Selección default), `ICON.025` (Configuración global e individual)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Completar la capa de extensibilidad, orquestación multi-colección y configuración jerárquica de íconos dentro de `@primaxui/ui/icons`, manteniendo **cero dependencias runtime externas**, **opt-in estricto** para red y **100 % SSR-safe**.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Ampliar `packages/ui/src/icons/` y re-exportar todo desde `@primaxui/ui/icons` (CSS-free, ESM + `.d.ts`).
  - Subir el presupuesto de `UI icons` en `scripts/check-bundle.mjs` a **`56 KiB` raw / `16 KiB` gzip** (aprobado por el usuario).
  - Reutilizar `defineIconAdapter`, `isUnsafeIconKey`, `sanitizeSvg`, `isSafeSpriteHref` y `isSafeClassName` existentes.
  - Mantener **cero dependencias runtime externas** y **100 % SSR-safe** (`// @vitest-environment node`).
- **No-objetivos:**
  - No activar red ni `fetch` global por defecto.
  - No implementar todavía `ICON.026`–`ICON.035`.
  - No modificar componentes piloto ni otros subpaths.
- **Anti-objetivos:**
  - No permitir SSRF, redirecciones automáticas, userinfo/query/hash en `baseUrl` ni orígenes fuera de `allowedOrigins`.
  - No permitir prototype pollution ni `innerHTML`/`v-html`.
  - No lanzar excepciones no capturadas desde `resolve`/`load` (devolver `null`).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Mantener en `@primaxui/ui/icons` y subir presupuesto a `56 KiB` raw / `16 KiB` gzip. | Abrir `@primaxui/ui/icons-config` fragmentaría la API pública. |
| **Red (`ICON.021`)** | Opt-in estricto: `baseUrl`/`allowedOrigins` explícitos (`https:` por defecto, `allowHttp: true` opt-in) + `fetch` inyectado, `redirect: 'error'`, timeout opcional y sanitización SVG. | `fetch` global implícito podría disparar tráfico accidental en SSR/navegador. |
| **Alcance (`ICON.022`–`025`)** | `createCustomIconProvider`, `createMultiCollectionManager`, helpers de selección default y resolución de configuración global + individual. | Un solo helper genérico sin gestor multi-colección dejaría `ICON.023` sub-especificado. |

## Contratos públicos aprobados

### 1. Proveedor remoto opt-in (`ICON.021` — `packages/ui/src/icons/remoteProvider.ts`)
- `PXRemoteIconProviderOptions`: `{ name?: string; baseUrl: string; allowedOrigins?: readonly string[]; collection?: string; fetch?: typeof fetch; allowHttp?: boolean (default false); timeoutMs?: number; maxBytes?: number; sanitize?: boolean (default true); defaultViewBox?: string; buildUrl?: (ref: PXIconSource, baseUrl: string) => string; priority?: number }`.
- `createRemoteIconProvider(options: PXRemoteIconProviderOptions): PXIconAdapter`:
  - Requiere `enabled` implícito por presencia de `baseUrl` válido (sin `username`/`password`/`search`/`hash`) + `fetch` inyectado.
  - Exige `https:` salvo `allowHttp: true`.
  - Si `allowedOrigins` se provee, el origen de `baseUrl` y el origen de la URL final deben coincidir con un origen permitido (si no, `null`).
  - Usa `redirect: 'error'`, `AbortController` opcional si `timeoutMs > 0`, verifica `res.ok`, tamaño máximo si `maxBytes > 0`, extrae y sanitiza SVG con `extractSvgBodyAndViewBox`.
  - Captura todos los errores y devuelve `null`.

### 2. Proveedor personalizado (`ICON.022` — `packages/ui/src/icons/customProvider.ts`)
- `PXCustomIconProviderOptions`: `{ name: string; collections?: readonly string[]; supports?: (ref: PXIconSource) => boolean; resolve?: (ref: PXIconSource) => PXIconDefinition | null; load?: (ref: PXIconSource) => Promise<PXIconDefinition | null>; transform?: (def: PXIconDefinition, ref: PXIconSource) => PXIconDefinition | null; priority?: number; sanitize?: boolean (default true) }`.
- `createCustomIconProvider(options: PXCustomIconProviderOptions): PXIconAdapter`:
  - Filtra por `collections` (si se provee) y `supports` custom (aislando errores).
  - Aplica `transform` opcional y sanitiza SVG cuando `sanitize !== false` (descartando cuerpos vacíos y `attrs` arbitrarios).
  - Valida `href` en `sprite` y `className` en `css`/`font`.

### 3. Colecciones múltiples (`ICON.023` — `packages/ui/src/icons/collections.ts`)
- `PXIconCollectionEntry`: `{ id: string; adapter?: PXIconAdapter; icons?: Record<string, PXIconDefinition>; priority?: number; aliases?: Record<string, string> }`.
- `PXMultiCollectionManager`: `{ register(entry): () => void; unregister(id): boolean; get(id): PXIconCollectionEntry | null; list(): string[]; resolveSync(ref): PXIconDefinition | null; resolveAsync(ref): Promise<PXIconDefinition | null>; clear(): void }`.
- `createMultiCollectionManager(initial?: readonly PXIconCollectionEntry[]): PXMultiCollectionManager`:
  - Almacena colecciones en `Map` (rechaza IDs vacíos o inseguros).
  - Soporta prioridad y alias locales por colección.
  - Aísla errores/rechazos de adaptadores individuales.

### 4. Selección default (`ICON.024` — `packages/ui/src/icons/defaults.ts`)
- `resolveDefaultCollection(available: readonly string[], preferred?: string, fallback?: string): string`:
  - Elige `preferred` si es seguro y existe en `available`; si no, `fallback` si existe; si no, `available[0]`; si vacío, `'px'`.
- `resolveDefaultIcon(candidates: readonly (PXIconDefinition | string | null | undefined)[], fallback?: PXIconDefinition | string | null): PXIconDefinition | string | null`:
  - Devuelve el primer candidato no vacío/válido o `fallback ?? null`.

### 5. Configuración global e individual (`ICON.025` — `packages/ui/src/icons/config.ts`)
- `PXIconResolvedOptions`: `{ collection: string; size: PXIconSize; strokeWidth: number; decorative: boolean; fallback: PXIconDefinition | string | null; label?: string; title?: string; titleId?: string }`.
- `createGlobalIconConfig(overrides?: Partial<PXIconProviderConfig>): Readonly<PXIconProviderConfig>`:
  - Valida y congela config global segura (`defaultCollection`, `aliases` sin claves inseguras, `defaultSize`, `defaultStrokeWidth`, `decorativeByDefault`, `fallback`).
- `resolveIconOptions(globalConfig: Partial<PXIconProviderConfig>, individual?: Partial<{ collection: string; size: PXIconSize; strokeWidth: number; decorative: boolean; fallback: PXIconDefinition | string | null; label: string; title: string; titleId: string }>): PXIconResolvedOptions`:
  - Prioridad: `individual` > `globalConfig` > `DEFAULT_ICON_CONFIG`, preservando valores válidos ante entradas inválidas.

## Qué queda a criterio del implementador

- Orden de implementación: `remoteProvider.ts` + `customProvider.ts` → `collections.ts` + `defaults.ts` + `config.ts` → `index.ts` + presupuesto `56 KiB / 16 KiB` gzip + `package-exports` + `public-api` + `ui-only`.
