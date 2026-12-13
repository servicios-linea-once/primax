# PXButton

Para ejecutar una acción, usa el evento `click`. Para navegar, proporciona `href`. Elige el aspecto de ambos con `variant`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { PXButton } from '@primaxui/ui'
import '@primaxui/ui/style.css'

const total = ref(0)
</script>

<template>
  <PXButton color="success" variant="soft" @click="total++">Sumar</PXButton>
  <PXButton variant="link" @click="total = 0">Reiniciar</PXButton>
  <PXButton href="#resultado" color="secondary" variant="gradient">Ver total</PXButton>
  <output id="resultado">{{ total }}</output>
</template>
```

## API

| Propiedad | Valores y comportamiento |
| --- | --- |
| `variant` | `solid` por defecto. `outline` usa un borde, `soft` un fondo suave y `subtle` combina ambos. `ghost` muestra el fondo al pasar el puntero, `link` subraya el texto y `gradient` aplica un degradado lineal estático. |
| `color` | `primary`, `neutral`, `secondary`, `success`, `info`, `warning`, `error`. Se usa primary si se omite, salvo en outline, que conserva su borde neutro. |
| `size` | `sm`, `md` por defecto o `lg`. El atributo `data-px-density="compact"` de un ancestro reduce las alturas. |
| `type` | Para botones, `button` por defecto, `submit` o `reset`. |
| `href` | Una ruta relativa, un fragmento, HTTP, HTTPS, mailto o tel crea un elemento `a`. Un destino vacío o con protocolo incompatible deja el enlace inactivo. |
| `disabled`, `loading` | Booleanos inicialmente falsos. Ambos bloquean la activación. La carga conserva la etiqueta, añade un indicador y expone `aria-busy`. |

El slot predeterminado aporta la etiqueta. El componente transmite los atributos y eventos nativos al elemento raíz. Los enlaces inactivos pierden el destino y salen del orden de tabulación. Un botón funciona con Enter y Espacio. Un enlace se activa con Enter.

El paquete exporta `PXButtonProps`, `PXButtonVariant` y `PXButtonColor`. Puedes definir `--px-button-radius` sobre el control. Si cambias la paleta, comprueba el contraste del texto sobre las superficies elegidas y los dos extremos del degradado.
