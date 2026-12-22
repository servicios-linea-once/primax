import {
  computed,
  inject,
  provide,
  toValue,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue'

export type PXLocaleCode = 'es' | 'en'

export interface PXLocaleMessages {
  code: string
  dialogClose: string
  tableSelectAll: string
  tableSelectRow: (id: string | number) => string
  tableLoading: string
  tableEmpty: string
  tablePagination: (caption: string) => string
  tablePrevious: string
  tableNext: string
  tablePageOf: (page: number, count: number) => string
}

export const PX_LOCALES: Record<PXLocaleCode, PXLocaleMessages> = {
  es: {
    code: 'es',
    dialogClose: 'Cerrar',
    tableSelectAll: 'Seleccionar todas las filas de todas las páginas',
    tableSelectRow: (id) => `Seleccionar fila ${id}`,
    tableLoading: 'Cargando…',
    tableEmpty: 'Sin registros',
    tablePagination: (caption) => `Paginación de ${caption}`,
    tablePrevious: 'Anterior',
    tableNext: 'Siguiente',
    tablePageOf: (page, count) => `Página ${page} de ${count}`,
  },
  en: {
    code: 'en',
    dialogClose: 'Close',
    tableSelectAll: 'Select all rows across all pages',
    tableSelectRow: (id) => `Select row ${id}`,
    tableLoading: 'Loading…',
    tableEmpty: 'No records',
    tablePagination: (caption) => `${caption} pagination`,
    tablePrevious: 'Previous',
    tableNext: 'Next',
    tablePageOf: (page, count) => `Page ${page} of ${count}`,
  },
}

export const localeKey: InjectionKey<
  MaybeRefOrGetter<PXLocaleCode | Partial<PXLocaleMessages>>
> = Symbol('primaxui-locale')

export function providePXLocale(
  locale: MaybeRefOrGetter<PXLocaleCode | Partial<PXLocaleMessages>>,
) {
  provide(localeKey, locale)
}

export function usePXLocale(
  override?: MaybeRefOrGetter<PXLocaleCode | undefined>,
  messagesOverride?: MaybeRefOrGetter<Partial<PXLocaleMessages> | undefined>,
) {
  const injected = inject(localeKey, undefined)
  return computed<PXLocaleMessages>(() => {
    const injectedVal = injected ? toValue(injected) : undefined
    const propLocale = override ? toValue(override) : undefined
    const code =
      propLocale ??
      (typeof injectedVal === 'string' ? injectedVal : injectedVal?.code)
    const base = code === 'en' ? PX_LOCALES.en : PX_LOCALES.es
    const injectedMsgs =
      typeof injectedVal === 'object' ? injectedVal : undefined
    const propMsgs = messagesOverride ? toValue(messagesOverride) : undefined
    return { ...base, ...injectedMsgs, ...propMsgs }
  })
}
