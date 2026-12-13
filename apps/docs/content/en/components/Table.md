# PXTable

Vue 3 table for local data. Import `@primaxui/ui/style.css` once in your application.

## Minimal example

```vue
<script setup lang="ts">
import { PXTable } from '@primaxui/ui'
</script>

<template>
  <PXTable caption="Codes" row-key="id" :columns="[{ key: 'id', label: 'ID' }]" :rows="[{ id: 1 }]" />
</template>
```

## Selection and pagination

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
  { key: 'name', label: 'Name', sortable: true },
] as const
const selected = ref<number[]>([])
</script>

<template>
  <PXTable
    v-model:selected="selected"
    caption="Participants"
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

## API

| Input | Type and behavior |
| --- | --- |
| `caption` | Required text identifying the table. |
| `rows`, `rowKey` | Required array of objects and name of a stable, unique string or number field. |
| `columns` | Required array of columns with a row field `key` and a text `label`. Enable `sortable: true` per column. |
| `pageSize` | Positive integer. Omit it or pass an invalid size to show all rows. Changing size resets the page. |
| `selectable` | Boolean, off by default. Adds checkboxes to rows and the header. |
| `v-model:selected` | Array of IDs. Defaults to an empty array managed internally when omitted. The `update:selected` event delivers the new array. |
| `loading`, `error`, `emptyText` | Loading takes precedence over a nonempty error message, followed by the empty state when there are no rows. Empty text defaults to “Sin registros”. |
| `cell` slot | Receives `row`, `column` and `value`. Displays the value as text by default. |

Activating a sortable header sorts all rows and returns to page one. The first activation sorts ascending and subsequent activations alternate directions. Numbers use numeric order and strings use Spanish collation. The source array keeps its original order.

The header checkbox selects every row in `rows` across all pages. Activate a partially checked header to select all. Unchecking it clears the selection. When replacing the dataset, also update `selected` to discard stale keys. The table only knows about supplied rows.

Use Tab to reach controls, Space to select and Enter to sort or page. Headers expose direction through `aria-sort`. Built-in control labels are in Spanish.
