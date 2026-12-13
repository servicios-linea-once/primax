# Primax Motion · Especificación de producto

12 de diciembre de 2026 · Alcance elegido por el usuario · Diseño técnico para revisión

[Plan maestro y fases](../../../primaxui-planning/PRIMAX_MOTION_MASTER_PLAN.md) · [Base de PrimaxUI](../../../primaxui-planning/decisions/ADR-0001.md)

## Experiencia de referencia

Una persona abre el playground Vue, deja el campo de nombre vacío y pulsa Revisar. El mensaje aparece sin mover el campo ni retirar el foco. Al corregirlo, el diálogo entra con un fundido y una escala breve. Escape puede cerrarlo en cualquier momento. La confirmación añade una fila una sola vez y conserva la selección de la tabla. Con movimiento reducido, el recorrido presenta los mismos estados y anuncios de forma inmediata.

Una diseñadora abre la misma secuencia en Studio, ajusta la curva de entrada, compara móvil y escritorio y guarda un preset local. Un desarrollador importa el proyecto y genera un ejemplo Vue y TypeScript. Ambos deben obtener la misma posición, duración y estado final con el mismo perfil.

## Decisiones de alcance

| Elección aprobada | Consecuencia para el producto |
| --- | --- |
| 30 efectos iniciales y editor profesional | Catálogo con vista previa y variantes editables. El núcleo se valida primero con dos efectos. |
| Cinco paquetes en el monorepo | El motor es utilizable por separado. Studio y los proveedores opcionales se cargan al solicitarlos. |
| Motor híbrido propio | CSS, Vue Transition y TransitionGroup, Web Animations API, física y reloj propios. |
| Studio básico y avanzado | El modo básico expone presets y parámetros. El avanzado permite editar capas, fotogramas clave, Bézier, física, SVG, transformaciones 2D/3D, degradados y scroll. |
| Web y local primero | Después llegan editor embebido, inspector DevTools y escritorio Tauri para Windows, Linux y macOS. |
| Configuración multinivel | Predeterminado smooth. La preferencia de movimiento reducido tiene prioridad. |
| IA opcional | Ollama, proveedores externos y herramientas MCP. El editor manual funciona sin cuenta ni conexión tras disponer de los recursos locales. |
| Desarrollo progresivo | Cada fase tiene ID, dependencias, pruebas y responsables por especialidad. La planificación y la autorización para implementar son decisiones separadas. |

## Límites entre paquetes

| Paquete aprobado | Responsabilidad y dependencias propuestas |
| --- | --- |
| `@primaxui/motion` | Reloj, controladores, normalización, preferencias y motores nativos. El enlace Vue se ofrece como entrada separada dentro del paquete. |
| `@primaxui/motion-presets` | Recetas y perfiles con metadatos por efecto. Usa contratos del motor. Cada receta se puede importar por separado. |
| `@primaxui/ui` | Componentes y semántica de interacción. El adaptador Vue registra el servicio de movimiento en la aplicación. El consumidor que usa solo UI conserva la funcionalidad existente. |
| `@primaxui/motion-adapters` | Puentes de carga diferida a Motion para Vue, GSAP, Anime.js y Lottie. Selección explícita, compatibilidad y licencia revisadas individualmente. |
| `@primaxui/motion-studio` | Editor embebible, historial, importación, previsualización y exportación. Consume los contratos anteriores. Web, CLI y escritorio usan el mismo editor. |

La propuesta de registro automático se limita a aplicaciones que hayan habilitado el servicio. La instalación de UI por sí sola conserva el tamaño del consumidor base como referencia. Se medirá el coste de cada importación. Los proveedores de IA, el host de escritorio y las herramientas de desarrollo pertenecen a sus propios puntos de integración.

## Contrato propuesto para revisión

**MotionSpec v1** es un documento declarativo. El mismo formato alimenta el reproductor, Studio, el generador y las propuestas de IA.

| Elemento | Reglas propuestas |
| --- | --- |
| Identidad | Versión de esquema, ID estable, nombre de receta, objetivo identificado dentro de la escena y disparador. |
| Tiempo | Duración y espera finitas en milisegundos, desplazamiento temporal, curva o resorte y repeticiones acotadas. Una duración cero finaliza en el mismo ciclo. |
| Composición | Pistas con intervalos, fotogramas ordenados, propiedades admitidas, origen, dirección y valores por tamaño. Si dos pistas escriben la misma propiedad al mismo tiempo, se exige elegir la prioridad. |
| Interacción | Entrada, permanencia, salida y cambios de estado. Reproducir, pausar, reanudar, invertir, buscar, finalizar y cancelar. Un resultado terminal por ejecución. |
| Restauración | Guardar el estilo previo por propiedad. Al desmontar, liberar reloj, observadores y recursos. Una ejecución vieja carece de autoridad sobre una apertura posterior. |
| Accesibilidad | Alternativa estática por receta, etiqueta de estado independiente de la animación y posibilidad de completar inmediatamente. |
| Proyecto | Escenas, referencias a presets, capas, metadatos de versión y preferencias de edición. La selección temporal y las credenciales quedan fuera del documento compartido. |

### Perfiles y precedencia

| Perfil | Duración orientativa | Aplicación |
| --- | --- | --- |
| none | 0 ms | Cambios inmediatos |
| minimal | 80–120 ms | Operaciones frecuentes y terminales de venta |
| smooth | 150–250 ms | Valor inicial para interfaces generales |
| expressive | 250–400 ms | Respuestas más visibles y celebraciones breves |
| cinematic | 400–800 ms | Narrativas y presentaciones por elección explícita |
| custom | Validada por propiedad | Presets del usuario |

Resolver primero los valores globales, después el tema, el componente y la instancia. Aplicar a continuación los límites del dispositivo y las preferencias de accesibilidad. El apagado general y la preferencia del sistema prevalecen. Los intervalos son guías para transiciones discretas. Un resorte se detiene por tolerancia o por tiempo máximo.

**Valores iniciales propuestos** para comprobar el flujo en smooth. El botón responde a la pulsación con una variación de escala de 1 a 0,98 durante 90 ms. El mensaje del campo entra en 150 ms. El diálogo pasa de 0,96 a 1 en 200 ms y sale en 150 ms. La nueva fila aparece en 160 ms. Los eventos, el foco, los errores y la selección se actualizan sin esperar al último fotograma. La respuesta de pulsación usa una duración menor para mantener la sensación de contacto.

### Selección del mecanismo

- Usar transiciones CSS para estados simples y keyframes para ciclos conocidos. Vue gestiona presencia y claves de listas.
- Usar WAAPI cuando se requiera acceso al progreso o inversión. La política de movimiento se evalúa antes de elegir el mecanismo.
- Utilizar el reloj compartido para secuencias y física. Con capacidad limitada, preferir el efecto simple o el estado final.
- Renderizar HTML legible en servidor. Conectar observadores y animaciones tras el montaje. Evitar reproducir dos veces al hidratar.

## Studio y distribución

El modo básico permite elegir un componente, modificar un preset y previsualizarlo. El avanzado añade línea de tiempo multicapa, orden por arrastre y teclado, zoom, control de velocidad, reproducción sincronizada, curva Bézier, resorte, deshacer y rehacer. La vista de rendimiento muestra tiempos y pistas activas. El simulador de movimiento reducido limita lo que se reproduce y preserva la receta original.

El proyecto JSON es la referencia para volver a editar. Vue, TypeScript, JavaScript y CSS son destinos de exportación. Cuando un destino no represente una operación, se indicará la pista afectada y se ofrecerá una alternativa explícita. Una importación inválida no reemplaza el proyecto abierto. El guardado local contempla recuperación y límites de espacio. La edición y las ayudas se preparan en español e inglés, en claro y oscuro.

La aplicación web requiere una primera carga para disponer de sus recursos offline. La CLI local y el escritorio trabajan con recursos instalados. El núcleo y el editor manual mantienen el compromiso de gratuidad y ausencia de activación. Un servicio de terceros puede requerir cuenta o generar costes.

## IA, MCP y permisos

El usuario elige proveedor y modelo para crear una escena, modificar una selección, sugerir presets o revisar rendimiento y accesibilidad. El flujo propuesto muestra el contexto, solicita permiso cuando se envían datos fuera del equipo, valida el resultado, presenta una comparación y espera aceptación. La generación de código utiliza el mismo exportador que el editor manual. Una propuesta aceptada es reversible.

El proveedor local funciona con un modelo ya disponible. Si falla, se informa del error y se mantiene el proyecto. MCP local reutiliza el catálogo y las herramientas de validación. Cualquier edición se presenta como propuesta. La conexión remota se habilita por decisión explícita. Las pruebas por cliente cubren Codex, Claude Code y Antigravity. La compatibilidad se declarará con versión y evidencia.

## Criterios de revisión

El primer control comprueba el recorrido completo en los cuatro componentes sin Studio. El segundo contrasta la reproducción de la misma escena en editor y consumidor. El tercero verifica que las funciones básicas sigan disponibles cuando falten las extensiones. Los límites de tamaño, memoria, latencia y compatibilidad por plataforma se fijarán con mediciones y revisión en CFG.023 y MQA.003.

Antes de implementar se revisarán las decisiones técnicas propuestas sobre formato, registro del servicio, valores de tiempo y orden de entregas. La aprobación de este documento no constituye autorización para publicar paquetes ni distribuir aplicaciones.
