import { describe, expect, it } from 'vitest'
import {
  createSlotVariants,
  createVariantEngine,
} from '../src/core/variantEngine'

describe('createVariantEngine', () => {
  it('resolves base, defaultVariants, explicit false boolean, compoundVariants OR arrays, and deduplicates classes', () => {
    const button = createVariantEngine({
      base: 'px-btn inline-flex',
      variants: {
        variant: {
          solid: 'bg-primary text-on-primary',
          outline: 'border inline-flex',
        },
        size: {
          sm: 'h-8 text-sm',
          md: 'h-10 text-base',
        },
        pill: {
          true: 'rounded-full',
          false: 'rounded-md',
        },
      },
      defaultVariants: {
        variant: 'solid',
        size: 'md',
        pill: true,
      },
      compoundVariants: [
        {
          variant: ['solid', 'outline'],
          size: 'sm',
          class: 'px-2',
        },
        {
          variant: 'outline',
          pill: false,
          class: 'border-dashed',
        },
      ],
    })

    expect(button()).toBe(
      'px-btn inline-flex bg-primary text-on-primary h-10 text-base rounded-full',
    )
    // Explicit false must override defaultVariants: true
    expect(
      button({
        variant: 'outline',
        size: 'sm',
        pill: false,
        class: 'custom px-btn',
      }),
    ).toBe(
      'px-btn inline-flex border h-8 text-sm rounded-md px-2 border-dashed custom',
    )
  })
})

describe('createSlotVariants', () => {
  it('resolves named slots with variants, defaults, and compoundSlots', () => {
    const card = createSlotVariants({
      slots: {
        root: 'rounded border',
        title: 'font-semibold',
      },
      variants: {
        size: {
          sm: { root: 'p-2', title: 'text-sm' },
          lg: { root: 'p-6', title: 'text-lg' },
        },
      },
      defaultVariants: {
        size: 'sm',
      },
      compoundSlots: [
        {
          slots: ['root', 'title'],
          size: 'lg',
          class: 'tracking-tight',
        },
      ],
    })

    expect(card()).toEqual({
      root: 'rounded border p-2',
      title: 'font-semibold text-sm',
    })
    expect(card({ size: 'lg' })).toEqual({
      root: 'rounded border p-6 tracking-tight',
      title: 'font-semibold text-lg tracking-tight',
    })

    const safe = createVariantEngine({
      base: 'b',
      variants: { kind: { a: 'ka' } },
      compoundVariants: [{ kind: [null as unknown as 'a'], class: 'bad-null' }],
    })
    expect(safe()).toBe('b')

    const safeSlots = createSlotVariants({
      slots: { root: 'r' },
      variants: {
        kind: {
          a: { constructor: 'evil' } as Partial<Record<'root', string>>,
        },
      },
      compoundSlots: [
        {
          slots: ['toString' as 'root', 'root'],
          kind: 'a',
          class: 'ok',
        },
      ],
    })
    expect(() => safeSlots({ kind: 'a' })).not.toThrow()
    expect(safeSlots({ kind: 'a' })).toEqual({ root: 'r ok' })
  })
})
