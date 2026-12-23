# PrimaxUI · Diseño de Proveedores npm/Iconify Opcional, Sprite SVG, CSS e Icon Fonts (`ICON.016`–`ICON.020`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ICON.016` (Proveedor paquetes npm), `ICON.017` (Proveedor Iconify opcional), `ICON.018` (Sprite SVG), `ICON.019` (CSS), `ICON.020` (Icon fonts)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Completar los adaptadores avanzados de íconos en `@primaxui/ui/icons` manteniendo **cero dependencias runtime externas**: integración genérica con paquetes npm de íconos instalados por el consumidor, adaptador Iconify opcional (colección JSON local o `fetch` inyectable), utilidades y builder seguro de sprites SVG (`<symbol>`), adaptador de clases CSS y adaptador de icon fonts.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Ampliar `packages/ui/src/icons/` y re-exportar todo desde `@primaxui/ui/icons` (CSS-free, ESM + `.d.ts`).
  - Subir el presupuesto de `UI icons` en `scripts/check-bundle.mjs` a **`48 KiB` raw / `14 KiB` gzip** (aprobado por el usuario).
  - Reutilizar `sanitizeSvg.ts`, `defineIconAdapter` y `isUnsafeIconKey` existentes.
  - Mantener **cero dependencias runtime externas** y **100 % SSR-safe** (`// @vitest-environment node`, sin `window`/`document`/`DOMParser`).
- **No-objetivos:**
  - No instalar `@iconify/*`, `lucide-vue-next`, ni paquetes de íconos de terceros.
  - No realizar peticiones de red por defecto ni activar CDN remoto automáticamente en `iconifyProvider`.
  - No implementar todavía `ICON.021`–`ICON.035`.
- **Anti-objetivos:**
  - No usar `innerHTML` ni `v-html`.
  - No permitir prototype pollution, IDs inseguros en `<symbol>` ni clases/URLs/glíficos peligrosos.
  - No lanzar excepciones no capturadas desde `resolve`/`load` (devolver `null` ante fallos).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Mantener en `@primaxui/ui/icons` subiendo presupuesto a `48 KiB / 14 KiB` gzip. | Abrir `@primaxui/ui/icons-adapters` fragmentaría la API pública. |
| **Dependencias (`ICON.016`, `ICON.017`)** | Cero dependencias externas: `createNpmPackageProvider` (mapa/loader genérico sobre paquetes del consumidor) y `createIconifyProvider` opcional (JSON local `IconifyJSON` o `fetch` inyectable). | Instalar `@iconify/vue` o packs externos exigiría aprobación de licencias en `CFG.002` y sumaría peso al bundle. |
| **Sprite, CSS e Icon Fonts (`ICON.018`–`ICON.020`)** | Builder/adaptador seguro de `<symbol>` (`createSvgSprite`, `createSpriteIconProvider`), adaptador CSS (`createCssIconProvider`) y adaptador Icon Font (`createIconFontProvider`). | Omitir el builder dejaría incompleto el flujo de sprites locales. |

## Contratos públicos aprobados

### 1. Proveedor paquetes npm (`ICON.016` — `packages/ui/src/icons/npmPackageProvider.ts`)
- `PXNpmIconEntry`: `PXIconDefinition | Component | string | (() => Promise<unknown>)`.
- `PXNpmPackageProviderOptions`: `{ name?: string; packageName?: string; collection?: string; icons?: Record<string, PXNpmIconEntry>; loader?: (iconName: string, ref: PXIconSource) => Promise<unknown> | unknown; normalize?: (raw: unknown, ref: PXIconSource) => PXIconDefinition | null; defaultViewBox?: string; priority?: number; sanitize?: boolean (default true) }`.
- `createNpmPackageProvider(options: PXNpmPackageProviderOptions): PXIconAdapter`:
  - Soporta mapa estático/lazy de exports (`icons`) y/o `loader` dinámico (por ejemplo `() => import('mi-pack/...')`).
  - Normaliza resultados `PXIconDefinition`, `Component` objeto, `{ default: Component | string | PXIconDefinition }` o SVG `string` (sanitizado con `extractSvgBodyAndViewBox`).
  - Rechaza claves inseguras y captura errores devolviendo `null`.

### 2. Proveedor Iconify opcional (`ICON.017` — `packages/ui/src/icons/iconifyProvider.ts`)
- `PXIconifyIconData`: `{ body: string; width?: number; height?: number; left?: number; top?: number }`.
- `PXIconifyCollection`: `{ prefix: string; icons: Record<string, PXIconifyIconData>; aliases?: Record<string, { parent: string }>; width?: number; height?: number; left?: number; top?: number }`.
- `PXIconifyProviderOptions`: `{ name?: string; collection?: string; collections?: Record<string, PXIconifyCollection>; apiUrl?: string; fetch?: typeof fetch; sanitize?: boolean (default true); priority?: number }`.
- `createIconifyProvider(options?: PXIconifyProviderOptions): PXIconAdapter`:
  - **100 % offline por defecto:** resuelve desde `collections` en memoria (incluyendo resolución de `aliases` con límite de saltos y detección de ciclos).
  - Solo consulta red en `load()` cuando el llamador provee explícitamente tanto `apiUrl` (`https://` o `http://` válido, sin `javascript:`) como `fetch` (inyectado o explícito); sanitiza siempre el `body` vía `sanitizeSvg` cuando `sanitize !== false`.
  - Rechaza prefijos/nombres inseguros (`isUnsafeIconKey`, `[^a-zA-Z0-9_-]`) y aísla errores HTTP/JSON/red devolviendo `null`.

### 3. Sprite SVG (`ICON.018` — `packages/ui/src/icons/spriteProvider.ts`)
- `PXSpriteSymbolEntry`: `{ id: string; viewBox?: string; body: string }`.
- `PXSvgSpriteResult`: `{ markup: string; ids: string[]; count: number }`.
- `createSvgSprite(icons: Record<string, string | { body: string; viewBox?: string }>, options?: { prefix?: string; defaultViewBox?: string; sanitize?: boolean }): PXSvgSpriteResult`:
  - Genera un `<svg xmlns="http://www.w3.org/2000/svg" style="display:none"><symbol id="..." viewBox="...">...</symbol></svg>` seguro con `sanitizeSvg` y `sanitizeViewBox`.
  - Normaliza y filtra IDs inseguros o inválidos (`isUnsafeIconKey`, `[^a-zA-Z0-9_-]`).
- `PXSpriteIconProviderOptions`: `{ name?: string; collection?: string; baseHref?: string; prefix?: string; defaultViewBox?: string; icons?: readonly string[] | Record<string, string>; priority?: number }`.
- `createSpriteIconProvider(options: PXSpriteIconProviderOptions): PXIconAdapter`:
  - Genera definiciones `{ format: 'sprite', href: safeHref, viewBox }` validadas con `isSafeSpriteHref`.

### 4. CSS Icons (`ICON.019` — `packages/ui/src/icons/cssProvider.ts`)
- `PXCssIconProviderOptions`: `{ name?: string; collection?: string; prefix?: string; classMap?: Record<string, string>; priority?: number; viewBox?: string }`.
- `createCssIconProvider(options?: PXCssIconProviderOptions): PXIconAdapter`:
  - Valida y sanitiza nombres de clase CSS (`^[a-zA-Z0-9_:\- ]+$`, sin caracteres de control ni llaves/punto y coma).
  - Resuelve `{ format: 'css', className, collection, name }` usando `classMap` o `${prefix}${name}`.

### 5. Icon Fonts (`ICON.020` — `packages/ui/src/icons/fontProvider.ts`)
- `PXIconFontEntry`: `string | { glyph: string; className?: string; label?: string }`.
- `PXIconFontProviderOptions`: `{ name?: string; collection?: string; className?: string; glyphs: Record<string, PXIconFontEntry>; priority?: number }`.
- `createIconFontProvider(options: PXIconFontProviderOptions): PXIconAdapter`:
  - Resuelve `{ format: 'font', glyph, className, label, collection, name }` combinando `options.className` con la clase específica si existe.
  - Rechaza claves inseguras y clases con caracteres peligrosos.

## Qué queda a criterio del implementador

- Orden de implementación: `npmPackageProvider.ts` → `iconifyProvider.ts` → `spriteProvider.ts` → `cssProvider.ts` → `fontProvider.ts` → `index.ts` + presupuesto `48 KiB / 14 KiB` gzip + `package-exports` + `public-api` + `ui-only`.
