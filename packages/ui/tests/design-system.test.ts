// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import {
  PXButton,
  PXDialog,
  PXInput,
  PXTable,
  providePXLocale,
  resolveGradient,
  resolveResponsive,
} from '../src'
import {
  buttonSizeClasses,
  resolveButtonClasses,
} from '../src/components/button/button.styles'
import { resolvePt } from '../src/internal/customization'

describe('Design System contracts (DS.016, DS.017, DS.022-DS.025, DS.030)', () => {
  it('sanitizes unsafe pass-through attributes and preserves reserved attrs', () => {
    const clean = resolvePt(
      {
        id: 'override-id',
        'data-test': 'ok',
        'aria-label': 'safe',
        onclick: 'alert(1)',
        innerHTML: '<b>xss</b>',
        formaction: 'https://evil.test',
        href: 'javascript:alert(1)',
        src: 'https://example.org/icon.svg',
      },
      ['id'],
    )
    expect(clean).toEqual({
      'data-test': 'ok',
      'aria-label': 'safe',
      src: 'https://example.org/icon.svg',
    })
  })

  it('builds linear, radial, and conic gradients safely', () => {
    expect(
      resolveGradient({
        type: 'linear',
        angle: 90,
        from: 'var(--px-primary)',
        via: 'var(--px-secondary)',
        to: 'var(--px-info)',
        animated: true,
      }),
    ).toEqual({
      image:
        'linear-gradient(90deg, var(--px-primary), var(--px-secondary), var(--px-info))',
      animated: true,
    })
    expect(
      resolveGradient({ type: 'radial', from: '#111', to: '#999' }),
    ).toEqual({
      image: 'radial-gradient(circle, #111, #999)',
      animated: false,
    })
    expect(
      resolveGradient({
        type: 'conic',
        angle: '45deg',
        from: 'url(evil)',
        to: 'oklch(0.6 0.2 260)',
      }),
    ).toEqual({
      image: 'conic-gradient(from 45deg, var(--px-tone), oklch(0.6 0.2 260))',
      animated: false,
    })
  })

  it('supports ui slots, pt attrs, gradient prop, and 2xs-3xl sizes on PXButton without losing security', () => {
    const wrapper = mount(PXButton, {
      props: {
        href: '#destino',
        variant: 'gradient',
        size: '2xl',
        gradient: {
          type: 'radial',
          from: 'var(--px-primary)',
          to: 'var(--px-secondary)',
          animated: true,
        },
        ui: { root: 'custom-root', label: 'custom-label' },
        pt: {
          root: { 'data-px': 'btn', href: 'javascript:alert(1)' },
          label: { 'data-slot': 'label' },
        },
      },
      slots: { default: 'Continuar' },
    })
    const link = wrapper.get('a')
    expect(link.attributes('href')).toBe('#destino')
    expect(link.attributes('data-px')).toBe('btn')
    expect(link.classes()).toContain('custom-root')
    expect(link.classes()).toContain('px-button-gradient-animated')
    expect(link.classes()).toContain('min-h-(--px-control-2xl)')
    expect(link.attributes('style')).toContain(
      'radial-gradient(circle, var(--px-primary), var(--px-secondary))',
    )
    expect(wrapper.get('span[data-slot="label"]').classes()).toContain(
      'custom-label',
    )
  })

  it('supports size, ui slots, and protected pt attributes on PXInput', () => {
    const wrapper = mount(PXInput, {
      props: {
        modelValue: 'Ana',
        label: 'Nombre',
        id: 'name-field',
        error: 'Requerido',
        size: 'xl',
        ui: {
          root: 'in-root',
          label: 'in-label',
          input: 'in-ctrl',
          error: 'in-err',
        },
        pt: {
          input: { id: 'evil', 'aria-invalid': 'false', 'data-track': 'name' },
        },
      },
    })
    const input = wrapper.get('input')
    expect(input.attributes('id')).toBe('name-field')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('data-track')).toBe('name')
    expect(input.attributes('style')).toContain('--px-control-xl')
    expect(wrapper.get('.in-root').exists()).toBe(true)
    expect(wrapper.get('label').classes()).toContain('in-label')
    expect(wrapper.get('[role="alert"]').classes()).toContain('in-err')
  })

  it('renders English strings via providePXLocale and prop overrides on PXDialog and PXTable', () => {
    const host = defineComponent({
      setup() {
        providePXLocale('en')
        return () =>
          h('div', [
            h(
              PXDialog,
              { title: 'Confirm', modelValue: false },
              { default: () => 'Body' },
            ),
            h(PXTable, {
              caption: 'Users',
              columns: [{ key: 'name', label: 'Name', sortable: true }],
              rows: [],
              rowKey: 'id',
              selectable: true,
              pageSize: 2,
              messages: { tableEmpty: 'Nothing yet' },
            }),
          ])
      },
    })
    const wrapper = mount(host)
    expect(wrapper.get('dialog footer button').text()).toBe('Close')
    expect(
      wrapper.get('thead input[type="checkbox"]').attributes('aria-label'),
    ).toBe('Select all rows across all pages')
    expect(wrapper.get('tbody [role="status"]').text()).toBe('Nothing yet')
  })

  it('applies compound variants cleanly (square, block link, pill) (DS.022)', () => {
    const square = new Set(
      resolveButtonClasses({ size: 'lg', square: true, pill: true }).split(
        /\s+/,
      ),
    )
    expect(square).toContain('aspect-square')
    expect(square).toContain('px-0')
    expect(square).toContain('px-button-pill')

    const blockLink = new Set(
      resolveButtonClasses({ variant: 'link', block: true }).split(/\s+/),
    )
    expect(blockLink).toContain('w-full')
    expect(blockLink).toContain('justify-start')
    expect(blockLink).toContain('px-0')
  })

  it('resolves SSR-safe responsive variants with safe fallback on invalid input (DS.023)', () => {
    expect(
      resolveResponsive(
        { base: 'sm', md: 'lg', xl: 'xl' },
        buttonSizeClasses,
        'md',
      ),
    ).toBe(
      'min-h-(--px-control-sm) px-3 text-sm md:min-h-(--px-control-lg) md:px-5 md:text-base xl:min-h-(--px-control-xl) xl:px-6 xl:text-base',
    )
    expect(resolveResponsive({}, buttonSizeClasses, 'md')).toBe(
      buttonSizeClasses.md,
    )
    const wrapper = mount(PXButton, {
      props: { size: { base: 'sm', lg: 'xl' } },
      slots: { default: 'Responsive' },
    })
    expect(wrapper.classes()).toContain('min-h-(--px-control-sm)')
    expect(wrapper.classes()).toContain('lg:min-h-(--px-control-xl)')
  })

  it('renders leading and trailing slots and replaces leading with spinner while loading (BASIC.006)', async () => {
    const wrapper = mount(PXButton, {
      props: {
        loading: false,
        ui: { leading: 'slot-lead', trailing: 'slot-trail' },
      },
      slots: {
        leading: '←',
        default: 'Guardar',
        trailing: '→',
      },
    })
    expect(wrapper.get('.slot-lead').text()).toBe('←')
    expect(wrapper.get('.slot-trail').text()).toBe('→')
    expect(wrapper.text()).toContain('Guardar')

    await wrapper.setProps({ loading: true })
    expect(wrapper.find('.slot-lead').exists()).toBe(false)
    expect(wrapper.get('[aria-hidden="true"]').classes()).toContain(
      'motion-safe:animate-spin',
    )
    expect(wrapper.get('.slot-trail').text()).toBe('→')
    expect(wrapper.text()).toContain('Guardar')
  })
})
