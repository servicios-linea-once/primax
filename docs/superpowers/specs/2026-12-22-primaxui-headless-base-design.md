# PrimaxUI · Diseño de primitivas Headless base (`HEAD.001`–`HEAD.004`)

**Fecha:** 22 de diciembre de 2026
**Fases cubiertas:** `HEAD.001` (Primitive), `HEAD.002` (Slot), `HEAD.003` (Portal), `HEAD.004` (Presence)
**Skills aplicables:** `primaxui-headless`, `primaxui-testing`, `primaxui-accessibility` · Superpowers `brainstorming` → `writing-plans`

## Intención y motivo

Establecer las cuatro primitivas sin estilos fundamentales de PrimaxUI con código propio, contratos estrictos de TypeScript y soporte SSR/hidratación, para desbloquear `HEAD.004` (y con él `MOT.006` / `MOT.007` del piloto Primax Motion) y preparar la base de overlays, menús, tooltips y diálogos futuros.

## Objetivos, no-objetivos y anti-objetivos

- **Objetivos:**
  - Proveer `PXPrimitive`, `PXSlot`, `PXPortal` y `PXPresence` en `packages/ui/src/headless/` y exportarlos públicamente vía `@primaxui/ui/headless` (sin CSS importado por ese entrypoint).
  - Reutilizar el motor existente [`createPresence`](../../../packages/ui/src/internal/presence.ts) en `PXPresence` sin duplicar lógica.
  - Garantizar cero acceso a `document`/`window` en SSR y comportamiento determinista al hidratar.
  - Mantener `publint --strict`, `@arethetypeswrong/cli` (`esm-only`), `erasableSyntaxOnly`, `noUncheckedIndexedAccess` y presupuestos raw+gzip.
- **No-objetivos:**
  - No crear todavía un paquete separado `@primaxui/headless`.
  - No refactorizar `PXButton`, `PXInput`, `PXDialog` ni `PXTable` en este lote (la adopción se hará en sus fases propias tras validar las primitivas).
  - No implementar gestión de foco (`HEAD.005`–`HEAD.009`) ni capas dismissable (`HEAD.010`–`HEAD.014`).
- **Anti-objetivos:**
  - No emitir estilos CSS ni clases visuales desde `@primaxui/ui/headless`.
  - No sobrescribir silenciosamente `on*`, `class` o `style` al usar `asChild` / `PXSlot`.
  - No aceptar etiquetas HTML/atributos inseguros en `as` ni reenviar eventos duplicados o no-función.

## Restricciones del repositorio

- `vue` `^3.5.0` como única `peerDependency`; **cero dependencias runtime nuevas**.
- `sideEffects: ["**/*.css"]` en `packages/ui/package.json`: el entrypoint `@primaxui/ui/headless` no importa `./style.css`.
- Nombres públicos explícitos `PX*` (`PXPrimitive`, `PXSlot`, `PXPortal`, `PXPresence`), compatibles con `publint --strict` y `attw --profile esm-only`.
- TypeScript estricto con `erasableSyntaxOnly: true` y `noUncheckedIndexedAccess: true`.
- Presupuesto de bundle: `UI headless` nuevo en `scripts/check-bundle.mjs` (`<= 8 KiB` raw / `<= 3 KiB` gzip), sin exceder el presupuesto existente de `UI JavaScript` (`48 KiB` / `14 KiB` gzip).

## Enfoques evaluados

| Decisión | Enfoque elegido (aprobado por el usuario) | Alternativas descartadas y motivo |
| --- | --- | --- |
| **Alcance** | `HEAD.001`–`HEAD.004` (`Primitive`, `Slot`, `Portal`, `Presence`) en bloque cohesionado. | Solo `HEAD.001` dejaría `HEAD.004` (y `MOT.006`) sin desbloquear; `HEAD.001`–`007` mezclaría primitivas estructurales con gestión de foco. |
| **Ubicación** | `packages/ui/src/headless/` exportado como `@primaxui/ui/headless`. | Crear `packages/headless/` ahora añadiría build/tarball/SBOM/catalog sin necesidad actual; dejarlo en `internal/` impediría consumo público. |
| **Contrato público** | Prefijo `PX` (`PXPrimitive`, `PXSlot`, `PXPortal`, `PXPresence`) y soporte de `as` + `asChild` con fusión segura de props/eventos. | Omitir `asChild` obligaría a envolver manualmente con `PXSlot`; solo composables rompería consistencia con `PX*`. |

## Contratos públicos aprobados

### 1. `PXSlot` (`HEAD.002`)
- **Ubicación:** `packages/ui/src/headless/PXSlot.ts`
- **Comportamiento:** toma el primer hijo VNode válido del slot `default` (descartando `Comment` y texto vacío; desempaquetando un `Fragment` de un único hijo significativo) y lo clona con `cloneVNode` fusionando `attrs` del slot con los `props` del hijo.
- **Fusión segura (`mergeProps` + `normalizeProps`):**
  - `class`: concatena mediante `mergeClass` existente (reutilizado desde `../internal/customization`).
  - `style`: fusiona objetos/cadenas preservando el valor del hijo en caso de conflicto de la misma propiedad de objeto (o encadenando con array de Vue).
  - Handlers `on*`: si ambos existen y son funciones, se ejecutan en orden **hijo → slot** (o slot → hijo si se define? **Decisión del diseño:** **slot → hijo** para listeners normales, permitiendo que el consumidor vea el evento después de la lógica base; o si el evento ya fue `defaultPrevented`, ambos respetan el estado del objeto `Event`). Se ignoran valores no-función en `on*`.
  - Resto de atributos (ARIA, `data-*`, `id`, etc.): el valor del hijo prevalece salvo `undefined`.
- **Casos borde / recuperación:**
  - Sin hijos válidos: devuelve `null` sin lanzar error.
  - Múltiples hijos raíz en el slot `default`: renderiza el primero y preserva el resto sin clonar (misma semántica segura que Radix/Reka Slot), o devuelve solo el hijo clonado único — **decisión del diseño:** si hay >1 VNode significativo en `default`, renderiza el primero clonado junto con los hermanos sin clonar en un `Fragment` para no perder contenido del consumidor. (Decisión de implementación documentada para revisión.)

### 2. `PXPrimitive` (`HEAD.001`)
- **Ubicación:** `packages/ui/src/headless/PXPrimitive.ts`
- **Props:**
  - `as?: string | Component` (default `'div'`)
  - `asChild?: boolean` (default `false`)
- **Comportamiento:**
  - Con `asChild: true`: delega en `PXSlot` reenviando `$attrs` y `slots.default`.
  - Con `asChild: false`: renderiza `h(props.as, attrs, slots.default?.())`.
  - Con etiqueta `as` vacía o con caracteres inválidos (solo se aceptan componentes o nombres de tag `^[a-z][a-z0-9-]*$`): fallback seguro a `'div'`.
  - En elementos vacíos (`void`: `area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `param`, `source`, `track`, `wbr`), no pasa `children` a `h(...)`.

### 3. `PXPortal` (`HEAD.003`)
- **Ubicación:** `packages/ui/src/headless/PXPortal.ts`
- **Props:**
  - `to?: string | HTMLElement | null` (default `'body'`)
  - `disabled?: boolean` (default `false`)
  - `defer?: boolean` (default `true` — usa `Teleport` de Vue 3.5 con `defer` para seguridad SSR/hidratación cuando el destino se monta después)
- **Comportamiento:**
  - Si `disabled` es `true`, o `!to`, o en SSR (`typeof document === 'undefined'`), renderiza `slots.default?.()` en sitio sin lanzar error.
  - Si `to` es `string` y no está montado en cliente, evita crash de `Teleport` comprobando existencia del nodo tras `onMounted` (o dejando `defer: true` en Vue 3.5 cuando el target exista en el árbol). Para selectores que no existen en el documento (`document.querySelector(to) === null`), hace fallback seguro en sitio sin warning destructivo en vez de romper el árbol.

### 4. `PXPresence` (`HEAD.004`)
- **Ubicación:** `packages/ui/src/headless/PXPresence.ts`
- **Props:**
  - `present: boolean`
  - `forceMount?: boolean` (default `false`)
- **Emits:**
  - `afterLeave: []`
- **Slot scoped `default`:** `{ present: boolean; leaving: boolean; complete: () => void }`
- **Comportamiento:**
  - Reutiliza directamente [`createPresence`](../../../packages/ui/src/internal/presence.ts) con generación incremental para que una reapertura rápida (`true → false → true`) invalide cualquier `complete()` obsoleto.
  - Expone `leaving: true` mientras `present === false` y el elemento sigue montado esperando `complete()` (o finalización del frame/animación externa).
  - Si no hay consumidor llamando a `complete()` en modo estático (o `forceMount: false` y ya cerrado), la función `complete()` expuesta en slot-props (y también invocada en `transitionend`/`animationend` opcional si se enlaza) desmonta el nodo limpiamente y emite `afterLeave` una sola vez.
  - SSR: si `present === false && !forceMount`, no renderiza nada; si `present === true`, renderiza inmediatamente sin DOM.

## Qué queda a criterio del implementador

- Tipos auxiliares internos (`isValidTagName`, `isVoidElement`, `isEventHandler`) sin exponerlos en la API pública.
- Refactor mínimo para reutilizar `mergeClass` desde `packages/ui/src/internal/customization.ts` (o exportar internamente si ya es exportado).
