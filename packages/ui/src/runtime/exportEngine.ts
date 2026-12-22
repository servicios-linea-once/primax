import {
  isUnsafeObjectKey,
  neutralizeFormula,
  safeJsonStringify,
} from './securityUtils'

export interface PXExportColumn<T = Record<string, unknown>> {
  key: keyof T | string
  header?: string
  format?: (value: unknown, row: T, index: number) => unknown
}

export interface PXDelimitedExportOptions<T = Record<string, unknown>> {
  columns?: readonly PXExportColumn<T>[]
  delimiter?: string
  includeHeader?: boolean
  includeBom?: boolean
  sanitizeFormulas?: boolean
  lineEnding?: '\n' | '\r\n'
}

export interface PXJsonExportOptions<T = Record<string, unknown>> {
  pretty?: boolean
  space?: number
  columns?: readonly PXExportColumn<T>[]
}

function readCell<T>(row: T, key: string): unknown {
  if (isUnsafeObjectKey(key) || row === null || typeof row !== 'object') {
    return undefined
  }
  return Object.hasOwn(row, key)
    ? (row as Record<string, unknown>)[key]
    : undefined
}

function stringifyCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  ) {
    return String(value)
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString()
  }
  return safeJsonStringify(value)
}

function escapeDelimitedCell(
  raw: string,
  delimiter: string,
  sanitizeFormulas: boolean,
): string {
  const safe = sanitizeFormulas ? neutralizeFormula(raw) : raw
  if (
    safe.includes(delimiter) ||
    safe.includes('"') ||
    safe.includes('\n') ||
    safe.includes('\r')
  ) {
    return `"${safe.replaceAll('"', '""')}"`
  }
  return safe
}

function inferColumns<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns?: readonly PXExportColumn<T>[],
): readonly PXExportColumn<T>[] {
  if (columns) return columns
  const keys = new Set<string>()
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue
    for (const key of Object.keys(row)) {
      if (!isUnsafeObjectKey(key)) keys.add(key)
    }
  }
  return [...keys].map((key) => ({ key, header: key }))
}

export function exportToCsv<T extends Record<string, unknown>>(
  rows: readonly T[],
  options: PXDelimitedExportOptions<T> = {},
): string {
  const delimiter = options.delimiter ?? ','
  const includeHeader = options.includeHeader ?? true
  const includeBom = options.includeBom ?? false
  const sanitizeFormulas = options.sanitizeFormulas ?? true
  const lineEnding = options.lineEnding ?? '\r\n'
  const columns = inferColumns(rows, options.columns)

  if (columns.length === 0) return includeBom ? '\uFEFF' : ''

  const lines: string[] = []
  if (includeHeader) {
    lines.push(
      columns
        .map((col) =>
          escapeDelimitedCell(
            col.header ?? String(col.key),
            delimiter,
            sanitizeFormulas,
          ),
        )
        .join(delimiter),
    )
  }

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]!
    lines.push(
      columns
        .map((col) => {
          const key = String(col.key)
          const rawVal = readCell(row, key)
          const formatted = col.format ? col.format(rawVal, row, i) : rawVal
          return escapeDelimitedCell(
            stringifyCell(formatted),
            delimiter,
            sanitizeFormulas,
          )
        })
        .join(delimiter),
    )
  }

  const out = lines.join(lineEnding)
  return includeBom ? `\uFEFF${out}` : out
}

export function exportToTsv<T extends Record<string, unknown>>(
  rows: readonly T[],
  options: Omit<PXDelimitedExportOptions<T>, 'delimiter'> = {},
): string {
  return exportToCsv(rows, { ...options, delimiter: '\t' })
}

export function exportToJson<T>(
  rows: readonly T[],
  options: PXJsonExportOptions<T> = {},
): string {
  const space = options.pretty ? (options.space ?? 2) : undefined
  if (!options.columns) {
    return safeJsonStringify(rows, space)
  }
  const cols = options.columns
  const projected = rows.map((row, i) => {
    const item: Record<string, unknown> = {}
    for (const col of cols) {
      const key = String(col.key)
      const header = col.header ?? key
      if (isUnsafeObjectKey(key) || isUnsafeObjectKey(header)) continue
      const rawVal = readCell(row, key)
      item[header] = col.format ? col.format(rawVal, row, i) : rawVal
    }
    return item
  })
  return safeJsonStringify(projected, space)
}
