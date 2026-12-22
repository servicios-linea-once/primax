import { describe, expect, it, vi } from 'vitest'
import { createFormEngine } from '../src/core/formEngine'

describe('createFormEngine', () => {
  it('clones initialValues, tracks dirty/touched, validates cross-field rules, and handles submit', async () => {
    const initial = { email: '', password: '', confirm: '', tags: ['a'] }
    const form = createFormEngine({
      initialValues: initial,
      validateOn: 'change',
      rules: {
        email: (val) => (val.includes('@') ? null : 'Correo inválido'),
        confirm: [
          (val) => (val ? null : 'Requerido'),
          (val, values) =>
            val === values.password ? null : 'Las contraseñas no coinciden',
        ],
      },
    })

    // Caller mutation must not affect form snapshot
    initial.tags.push('b')
    expect(form.values.value.tags).toEqual(['a'])
    expect(form.dirty.value).toBe(false)

    await form.setFieldValue('email', 'bad')
    expect(form.dirty.value).toBe(true)
    expect(form.errors.value.email).toBe('Correo inválido')
    expect(form.isValid.value).toBe(false)

    await form.setFieldValue('email', 'ana@primax.test')
    expect(form.errors.value.email).toBeUndefined()

    await form.setFieldValue('password', '1234')
    await form.setFieldValue('confirm', '9999')
    expect(form.errors.value.confirm).toBe('Las contraseñas no coinciden')

    const onValid = vi.fn()
    const onInvalid = vi.fn()
    await form.handleSubmit(onValid, onInvalid)
    expect(form.submitCount.value).toBe(1)
    expect(onValid).not.toHaveBeenCalled()
    expect(onInvalid).toHaveBeenCalledTimes(1)

    await form.setFieldValue('confirm', '1234')
    await form.handleSubmit(onValid, onInvalid)
    expect(form.submitCount.value).toBe(2)
    expect(form.isSubmitting.value).toBe(false)
    expect(onValid).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ana@primax.test', confirm: '1234' }),
    )

    form.reset({
      email: 'nuevo@primax.test',
      password: '',
      confirm: '',
      tags: [],
    })
    expect(form.values.value.email).toBe('nuevo@primax.test')
    expect(form.dirty.value).toBe(false)
    expect(form.errors.value).toEqual({})
    expect(form.touched.value).toEqual({})
  })

  it('supports validateOn blur and discards stale async validation results after reset or newer run', async () => {
    let resolveFirst!: (msg: string | null) => void
    let call = 0
    const form = createFormEngine({
      initialValues: { username: '' },
      validateOn: 'blur',
      rules: {
        username: () => {
          call += 1
          if (call === 1) {
            return new Promise<string | null>((resolve) => {
              resolveFirst = resolve
            })
          }
          return Promise.resolve(null)
        },
      },
    })

    await form.setFieldValue('username', 'slow')
    expect(form.errors.value.username).toBeUndefined()

    const slowValidation = form.touchField('username')
    expect(form.touched.value.username).toBe(true)

    // Newer validation finishes first, then reset, then slow response resolves
    await form.validateField('username')
    form.reset()
    resolveFirst('Usuario ocupado')
    await slowValidation
    expect(form.errors.value.username).toBeUndefined()
  })
})
