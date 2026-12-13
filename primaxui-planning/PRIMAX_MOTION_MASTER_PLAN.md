# Primax Motion · Plan maestro

**12 de diciembre de 2026 · Estrategia B aprobada · Ejecución D · 11 en curso y 75 pendientes**

La primera entrega propuesta permite comprobar si el movimiento mejora una tarea real. El usuario corrige un campo, abre un diálogo, confirma y ve una fila nueva en la tabla. Repetir el flujo con movimiento reducido debe producir exactamente los mismos resultados de datos, teclado y foco.

[Especificación y decisiones de producto](../docs/superpowers/specs/2026-12-12-primax-motion-design.md) · [Plan general de PrimaxUI](PRIMAXUI_MASTER_PLAN.md) · [Seguimiento](PROGRESS.md) · [Asignación de skills](../primaxui-preparacion/PLAN_SKILLS_PROPUESTO.md)

## Alcance y orden de entrega

El índice unificado reúne **614 fases anteriores + 86 nuevas = 700 fases**. Se conservan los 310 componentes inventariados. Las 30 recetas de animación pertenecen al catálogo de efectos. Cada fila de abajo expresa un objetivo de aceptación, sin estimaciones de calendario. Las fichas incluyen el trabajo previsto y las pruebas que deberán superar.

| Entrega propuesta | Fases | Resultado verificable |
| --- | ---: | --- |
| 1. Núcleo Vue | 11 | Validar el flujo de participantes con Fade y Scale, soporte SSR, foco e interrupciones. |
| 2. Biblioteca y editor inicial | 25 | Reproducir efectos desde una biblioteca modular, editar dos objetivos y recuperar el proyecto JSON local. |
| 3. Edición avanzada | 22 | Editar pistas, física, curvas y transformaciones, cubrir los 30 efectos y exportar a Vue, TypeScript, JavaScript y CSS. |
| 4. Studio web y local | 6 | Abrir Studio desde la web o la CLI local y comparar perfiles, rendimiento y movimiento reducido. |
| 5. Distribución Vue y calidad | 5 | Verificar el editor embebido y aprobar la calidad de la distribución web y local. |
| 6. Extensiones opcionales | 13 | Activar cada adaptador, modelo, cliente MCP o inspector por separado y verificar la experiencia manual al desactivarlos. |
| 7. Escritorio | 4 | Validar el mismo proyecto en los tres sistemas de escritorio y preparar candidatos con Tauri. |

**Inicio del piloto** · [MOT.001](phases/mot/mot.001.md) parte de [CFG.001](phases/cfg/cfg.001-alcance-y-adr.md), aún en curso. La decisión de arquitectura de PrimaxUI ya está aceptada. La ejecución local alcanzó [MQA.001](MOTION_VUE_QA.md).

## Cómo leer las dependencias

Las entregas agrupan resultados. Los enlaces de cada ficha y el índice JSON determinan el orden técnico. Se puede avanzar en paralelo en áreas independientes una vez cerradas sus dependencias. La rama de escritorio puede trabajar después del Studio web y de la decisión Tauri. El estado de un proveedor de IA no condiciona el lanzamiento del editor manual.

1. Acordar límites y formato en MOT.001 y MOT.002. Tras ello se separan política de movimiento y controlador. MOT.005 reúne ambos caminos.
2. Integrar el enlace Vue, los perfiles y las dos primeras recetas. MOT.007 los utiliza en la pantalla existente y MQA.001 verifica el paquete mínimo.
3. Tras el registro de presets, distribuir recetas por archivos independientes. La edición de proyectos, la física y el reloj pueden evolucionar en paralelo con el catálogo.
4. Unificar el formato de escena antes de desarrollar importadores, generadores o IA. Las extensiones consumen el formato validado. El proyecto manual funciona sin ellas.

### Dependencias compartidas con PrimaxUI

| Trabajo existente | Responsabilidad de Motion |
| --- | --- |
| DS.031 y HEAD.034 | Consumir la preferencia de movimiento y la primitiva de animación desde MOT.003 y MOT.004. |
| HEAD.004, HEAD.023, HEAD.026 y HEAD.027 | Usar presencia, dirección, observación del tamaño y visibilidad en las recetas. |
| DS.016, ICON.033 e ICOMP.010 | Animar degradados e iconos con los motores comunes. PXAnimatedIcon será un consumidor. |
| PRIME.044 y DATA.008 | Scroll Reveal aporta una receta para PXAnimateOnScroll. PXTimeline es un componente visual de datos y TIM controla la reproducción. |
| TOOLS.001, TOOLS.019 y TOOLS.022 | Añadir comandos, instrumentos y demos a los puntos de entrada comunes. |
| TOOLS.006 y TOOLS.007 | Extender los transportes MCP existentes con operaciones de Motion. |
| TOOLS.013 y FUT.005 | Compartir tokens con Theme Studio. Registrar los resultados de Tauri para la evaluación general de plataformas. |
| CFG.017, CFG.023 y REL.003–REL.009 | Reutilizar navegador, presupuesto y controles de calidad en la entrega general. La publicación requiere autorización separada. |

### Desarrollo paralelo aprobado para la primera entrega

Las 11 fichas de Motion de la primera entrega apuntan directamente a siete fases de la base. Al recorrer el grafo desde MQA.001, la cadena histórica exige **91 fases previas de PrimaxUI** (25 CFG, 32 DS y 34 HEAD). Estos requisitos se mantienen para el cierre general. Parte del código que cubre estos requisitos ya existe y necesita verificación.

| Requisito directo | Evidencia del piloto Vue |
| --- | --- |
| [CFG.001](phases/cfg/cfg.001-alcance-y-adr.md) | Decisión de código propio, alcance Vue y límites del piloto revisados. |
| [CFG.008](phases/cfg/cfg.008-typescript-strict.md) | TypeScript estricto comprueba un ejemplo válido y detecta una configuración incompatible. |
| [CFG.009](phases/cfg/cfg.009-vue-3-y-compilaci-n.md) | Consumidor Vite compila el paquete local y accede a CSS y tipos. |
| [CFG.017](phases/cfg/cfg.017-playwright-y-navegadores.md) | La suite de navegador verifica teclado, tema, densidad y preferencias del sistema. |
| [DS.031](phases/ds/ds.031-reduced-motion.md) | El cambio de preferencia del sistema durante la ejecución lleva al estado final y libera recursos. |
| [HEAD.004](phases/head/head.004-presence.md) | Al cerrar y reabrir rápido un diálogo se conserva la instancia correcta y se restituye el foco. |
| [HEAD.034](phases/head/head.034-animation.md) | La primitiva genérica admite interrupción y desmontaje. El motor la consume sin crear un ciclo de dependencias. |

**Ruta del piloto aprobada.** El [ADR-0002](decisions/ADR-0002.md) separa los requisitos de la prueba Vue del cierre general. Seguir `pilotDeps` para las 18 tareas del [plan de ejecución](../docs/superpowers/plans/2026-12-12-primax-motion-vue.md). Tras validar CFG.001 pueden avanzar CFG.008 y MOT.001 en paralelo. Para el resto de entregas y el cierre formal se conserva `deps`.

## Planes individuales por bloque

### MOT · Motor nativo (7)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MOT.001 · Contrato y límites del monorepo](phases/mot/mot.001.md) | 1 | Delimitar los cinco paquetes, los puntos de entrada opcionales y el contrato MotionSpec v1. |
| [MOT.002 · Esquema y normalización](phases/mot/mot.002.md) | 1 | Definir identidad, objetivo, disparador, fases, tiempos, curvas, alternativa reducida y versión del formato. |
| [MOT.003 · Política de movimiento](phases/mot/mot.003.md) | 1 | Resolver la configuración por instancia, componente, tema y aplicación, con preferencias del sistema y límites de rendimiento. |
| [MOT.004 · Controlador y ciclo de vida](phases/mot/mot.004.md) | 1 | Unificar reproducción, pausa, reanudación, inversión, cancelación, finalización y limpieza por elemento y propiedad. |
| [MOT.005 · CSS y Web Animations API](phases/mot/mot.005.md) | 1 | Elegir transiciones CSS, keyframes o WAAPI por capacidad y tipo de efecto, conservando los estilos del usuario. |
| [MOT.006 · Enlace Vue y renderizado inicial](phases/mot/mot.006.md) | 1 | Conectar Transition y TransitionGroup con presencia, entrada, permanencia y salida. Separar el punto de entrada de Vue. |
| [MOT.007 · Integración de los cuatro componentes](phases/mot/mot.007.md) | 1 | Usar una microinteracción de botón, aparición del mensaje del campo, apertura del diálogo y alta de fila en la tabla del playground. |

### PHY · Física (2)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [PHY.001 · Resorte determinista](phases/phy/phy.001.md) | 3 | Modelar masa, rigidez, amortiguación, velocidad inicial, tolerancia de reposo y límite de tiempo. |
| [PHY.002 · Interrupción y continuidad](phases/phy/phy.002.md) | 3 | Conservar posición y velocidad al cambiar de objetivo y aplicar el estado final si se reduce el movimiento. |

### TIM · Línea de tiempo (3)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [TIM.001 · Pistas y fotogramas clave](phases/tim/tim.001.md) | 3 | Ordenar clips por pista, posición y duración. Definir solapamiento y muestreo de curvas Bézier. |
| [TIM.002 · Reloj y sincronización](phases/tim/tim.002.md) | 3 | Coordinar secuencias, paralelismo, desfases, ciclos, búsqueda, inversión y cambio de velocidad. |
| [TIM.003 · Timeline con física](phases/tim/tim.003.md) | 3 | Integrar resortes en pistas con duración acotada y puntos de sincronización repetibles. |

### ANI · Efectos (30)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [ANI.001 · Fade](phases/ani/ani.001.md) | 1 | Interpolar opacidad para mensajes de error y confirmación. |
| [ANI.002 · Slide](phases/ani/ani.002.md) | 2 | Desplazar paneles desde inicio, final, arriba o abajo. |
| [ANI.003 · Scale](phases/ani/ani.003.md) | 1 | Variar escala alrededor del centro del diálogo sin desplazar el foco. |
| [ANI.004 · Zoom](phases/ani/ani.004.md) | 2 | Ampliar el detalle de una imagen hacia el origen de interacción. |
| [ANI.005 · Bounce](phases/ani/ani.005.md) | 2 | Aplicar un rebote acotado al recibir una notificación. |
| [ANI.006 · Spring](phases/ani/ani.006.md) | 3 | Ofrecer una receta de resorte que usa el simulador compartido. |
| [ANI.007 · Ripple](phases/ani/ani.007.md) | 2 | Generar una onda recortada al botón desde el puntero o el centro al usar teclado. |
| [ANI.008 · Pulse](phases/ani/ani.008.md) | 2 | Indicar actividad con pulsos acotados de opacidad. |
| [ANI.009 · Shake](phases/ani/ani.009.md) | 2 | Acompañar un error de validación con una oscilación breve. |
| [ANI.010 · Flip](phases/ani/ani.010.md) | 2 | Alternar las caras de una tarjeta con rotación 3D. |
| [ANI.011 · Rotate](phases/ani/ani.011.md) | 2 | Girar el indicador de una sección expandible. |
| [ANI.012 · Blur](phases/ani/ani.012.md) | 2 | Introducir un desenfoque breve en fondos de transición. |
| [ANI.013 · Shimmer](phases/ani/ani.013.md) | 2 | Desplazar un brillo sobre un esqueleto de carga. |
| [ANI.014 · Stagger](phases/ani/ani.014.md) | 3 | Escalonar la aparición de elementos conservando su orden semántico. |
| [ANI.015 · Collapse](phases/ani/ani.015.md) | 2 | Expandir contenido de altura variable y recuperar el tamaño natural. |
| [ANI.016 · Morph](phases/ani/ani.016.md) | 2 | Interpolar formas SVG locales compatibles. |
| [ANI.017 · Parallax](phases/ani/ani.017.md) | 2 | Vincular capas decorativas al desplazamiento con distancia limitada. |
| [ANI.018 · Scroll Reveal](phases/ani/ani.018.md) | 2 | Revelar un elemento al entrar en la zona visible con repetición opcional. |
| [ANI.019 · Count Up](phases/ani/ani.019.md) | 2 | Interpolar un KPI conservando el formato de moneda, signo y decimales. |
| [ANI.020 · Gradient Motion](phases/ani/ani.020.md) | 3 | Animar la posición y las paradas del motor de degradados existente. |
| [ANI.021 · Border Beam](phases/ani/ani.021.md) | 2 | Mover un acento por el borde respetando el radio del componente. |
| [ANI.022 · Magnetic](phases/ani/ani.022.md) | 2 | Atraer el contenido de un botón hacia un puntero fino con retorno al centro. |
| [ANI.023 · Tilt 3D](phases/ani/ani.023.md) | 2 | Inclinar tarjetas según posición del puntero y límites por eje. |
| [ANI.024 · Confetti](phases/ani/ani.024.md) | 2 | Celebrar una confirmación con partículas locales y una duración máxima. |
| [ANI.025 · Page Transition](phases/ani/ani.025.md) | 3 | Coordinar salida y entrada de vistas durante la navegación. |
| [ANI.026 · Layout Transition](phases/ani/ani.026.md) | 3 | Interpolar la posición de elementos con clave tras un cambio de distribución. |
| [ANI.027 · Animated Icons](phases/ani/ani.027.md) | 3 | Ofrecer recetas de giro, trazo y cambio de estado para alias del motor de iconos. |
| [ANI.028 · Typewriter](phases/ani/ani.028.md) | 2 | Revelar texto progresivamente por grafema y permitir completar al instante. |
| [ANI.029 · Skeleton Wave](phases/ani/ani.029.md) | 3 | Coordinar una onda entre varios marcadores usando la receta Shimmer. |
| [ANI.030 · Shared Element](phases/ani/ani.030.md) | 3 | Vincular por ID un elemento de origen con su destino entre vistas. |

### PRE · Perfiles y presets (4)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [PRE.001 · Seis perfiles de movimiento](phases/pre/pre.001.md) | 1 | Definir none, minimal, smooth, expressive, cinematic y custom con tiempos, curvas y distancias por contexto. |
| [PRE.002 · Registro de presets y carga selectiva](phases/pre/pre.002.md) | 2 | Separar metadatos, fábrica y demo de cada receta. Exponer importaciones individuales y preservar presets de usuario. |
| [PRE.003 · Temas y respuesta al dispositivo](phases/pre/pre.003.md) | 3 | Heredar perfiles y reducir distancias, partículas y paralelismo según ancho, puntero, dirección y presupuesto. |
| [PRE.004 · Galería y playground](phases/pre/pre.004.md) | 4 | Mostrar las 30 recetas con controles de velocidad, pausa, reinicio, comparación de perfiles y textos ES/EN. |

### MAD · Adaptadores opcionales (5)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MAD.001 · Contrato de adaptación](phases/mad/mad.001.md) | 6 | Definir detección de capacidades, carga diferida, versiones compatibles, licencia y retorno al motor nativo. |
| [MAD.002 · Motion para Vue](phases/mad/mad.002.md) | 6 | Traducir entrada y salida de Vue después de aprobar versión y licencia del proveedor. |
| [MAD.003 · GSAP](phases/mad/mad.003.md) | 6 | Adaptar una secuencia a pistas y controles compatibles tras aprobar la dependencia. |
| [MAD.004 · Anime.js](phases/mad/mad.004.md) | 6 | Mapear tiempos y curvas compatibles a la secuencia del proveedor aprobado. |
| [MAD.005 · Lottie](phases/mad/mad.005.md) | 6 | Reproducir una composición local admitida, con fotograma estático de respaldo y límites de peso. |

### MST · Motion Studio (11)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MST.001 · Documento de proyecto](phases/mst/mst.001.md) | 2 | Separar escena, capas, objetivos, estados, ajustes de vista y versión del documento de la sesión de reproducción. |
| [MST.002 · Lienzo y reproductor inicial](phases/mst/mst.002.md) | 2 | Cargar una escena de botón y diálogo y editar duración, distancia y curva en vista previa inmediata. |
| [MST.003 · Persistencia local y recuperación](phases/mst/mst.003.md) | 2 | Guardar proyectos y presets localmente con versiones, recuperación y aviso de cambios pendientes. |
| [MST.004 · Historial y edición accesible](phases/mst/mst.004.md) | 3 | Mover y ordenar capas por arrastre o teclado, con deshacer, rehacer y agrupación de operaciones. |
| [MST.005 · Timeline multicapa](phases/mst/mst.005.md) | 3 | Editar pistas, entrada, permanencia, salida, zoom temporal, marcadores y velocidad de reproducción. |
| [MST.006 · Curvas y física visual](phases/mst/mst.006.md) | 3 | Editar Bézier con puntos y campos numéricos, masa, rigidez y amortiguación con gráfica de respuesta. |
| [MST.007 · Transformaciones y efectos](phases/mst/mst.007.md) | 3 | Editar transformaciones 2D y 3D, trazados SVG, degradados y orden de composición en una misma escena. |
| [MST.008 · Vista adaptable y scroll](phases/mst/mst.008.md) | 3 | Simular escritorio, tableta y móvil, desplazamiento, preferencia reducida, tema y RTL. |
| [MST.009 · Modos básico y avanzado](phases/mst/mst.009.md) | 4 | Integrar galería, presets propios, parámetros rápidos y edición avanzada, con interfaz ES/EN y temas claro y oscuro. |
| [MST.010 · Studio web offline](phases/mst/mst.010.md) | 4 | Preparar la aplicación web con recursos locales y arranque sin red tras la primera carga completa. |
| [MST.011 · Editor embebido en Vue](phases/mst/mst.011.md) | 5 | Empaquetar el editor como componente aislado con entrada de proyecto y eventos de cambio, guardado y error. |

### MEX · Intercambio y generación (4)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MEX.001 · Importación y exportación JSON](phases/mex/mex.001.md) | 2 | Definir formato versionado, límites, validación previa, migración y persistencia de referencias. |
| [MEX.002 · Generación Vue y TypeScript](phases/mex/mex.002.md) | 3 | Producir ejemplo Vue 3 y configuración TypeScript reproducibles con las importaciones mínimas. |
| [MEX.003 · Exportación CSS](phases/mex/mex.003.md) | 3 | Generar keyframes y reglas de movimiento reducido cuando la escena sea representable en CSS. |
| [MEX.004 · Exportación JavaScript](phases/mex/mex.004.md) | 3 | Emitir reproducción JavaScript con gestión de cancelación, limpieza e indicación de dependencias. |

### MCLI · Herramientas locales (2)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MCLI.001 · Studio local desde CLI](phases/mcli/mcli.001.md) | 4 | Integrar el arranque local del mismo Studio, directorio de proyecto, puerto, parada y recuperación. |
| [MCLI.002 · Validación y exportación por lotes](phases/mcli/mcli.002.md) | 5 | Validar proyectos y generar archivos con diagnósticos estables para automatización. |

### MDT · Inspector (2)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MDT.001 · Medición en Studio](phases/mdt/mdt.001.md) | 4 | Contabilizar tiempos, pistas, fotogramas tardíos y cancelaciones con instrumentación local activable. |
| [MDT.002 · DevTools para aplicaciones Vue](phases/mdt/mdt.002.md) | 5 | Conectar el inspector de desarrollo a un consumidor para observar, pausar y repetir una animación. |

### MAI · Asistencia opcional (4)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MAI.001 · Propuestas editables y consentimiento](phases/mai/mai.001.md) | 6 | Separar solicitud, respuesta estructurada, validación, comparación, aceptación y deshacer. Permitir desactivar IA. |
| [MAI.002 · Proveedor local Ollama](phases/mai/mai.002.md) | 6 | Permitir seleccionar un modelo local y proponer escenas a partir de instrucciones de texto. |
| [MAI.003 · Proveedores externos opcionales](phases/mai/mai.003.md) | 6 | Seleccionar proveedor y modelo, mostrar datos enviados y coste disponible, solicitar permiso y limitar contexto. |
| [MAI.004 · Generar, ajustar y recomendar](phases/mai/mai.004.md) | 6 | Aplicar propuestas validadas para crear o ajustar animaciones, sugerir presets y explicar rendimiento y accesibilidad. |

### MMCP · Integración MCP (3)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MMCP.001 · Herramientas MCP locales](phases/mmcp/mmcp.001.md) | 6 | Exponer catálogo, validación y propuestas de cambio sobre una copia explícita del proyecto. |
| [MMCP.002 · Compatibilidad de clientes](phases/mmcp/mmcp.002.md) | 6 | Documentar y probar el mismo flujo en Codex, Claude Code y Antigravity según las capacidades de cada cliente. |
| [MMCP.003 · Conexión remota voluntaria](phases/mmcp/mmcp.003.md) | 6 | Reutilizar el transporte remoto existente y delimitar los proyectos y operaciones compartibles. |

### MDESK · Escritorio (3)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MDESK.001 · Viabilidad de Tauri](phases/mdesk/mdesk.001.md) | 7 | Documentar el alcance de Tauri para Studio, permisos mínimos de archivos, compatibilidad y costes de mantenimiento. |
| [MDESK.002 · Aplicación de escritorio](phases/mdesk/mdesk.002.md) | 7 | Alojar el mismo Studio y conectar apertura, guardado y recuperación de proyectos en el escritorio. |
| [MDESK.003 · Validación por plataforma](phases/mdesk/mdesk.003.md) | 7 | Preparar paquetes candidatos y pruebas de compatibilidad independientes por sistema operativo. |

### MQA · Verificación y entrega (6)

| Plan | Entrega | Resultado |
| --- | ---: | --- |
| [MQA.001 · Aceptación del núcleo Vue](phases/mqa/mqa.001.md) | 1 | Verificar SSR, hidratación, foco, interrupción, movimiento reducido, tipos y consumo desde paquete local. |
| [MQA.002 · Matriz del catálogo](phases/mqa/mqa.002.md) | 4 | Ejecutar pruebas parametrizadas de las 30 recetas por perfil, con cancelación, teclado y alternativa accesible. |
| [MQA.003 · Rendimiento y aislamiento](phases/mqa/mqa.003.md) | 5 | Medir tamaño comprimido, latencia, memoria y coste de fotogramas en UI sola, núcleo, catálogo y editor. |
| [MQA.004 · Entrega web y local](phases/mqa/mqa.004.md) | 5 | Verificar instalación limpia, accesibilidad, temas, idiomas, documentación, avisos, compatibilidad y recuperación offline. |
| [MQA.005 · Integraciones opcionales](phases/mqa/mqa.005.md) | 6 | Validar cada extensión por separado y el caso de todas las extensiones desactivadas. |
| [MQA.006 · Candidato de escritorio](phases/mqa/mqa.006.md) | 7 | Comparar el candidato por plataforma con el formato web, preparar avisos, retorno a versión anterior y registro de revisión. |

## Verificación y control de cambios

- **Preparación.** Leer la ficha, confirmar la decisión del usuario y revisar las dependencias en PROGRESS. Reservar responsable, rama o worktree y archivos compartidos. Las tres skills por ficha corresponden a su área de trabajo. Las reglas transversales de revisión y memoria siguen vigentes.
- **Diseño y pruebas.** Con Superpowers, revisar primero el diseño de la entrega y redactar el plan ejecutable antes de programar. Cada tarea deberá identificar cambios, interfaces, prueba inicial fallida, verificación posterior y commit. El plan maestro y las fichas actuales son documentos de alcance y aceptación.
- **Base de comparación.** Repetir la compilación y las pruebas de PrimaxUI antes del primer cambio. La última referencia local registró 26 pruebas de Vitest y 12 comprobaciones de Chrome a 375 y 1280 px. Incluir 768 px en Studio. Medir el coste incremental en un consumidor limpio y registrar hardware, navegador, configuración y versión.
- **Criterio de salida.** Verificar reanudación, inversión, cancelación, pérdida de foco, cambio de preferencias, desmontaje y compatibilidad SSR donde apliquen. Contrastar los resultados de los perfiles con el estado final sin movimiento. Adjuntar revisión independiente, evidencia reproducible y documentación ES/EN.
- **Recuperación.** Ante una regresión, aislar la fase, volver al último contrato compatible, repetir la prueba del consumidor y registrar el incidente. Conservar proyectos del usuario y ofrecer recuperación antes de una migración de formato.
- **Seguimiento.** Actualizar PROGRESS y HANDOFF con commit y resultados. La matriz de asignación para Motion está en las fichas y en PLAN_SKILLS_PROPUESTO.md. El instalador actual utiliza reglas genéricas para los nuevos prefijos. Hasta que se ajuste en una fase autorizada, prevalece la asignación explícita de cada ficha.

## Límites de esta aprobación

El usuario autorizó el plan maestro y la planificación paralela de la primera entrega. Las rutas, los contratos técnicos, los valores de tiempo y las entregas son propuestas revisables. La opción D autoriza implementar y probar el piloto con paquetes privados y dependencias existentes. La revisión de licencias y la autorización de distribución se registran por separado.
