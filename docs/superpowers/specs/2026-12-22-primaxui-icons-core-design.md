# PrimaxUI · Diseño del Núcleo del Sistema de Íconos (`ICON.001`–`ICON.005`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ICON.001` (Contratos y arquitectura), `ICON.002` (Registry), `ICON.003` (Provider), `ICON.004` (Adapter), `ICON.005` (Resolver)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Establecer el núcleo extensible, SSR-safe y cero-dependencias del sistema de íconos de PrimaxUI bajo un nuevo subpath aislado `@primaxui/ui/icons`. Permite registrar íconos locales y colecciones, conectar proveedores externos (Iconify, paquetes npm, sprites, CSS/fonts) mediante adaptadores tipados sin instalar dependencias runtime, proveer configuración jerárquica en Vue (`PXIconProvider` / `providePXIcons` / `usePXIcons`) y resolver nombres/alias/fallbacks de forma determinista y segura frente a ciclos y prototype pollution.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Crear `packages/ui/src/icons/` y exportarlo como `@primaxui/ui/icons` (CSS-free, ESM + `.d.ts` compatibles con `publint --strict` y `attw --profile esm-only`).
  - Mantener **cero dependencias runtime externas** (`vue` solo como peer dependency ya existente en `@primaxui/ui`, usada únicamente en `provider.ts` para `provide`/`inject`/`defineComponent`).
  - Cero acoplamiento con `headless/`, `focus/`, `layers/`, `state/`, `a11y/`, `events/`, `interactions/`, `engine/`, `core/`, `data/`, `utils/`, `runtime/`, `internal/` o `components/`.
  - Presupuesto inicial para `UI icons` en `scripts/check-bundle.mjs`: `<= 16 KiB` raw / `<= 5 KiB` gzip (contando chunks compartidos transitivos).
  - 100 % SSR-safe (`// @vitest-environment node`): sin acceso implícito a `window`/`document`.
- **No-objetivos:**
  - No implementar todavía `ICON.006`–`ICON.035` (`PXIcon` renderer, loader con caché, sanitizador SVG, proveedores concretos, sprite, etc.).
  - No instalar paquetes de íconos (`lucide-vue-next`, `@iconify/*`, etc.).
  - No modificar los 4 componentes piloto (`PXButton`, `PXInput`, `PXDialog`, `PXTable`) ni ningún subpath previo.
- **Anti-objetivos:**
  - No permitir prototype pollution (`__proto__`, `constructor`, `prototype`) en colecciones, nombres, alias o mapas de íconos.
  - No entrar en bucles infinitos ante alias circulares (`a → b → a`) o fallbacks recursivos.
  - No lanzar excepciones no controladas cuando un adaptador `resolve`/`load` falla o `usePXIcons()` se invoca fuera de `setup()`.
  - No compartir estado mutable global entre requests SSR (cada `createIconContext()` crea o recibe su propia instancia de `registry` explícita).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Nuevo subpath aislado `@primaxui/ui/icons` (`16 KiB / 5 KiB` gzip, CSS-free). | Un paquete nuevo `packages/icons` añadiría scaffolding, configuración de cambios, tarballs y matriz CI extra sin necesidad actual. |
| **Alcance inicial** | Bloque de 5 fases (`ICON.001`–`ICON.005`: contratos, registry, provider, adapter, resolver). | Abarcar 7–10 fases de golpe mezclaría arquitectura/resolución con renderizado DOM y caché. |
| **Dependencias** | Cero deps runtime; Iconify y paquetes npm se modelarán como adaptadores conectables en fases siguientes. | Instalar `lucide-vue-next` o `@iconify/*` introduciría dependencias externas no aprobadas en `CFG.002`/`CFG.021`. |
| **Ejecución** | `Native` (TDD inline + suite completa + smoke tarballs + revisor automatizado independiente de solo lectura al final). | Subagentes por tarea encarecerían 5 módulos cohesivos y pequeños. |

## Contratos públicos aprobados

### 1. Contratos y arquitectura (`ICON.001` — `packages/ui/src/icons/contracts.ts`)
- `type PXIconFormat = 'svg' | 'component' | 'sprite' | 'css' | 'font'`.
- `type PXIconSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | number`.
- `PXIconDefinition`:
  - `format: PXIconFormat`
  - `name?: string`
  - `collection?: string`
  - `body?: string` (para `'svg'`)
  - `viewBox?: string`
  - `width?: number | string`
  - `height?: number | string`
  - `attrs?: Record<string, string | number | boolean>`
  - `component?: unknown` (para `'component'`, evitando acoplar tipos internos de Vue en contratos puros)
  - `href?: string` (para `'sprite'`)
  - `className?: string` (para `'css'` o `'font'`)
  - `glyph?: string` (para `'font'`)
  - `label?: string`
- `PXIconSource`: `{ raw: string; collection: string; name: string; canonical: string; valid: boolean }`.
- `PXIconAdapter`: `{ name: string; priority?: number; supports?: (ref: PXIconSource) => boolean; resolve?: (ref: PXIconSource) => PXIconDefinition | null; load?: (ref: PXIconSource) => Promise<PXIconDefinition | null> }`.
- `PXIconProviderConfig`: `{ defaultCollection: string; aliases: Record<string, string>; fallback: PXIconDefinition | string | null; defaultSize: PXIconSize; defaultStrokeWidth: number; decorativeByDefault: boolean }`.
- `DEFAULT_ICON_COLLECTION = 'px'`.
- `DEFAULT_ICON_CONFIG: Readonly<PXIconProviderConfig>`.
- `isUnsafeIconKey(key: string): boolean`: bloquea `'__proto__'`, `'constructor'`, `'prototype'`.
- `parseIconName(input: string, defaultCollection?: string): PXIconSource`:
  - Recorta espacios, separa por el primer `:` (`'lucide:check'` → `{ collection: 'lucide', name: 'check' }`; `'check'` → `{ collection: defaultCollection, name: 'check' }`).
  - Rechaza vacío, claves inseguras (`__proto__`, `constructor`, `prototype`), o más de un segmento vacío (`':check'`, `'lucide:'`).

### 2. Registry (`ICON.002` — `packages/ui/src/icons/registry.ts`)
- `createIconRegistry(options?: { defaultCollection?: string; aliases?: Record<string, string>; icons?: Record<string, PXIconDefinition> })`:
  - Almacena íconos en `Map<string, PXIconDefinition>` indexados por `canonical` (`<collection>:<name>`) — inmune a colisiones con `Object.prototype`.
  - Almacena alias en `Map<string, string>` (rechaza claves inseguras y destinos vacíos).
  - `register(name, def, collection?)`: devuelve `boolean` (`false` si nombre/colección inválidos).
  - `registerCollection(collection, icons)`: registra todos los ítems propios válidos (`Object.hasOwn` + `!isUnsafeIconKey`).
  - `unregister(name, collection?)`, `has(name, collection?)`, `get(name, collection?)`.
  - `registerAlias(alias, target)`, `resolveAlias(name, maxHops = 8)`: detecta ciclos con `Set<string>` y devuelve `{ canonical: string | null; cyclic: boolean; hops: number }`.
  - `list(collection?)`: devuelve `PXIconDefinition[]` o claves canónicas (`listNames(collection?)`).
  - `listCollections(): string[]`, `clear(): void`.

### 3. Adapter (`ICON.004` — `packages/ui/src/icons/adapter.ts`)
- `defineIconAdapter(adapter: PXIconAdapter): PXIconAdapter`: valida nombre no vacío ni inseguro; lanza `TypeError` si es inválido.
- `createStaticMapAdapter(name, collection, icons: Record<string, PXIconDefinition>, priority?)`: resuelve por `Object.hasOwn` y `!isUnsafeIconKey` únicamente cuando `ref.collection === collection`.
- `createSvgBodyAdapter(name, collection, bodies: Record<string, string>, options?: { viewBox?: string; priority?: number })`: devuelve definiciones `format: 'svg'` con `viewBox` por defecto `'0 0 24 24'`.
- `createAdapterManager(initial?: readonly PXIconAdapter[])`:
  - `register(adapter)` → función `unregister` (valida nombre, ordena por `priority` descendente y orden de inserción descendente ante empate).
  - `list(): PXIconAdapter[]`, `clear(): void`.
  - `resolveSync(ref): { definition: PXIconDefinition; adapterName: string } | null`: captura errores de `supports`/`resolve` y continúa al siguiente adaptador.
  - `resolveAsync(ref): Promise<{ definition: PXIconDefinition; adapterName: string } | null>`: intenta `resolve` y luego `load` si existe; captura errores y rechazos y continúa.

### 4. Resolver (`ICON.005` — `packages/ui/src/icons/resolver.ts`)
- `PXResolvedIcon`: `{ found: boolean; source: 'inline' | 'registry' | 'adapter' | 'fallback' | 'missing'; ref: PXIconSource; definition: PXIconDefinition | null; resolvedName: string | null; adapterName?: string; cyclicAlias?: boolean }`.
- `PXResolveIconOptions`: `{ fallback?: PXIconDefinition | string | null; defaultCollection?: string; maxAliasHops?: number }`.
- `resolveIcon(input: string | PXIconDefinition, context: PXIconResolverContext, options?: PXResolveIconOptions): PXResolvedIcon`:
  1. Si `input` es objeto `PXIconDefinition`, devuelve `source: 'inline'`, `found: true`.
  2. Parsea `input` con `parseIconName`; si `!valid`, pasa a fallback.
  3. Expande alias (combinando `context.config.aliases` y `context.registry`) con límite `maxAliasHops` (default `8`) y `visited: Set<string>`.
  4. Busca en `context.registry.get(canonical)`.
  5. Consulta `context.adapters.resolveSync(resolvedRef)`.
  6. Si falla, evalúa `fallback` (de `options.fallback !== undefined ? options.fallback : context.config.fallback`) **una sola vez sin recursión infinita**.
  7. Si tampoco hay fallback válido, devuelve `found: false`, `source: 'missing'`, `definition: null`.
- `resolveIconAsync(input, context, options?)`: mismo flujo determinista usando `context.adapters.resolveAsync(resolvedRef)` cuando sync no encuentra el ícono.

### 5. Provider (`ICON.003` — `packages/ui/src/icons/provider.ts`)
- `PXIconProviderOptions`: `{ registry?: PXIconRegistry; adapters?: PXIconAdapterManager; initialAdapters?: readonly PXIconAdapter[]; config?: Partial<PXIconProviderConfig> }`.
- `PXIconContext`: `{ registry: PXIconRegistry; adapters: PXIconAdapterManager; config: Readonly<PXIconProviderConfig>; resolve: (input, options?) => PXResolvedIcon; resolveAsync: (input, options?) => Promise<PXResolvedIcon> }`.
- `createIconContext(options?)`: crea contexto aislado sin singleton global mutable.
- `providePXIcons(options?)`: combina configuración heredada si existe un `PXIconProvider` padre (reutiliza `parent.registry` y `parent.adapters` salvo que se pasen explícitamente; fusiona `aliases` sin mutar al padre) y llama `provide(ICON_CONTEXT_KEY, context)` solo si `getCurrentInstance()` existe.
- `usePXIcons()`: devuelve el contexto inyectado si hay instancia Vue; en caso contrario (p. ej. SSR fuera de `setup()`), devuelve un contexto por defecto de solo lectura (`createIconContext()`).
- `PXIconProvider`: componente renderless con `name: 'PXIconProvider'` que invoca `providePXIcons(...)` y renderiza `slots.default?.()`.

## Qué queda a criterio del implementador

- Orden de implementación: `contracts.ts` → `registry.ts` → `adapter.ts` → `resolver.ts` → `provider.ts` → barril `index.ts` y validación de paquete/bundle/tarball.
- Asegurar que `packages/ui/src/icons/` importe `vue` **únicamente** desde `provider.ts` para que las utilidades puras (`contracts`, `registry`, `adapter`, `resolver`) sigan siendo utilizables en Node puro sin entorno DOM.
