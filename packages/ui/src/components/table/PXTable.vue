<script setup lang="ts" generic="K extends string, T extends Record<K, string | number>">
import { computed, onUpdated, ref, shallowRef, watch, type ObjectDirective } from 'vue'
import { useMotion } from '../../internal/motion'
import PXButton from '../button/PXButton.vue'

defineOptions({ name: 'PXTable' })

type Field = keyof T & string
const props = defineProps<{
  caption: string
  columns: readonly { key: Field; label: string; sortable?: boolean }[]
  rows: readonly T[]
  rowKey: K
  emptyText?: string
  selectable?: boolean
  pageSize?: number
  loading?: boolean
  error?: string
}>()

const selected = defineModel<T[K][]>('selected', { default: () => [] })
const selection = computed(() => new Set(selected.value))
const selectedCount = computed(() =>
  props.rows.reduce((count, row) => count + Number(selection.value.has(row[props.rowKey])), 0),
)
const allSelected = computed(() => props.rows.length > 0 && selectedCount.value === props.rows.length)

function toggleAll(event: Event) {
  // Restore the model state before Vue applies the parent's accepted update.
  const checkbox = event.currentTarget as HTMLInputElement
  checkbox.checked = allSelected.value
  checkbox.indeterminate = selectedCount.value > 0 && !allSelected.value
  selected.value = allSelected.value ? [] : props.rows.map(row => row[props.rowKey])
}

function toggleRow(event: Event, id: T[K]) {
  const checkbox = event.currentTarget as HTMLInputElement
  checkbox.checked = selection.value.has(id)
  selected.value = checkbox.checked
    ? selected.value.filter(key => key !== id)
    : [...selected.value, id]
}

const page = ref(1)
const sort = shallowRef<{ key: Field; direction: 'ascending' | 'descending' }>()
const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' })

function toggleSort(key: Field) {
  const descending = sort.value?.key === key && sort.value.direction === 'ascending'
  sort.value = { key, direction: descending ? 'descending' : 'ascending' }
  page.value = 1
}

watch(() => props.columns, columns => {
  if (!columns.some(column => column.sortable && column.key === sort.value?.key)) {
    sort.value = undefined
  }
}, { deep: true })

const orderedRows = computed(() => {
  if (!sort.value) return props.rows
  const { key, direction } = sort.value
  return [...props.rows].sort((left, right) => {
    const a = left[key]
    const b = right[key]
    const result = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : collator.compare(String(a ?? ''), String(b ?? ''))
    return direction === 'ascending' ? result : -result
  })
})

const size = computed(() => {
  const value = props.pageSize
  return value && Number.isSafeInteger(value) && value > 0 ? value : 0
})
const pageCount = computed(() => size.value ? Math.max(1, Math.ceil(props.rows.length / size.value)) : 1)
watch(size, () => { page.value = 1 })
watch(pageCount, count => { page.value = Math.min(page.value, count) })

const visibleRows = computed(() => {
  if (!size.value) return orderedRows.value
  const start = (page.value - 1) * size.value
  return orderedRows.value.slice(start, start + size.value)
})

const blocked = computed(() => props.loading || !!props.error)
const fade = useMotion('fade')
const inserted = new Set<T[K]>()
if (fade.enabled) {
  // Diff all IDs before rendering. Page and sort changes only remount existing rows.
  watch(() => props.rows.map(row => row[props.rowKey]), (ids, previous) => {
    const existing = new Set(previous)
    for (const id of ids) if (!existing.has(id)) inserted.add(id)
  })
  onUpdated(() => inserted.clear())
}
const vInsert: ObjectDirective<HTMLTableRowElement, T[K]> = {
  mounted(element, { value }) {
    if (inserted.delete(value)) fade.play(element, true)
  },
  beforeUnmount: fade.cancel,
}
</script>

<template>
  <div class="overflow-x-auto text-sm text-(--px-text)">
    <table :aria-busy="loading || undefined" class="w-full border-collapse text-start">
      <caption class="py-3 text-start font-semibold">{{ caption }}</caption>
      <thead class="bg-(--px-canvas)">
        <tr>
          <th v-if="selectable" scope="col" class="px-table-cell w-10">
            <input
              type="checkbox"
              aria-label="Seleccionar todas las filas de todas las páginas"
              :disabled="blocked || !rows.length"
              :checked="allSelected"
              :indeterminate.prop="selectedCount > 0 && !allSelected"
              class="size-6 align-middle accent-(--px-primary)"
              @change="toggleAll"
            />
          </th>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :aria-sort="sort?.key === column.key ? sort.direction : undefined"
            class="px-table-cell text-start"
          >
            <button
              v-if="column.sortable"
              type="button"
              :disabled="blocked || !rows.length"
              class="min-h-8 cursor-pointer border-0 bg-transparent p-0 text-start text-sm font-semibold text-(--px-primary) focus-visible:outline-2 focus-visible:outline-(--px-focus)"
              @click="toggleSort(column.key)"
            >
              {{ column.label }}
              <span aria-hidden="true">{{ sort?.key !== column.key ? '↕' : sort.direction === 'ascending' ? '↑' : '↓' }}</span>
            </button>
            <template v-else>{{ column.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="blocked || !rows.length">
          <td :colspan="columns.length + (selectable ? 1 : 0)" class="px-table-cell text-(--px-muted)">
            <span v-if="loading" role="status">Cargando…</span>
            <span v-else-if="error" role="alert" class="text-(--px-error)">{{ error }}</span>
            <span v-else role="status">{{ emptyText ?? 'Sin registros' }}</span>
          </td>
        </tr>
        <template v-else>
          <tr
            v-for="row in visibleRows"
            v-insert="row[rowKey]"
            :key="row[rowKey]"
            :class="{ 'bg-(--px-surface-hover)': selectable && selection.has(row[rowKey]) }"
          >
            <td v-if="selectable" class="px-table-cell text-center">
              <input
                type="checkbox"
                :aria-label="'Seleccionar fila ' + row[rowKey]"
                :checked="selection.has(row[rowKey])"
                class="size-6 align-middle accent-(--px-primary)"
                @change="toggleRow($event, row[rowKey])"
              />
            </td>
            <td v-for="column in columns" :key="column.key" class="px-table-cell [overflow-wrap:anywhere]">
              <slot name="cell" :row="row" :column="column" :value="row[column.key]">{{ row[column.key] }}</slot>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
    <nav v-if="!blocked && pageCount > 1" :aria-label="'Paginación de ' + caption" class="flex flex-wrap items-center justify-between gap-2 py-3">
      <PXButton size="sm" variant="outline" :disabled="page === 1" @click="page--">Anterior</PXButton>
      <span aria-live="polite">Página {{ page }} de {{ pageCount }}</span>
      <PXButton size="sm" variant="outline" :disabled="page === pageCount" @click="page++">Siguiente</PXButton>
    </nav>
  </div>
</template>
