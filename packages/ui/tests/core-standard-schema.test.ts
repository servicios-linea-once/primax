// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  createFormEngine,
  standardSchemaFieldRule,
  validateStandardSchema,
  type PXStandardSchema,
} from '../src/core'

describe('Standard Schema v1', () => {
  it('preserves transformed output, including undefined', async () => {
    const schema = {
      '~standard': {
        version: 1,
        vendor: 'fixture',
        validate: (input) => ({ value: Number(input) }),
      },
    } satisfies PXStandardSchema<number>

    await expect(validateStandardSchema(schema, '42')).resolves.toEqual({
      ok: true,
      value: 42,
    })
    await expect(
      validateStandardSchema(
        {
          '~standard': {
            version: 1,
            vendor: 'fixture',
            validate: () => ({ value: undefined }),
          },
        },
        null,
      ),
    ).resolves.toEqual({ ok: true, value: undefined })
  })

  it('normalizes mixed paths and preserves issue order', async () => {
    const schema = {
      '~standard': {
        version: 1,
        vendor: 'fixture',
        validate: async () => ({
          issues: [
            { message: 'Requerido', path: [{ key: 'rows' }, 0, 'name'] },
            { message: 'Inválido' },
          ],
        }),
      },
    } satisfies PXStandardSchema<never>

    await expect(validateStandardSchema(schema, {})).resolves.toEqual({
      ok: false,
      issues: [
        { message: 'Requerido', path: ['rows', 0, 'name'] },
        { message: 'Inválido', path: [] },
      ],
    })
  })

  it('rejects an unsupported version and propagates provider exceptions', async () => {
    const wrongVersion = {
      '~standard': {
        version: 2,
        vendor: 'fixture',
        validate: () => ({ value: 1 }),
      },
    }
    await expect(
      validateStandardSchema(wrongVersion as unknown as PXStandardSchema, null),
    ).rejects.toThrow(TypeError)

    const failure = new Error('provider failed')
    await expect(
      validateStandardSchema(
        {
          '~standard': {
            version: 1,
            vendor: 'fixture',
            validate: () => Promise.reject(failure),
          },
        },
        null,
      ),
    ).rejects.toBe(failure)
  })

  it('maps issues to field errors and retains original values on success', async () => {
    const rule = standardSchemaFieldRule<string>({
      '~standard': {
        version: 1,
        vendor: 'fixture',
        validate: (input) =>
          input === '42'
            ? { value: 42 }
            : { issues: [{ message: ' ' }, { message: 'Usa 42' }] },
      },
    })
    const form = createFormEngine({
      initialValues: { amount: '0' },
      rules: { amount: rule },
    })
    expect(await form.validate()).toBe(false)
    expect(form.errors.value).toEqual({ amount: 'Usa 42' })
    await form.setFieldValue('amount', '42')
    expect(await form.validate()).toBe(true)
    expect(form.values.value.amount).toBe('42')

    const genericRule = standardSchemaFieldRule<string>({
      '~standard': {
        version: 1,
        vendor: 'fixture',
        validate: () => ({ issues: [] }),
      },
    })
    await expect(genericRule('0', {})).resolves.toBe('Valor inválido')
  })

  it('lets the form discard a delayed rejection after reset', async () => {
    let resolve!: (result: { issues: [{ message: string }] }) => void
    const result = new Promise<{ issues: [{ message: string }] }>((done) => {
      resolve = done
    })
    const form = createFormEngine({
      initialValues: { name: 'antes' },
      rules: {
        name: standardSchemaFieldRule({
          '~standard': {
            version: 1,
            vendor: 'fixture',
            validate: () => result,
          },
        }),
      },
    })
    const pending = form.validateField('name')
    form.reset({ name: 'después' })
    resolve({ issues: [{ message: 'Obsoleto' }] })
    await expect(pending).resolves.toBe(false)
    expect(form.errors.value).toEqual({})
    expect(form.values.value.name).toBe('después')
  })
})
