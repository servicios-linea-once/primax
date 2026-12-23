# ICON.026 · Carga diferida de PXIcon

Propuesta sobre `main` en `047217c`. La implementación depende del cierre de [ICON.025](../../../primaxui-planning/phases/icon/icon.025-configuraci-n-global-e-individual.md). El [relevo](../../../primaxui-planning/context/HANDOFF.md) detalla la verificación pendiente en Firefox y WebKit.

## Objetivo y alternativa elegida

Permitir que un icono ausente en el primer render aparezca al terminar la carga de su adaptador. El usuario eligió una prop booleana opcional en el componente existente. Así se conservan los atributos, el tamaño y la accesibilidad de `PXIcon`. Un componente independiente aislaría la carga pero añadiría otra API. Un composable daría más control al consumidor y le exigiría gestionar el ciclo de vida.

```vue
<PXIcon name="catalogo:estrella" lazy fallback="px:info" label="Favorito" />
```

## Contrato propuesto

- `lazy` vale `false` por defecto. Con la opción desactivada, una definición directa o un icono disponible en el registro o en un adaptador síncrono, se conserva la resolución actual sin iniciar cargas.
- SSR y el primer render del cliente producen el mismo resultado síncrono. Solo después del montaje, si falta el icono solicitado, se inicia la carga. Un resultado de origen `fallback` también indica que falta el original.
- Mientras se espera o si la carga falla, se conserva el respaldo individual o global. Si no existe, se mantiene la salida vacía. La respuesta válida se muestra mediante el renderizador actual, con las mismas reglas de saneamiento y accesibilidad.
- Al cambiar `name` o activar `lazy`, se vuelve a evaluar el nombre actual. Al cambiar de nombre, desactivar `lazy` o desmontar, se ignoran resultados obsoletos sin cancelar solicitudes compartidas. No hay reintentos automáticos.
- Reutilizar `createIconLoader` por contexto de iconos para compartir consultas simultáneas y caché. Cargar el nombre principal con `fallback: null` para que dos componentes con distintos respaldos nunca compartan el respaldo de otro. El implementador puede elegir el mecanismo interno de invalidación y almacenamiento por contexto.

## Límites y aceptación

Sin acceso de red implícito, dependencias nuevas, CSS adicional, observadores de visibilidad ni precarga masiva. Solo los proveedores configurados pueden cargar recursos. Se mantiene el presupuesto de `@primaxui/ui/icons` de 57 344 B sin comprimir y 16 384 B gzip.

Verificar con TDD el comportamiento por defecto, el acierto síncrono, SSR e hidratación, la sustitución del respaldo, el fallo, dos consumidores concurrentes con respaldos distintos, cambios rápidos de nombre y desmontaje. Comprobar la prop en los tipos públicos, el consumidor aislado, el presupuesto y la suite de integración. La siguiente fase queda fuera del alcance.
