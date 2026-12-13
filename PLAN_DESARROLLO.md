# Plan de desarrollo de PrimaxUI

**Opción B aprobada** · [Piloto Vue y Motion en paralelo](docs/superpowers/plans/2026-12-12-primax-motion-vue.md). Siete requisitos de base y once fases de Motion. Opción D autorizada. Piloto implementado localmente, en verificación MQA.001. Las 700 fases conservan sus dependencias de cierre general.

**Estado** — En desarrollo. El primer consumidor confirmado es Vue con Vite. Laravel queda para una entrega posterior.
**Base:** planificación y preparación existentes en el proyecto.

## Primera entrega

Entregar una biblioteca Vue instalable desde un paquete local empaquetado, con documentación y una aplicación Vite que la consuma. La primera pantalla debe mostrar tema claro y oscuro, botón, campo de texto con error, diálogo y una tabla básica. El formulario y la tabla dan una base que luego se puede probar con una aplicación Laravel.

Se mantienen Vue 3, TypeScript estricto, pnpm, Tailwind CSS 4 y Tailwind Variants. La API sigue la convención PX del plan maestro. El nombre npm `@primaxui/ui` sigue siendo una propuesta. El código propio se plantea bajo MIT con sus avisos correspondientes. El núcleo Vue queda separado de los adaptadores Nuxt y Laravel.

La primera entrega debe demostrar navegación por teclado, contraste de los estados incluidos, foco accesible y compilación de producción. El paquete debe exponer tipos y CSS consumibles desde fuera del monorepo. El inventario conserva los 614 IDs originales y añade 86 fases de [Primax Motion](primaxui-planning/PRIMAX_MOTION_MASTER_PLAN.md). Las siete entregas de Motion se coordinan con las seis etapas generales de PrimaxUI.

## Fases de ejecución

| Orden | Trabajo y dependencias | Evidencia de cierre | Skills del proyecto |
| --- | --- | --- | --- |
| 1 | **Alcance y procedencia**. Cerrar `CFG.001`, determinar la estrategia de implementación y delimitar la auditoría de `CFG.002` y `CFG.003` a las fuentes que realmente se usarán. | ADR aprobado con primer consumidor, estrategia de base, API pública inicial y alcance de distribución. Registrar procedencia y licencias de cualquier aporte externo antes de incorporarlo. | `primaxui-architecture`, `primaxui-phase-manager`, `primaxui-security` |
| 2 | **Monorepo reproducible**. Tras el ADR, preparar `packages/ui`, `apps/docs` y `apps/playground`, con pnpm, lockfile, TypeScript estricto y scripts de verificación. Crear otros paquetes cuando los requiera un consumidor. | Instalación reproducible, scripts de lint, typecheck, test y build, y verificación en CI en un clon limpio. El empaquetado de la biblioteca se prueba desde la aplicación consumidora. | `primaxui-architecture`, `primaxui-testing`, `primaxui-documentation` |
| 3 | **Tokens y primitivas**. Sobre el monorepo, definir tokens claros y oscuros, variantes y contrato de personalización. Añadir gestión de foco, identificadores compatibles con SSR y los iconos semánticos necesarios para la primera pantalla. | Pruebas de variantes, estados, teclado y contraste. Verificar renderizado e hidratación de las primitivas utilizadas. | `primaxui-design-system`, `primaxui-headless`, `primaxui-accessibility` |
| 4 | **Primera pantalla**. Implementar los componentes de la primera entrega a partir de los contratos de la fase anterior. Preparar documentación de props, eventos y slots, y ejemplos accesibles. | Aplicación Vite consumiendo el paquete empaquetado. Flujo probado con teclado, entrada inválida, apertura y cierre del diálogo, y alternancia de tema. Compilación, tipos, pruebas y revisión registrados. | `primaxui-component`, `primaxui-testing`, `primaxui-documentation` |
| 5 | **Integración con el primer consumidor**. Validar Vue 3 con Vite. Probar el playground con UI sola y con el servicio opcional de Motion. Laravel corresponde a una entrega posterior. | Compilar desde el paquete local, verificar tipos y CSS y probar formularios, diálogo, selección y navegación. El enlace Vue de Motion se verifica también con SSR e hidratación. | `primaxui-architecture`, `primaxui-testing`, `primaxui-security` |
| 6 | **Candidato a distribución**. Completar documentación en español e inglés del alcance publicado, revisar el paquete, accesibilidad, dependencias y avisos. | Resultado de empaquetado, instalación en consumidor limpio, inventario de dependencias y avisos, y reporte de pruebas. Mantener como objetivos del núcleo WCAG 2.2 AA y 90 % de cobertura. Publicar solo con autorización. | `primaxui-release`, `primaxui-code-review`, `primaxui-accessibility` |

Las fases agrupan los hitos de la primera entrega. Los cuatro componentes actuales y la integración Vite conforman su alcance. El motor universal de iconos, los módulos empresariales, las plantillas sectoriales y las ampliaciones a React y Svelte se calendarizan después.

## Variantes de PXButton

Cada plan describe la implementación, las pruebas y el criterio de aceptación. Las dependencias del catálogo siguen vigentes para el cierre formal. En el playground se integran las variantes como una entrega conjunta.

- [DS.009 · Solid](docs/plans/DS.009.md)
- [DS.010 · Outline](docs/plans/DS.010.md)
- [DS.011 · Soft](docs/plans/DS.011.md)
- [DS.012 · Subtle](docs/plans/DS.012.md)
- [DS.013 · Ghost](docs/plans/DS.013.md)
- [DS.014 · Link](docs/plans/DS.014.md)
- [DS.015 · Gradient](docs/plans/DS.015.md)
- [BASIC.006 · PXButton](docs/plans/BASIC.006.md)

### Responsabilidades de las 15 skills

| Revisión | Skills de PrimaxUI | Aplicación |
| --- | --- | --- |
| Plan y dependencias | primaxui-phase-manager, primaxui-architecture, primaxui-memory | Alinear los IDs, registrar la decisión de navegación y mantener el avance en HANDOFF. |
| Contrato visual | primaxui-design-system, primaxui-component, primaxui-icon-engine | Usar tokens y variantes tipadas. Conservar el indicador de carga local y comprobar que el botón funciona sin proveedor de iconos. |
| Interacción | primaxui-headless, primaxui-accessibility, primaxui-enterprise | Revisar semántica nativa, teclado y contraste. Comprobar los botones de paginación con selección global en PXTable. |
| Validación | primaxui-testing, primaxui-security, primaxui-code-review | Probar SSR, estados bloqueados, destinos admitidos y regresiones de formularios. |
| Entrega | primaxui-performance, primaxui-documentation, primaxui-release | Comparar los tamaños comprimidos, publicar ejemplos en la documentación local y verificar el build del consumidor. |

**Decisión de navegación** · Con `href` se usa un enlace nativo. Sin `href` se usa un botón. La variante controla el estilo de ambos.

**Evidencias requeridas** · Ejecutar `pnpm test` y `pnpm test:e2e`, revisar el playground en ambos temas y registrar los resultados. Las pruebas se encuentran en [PXButton.test.ts](packages/ui/tests/PXButton.test.ts) y [playground.test.mjs](apps/playground/tests/playground.test.mjs).

### Verificación local del bloque de botones

El 12 de diciembre se ejecutaron 26 pruebas unitarias y de renderizado, incluidas 14 de PXButton. En Chrome se verificaron cinco recorridos por ancho (375 y 1280 px). Se comprobaron las 49 combinaciones en los dos temas, el contraste de texto en reposo y de los extremos del degradado, el cambio al pasar el puntero en las siete variantes con el color error, y la navegación por fragmento. Los ejemplos ES/EN pasaron la verificación de tipos.

El build comprimido de la biblioteca pasó de 8,00 a 8,38 kB de JavaScript y de 2,07 a 2,45 kB de CSS. El registro de integración remota y la revisión independiente permanecen pendientes.

## Decisiones de CFG.001

| Decisión | Alcance acordado |
| --- | --- |
| Primer consumidor | Confirmado el 12 de diciembre de 2026. Vue con Vite primero y Laravel después. |
| Base del código | Implementación propia para todo el catálogo. Nuxt UI y PrimeVue como referencias funcionales. Ver [ADR-0001](primaxui-planning/decisions/ADR-0001.md). |
| Estructura inicial | Empezar con UI, documentación y playground. Crear adaptadores y motores separados cuando sus contratos y su consumidor estén definidos. |
| Alcance del primer tema | Aplicar tokens semánticos y modos claro y oscuro a los componentes iniciales. Ampliar temas y variantes al validar el uso real. |

## Coordinación y cierre

Reservar cada fase con un responsable, una rama o worktree y sus dependencias. Trabajar en paralelo solo cuando el contrato compartido esté acordado y las tareas no compitan por los mismos archivos. Usar TDD cuando corresponda, con prioridad para el comportamiento de teclado y la validación. Registrar en `PROGRESS.md` y `HANDOFF.md` el commit, los comandos ejecutados, los resultados, los riesgos y el siguiente paso.

Versionar las decisiones, las fuentes de planificación operativas y las 15 skills propias. Las skills globales de Codex, Claude Code y Antigravity se enlazan localmente según la política aprobada. Usar SuperLocalMemory como apoyo cuando su conexión esté verificada. Git conserva el registro de referencia.

## Nuevo inicio en Git

| Fase | Plan de trabajo | Skills propias | Evidencia para el cierre |
| --- | --- | --- | --- |
| CFG.001 | Registrar la decisión del usuario y alinear el catálogo con el ADR. | primaxui-architecture, primaxui-phase-manager | ADR aceptado, plan e índice coherentes y revisión registrada. |
| CFG.002 | Verificar licencias, avisos y disponibilidad de marca. | primaxui-security, primaxui-release | Inventario directo y transitivo, avisos dentro del paquete y revisión de marca. |
| CFG.003 | Registrar referencias funcionales y rastrear cualquier código externo. | primaxui-architecture, primaxui-code-review | Procedencia y versión de cada fuente incorporada. |
| CFG.005 | Preparar un único commit raíz, revisar el árbol y comprobar las referencias de destino. | primaxui-phase-manager, primaxui-memory | Clon verificado, una sola raíz local y remota, y verificación de ramas y etiquetas. |
| CFG.006 | Verificar la instalación congelada y el consumo del paquete empaquetado. | primaxui-testing, primaxui-architecture | Instalación limpia, declaraciones y CSS compilados con Vite. |
| CFG.019 | Ejecutar pruebas y compilación en GitHub Actions. | primaxui-testing, primaxui-release | Ejecución remota satisfactoria asociada al commit. |

El usuario confirmó reiniciar la historia local y la de `origin`, con un único commit inicial en `main` y la retirada de las ramas y etiquetas antiguas. El primer commit debe reunir este plan, `.gitignore`, las reglas del proyecto y la documentación y skills propias seleccionadas de las carpetas actuales. Revisar el árbol que se subirá antes de reemplazar el remoto.

Verificar las referencias reales y su valor vigente en GitHub antes del reemplazo. Publicar la nueva raíz y retirar las ramas y etiquetas antiguas mediante una operación atómica, si el remoto la admite. Verificar después que `main` tenga un solo commit y que no queden ramas o etiquetas antiguas en los ámbitos solicitados. Las copias previas, forks y referencias internas del proveedor pueden conservar objetos antiguos.

**Referencias:** [Plan maestro](primaxui-planning/PRIMAXUI_MASTER_PLAN.md) · [Arquitectura](primaxui-planning/ARCHITECTURE.md) · [Progreso](primaxui-planning/PROGRESS.md) · [Política de skills](primaxui-preparacion/POLITICA_SKILLS.md)
