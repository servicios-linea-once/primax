// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  exportToCsv,
  exportToJson,
  exportToTsv,
} from '../src/runtime/exportEngine'

describe('exportEngine', () => {
  it('exports RFC 4180 CSV/TSV with BOM option, formula neutralization, and prototype key protection', () => {
    const rows = [
      {
        name: 'Ana, "Pro"',
        note: 'line1\nline2',
        formula: '=SUM(A1:A2)',
        plus: '  +1',
        minus: '-1',
        at: '@cmd',
        tab: '\t=1',
      },
    ]

    const csv = exportToCsv(rows, {
      includeBom: true,
      columns: [
        { key: 'name', header: 'Nombre' },
        { key: 'note', header: 'Nota' },
        { key: 'formula', header: 'F' },
        { key: 'plus', header: 'P' },
        { key: 'minus', header: 'M' },
        { key: 'at', header: 'A' },
        { key: 'tab', header: 'T' },
        { key: '__proto__', header: 'Proto' },
      ],
    })

    expect(csv.startsWith('\uFEFF')).toBe(true)
    const body = csv.slice(1)
    expect(body).toBe(
      [
        'Nombre,Nota,F,P,M,A,T,Proto',
        '"Ana, ""Pro""","line1\nline2",\'=SUM(A1:A2),\'  +1,\'-1,\'@cmd,\'\t=1,',
      ].join('\r\n'),
    )

    // Opt-out formula neutralization
    const rawCsv = exportToCsv([{ formula: '=1+1' }], {
      sanitizeFormulas: false,
      includeHeader: false,
    })
    expect(rawCsv).toBe('=1+1')

    // TSV export
    const tsv = exportToTsv([{ a: 'x\ty', b: '@cmd' }], { lineEnding: '\n' })
    expect(tsv).toBe('a\tb\n"x\ty"\t\'@cmd')

    // Empty rows with explicit columns
    expect(exportToCsv([], { columns: [{ key: 'id', header: 'ID' }] })).toBe(
      'ID',
    )
    expect(exportToCsv([])).toBe('')
  })

  it('exports JSON with optional column projection and circular-safe serialization', () => {
    const row: Record<string, unknown> = { id: 1, secret: 'x' }
    row.self = row
    const json = exportToJson([row], {
      columns: [
        { key: 'id', header: 'userId' },
        { key: 'self', header: 'ref' },
        { key: 'constructor', header: 'bad' },
      ],
    })
    expect(JSON.parse(json)).toEqual([
      { userId: 1, ref: { id: 1, secret: 'x', self: '[Circular]' } },
    ])

    const pretty = exportToJson([{ a: 1 }], { pretty: true, space: 2 })
    expect(pretty).toBe('[\n  {\n    "a": 1\n  }\n]')
  })
})
