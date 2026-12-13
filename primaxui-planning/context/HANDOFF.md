# Handoff

## CFG · Reintento de pendientes

Chrome volvió a pasar las 26 comprobaciones y los cuatro controles de exportaciones. Edge no inició la sesión de Playwright. Se incorporó la selección de motor y un escaneo de las referencias Git locales. El ensayo con un token ficticio retirado confirmó la detección histórica. Siguen bloqueados DNS de npm y GitHub, la escritura Git y el daemon de memoria. [Pasos y comandos de cierre](../CFG_PASOS_PENDIENTES.md)


## CFG.001–CFG.025 · Verificación del bloque

Las 25 fases tienen trabajo registrado. Se aprobaron las 86 pruebas unitarias, tipos, compilación, 26 pruebas de Chrome y cuatro verificaciones de exportaciones. Los ensayos de CI, las integraciones que necesitan herramientas ausentes, la auditoría externa y Git siguen abiertos. [Evidencias de configuración](../CFG_VERIFICACION.md)


## CFG.014 · Namespace PX y exportaciones

Los cuatro componentes tienen nombres Vue explícitos. Los límites ESM, tipos, CSS y subrutas privadas de los tres paquetes se verifican desde el playground y desde el consumidor de tarballs. Sigue pendiente la ejecución remota de CI y el registro en Git.


## CFG.013 · Tailwind Variants

El mapa de clases de PXButton usa las uniones públicas como comprobación de TypeScript. Se probaron 147 combinaciones y el borde de tema en outline. Los controles negativos detectaron una variante ausente y una variante ajena. Continúan pendientes CFG.012, CI y Git.


## CFG.012 · Tailwind CSS 4

Se verificó mediante compilaciones de control que las utilidades se detectan solo en components. El CSS distribuido conserva los estilos del sitio consumidor y pesa 8 931 bytes antes de compresión. La verificación en Chrome quedó en la suite. El cierre sigue pendiente de CFG.011, CI y Git.


## CFG.011 · Nuxt y SSR

Se verificó SSR en Node con los cuatro componentes y con el tarball de UI en Vite. El campo hidrata sin advertencias y sigue aceptando edición. La receta Nuxt 4 incluye CSS global y Motion opcional del lado cliente. La ejecución con Nuxt y Nitro continúa pendiente por la resolución DNS del registro npm. Git impidió crear la rama.


## CFG.010 · Adaptador Vite

El build usa una base relativa. La suite confirmó el CSS y la carga diferida de Motion desde /demos/primax/ y cubrió la raíz. Pasaron 25 pruebas de Chrome, la compilación del consumidor desde el tarball de UI y las transformaciones de desarrollo. CI y Git siguen pendientes.


## CFG.009 · Vue 3 y compilación

El consumidor mínimo compila y carga solo UI desde el tarball y emite el CSS público. Se comprobó en Chrome con teclado y foco. El control negativo de la ruta CSS fue rechazado por Vite. La prueba mínima se incluyó en CI y todavía falta su ejecución remota y el registro en Git.


## CFG.008 · Contratos TypeScript

Se verificó TypeScript estricto desde las declaraciones de UI, Motion y Presets. Pasaron vue-tsc, la compilación y 24 pruebas de Chrome. El consumidor de tarballs también pasó tipos. Se verificaron cuatro errores esperados y la detección de strictNullChecks desactivado. Git impidió reservar la rama.


## CFG.007 · Turborepo y caché

Se preparó turbo.json y se contrastaron sus tareas con los manifiestos del workspace. La configuración deja la caché para compilación y conserva la ejecución de las pruebas. Los scripts de pnpm siguen vigentes. El registro npm no respondió por DNS y no se ejecutó Turbo.


## CFG.006 · Workspace pnpm

Se verificaron los cinco proyectos. pnpm aceptó el lockfile y rechazó un desajuste intencional en una copia. Pasaron tipos, 80 pruebas unitarias y 24 en Chrome con las dependencias instaladas. El registro npm sigue inaccesible por DNS. La matriz de CI y Git siguen pendientes.


## CFG.005 · Reinicio Git

El bundle 4f415d5 se clonó y se verificó su único commit raíz. El ensayo de referencias local pasó en un repositorio desechable. El repositorio real conserva 0080eac y origin no respondió. En Windows también pasó el consumo de los tres tarballs con comprobación de tipos y Vite.


## CFG.004 · Entorno multiplataforma

Se configuró Node 24 para Ubuntu, Windows y macOS en CI. Windows local pasó las 80 pruebas unitarias y 24 de Chrome. Pendientes resultados de la matriz, CFG.003 y Git. El repositorio principal está en solo lectura y la resolución de origin falla en este entorno.


## CFG.003 · Procedencia

Se documentaron las referencias funcionales, se comprobó que Nuxt UI y PrimeVue no figuran como dependencias y pasaron 80 pruebas unitarias y 24 en Chrome. Quedan abiertos la revisión histórica de DataTable, CFG.002 y el registro en Git. [Evidencias](../UPSTREAM_REFERENCES.md)

## 12 de diciembre · CFG.002 · Licencias y marca

Se documentó la decisión MIT, se inventariaron 232 paquetes del lockfile y se verificó el contenido de los tres tarballs. Los dos avisos de UI coinciden con los textos instalados. Se verificó el LICENSE MIT con el titular confirmado en los tres tarballs. Pendientes marca, npm, evidencia completa y registro en Git. [Inventario y resultados](../DEPENDENCY_INVENTORY.md)


## 12 de diciembre · CFG.001 · Arquitectura y alcance

ADR-0001, ARCHITECTURE.md y el plan general reflejan el primer consumidor Vue con Vite. Los cuatro componentes, tipos y CSS se comprobaron con la compilación, 80 pruebas unitarias, 24 de Chrome y un control negativo de exports. El repositorio rechazó crear la rama de fase. La verificación se conserva en la [ficha CFG.001](../phases/cfg/cfg.001-alcance-y-adr.md) y el cierre formal queda pendiente.


**Opción B aprobada** · [Piloto Vue y Motion en paralelo](../../docs/superpowers/plans/2026-12-12-primax-motion-vue.md). Siete requisitos de base y once fases de Motion. Opción D autorizada. Piloto implementado localmente, en verificación MQA.001. Las 700 fases conservan sus dependencias de cierre general.

## 12 de diciembre · Primax Motion · Plan para revisión

Se acordaron catálogo de 30 animaciones, cinco paquetes, motor híbrido, Studio profesional, distribución web y local primero, perfil smooth, IA opcional y 14 bloques dentro del monorepo. El [plan maestro](../PRIMAX_MOTION_MASTER_PLAN.md) propone siete entregas y 86 fichas individuales. Las primeras 11 están en verificación. La especificación está en docs/superpowers/specs/2026-12-12-primax-motion-design.md desde la raíz.

La revisión independiente confirmó tres correcciones. Pasaron 80 pruebas unitarias, 24 en Chrome y las 24 de nuevo en un consumidor separado. Faltan la instalación completa del monorepo con acceso a npm y el registro en Git. Ver [evidencias](../MOTION_VUE_QA.md). La copia Git 222b52a se creó antes de esta ampliación y no contiene estos documentos.

## Prioridades del 12 de diciembre · CFG.001, CFG.002, CFG.003, CFG.005, CFG.006 y CFG.019

El usuario aprobó el desarrollo propio del catálogo completo y el uso de Nuxt UI y PrimeVue como referencias funcionales. El ADR-0001 y CFG.025 recogen la decisión. Las fuentes de las 15 skills y el plan maestro se incluyen en la base de arranque.

Se comprobaron los manifiestos directos y se empaquetaron los avisos de Tailwind CSS y Tailwind Variants. npm instaló el tarball en un consumidor de prueba con sus propias dependencias locales de UI. Se reutilizaron Vue, TypeScript y Vite del playground. La verificación de tipos, el build, 26 pruebas de Vitest y 12 comprobaciones de Chrome pasaron. La primera ejecución de CI debe comprobar el lockfile desde un clon limpio.

La carpeta Git del proyecto denegó crear index.lock. No se pudo consultar origin ni el registro npm por DNS. El commit de arranque se prepara en una copia independiente. Antes de promoverlo, comprobar las referencias vigentes y revisar cambios concurrentes. Mantener las fases abiertas hasta verificar sus criterios de cierre.

## 12 de diciembre · DS.009 a DS.015 y BASIC.006

El usuario eligió enlace nativo cuando existe href y botón para las acciones. Se añadieron siete colores y cinco variantes a las dos existentes. Hay ocho planes individuales en docs/plans, matriz de responsabilidades en PLAN_DESARROLLO.md y documentación de PXButton en español e inglés.

Validación local con Playwright Core y Chrome. Pasaron 26 pruebas de Vitest y los cinco recorridos en dos anchos. Los dos ejemplos pasaron vue-tsc. Contacto con el registro npm, CI remota, revisión independiente y commit pendientes. La variante gradient es lineal estática. DS.016 cubre el motor configurable. Para BASIC.006 quedan pendientes la integración del motor de iconos y los slots de inicio y fin.
12 de diciembre de 2026 · Codex · CFG.001 abierta. Vue con Vite confirmado. Laravel después.

Monorepo con packages/ui y apps/playground. PXButton y PXInput en validación. pnpm install --offline --ignore-scripts, pnpm test (5/5) y pnpm build correctos. Pendientes la validación en navegador, el consumo del tarball en un proyecto limpio y la CI. GitHub inaccesible por DNS y .git de solo lectura. Sin commit nuevo.
## Actualización del 12 de diciembre · DATA.007 y PRIME.034

PXTable ordena y pagina datos locales. El usuario eligió seleccionar todas las filas de todas las páginas desde el encabezado. La selección por ID se conserva al ordenar. La demo permite añadir siete participantes y simular carga y error.

Se corrigieron la desincronización de casillas al rechazar cambios desde el padre y el cierre con Escape antes de reabrir PXDialog. pnpm test pasó 15/15 pruebas, incluida hidratación de la tabla. pnpm build compiló biblioteca y playground. vue-tsc validó los cuatro ejemplos de documentación ES/EN.

Prueba puntual con Playwright y Chrome sobre el build a 375 y 1280 px. Se verificaron selección global, paginación, orden con Enter, Escape y retorno de foco durante seis ciclos por tamaño, confirmación, cambio de tema, estados de tabla y selección en RTL. Pendientes automatización persistente en CI, revisión independiente y reconciliar la dependencia ICON.035 antes del cierre formal.

## 12 de diciembre · Playwright, CI y diseño

Se automatizó el flujo de navegador en apps/playground/tests/playground.test.mjs. GitHub Actions se configuró para push, pull request y ejecución manual. El playground incorpora densidad compacta y los cuatro componentes exponen ajustes CSS. La suite comprueba 24 pares de contraste por tema.

pnpm test pasó 15 pruebas y pnpm test:e2e compiló los dos paquetes y pasó en Chrome a 375 y 1280 px. Se utilizó la copia local de playwright-core 1.60.0, declarada como dependencia de desarrollo del playground. La actualización del lockfile fue manual. Se comprobaron los manifiestos y la sintaxis YAML. La red impidió verificar la instalación congelada en limpio y ejecutar GitHub Actions. La prueba adicional de Edge se interrumpió al iniciar el navegador. Pendientes revisión independiente y commit.

