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

  it('aborts validate/handleSubmit on mid-flight reset, tracks concurrent submits, and clones/compares Dates', async () => {
    const birthday = new Date(Date.UTC(2000, 0, 1))
    let releaseA!: (msg: string | null) => void
    const bRule = vi.fn(() => null)
    const onValid = vi.fn()
    const form = createFormEngine({
      initialValues: { a: '', b: '', birthday },
      rules: {
        a: () =>
          new Promise<string | null>((r) => {
            releaseA = r
          }),
        b: bRule,
      },
    })

    // Date cloning & equality
    birthday.setUTCFullYear(1999)
    expect(form.values.value.birthday.getUTCFullYear()).toBe(2000)
    await form.setFieldValue('birthday', new Date(Date.UTC(2000, 0, 1)))
    expect(form.dirty.value).toBe(false)

    // Mid-flight reset during handleSubmit must abort without calling bRule or onValid
    const submitP = form.handleSubmit(onValid)
    form.reset()
    releaseA(null)
    expect(await submitP).toBe(false)
    expect(bRule).not.toHaveBeenCalled()
    expect(onValid).not.toHaveBeenCalled()

    // Concurrent submits keep isSubmitting true until both settle
    let done1!: () => void
    let done2!: () => void
    let mark1!: () => void
    let mark2!: () => void
    const s1 = new Promise<void>((r) => (mark1 = r))
    const s2 = new Promise<void>((r) => (mark2 = r))
    const f2 = createFormEngine({ initialValues: { x: 'ok' } })
    const p1 = f2.handleSubmit(
      () =>
        new Promise<void>((r) => {
          done1 = r
          mark1()
        }),
    )
    const p2 = f2.handleSubmit(
      () =>
        new Promise<void>((r) => {
          done2 = r
          mark2()
        }),
    )
    await Promise.all([s1, s2])
    done2()
    await p2
    expect(f2.isSubmitting.value).toBe(true)
    done1()
    await p1
    expect(f2.isSubmitting.value).toBe(false)
  })
})
