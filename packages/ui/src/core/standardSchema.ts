import type { PXFieldRule } from './formEngine'

interface SchemaIssue {
  readonly message: string
  readonly path?:
    ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined
}

type SchemaProviderResult<T> =
  | { readonly value: T; readonly issues?: undefined }
  | { readonly issues: readonly SchemaIssue[] }

export interface PXStandardSchema<T = unknown> {
  readonly '~standard': {
    readonly version: 1
    readonly vendor: string
    readonly validate: (
      input: unknown,
    ) => SchemaProviderResult<T> | Promise<SchemaProviderResult<T>>
  }
}

export interface PXSchemaIssue {
  readonly message: string
  readonly path: readonly PropertyKey[]
}

export type PXSchemaResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly issues: readonly PXSchemaIssue[] }

export async function validateStandardSchema<T>(
  schema: PXStandardSchema<T>,
  input: unknown,
): Promise<PXSchemaResult<T>> {
  const standard = schema?.['~standard']
  if (standard?.version !== 1 || typeof standard.validate !== 'function') {
    throw new TypeError('Expected a Standard Schema v1 validator')
  }

  const result = await standard.validate(input)
  if (result.issues === undefined) return { ok: true, value: result.value }

  return {
    ok: false,
    issues: result.issues.map(({ message, path }) => ({
      message,
      path:
        path?.map((segment) =>
          typeof segment === 'object' ? segment.key : segment,
        ) ?? [],
    })),
  }
}

export function standardSchemaFieldRule<V>(
  schema: PXStandardSchema,
): PXFieldRule<V> {
  return async (value) => {
    const result = await validateStandardSchema(schema, value)
    if (result.ok) return null
    return (
      result.issues.find(({ message }) => message.trim())?.message.trim() ??
      'Valor inválido'
    )
  }
}
