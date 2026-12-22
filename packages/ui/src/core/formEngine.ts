import { computed, ref, shallowRef, type ComputedRef, type Ref } from 'vue'
import { isPlainObject, isUnsafeKey } from './core'

export type PXFormValidateOn = 'change' | 'blur' | 'submit'

export type PXFieldRule<V = unknown> = (
  value: V,
  values: Record<string, unknown>,
) => string | null | undefined | Promise<string | null | undefined>

export interface PXFormEngineOptions<T extends Record<string, unknown>> {
  initialValues: T
  rules?: Partial<{
    [K in keyof T]: PXFieldRule<T[K]> | readonly PXFieldRule<T[K]>[]
  }>
  validateOn?: PXFormValidateOn
}

export interface PXFormEngine<T extends Record<string, unknown>> {
  values: Ref<T>
  errors: Readonly<Ref<Partial<Record<keyof T, string>>>>
  touched: Readonly<Ref<Partial<Record<keyof T, boolean>>>>
  dirty: ComputedRef<boolean>
  isValid: ComputedRef<boolean>
  isSubmitting: Readonly<Ref<boolean>>
  submitCount: Readonly<Ref<number>>
  setFieldValue: <K extends keyof T>(field: K, value: T[K]) => Promise<boolean>
  touchField: <K extends keyof T>(field: K) => Promise<boolean>
  setFieldError: <K extends keyof T>(
    field: K,
    message: string | null | undefined,
  ) => void
  validateField: <K extends keyof T>(field: K) => Promise<boolean>
  validate: () => Promise<boolean>
  reset: (nextInitial?: T) => void
  handleSubmit: (
    onValid: (values: T) => void | Promise<void>,
    onInvalid?: (errors: Partial<Record<keyof T, string>>) => void,
  ) => Promise<boolean>
}

function cloneValue<V>(value: V): V {
  if (value instanceof Date) return new Date(value.getTime()) as unknown as V
  if (Array.isArray(value)) return value.map(cloneValue) as unknown as V
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value)) {
      if (isUnsafeKey(key)) continue
      out[key] = cloneValue(value[key])
    }
    return out as V
  }
  return value
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (a instanceof Date && b instanceof Date) {
    return Object.is(a.getTime(), b.getTime())
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => deepEqual(item, b[i]))
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keysA = Object.keys(a)
    const keysB = Object.keys(b)
    return (
      keysA.length === keysB.length &&
      keysA.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]))
    )
  }
  return false
}

export function createFormEngine<T extends Record<string, unknown>>(
  options: PXFormEngineOptions<T>,
): PXFormEngine<T> {
  const validateOn = options.validateOn ?? 'submit'
  let snapshot = cloneValue(options.initialValues)
  const values = ref<T>(cloneValue(snapshot)) as Ref<T>
  const errors = shallowRef<Partial<Record<keyof T, string>>>({})
  const touched = shallowRef<Partial<Record<keyof T, boolean>>>({})
  const isSubmitting = ref(false)
  const submitCount = ref(0)

  let resetGen = 0
  let activeSubmits = 0
  const fieldGen = new Map<keyof T, number>()

  const dirty = computed(() => !deepEqual(values.value, snapshot))
  const isValid = computed(() => Object.keys(errors.value).length === 0)

  function hasFieldError<K extends keyof T>(field: K): boolean {
    return Object.hasOwn(errors.value, field) && Boolean(errors.value[field])
  }

  function setFieldError<K extends keyof T>(
    field: K,
    message: string | null | undefined,
  ) {
    if (isUnsafeKey(String(field))) return
    const next = { ...errors.value }
    if (message && message.trim()) next[field] = message.trim()
    else delete next[field]
    errors.value = next
  }

  async function validateField<K extends keyof T>(field: K): Promise<boolean> {
    if (isUnsafeKey(String(field))) return true
    const currentReset = resetGen
    const nextGen = (fieldGen.get(field) ?? 0) + 1
    fieldGen.set(field, nextGen)

    const rawRules = options.rules?.[field]
    const list = !rawRules
      ? []
      : Array.isArray(rawRules)
        ? rawRules
        : [rawRules]
    for (const rule of list) {
      const msg = await rule(
        values.value[field],
        values.value as Record<string, unknown>,
      )
      if (currentReset !== resetGen || fieldGen.get(field) !== nextGen) {
        return false
      }
      if (typeof msg === 'string' && msg.trim()) {
        setFieldError(field, msg)
        return false
      }
    }
    setFieldError(field, null)
    return true
  }

  async function validate(): Promise<boolean> {
    const currentReset = resetGen
    const keys = new Set<keyof T>([
      ...(Object.keys(snapshot) as Array<keyof T>),
      ...(options.rules ? (Object.keys(options.rules) as Array<keyof T>) : []),
    ])
    let ok = true
    for (const key of keys) {
      if (currentReset !== resetGen) return false
      const fieldOk = await validateField(key)
      if (currentReset !== resetGen) return false
      if (!fieldOk) ok = false
    }
    return ok && Object.keys(errors.value).length === 0
  }

  async function setFieldValue<K extends keyof T>(
    field: K,
    value: T[K],
  ): Promise<boolean> {
    if (isUnsafeKey(String(field))) return true
    values.value = { ...values.value, [field]: value }
    if (validateOn === 'change') return validateField(field)
    return !hasFieldError(field)
  }

  async function touchField<K extends keyof T>(field: K): Promise<boolean> {
    if (isUnsafeKey(String(field))) return true
    touched.value = { ...touched.value, [field]: true }
    if (validateOn === 'blur') return validateField(field)
    return !hasFieldError(field)
  }

  function reset(nextInitial?: T) {
    resetGen += 1
    fieldGen.clear()
    if (nextInitial) snapshot = cloneValue(nextInitial)
    values.value = cloneValue(snapshot)
    errors.value = {}
    touched.value = {}
  }

  async function handleSubmit(
    onValid: (vals: T) => void | Promise<void>,
    onInvalid?: (errs: Partial<Record<keyof T, string>>) => void,
  ): Promise<boolean> {
    const currentReset = resetGen
    submitCount.value += 1
    activeSubmits += 1
    isSubmitting.value = true
    try {
      const ok = await validate()
      if (currentReset !== resetGen) return false
      if (!ok) {
        onInvalid?.({ ...errors.value })
        return false
      }
      await onValid(cloneValue(values.value))
      return currentReset === resetGen
    } finally {
      activeSubmits -= 1
      isSubmitting.value = activeSubmits > 0
    }
  }

  return {
    values,
    errors,
    touched,
    dirty,
    isValid,
    isSubmitting,
    submitCount,
    setFieldValue,
    touchField,
    setFieldError,
    validateField,
    validate,
    reset,
    handleSubmit,
  }
}
