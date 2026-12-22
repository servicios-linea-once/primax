import {
  computed,
  defineComponent,
  inject,
  provide,
  useId,
  type ComputedRef,
  type InjectionKey,
  type PropType,
  type SlotsType,
} from 'vue'

export interface PXFormControlOptions {
  id?: () => string | undefined
  name?: () => string | undefined
  required?: () => boolean | undefined
  disabled?: () => boolean | undefined
  readonly?: () => boolean | undefined
  error?: () => string | boolean | undefined
  description?: () => string | undefined
  extraDescribedBy?: () => string | undefined
}

export interface PXFormControlAttrs {
  id: string
  name?: string
  required?: true
  disabled?: true
  readonly?: true
  'aria-invalid'?: 'true'
  'aria-describedby'?: string
  'aria-labelledby': string
}

export interface PXFormControlContext {
  id: ComputedRef<string>
  labelId: ComputedRef<string>
  descriptionId: ComputedRef<string | undefined>
  errorId: ComputedRef<string | undefined>
  name: ComputedRef<string | undefined>
  required: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  readonly: ComputedRef<boolean>
  invalid: ComputedRef<boolean>
  describedBy: ComputedRef<string | undefined>
  controlAttrs: ComputedRef<PXFormControlAttrs>
  labelAttrs: ComputedRef<{ id: string; for: string }>
  descriptionAttrs: ComputedRef<{ id: string } | undefined>
  errorAttrs: ComputedRef<{ id: string; role: 'alert' } | undefined>
}

export interface PXFormControlSnapshot {
  id: string
  labelId: string
  descriptionId: string | undefined
  errorId: string | undefined
  name: string | undefined
  required: boolean
  disabled: boolean
  readonly: boolean
  invalid: boolean
  describedBy: string | undefined
  controlAttrs: PXFormControlAttrs
  labelAttrs: { id: string; for: string }
  descriptionAttrs: { id: string } | undefined
  errorAttrs: { id: string; role: 'alert' } | undefined
}

const FORM_CONTROL_KEY: InjectionKey<PXFormControlContext> = Symbol.for(
  'PXFormControlContext',
)

function hasValue(input: string | boolean | undefined): boolean {
  if (typeof input === 'boolean') return input
  if (typeof input === 'string') return input.trim().length > 0
  return false
}

export function useFormControl(
  options: PXFormControlOptions = {},
): PXFormControlContext {
  const generatedId = useId()
  const id = computed(() => {
    const custom = options.id?.()?.trim()
    return custom || generatedId
  })
  const labelId = computed(() => `${id.value}-label`)
  const name = computed(() => options.name?.() || undefined)
  const required = computed(() => Boolean(options.required?.()))
  const disabled = computed(() => Boolean(options.disabled?.()))
  const readonly = computed(() => Boolean(options.readonly?.()))
  const hasDescription = computed(() => hasValue(options.description?.()))
  const invalid = computed(() => hasValue(options.error?.()))

  const descriptionId = computed(() =>
    hasDescription.value ? `${id.value}-description` : undefined,
  )
  const errorId = computed(() =>
    invalid.value ? `${id.value}-error` : undefined,
  )

  const describedBy = computed(() => {
    const tokens = new Set<string>()
    const extra = options.extraDescribedBy?.()
    if (extra) {
      for (const token of extra.split(/\s+/)) {
        if (token) tokens.add(token)
      }
    }
    if (descriptionId.value) tokens.add(descriptionId.value)
    if (errorId.value) tokens.add(errorId.value)
    return tokens.size > 0 ? Array.from(tokens).join(' ') : undefined
  })

  const controlAttrs = computed<PXFormControlAttrs>(() => {
    const attrs: PXFormControlAttrs = {
      id: id.value,
      'aria-labelledby': labelId.value,
    }
    if (name.value) attrs.name = name.value
    if (required.value) attrs.required = true
    if (disabled.value) attrs.disabled = true
    if (readonly.value) attrs.readonly = true
    if (invalid.value) attrs['aria-invalid'] = 'true'
    if (describedBy.value) attrs['aria-describedby'] = describedBy.value
    return attrs
  })

  const labelAttrs = computed(() => ({
    id: labelId.value,
    for: id.value,
  }))

  const descriptionAttrs = computed(() =>
    descriptionId.value ? { id: descriptionId.value } : undefined,
  )

  const errorAttrs = computed(() =>
    errorId.value ? { id: errorId.value, role: 'alert' as const } : undefined,
  )

  const context: PXFormControlContext = {
    id,
    labelId,
    descriptionId,
    errorId,
    name,
    required,
    disabled,
    readonly,
    invalid,
    describedBy,
    controlAttrs,
    labelAttrs,
    descriptionAttrs,
    errorAttrs,
  }

  provide(FORM_CONTROL_KEY, context)
  return context
}

export function useFormControlContext(): PXFormControlContext | null {
  return inject(FORM_CONTROL_KEY, null)
}

export const PXFormControl = defineComponent({
  name: 'PXFormControl',
  props: {
    id: { type: String, default: undefined },
    name: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    error: {
      type: [String, Boolean] as PropType<string | boolean | undefined>,
      default: undefined,
    },
    description: { type: String, default: undefined },
    extraDescribedBy: { type: String, default: undefined },
  },
  slots: Object as SlotsType<{
    default: { control: PXFormControlSnapshot }
  }>,
  setup(props, { slots }) {
    const c = useFormControl({
      id: () => props.id,
      name: () => props.name,
      required: () => props.required,
      disabled: () => props.disabled,
      readonly: () => props.readonly,
      error: () => props.error,
      description: () => props.description,
      extraDescribedBy: () => props.extraDescribedBy,
    })
    return () => {
      const control: PXFormControlSnapshot = {
        id: c.id.value,
        labelId: c.labelId.value,
        descriptionId: c.descriptionId.value,
        errorId: c.errorId.value,
        name: c.name.value,
        required: c.required.value,
        disabled: c.disabled.value,
        readonly: c.readonly.value,
        invalid: c.invalid.value,
        describedBy: c.describedBy.value,
        controlAttrs: c.controlAttrs.value,
        labelAttrs: c.labelAttrs.value,
        descriptionAttrs: c.descriptionAttrs.value,
        errorAttrs: c.errorAttrs.value,
      }
      const nodes = slots.default?.({ control })
      return nodes?.length === 1 ? nodes[0] : nodes
    }
  },
})
