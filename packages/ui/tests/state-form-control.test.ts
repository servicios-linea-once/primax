// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import {
  PXFormControl,
  useFormControlContext,
  type PXFormControlContext,
} from '../src/state/formControl'

describe('useFormControl and PXFormControl', () => {
  it('returns null outside PXFormControl provider', () => {
    let found: PXFormControlContext | null | undefined
    mount(
      defineComponent({
        setup() {
          found = useFormControlContext()
          return () => h('div')
        },
      }),
    )
    expect(found).toBeNull()
  })

  it('links deterministic generated id, label, description, error and deduplicates describedBy', async () => {
    let captured!: PXFormControlContext
    const Consumer = defineComponent({
      setup() {
        captured = useFormControlContext()!
        return () =>
          h('div', [
            h('label', captured.labelAttrs.value, 'Email'),
            h('input', captured.controlAttrs.value),
            captured.descriptionAttrs.value
              ? h('p', captured.descriptionAttrs.value, 'Help')
              : null,
            captured.errorAttrs.value
              ? h('span', captured.errorAttrs.value, 'Invalid')
              : null,
          ])
      },
    })

    const wrapper = mount(
      defineComponent({
        props: {
          id: String,
          name: String,
          required: Boolean,
          disabled: Boolean,
          readonly: Boolean,
          description: String,
          error: [String, Boolean],
          extraDescribedBy: String,
        },
        setup(props) {
          return () =>
            h(
              PXFormControl,
              {
                id: props.id,
                name: props.name,
                required: props.required,
                disabled: props.disabled,
                readonly: props.readonly,
                description: props.description,
                error: props.error,
                extraDescribedBy: props.extraDescribedBy,
              },
              { default: () => h(Consumer) },
            )
        },
      }),
      {
        props: {
          name: 'email',
          required: true,
          disabled: false,
          readonly: true,
          description: 'Work email',
          error: '',
          extraDescribedBy: 'hint-1 hint-1',
        },
      },
    )

    expect(captured.id.value.length).toBeGreaterThan(0)
    expect(captured.labelAttrs.value.for).toBe(captured.id.value)
    expect(captured.controlAttrs.value['aria-labelledby']).toBe(
      captured.labelAttrs.value.id,
    )
    expect(captured.controlAttrs.value.name).toBe('email')
    expect(captured.controlAttrs.value.required).toBe(true)
    expect(captured.controlAttrs.value.disabled).toBeUndefined()
    expect(captured.controlAttrs.value.readonly).toBe(true)
    expect(captured.invalid.value).toBe(false)
    expect(captured.errorId.value).toBeUndefined()
    expect(captured.controlAttrs.value['aria-invalid']).toBeUndefined()
    expect(captured.describedBy.value).toBe(
      `hint-1 ${captured.descriptionId.value}`,
    )

    await wrapper.setProps({
      id: 'custom-email',
      error: 'Required',
      extraDescribedBy: 'custom-email-error hint-2',
    })
    await nextTick()

    expect(captured.id.value).toBe('custom-email')
    expect(captured.invalid.value).toBe(true)
    expect(captured.errorId.value).toBe('custom-email-error')
    expect(captured.controlAttrs.value['aria-invalid']).toBe('true')
    expect(captured.errorAttrs.value).toEqual({
      id: 'custom-email-error',
      role: 'alert',
    })
    // Deduplicated: custom-email-error appears only once
    expect(captured.describedBy.value).toBe(
      'custom-email-error hint-2 custom-email-description',
    )

    await wrapper.setProps({ error: false })
    await nextTick()
    expect(captured.invalid.value).toBe(false)
    expect(captured.errorId.value).toBeUndefined()
  })

  it('exposes unwrapped control via scoped slot for h() and compiled Vue templates', () => {
    const hWrapper = mount(PXFormControl, {
      props: { id: 'field-a' },
      slots: {
        default: ({
          control,
        }: {
          control: { controlAttrs: Record<string, unknown> }
        }) => h('input', control.controlAttrs),
      },
    })
    expect(hWrapper.element.tagName).toBe('INPUT')
    expect(hWrapper.attributes('id')).toBe('field-a')
    hWrapper.unmount()

    const tplWrapper = mount({
      components: { PXFormControl },
      template: `
        <PXFormControl id="tpl-field" description="Help" error="Req">
          <template #default="{ control }">
            <div>
              <label v-bind="control.labelAttrs">Name</label>
              <input v-bind="control.controlAttrs" />
              <span v-bind="control.errorAttrs">Req</span>
            </div>
          </template>
        </PXFormControl>
      `,
    })
    const input = tplWrapper.find('input')
    expect(input.attributes('__v_isref')).toBeUndefined()
    expect(input.attributes('id')).toBe('tpl-field')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(
      'tpl-field-description tpl-field-error',
    )
    expect(tplWrapper.find('span').attributes('role')).toBe('alert')
    tplWrapper.unmount()
  })
})
