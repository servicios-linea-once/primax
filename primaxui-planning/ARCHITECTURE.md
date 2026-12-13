# Arquitectura

Capas planificadas de PrimaxUI, desde Vue y TypeScript hasta los componentes PX y sus integraciones. Los componentes utilizan primitivas propias, tokens y Tailwind Variants. El monorepo incorpora los paquetes de core, iconos, enterprise, Laravel y documentación según sus fases. Los paquetes pesados requieren un ADR.

## Consumidor inicial

```text
apps/playground → @primaxui/ui → Vue
apps/playground → @primaxui/motion/vue (opcional)
apps/playground → @primaxui/motion-presets (opcional)
```

El playground Vue 3 se compila con Vite. UI expone ESM, declaraciones de tipos y CSS estático. El playground registra el servicio de Motion mediante la entrada Vue. El núcleo de Motion funciona sin Vue y las recetas viven en su propio paquete. UI consume el servicio por inyección opcional. Las pruebas del enlace Vue cubren SSR e hidratación. Consultar [ADR-0001](decisions/ADR-0001.md) y [ADR-0002](decisions/ADR-0002.md).

## Tokens
Semánticos configurables: primary indigo, neutral slate, secondary violet, success green, info sky, warning amber, error red (defaults propuestos). Paletas slate gray zinc tw-neutral stone red orange amber yellow lime green emerald teal cyan sky blue indigo violet purple fuchsia pink rose, más black white y valores especiales cuando corresponda. Escalas 50–950. Validar contraste real por combinación; `gradient` configurable lineal/radial/cónico, from/via/to, dirección y animación con reduced motion. Tamaños 2xs xs sm md lg xl 2xl 3xl; densidad dense compact default comfortable spacious. Precedencia propuesta: defaults → tema → configuración de instancia → ui/pt/clase; no permitir sobreescribir atributos de seguridad sin validación.

## Iconos
Contrato proveedor: identificar colección, resolver nombre, devolver SVG seguro/componente/fuente/CSS, listar opcionalmente, declarar capacidad SSR/offline. Alias semánticos (close, search, loading, warning, chevron, etc.) independientes del proveedor. Aceptar cualquier colección mediante adaptador; compatibilidad no implica instalar ni redistribuir todos los paquetes. Local por defecto, fallback mínimo original, remote opt-in con allowlist/CSP/límites y sanitización. Candidatos: Lucide, Heroicons, Tabler, Phosphor, MDI, Material Symbols, Font Awesome, Bootstrap, Remix, PrimeIcons, Radix, Fluent, Carbon, Ionicons, Octicons, Simple Icons, Iconoir, Feather, CSS.gg, Eva, Boxicons, Lineicons, Unicons, Devicon, Solar, Hugeicons, MingCute, Streamline, banderas, Weather Icons, Iconify y SVG propios.

## Integraciones
Laravel REST: validar campos, operadores y autorización en servidor; manejo 422 y CSRF/Sanctum, no confiar en permisos visuales. Motores especializados PDF, XLSX, mapas, edición y colaboración son opcionales tras ADR. React/Svelte compartirán tokens y contratos, no SFC Vue.
