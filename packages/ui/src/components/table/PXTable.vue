<script
  setup
  lang="ts"
  generic="K extends string, T extends Record<K, string | number>"
>
import {
  computed,
  onUpdated,
  ref,
  shallowRef,
  watch,
  type ObjectDirective,
} from 'vue'
import {
  mergeClass,
  resolvePt,
  type PXPassThroughAttrs,
} from '../../internal/customization'
import {
  usePXLocale,
  type PXLocaleCode,
  type PXLocaleMessages,
} from '../../internal/locale'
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
  locale?: PXLocaleCode
  messages?: Partial<PXLocaleMessages>
  ui?: {
    root?: string
    table?: string
    caption?: string
    thead?: string
    tbody?: string
    tr?: string
    th?: string
    td?: string
    nav?: string
  }
  pt?: {
    root?: PXPassThroughAttrs
    table?: PXPassThroughAttrs
    caption?: PXPassThroughAttrs
    thead?: PXPassThroughAttrs
    tbody?: PXPassThroughAttrs
    tr?: PXPassThroughAttrs
    th?: PXPassThroughAttrs
    td?: PXPassThroughAttrs
    nav?: PXPassThroughAttrs
  }
}>()

const t = usePXLocale(
  () => props.locale,
  () => props.messages,
)
const rootPt = computed(() => resolvePt(props.pt?.root))
const tablePt = computed(() => resolvePt(props.pt?.table, ['aria-busy']))
const captionPt = computed(() => resolvePt(props.pt?.caption))
const theadPt = computed(() => resolvePt(props.pt?.thead))
const tbodyPt = computed(() => resolvePt(props.pt?.tbody))
const trPt = computed(() => resolvePt(props.pt?.tr))
const thPt = computed(() => resolvePt(props.pt?.th, ['scope', 'aria-sort']))
const tdPt = computed(() => resolvePt(props.pt?.td, ['colspan']))
const navPt = computed(() => resolvePt(props.pt?.nav, ['aria-label']))

const selected = defineModel<T[K][]>('selected', { default: () => [] })
const selection = computed(() => new Set(selected.value))
const selectedCount = computed(() =>
  props.rows.reduce(
    (count, row) => count + Number(selection.value.has(row[props.rowKey])),
    0,
  ),
)
const allSelected = computed(
  () => props.rows.length > 0 && selectedCount.value === props.rows.length,
)

function toggleAll(event: Event) {
  // Restore the model state before Vue applies the parent's accepted update.
  const checkbox = event.currentTarget as HTMLInputElement
  checkbox.checked = allSelected.value
  checkbox.indeterminate = selectedCount.value > 0 && !allSelected.value
  selected.value = allSelected.value
    ? []
    : props.rows.map((row) => row[props.rowKey])
}

function toggleRow(event: Event, id: T[K]) {
  const checkbox = event.currentTarget as HTMLInputElement
  checkbox.checked = selection.value.has(id)
  selected.value = checkbox.checked
    ? selected.value.filter((key) => key !== id)
    : [...selected.value, id]
}

const page = ref(1)
const sort = shallowRef<{ key: Field; direction: 'ascending' | 'descending' }>()
const collator = computed(
  () => new Intl.Collator(t.value.code, { numeric: true, sensitivity: 'base' }),
)

function toggleSort(key: Field) {
  const descending =
    sort.value?.key === key && sort.value.direction === 'ascending'
  sort.value = { key, direction: descending ? 'descending' : 'ascending' }
  page.value = 1
}

watch(
  () => props.columns,
  (columns) => {
    if (
      !columns.some(
        (column) => column.sortable && column.key === sort.value?.key,
      )
    ) {
      sort.value = undefined
    }
  },
  { deep: true },
)

const orderedRows = computed(() => {
  if (!sort.value) return props.rows
  const { key, direction } = sort.value
  const activeCollator = collator.value
  return [...props.rows].sort((left, right) => {
    const a = left[key]
    const b = right[key]
    const result =
      typeof a === 'number' && typeof b === 'number'
        ? a - b
        : activeCollator.compare(String(a ?? ''), String(b ?? ''))
    return direction === 'ascending' ? result : -result
  })
})

const size = computed(() => {
  const value = props.pageSize
  return value && Number.isSafeInteger(value) && value > 0 ? value : 0
})
const pageCount = computed(() =>
  size.value ? Math.max(1, Math.ceil(props.rows.length / size.value)) : 1,
)
watch(size, () => {
  page.value = 1
})
watch(pageCount, (count) => {
  page.value = Math.min(page.value, count)
})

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
  watch(
    () => props.rows.map((row) => row[props.rowKey]),
    (ids, previous) => {
      const existing = new Set(previous)
      for (const id of ids) if (!existing.has(id)) inserted.add(id)
    },
  )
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
  <div
    v-bind="rootPt"
    :class="
      mergeClass(
        'overflow-x-auto text-sm text-(--px-text)',
        props.ui?.root,
        rootPt.class,
      )
    "
  >
    <table
      v-bind="tablePt"
      :aria-busy="loading || undefined"
      :class="
        mergeClass(
          'px-table w-full border-collapse text-start',
          props.ui?.table,
          tablePt.class,
        )
      "
    >
      <caption
        v-bind="captionPt"
        :class="
          mergeClass(
            'py-3 text-start font-semibold',
            props.ui?.caption,
            captionPt.class,
          )
        "
      >
        {{
          caption
        }}
      </caption>
      <thead
        v-bind="theadPt"
        :class="mergeClass('bg-(--px-canvas)', props.ui?.thead, theadPt.class)"
      >
        <tr v-bind="trPt" :class="mergeClass(props.ui?.tr, trPt.class)">
          <th
            v-if="selectable"
            scope="col"
            v-bind="thPt"
            :class="mergeClass('px-table-cell w-10', props.ui?.th, thPt.class)"
          >
            <input
              type="checkbox"
              :aria-label="t.tableSelectAll"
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
            v-bind="thPt"
            :aria-sort="sort?.key === column.key ? sort.direction : undefined"
            :class="
              mergeClass('px-table-cell text-start', props.ui?.th, thPt.class)
            "
          >
            <button
              v-if="column.sortable"
              type="button"
              :disabled="blocked || !rows.length"
              class="min-h-8 cursor-pointer border-0 bg-transparent p-0 text-start text-sm font-semibold text-(--px-primary) focus-visible:outline-2 focus-visible:outline-(--px-focus)"
              @click="toggleSort(column.key)"
            >
              {{ column.label }}
              <span aria-hidden="true">{{
                sort?.key !== column.key
                  ? '↕'
                  : sort.direction === 'ascending'
                    ? '↑'
                    : '↓'
              }}</span>
            </button>
            <template v-else>{{ column.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody
        v-bind="tbodyPt"
        :class="mergeClass(props.ui?.tbody, tbodyPt.class)"
      >
        <tr
          v-if="blocked || !rows.length"
          v-bind="trPt"
          :class="mergeClass(props.ui?.tr, trPt.class)"
        >
          <td
            :colspan="columns.length + (selectable ? 1 : 0)"
            v-bind="tdPt"
            :class="
              mergeClass(
                'px-table-cell text-(--px-muted)',
                props.ui?.td,
                tdPt.class,
              )
            "
          >
            <span v-if="loading" role="status">{{ t.tableLoading }}</span>
            <span v-else-if="error" role="alert" class="text-(--px-error)">{{
              error
            }}</span>
            <span v-else role="status">{{ emptyText ?? t.tableEmpty }}</span>
          </td>
        </tr>
        <template v-else>
          <tr
            v-for="row in visibleRows"
            v-insert="row[rowKey]"
            :key="row[rowKey]"
            v-bind="trPt"
            :class="
              mergeClass(
                selectable &&
                  selection.has(row[rowKey]) &&
                  'bg-(--px-surface-hover)',
                props.ui?.tr,
                trPt.class,
              )
            "
          >
            <td
              v-if="selectable"
              v-bind="tdPt"
              :class="
                mergeClass(
                  'px-table-cell text-center',
                  props.ui?.td,
                  tdPt.class,
                )
              "
            >
              <input
                type="checkbox"
                :aria-label="t.tableSelectRow(row[rowKey])"
                :checked="selection.has(row[rowKey])"
                class="size-6 align-middle accent-(--px-primary)"
                @change="toggleRow($event, row[rowKey])"
              />
            </td>
            <td
              v-for="column in columns"
              :key="column.key"
              v-bind="tdPt"
              :class="
                mergeClass(
                  'px-table-cell [overflow-wrap:anywhere]',
                  props.ui?.td,
                  tdPt.class,
                )
              "
            >
              <slot
                name="cell"
                :row="row"
                :column="column"
                :value="row[column.key]"
                >{{ row[column.key] }}</slot
              >
            </td>
          </tr>
        </template>
      </tbody>
    </table>
    <nav
      v-if="!blocked && pageCount > 1"
      v-bind="navPt"
      :aria-label="t.tablePagination(caption)"
      :class="
        mergeClass(
          'flex flex-wrap items-center justify-between gap-2 py-3',
          props.ui?.nav,
          navPt.class,
        )
      "
    >
      <PXButton
        size="sm"
        variant="outline"
        :disabled="page === 1"
        @click="page--"
        >{{ t.tablePrevious }}</PXButton
      >
      <span aria-live="polite">{{ t.tablePageOf(page, pageCount) }}</span>
      <PXButton
        size="sm"
        variant="outline"
        :disabled="page === pageCount"
        @click="page++"
        >{{ t.tableNext }}</PXButton
      >
    </nav>
  </div>
</template>
