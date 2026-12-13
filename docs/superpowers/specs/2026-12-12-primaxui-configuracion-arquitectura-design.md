# PrimaxUI · Configuración y arquitectura

12 de diciembre de 2026 · Diseño para revisión

## Decisiones confirmadas

- PrimaxUI desarrolla el catálogo con código propio. Nuxt UI y PrimeVue sirven de referencias funcionales. [ADR-0001](../../../primaxui-planning/decisions/ADR-0001.md)
- El primer consumidor es Vue 3 con Vite. Laravel se aborda en una entrega posterior.
- MIT se aplicará a todo el código propio que se publique, incluidos UI, Motion, presets, Studio y los adaptadores propios. Las dependencias y recursos de terceros conservan su licencia y avisos. La opción A define la política de publicación futura.
- El piloto de Motion sigue el recorrido documentado en [ADR-0002](../../../primaxui-planning/decisions/ADR-0002.md). Su validación local es evidencia para la arquitectura del piloto.

## Diseño propuesto

### CFG.001 · Arquitectura y alcance

Consolidar el alcance en ADR-0001 y el mapa de paquetes en ARCHITECTURE.md. La primera pantalla cubre PXButton, PXInput, PXDialog y PXTable. El contrato inicial incluye componentes ESM, tipos y CSS estático. Preservar el enlace nativo en PXButton con href y la selección de todas las filas de PXTable entre páginas. Vue es el consumidor inicial de la interfaz. Vite compila el playground.

UI funciona de forma independiente. El playground habilita Motion mediante su adaptador Vue opcional. Studio y los futuros adaptadores quedan fuera de la primera entrega. El motor de Motion se importa sin Vue, y la entrada Vue se habilita de forma explícita. Las pruebas de referencia cubren tanto UI sola como el piloto animado. Las tareas de monorepo limpio y publicación conservan sus fases propias.

### CFG.002 · Licencia y marca

Registrar la decisión MIT en LICENSE_POLICY.md. Preparar el archivo de licencia y los metadatos de los paquetes a partir de los datos de titularidad verificados. Usar el lockfile y los manifiestos para actualizar DEPENDENCY_INVENTORY.md y contrastar los avisos de los paquetes. Clasificar cada entrada como distribuida, provista por el consumidor o usada en desarrollo. Cuando aplique, adjuntar evidencia de licencia, versión y aviso de terceros. Registrar por separado la situación de la marca y la disponibilidad del nombre npm. La autorización de publicación se trata en su fase.

### CFG.003 · Procedencia

Añadir al inventario las referencias funcionales utilizadas, con URL, etiqueta o commit, fecha, criterio observado y forma de uso. Para un aporte externo aprobado, añadir archivo, licencia, titularidad, avisos y modificaciones. Los equivalentes propios se documentan por comportamiento. Las decisiones posteriores de dependencias se mantienen trazables al ADR y al lockfile.

## Plan del primer bloque

| Orden | Fase | Entregables | Verificación de cierre | Skills |
| --- | --- | --- | --- | --- |
| 1 | CFG.001 | ADR de alcance, mapa de dependencias y lista de exports | Comparar manifiestos con ADR. Compilar UI y el playground. Verificar tipos, CSS y los flujos de teclado y selección. | primaxui-architecture, primaxui-phase-manager, primaxui-testing |
| 2 | CFG.002 | Política MIT, inventario, avisos, evidencia de transitivas y registro de marca | Conciliar versiones y paquetes distribuidos con el lockfile y los tarballs. Revisar las licencias y avisos requeridos. Registrar hallazgos sin evidencia suficiente. | primaxui-security, primaxui-release, primaxui-documentation |
| 3 | CFG.003 | Inventario de referencias y procedencia | Verificar las referencias contra sus versiones. Comprobar que una entrada de código adoptado sin licencia ni origen queda marcada como incompleta. | primaxui-architecture, primaxui-security, primaxui-code-review |

La secuencia del índice es CFG.001 → CFG.002 → CFG.003. Para validar el código existente, usar los scripts de compilación, tipos y pruebas que declara package.json. Registrar cada resultado y cualquier bloqueo en PROGRESS.md y HANDOFF.md.

## Decisiones y evidencias por verificar

La instalación congelada completa del monorepo y el registro en Git siguen pendientes en el seguimiento del piloto. Verificar también la titularidad antes de preparar el archivo LICENSE y distinguir la disponibilidad de un nombre de la revisión de marca. [Progreso](../../../primaxui-planning/PROGRESS.md)
