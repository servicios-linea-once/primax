# PXTable

Tabla Vue 3 para datos locales. Importa `@primaxui/ui/style.css` una vez en la aplicación.

## Ejemplo mínimo

```vue
<script setup lang="ts">
import { PXTable } from '@primaxui/ui'
</script>

<template>
  <PXTable caption="Códigos" row-key="id" :columns="[{ key: 'id', label: 'ID' }]" :rows="[{ id: 1 }]" />
</template>
```

## Selección y paginación

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { PXTable } from '@primaxui/ui'
import '@primaxui/ui/style.css'

const rows = [
  { id: 1, name: 'Elena' },
  { id: 2, name: 'Ana' },
  { id: 3, name: 'Diego' },
]
const columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Nombre', sortable: true },
] as const
const selected = ref<number[]>([])
</script>

<template>
  <PXTable
    v-model:selected="selected"
    caption="Participantes"
    row-key="id"
    :rows="rows"
    :columns="columns"
    :page-size="2"
    selectable
  >
    <template #cell="{ column, value }">
      <strong v-if="column.key === 'name'">{{ value }}</strong>
      <span v-else>{{ value }}</span>
    </template>
  </PXTable>
  <output>{{ selected.length }} / {{ rows.length }}</output>
</template>
```

## Contrato

| Entrada | Tipo y comportamiento |
| --- | --- |
| `caption` | Texto obligatorio que identifica la tabla. |
| `rows`, `rowKey` | Lista de objetos y nombre del campo único y estable de tipo string o number. Ambos son obligatorios. |
| `columns` | Lista obligatoria de columnas con `key` de la fila y `label` de texto. Activa `sortable: true` por columna. |
| `pageSize` | Entero positivo. Si se omite o es inválido se muestran todas las filas. Al cambiar el tamaño se vuelve al inicio. |
| `selectable` | Booleano, desactivado por defecto. Añade casillas por fila y en el encabezado. |
| `v-model:selected` | Array de identificadores. Se inicia vacío y se gestiona internamente si se omite. El evento `update:selected` entrega el nuevo array. |
| `loading`, `error`, `emptyText` | Primero se muestra la carga si está activa, después el error si hay mensaje y finalmente el estado vacío si faltan datos. El texto vacío predeterminado es “Sin registros”. |
| Slot `cell` | Recibe `row`, `column` y `value`. Por defecto muestra el valor como texto. |

Al pulsar un encabezado ordenable, la tabla ordena todas las filas y vuelve a la primera página. La primera pulsación ordena de forma ascendente y las siguientes alternan la dirección. Los números se comparan por valor y los textos según el idioma español. La lista original mantiene su orden.

La casilla del encabezado selecciona todas las filas de `rows` en todas las páginas. Con selección parcial, vuelve a marcarla para completar la selección. Al desmarcarla se vacía la lista. Si sustituyes el conjunto de datos por otro, actualiza también `selected` para descartar claves antiguas. La tabla solo conoce las filas que recibe.

Usa Tab para llegar a los controles, Espacio para marcar y Enter para ordenar o paginar. Los encabezados indican el orden con `aria-sort`.
