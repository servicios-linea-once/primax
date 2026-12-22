import { cx } from './core'

export type PXClassValue = string | readonly string[]
export type PXVariantMap = Record<string, Record<string, PXClassValue>>

type StringToBoolean<T> = T extends 'true' | 'false' ? boolean : T

export type PXVariantProps<V extends PXVariantMap> = {
  [K in keyof V]?: StringToBoolean<keyof V[K] & string>
}

export type PXCompoundVariant<V extends PXVariantMap> = {
  [K in keyof V]?:
    | StringToBoolean<keyof V[K] & string>
    | readonly StringToBoolean<keyof V[K] & string>[]
} & {
  class: PXClassValue
}

export interface PXVariantConfig<V extends PXVariantMap = PXVariantMap> {
  base?: PXClassValue
  variants?: V
  defaultVariants?: PXVariantProps<V>
  compoundVariants?: readonly PXCompoundVariant<V>[]
}

export type PXSlotVariantMap<S extends string> = Record<
  string,
  Record<string, Partial<Record<S, PXClassValue>>>
>

export type PXCompoundSlot<S extends string, V extends PXSlotVariantMap<S>> = {
  [K in keyof V]?:
    | StringToBoolean<keyof V[K] & string>
    | readonly StringToBoolean<keyof V[K] & string>[]
} & {
  slots: readonly S[]
  class: PXClassValue
}

export interface PXSlotVariantConfig<
  S extends string = string,
  V extends PXSlotVariantMap<S> = PXSlotVariantMap<S>,
> {
  slots: Record<S, PXClassValue>
  variants?: V
  defaultVariants?: { [K in keyof V]?: StringToBoolean<keyof V[K] & string> }
  compoundSlots?: readonly PXCompoundSlot<S, V>[]
}

function normalizeValue(value: unknown): string | undefined {
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value)
  }
  return undefined
}

function dedupeClasses(raw: string): string {
  const seen = new Set<string>()
  const out: string[] = []
  for (const token of raw.split(/\s+/)) {
    if (!token || seen.has(token)) continue
    seen.add(token)
    out.push(token)
  }
  return out.join(' ')
}

function matchesCondition(
  condition: Record<string, unknown>,
  resolved: Record<string, string | undefined>,
  skipKeys: ReadonlySet<string>,
): boolean {
  for (const key of Object.keys(condition)) {
    if (skipKeys.has(key)) continue
    const expected = condition[key]
    if (expected === undefined) continue
    const actual = Object.hasOwn(resolved, key) ? resolved[key] : undefined
    if (actual === undefined) return false
    if (Array.isArray(expected)) {
      if (
        !expected.some((item) => {
          const norm = normalizeValue(item)
          return norm !== undefined && norm === actual
        })
      ) {
        return false
      }
    } else {
      const norm = normalizeValue(expected)
      if (norm === undefined || norm !== actual) return false
    }
  }
  return true
}

const VARIANT_SKIP_KEYS = new Set(['class'])
const SLOT_SKIP_KEYS = new Set(['class', 'slots'])

export function createVariantEngine<V extends PXVariantMap>(
  config: PXVariantConfig<V>,
): (props?: PXVariantProps<V> & { class?: PXClassValue }) => string {
  return (props) => {
    const parts: string[] = []
    if (config.base) parts.push(cx(config.base))

    const resolved: Record<string, string | undefined> = Object.create(null)
    const variants = config.variants
    const defaults = config.defaultVariants as
      Record<string, unknown> | undefined
    const input = props as Record<string, unknown> | undefined

    if (variants) {
      for (const key of Object.keys(variants)) {
        const raw =
          input && Object.hasOwn(input, key) && input[key] !== undefined
            ? input[key]
            : defaults && Object.hasOwn(defaults, key)
              ? defaults[key]
              : undefined
        const norm = normalizeValue(raw)
        resolved[key] = norm
        const map = variants[key]
        if (norm !== undefined && map && Object.hasOwn(map, norm)) {
          parts.push(cx(map[norm]))
        }
      }
    }

    if (config.compoundVariants) {
      for (const rule of config.compoundVariants) {
        if (
          matchesCondition(
            rule as Record<string, unknown>,
            resolved,
            VARIANT_SKIP_KEYS,
          )
        ) {
          parts.push(cx(rule.class))
        }
      }
    }

    if (props?.class) parts.push(cx(props.class))
    return dedupeClasses(parts.join(' '))
  }
}

export function createSlotVariants<
  S extends string,
  V extends PXSlotVariantMap<S>,
>(
  config: PXSlotVariantConfig<S, V>,
): (props?: {
  [K in keyof V]?: StringToBoolean<keyof V[K] & string>
}) => Record<S, string> {
  const slotNames = Object.keys(config.slots) as S[]
  return (props) => {
    const buckets: Record<string, string[]> = Object.create(null)
    for (const slot of slotNames) {
      buckets[slot] = [cx(config.slots[slot])]
    }

    const resolved: Record<string, string | undefined> = Object.create(null)
    const defaults = config.defaultVariants as
      Record<string, unknown> | undefined
    const input = props as Record<string, unknown> | undefined

    if (config.variants) {
      for (const key of Object.keys(config.variants)) {
        const raw =
          input && Object.hasOwn(input, key) && input[key] !== undefined
            ? input[key]
            : defaults && Object.hasOwn(defaults, key)
              ? defaults[key]
              : undefined
        const norm = normalizeValue(raw)
        resolved[key] = norm
        const map = config.variants[key]
        if (norm !== undefined && map && Object.hasOwn(map, norm)) {
          const slotMap = map[norm]
          if (slotMap) {
            for (const slot of Object.keys(slotMap) as S[]) {
              const cls = slotMap[slot]
              if (cls && Object.hasOwn(buckets, slot)) {
                buckets[slot]!.push(cx(cls))
              }
            }
          }
        }
      }
    }

    if (config.compoundSlots) {
      for (const rule of config.compoundSlots) {
        if (
          matchesCondition(
            rule as Record<string, unknown>,
            resolved,
            SLOT_SKIP_KEYS,
          )
        ) {
          const cls = cx(rule.class)
          for (const slot of rule.slots) {
            if (Object.hasOwn(buckets, slot)) buckets[slot]!.push(cls)
          }
        }
      }
    }

    const result = {} as Record<S, string>
    for (const slot of slotNames) {
      result[slot] = dedupeClasses(buckets[slot]!.join(' '))
    }
    return result
  }
}
