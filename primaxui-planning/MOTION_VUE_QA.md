# Primax Motion · Verificación del piloto Vue

12 de diciembre de 2026 · MQA.001 en curso. [Plan de las 18 tareas](../docs/superpowers/plans/2026-12-12-primax-motion-vue.md) · [Demostración local](../docs/previews/PrimaxMotion.html)

## Reproducción

En el navegador abre el HTML descargado. Prueba Revisar sin nombre y después con nombre. Cierra con Escape, vuelve a abrir y confirma. Activa la reducción de movimiento del sistema para comparar. En el playground de Vite usa la raíz para UI sola, `/?motion=smooth` para ver efectos y `/?motion=none` para el servicio con duración cero.

**English** · Open the downloaded HTML in Chrome. Submit an empty name, then enter a name and press Revisar. Press Escape to dismiss, reopen and choose Agregar. Keyboard focus returns immediately. Reduced motion takes precedence. The Vue plugin is optional and loaded only for the two motion query modes.

## Evidencias por grupo

| Fases | Resultado local |
| --- | --- |
| CFG.001, CFG.008, CFG.009, CFG.017 | Contrato de los cuatro componentes revisado. Base de 26 pruebas unitarias y 12 en Chrome. TypeScript rechazó una duración de texto con TS2322. El consumidor Vite compiló desde paquetes locales. |
| DS.031, HEAD.004, HEAD.034 | Observador con limpieza, reapertura con invalidación del cierre anterior y cancelación por propiedad. Una prueba adicional detectó demora del foco. Ahora se cierra el diálogo nativo de inmediato y la salida visual queda inerte. |
| MOT.001–MOT.003 | Manifiestos ESM privados, Vue separado del núcleo, normalización v1 y reglas de precedencia. Controles negativos de dependencia y tiempo inválido. |
| MOT.004–MOT.006 | Pausa, inversión, búsqueda, cancelación, CSS y WAAPI, SSR sin DOM, hidratación y preferencia reducida en caliente. Una ejecución activa por elemento. CSS limitado a opacidad, escala y transformación. |
| PRE.001, ANI.001, ANI.003 | Seis perfiles, Fade y Scale. Se usó escala inicial 0,98 también en el diálogo para compartir la receta del piloto. |
| MOT.007, MQA.001 | PXButton 90 ms, PXInput 150 ms, PXDialog 200/150 ms, PXTable 160 ms en smooth. Pruebas de alta única, foco, teclado, selección y movimiento reducido en 375 y 1280 px. |

## Entorno y resultados

Windows, Node 25.8.1, pnpm 12.15.0, Vite 7.3.8 y Chrome 159.0.8154.58. Se utilizó la instalación local existente. Comandos en PowerShell para este entorno:

```powershell
$env:pnpm_config_verify_deps_before_run='false'
$env:PX_BROWSER_CHANNEL='chrome'
pnpm test
pnpm typecheck
pnpm test:e2e
```

Pasaron 36 pruebas de UI, 28 de Motion y 16 de perfiles y recetas. Compilación, tipos y 24 pruebas de Chrome correctas. El HTML autónomo actualizado también pasó el alta con y sin movimiento reducido a 375 px.

## Revisión independiente y regresiones

Los tres defectos se reprodujeron primero con pruebas fallidas. La segunda revisión independiente confirmó las correcciones.

- La aplicación y el sistema guardan preferencias independientes. Basta con que uno de ellos solicite reducir el movimiento. Se comprobó el cambio en caliente y el retorno a la animación cuando ambos lo permiten.
- Al invertir una animación con 20 ms de retraso tras 30 ms de recorrido, CSS vuelve al origen de la línea de tiempo en 50 ms. La prueba comprobó los límites a los 49 y 50 ms. En Chrome se verificó aparte que WAAPI invertida desde 50 ms termina en tiempo cero con velocidad −1.
- La confirmación conserva el nombre durante la salida visual. La prueba pausa la salida y comprueba el texto y el foco. Otra prueba desactiva WAAPI y comprueba Escape, reapertura, ancho y limpieza de estilos a 320 px.

## Instalación y rendimiento

Un consumidor vacío instaló los tres paquetes locales con pnpm, lockfile propio congelado, almacén temporal, copia de paquetes y dependencias de pares suministradas por el consumidor. Vue, Vite, TypeScript y Playwright proceden de la instalación existente. Se repitieron tipos, compilación y las 24 pruebas de Chrome. Los archivos compilados coinciden con el playground. Esta prueba cubre el consumo de los tarballs. La instalación completa del monorepo desde cero sigue pendiente.

El JavaScript inicial pasó de 98 692 a 101 812 bytes (+3120). El CSS pasó de 11 068 a 11 196 (+128). Los módulos diferidos suman 5008 bytes sin comprimir.

Desde `apps/playground`, tras compilar, ejecutar `node tests/motion-profile.mjs` con el canal Chrome indicado arriba. Cinco ciclos de apertura y cierre por modo a 1280 × 800 en Intel Core i5-12400. Una muestra por modo. El delta de memoria mide el heap JS tras forzar la recolección de basura al inicio y al final. Incluye calentamiento y no permite diagnosticar fugas por sí solo.

| Modo | Intervalos | Percentil 95 | Más de 33,34 ms | Delta de heap | Animaciones finitas al final |
| --- | ---: | ---: | ---: | ---: | ---: |
| UI sola | 118 | 16,8 ms | 2 | +443 352 B | 0 |
| smooth | 147 | 16,8 ms | 1 | +479 000 B | 0 |
| none | 149 | 16,8 ms | 0 | +475 956 B | 0 |

## Pendientes de cierre

El repositorio principal permanece en 0080eac. Git denegó crear la rama pilot/mqa-001. No se registró un commit ni se publicó el piloto. La instalación completa con lockfile congelado reconoce el índice actualizado, pero falta el metadato completo de playwright-core en caché y la resolución DNS del registro npm falla. Repetir la instalación completa donde el registro esté disponible y registrar los cambios en Git antes de cerrar. Las pruebas de navegador cubren Chrome. Quedan fuera de esta evidencia la compatibilidad con otros motores y una auditoría con lector de pantalla.

## Identificación de los paquetes ensayados · SHA-256

- `primaxui-motion-0.0.0.tgz` · `523f3a48e62c90d76428ba01ca630bfd98e2de2dfc2cd04d2cbcddf908a1d672`
- `primaxui-motion-presets-0.0.0.tgz` · `6c0f003700759deda1c509d7ed6264c64c794aed1b96b1661bba5521ea3b558f`
- `primaxui-ui-0.0.0.tgz` · `9ec433d230e45945f58ba93431e20248551af80d04b2d0a69e505b95f89b3814`
