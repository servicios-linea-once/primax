# PrimaxUI · Diseño de Theme, Accesibilidad, Sanitización SVG y Proveedores Local SVG / Vue (`ICON.011`–`ICON.015`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `ICON.011` (Theme), `ICON.012` (Accesibilidad), `ICON.013` (Sanitización SVG), `ICON.014` (Proveedor SVG local), `ICON.015` (Proveedor Vue)
**Skills aplicables:** `primaxui-headless`, `primaxui-accessibility`, `primaxui-testing` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Consolidar la capa de personalización, accesibilidad, endurecimiento de sanitización SVG y proveedores locales (`svg` y componentes `vue`) dentro de `@primaxui/ui/icons`, reutilizando el núcleo (`ICON.001`–`ICON.005`) y el runtime (`ICON.006`–`ICON.010`).

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Ampliar `packages/ui/src/icons/` y re-exportar todo desde `@primaxui/ui/icons` (CSS-free, ESM + `.d.ts`).
  - Subir el presupuesto de `UI icons` en `scripts/check-bundle.mjs` a **`40 KiB` raw / `12 KiB` gzip** (aprobado por el usuario).
  - Extraer `sanitizeSvg.ts` (`ICON.013`) para ser reutilizado por `PXIcon` (`renderer.ts`) y por `createLocalSvgProvider` (`ICON.014`).
  - Mantener **cero dependencias runtime externas** (`vue` solo como peer dependency existente).
  - 100 % SSR-safe (`// @vitest-environment node`, `renderToString` sin `DOMParser` ni `window`/`document`).
- **No-objetivos:**
  - No implementar todavía `ICON.016`–`ICON.035` (Iconify, sprite builder, CSS mask/font adapters, CLI, etc.).
  - No modificar los 4 componentes piloto (`PXButton`, `PXInput`, `PXDialog`, `PXTable`) ni otros subpaths.
- **Anti-objetivos:**
  - No usar `innerHTML` ni `v-html` en ningún módulo (preservando la comprobación literal de `package-exports.test.mjs`).
  - No permitir prototype pollution ni URLs peligrosas (incluyendo entidades HTML numéricas tipo `java&#x73;cript:` y `url(...)` externas).
  - No emitir `aria-hidden="true"` cuando existe etiqueta accesible activa ni `role="img"` en íconos decorativos.
  - No lanzar excepciones no capturadas en proveedores cuando una entrada o loader falla (devolver `null` en `resolve`/`load` conforme a `ICON.004`).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Empaquetado** | Mantener en `@primaxui/ui/icons` y subir presupuesto a `40 KiB` raw / `12 KiB` gzip. | Abrir `@primaxui/ui/icons-providers` fragmentaría la API pública y duplicaría imports. |
| **Sanitización SVG (`ICON.013`)** | Extraer `sanitizeSvg.ts` reutilizado por `PXIcon`, añadiendo decodificación de entidades numéricas, manejo de nesting `<script>`/`<style>` y validación de `viewBox`/`href`. | Duplicar parser/regexes entre `renderer.ts` y un sanitizer aparte generaría divergencias de seguridad. |
| **Alcance `ICON.011`, `012`, `014`, `015`** | Theme con tokens/variables CSS (`ICON.011`), helpers a11y + foco/título (`ICON.012`), proveedores local SVG y Vue con carga sync/lazy y SSR-safe (`ICON.014`–`ICON.015`). | Contratos solo síncronos impedirían code-splitting de íconos pesados en aplicaciones consumidoras. |

## Contratos públicos aprobados

### 1. Sanitización SVG (`ICON.013` — `packages/ui/src/icons/sanitizeSvg.ts`)
- `PXSvgNodeDescriptor`: `{ tag: string; attrs: Record<string, string>; children: PXSvgNodeDescriptor[] }` (re-exportado desde `renderer.ts` para compatibilidad).
- `decodeHtmlEntities(value: string): string`: decodifica entidades numéricas decimales (`&#115;`), hexadecimales (`&#x73;`) y entidades nombradas básicas (`&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&colon;`, `&newline;`, `&tab;`) antes de evaluar patrones peligrosos.
- `sanitizeViewBox(raw: unknown, fallback?: string): string`: valida 4 números finitos con ancho y alto `> 0`; si es inválido devuelve `fallback` (`'0 0 24 24'`).
- `isSafeSpriteHref(raw: unknown): string | null`: decodifica entidades, limpia caracteres de control, bloquea `javascript:`/`vbscript:`/`data:` y URLs protocol-relative (`//`, `\/`, `/\`); permite `#fragment`, `/ruta`, `./ruta`, `../ruta`.
- `parseSvgNodes(body: string): PXSvgNodeDescriptor[]`:
  - Elimina comentarios HTML y CDATA.
  - Descarta bloques `<script>`, `<style>`, `<foreignObject>` manejando correctamente cierres y nesting (evita que `<script>`/`<style>` literales sin cierre rompan el escaneo).
  - Allowlist estricta de etiquetas (`path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, `g`) y atributos seguros; decodifica entidades antes de comprobar `UNSAFE_VALUE_RE` y `LOCAL_URL_RE`.
- `extractSvgBodyAndViewBox(svg: string): { body: string; viewBox: string } | null`: extrae el interior y `viewBox` de un documento `<svg ...>...</svg>` o trata un fragmento directo de primitivas como `body`.
- `sanitizeSvg(input: string): string`: serializa el árbol seguro de `parseSvgNodes` a markup SVG limpio (solo etiquetas/atributos permitidos, valores escapados).

### 2. Theme (`ICON.011` — `packages/ui/src/icons/theme.ts`)
- `PXIconTheme`: `{ size?: PXIconSize; strokeWidth?: number; color?: string; className?: string; vars?: Record<string, string> }`.
- `DEFAULT_ICON_THEME`: `{ size: 'md', strokeWidth: 2, color: 'currentColor', className: '' }` (congelado).
- `createIconTheme(overrides?: Partial<PXIconTheme>): Readonly<PXIconTheme>`: valida `size` (si no es clave válida ni número finito `> 0`, cae a `'md'`), `strokeWidth` (si no es finito `> 0`, cae a `2`), `color` y claves de `vars` (solo prefijo `--px-icon-*` y valores sin caracteres de control ni `javascript:`/`url(` inseguro).
- `resolveIconThemeVars(theme?: Partial<PXIconTheme>): Record<string, string>`: genera variables CSS `--px-icon-size`, `--px-icon-stroke-width`, `--px-icon-color` más `vars` seguras.
- `resolveIconThemeStyle(theme?: Partial<PXIconTheme>): Record<string, string>`: devuelve mapa de estilos inline seguro para `PXIcon` o contenedores.
- `mergeIconThemes(base: PXIconTheme, override?: Partial<PXIconTheme>): Readonly<PXIconTheme>`.

### 3. Accesibilidad (`ICON.012` — `packages/ui/src/icons/a11y.ts`)
- `PXIconA11yOptions`: `{ label?: string; decorative?: boolean; focusable?: boolean; title?: string; titleId?: string }`.
- `PXIconA11yAttrs`: `{ 'aria-hidden'?: 'true'; role?: 'img'; 'aria-label'?: string; 'aria-labelledby'?: string; focusable?: 'false' }`.
- `resolveIconA11y(options?: PXIconA11yOptions, defaultDecorative?: boolean): { isDecorative: boolean; attrs: PXIconA11yAttrs; title: string | null }`:
  - Prioriza `decorative === true` → decorativo (`aria-hidden="true"`, `focusable="false"`).
  - Si hay `label` o `title` no vacío (y no es decorativo): `role="img"`, `aria-label` (o `aria-labelledby` si se provee `titleId` seguro `^[a-zA-Z0-9_-]+$`), `focusable="false"` por defecto salvo `focusable === true`.
  - Si no hay `label`/`title` y `defaultDecorative !== false`: decorativo (`aria-hidden="true"`, `focusable="false"`).
- `createIconTitleId(prefix?: string): string`: generador SSR-safe determinista con contador incremental (`px-icon-title-N`).
- Integración en `PXIcon` (`renderer.ts`): reutiliza `resolveIconA11y` y `sanitizeSvg.ts`, manteniendo compatibilidad con props existentes (`label`, `decorative`, `size`, `strokeWidth`, `fallback`, `spin`).

### 4. Proveedor SVG local (`ICON.014` — `packages/ui/src/icons/localSvgProvider.ts`)
- `PXLocalSvgSource`: `string | (() => string | Promise<string>)`.
- `PXLocalSvgProviderOptions`: `{ name?: string; collection?: string; icons: Record<string, PXLocalSvgSource>; defaultViewBox?: string; priority?: number; sanitize?: boolean (default true) }`.
- `createLocalSvgProvider(options: PXLocalSvgProviderOptions): PXIconAdapter`:
  - Soporta definiciones síncronas (`string`) y perezosas (`() => string | Promise<string>`).
  - Extrae `body` y `viewBox` con `extractSvgBodyAndViewBox` y sanitiza por defecto vía `sanitizeSvg` (`sanitize !== false`).
  - Rechaza claves inseguras (`isUnsafeIconKey`) y aísla errores/rechazos devolviendo `null`.
  - Devuelve `PXIconDefinition` con `format: 'svg'`, `collection`, `name`, `body`, `viewBox`.

### 5. Proveedor Vue (`ICON.015` — `packages/ui/src/icons/vueProvider.ts`)
- `PXVueIconComponent`: `Component`.
- `PXVueIconSource`: `PXVueIconComponent | (() => Promise<PXVueIconComponent | { default: PXVueIconComponent }>)`.
- `PXVueIconProviderOptions`: `{ name?: string; collection?: string; icons: Record<string, PXVueIconSource>; priority?: number; viewBox?: string }`.
- `createVueIconProvider(options: PXVueIconProviderOptions): PXIconAdapter`:
  - Distingue componentes Vue síncronos (`object` con `render`/`setup`/`template`, o componente funcional con `length` o `props` — o wrapper explícito) de loaders asíncronos (`function` que devuelve una promesa / thenable).
  - Para evitar invocar accidentalmente un componente funcional en `resolve()` síncrono, trata funciones como loader solo en `load()` **o** cuando el objeto viene marcado / tiene `__isVueIconLoader`, o soporta una opción segura: si es `object` → síncrono en `resolve()`; si es `function` → se resuelve en `load()` (si devuelve `{ default }` o componente, lo desenvuelve; si lanza o devuelve algo inválido, devuelve `null`).
  - Helper `markVueIconComponent(comp: Component): PXVueIconComponent` o `isVueComponentObject(value: unknown): value is Component` para claridad y seguridad SSR.

## Qué queda a criterio del implementador

- Orden de implementación: `sanitizeSvg.ts` → refactor `renderer.ts` → `theme.ts` → `a11y.ts` → `localSvgProvider.ts` → `vueProvider.ts` → `index.ts` + presupuesto `40 KiB / 12 KiB` gzip + `package-exports` + `public-api` + `ui-only`.
