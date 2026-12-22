import {
  Comment,
  Fragment,
  Text,
  cloneVNode,
  defineComponent,
  h,
  normalizeClass,
  type VNode,
} from 'vue'
import { mergeClass } from '../internal/customization'

type EventHandler = (...args: unknown[]) => void

const EVENT_HANDLER_RE = /^on[A-Z]/

function isEventKey(key: string): boolean {
  return EVENT_HANDLER_RE.test(key)
}

function toHandlers(value: unknown): EventHandler[] {
  if (typeof value === 'function') return [value as EventHandler]
  if (Array.isArray(value)) {
    return value.filter((fn): fn is EventHandler => typeof fn === 'function')
  }
  return []
}

function parseStyleObject(value: unknown): Record<string, unknown> {
  if (!value) return {}
  if (Array.isArray(value)) {
    return value.reduce<Record<string, unknown>>(
      (acc, item) => ({ ...acc, ...parseStyleObject(item) }),
      {},
    )
  }
  if (typeof value === 'string') {
    const out: Record<string, unknown> = {}
    for (const part of value.split(';')) {
      const colon = part.indexOf(':')
      if (colon <= 0) continue
      const key = part.slice(0, colon).trim()
      const val = part.slice(colon + 1).trim()
      if (key && val) out[key] = val
    }
    return out
  }
  if (typeof value === 'object') {
    return { ...(value as Record<string, unknown>) }
  }
  return {}
}

function mergeSlotProps(
  slotAttrs: Record<string, unknown>,
  childProps: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = {}
  const keys = new Set([...Object.keys(slotAttrs), ...Object.keys(childProps)])

  for (const key of keys) {
    const slotVal = slotAttrs[key]
    const childVal = childProps[key]

    if (key === 'class') {
      const cls = mergeClass(normalizeClass(slotVal), normalizeClass(childVal))
      if (cls) merged.class = cls
      continue
    }

    if (key === 'style') {
      const style = {
        ...parseStyleObject(slotVal),
        ...parseStyleObject(childVal),
      }
      if (Object.keys(style).length > 0) merged.style = style
      continue
    }

    if (isEventKey(key)) {
      const handlers = [...toHandlers(slotVal), ...toHandlers(childVal)]
      if (handlers.length === 1) {
        merged[key] = handlers[0]
      } else if (handlers.length > 1) {
        merged[key] = (...args: unknown[]) => {
          for (const handler of handlers) handler(...args)
        }
      }
      continue
    }

    const value = childVal !== undefined ? childVal : slotVal
    if (value !== undefined) merged[key] = value
  }

  return merged
}

function isMeaningfulVNode(vnode: VNode): boolean {
  if (vnode.type === Comment) return false
  if (vnode.type === Text) {
    return (
      typeof vnode.children === 'string' && vnode.children.trim().length > 0
    )
  }
  return true
}

function collectMeaningfulVNodes(nodes: VNode[]): VNode[] {
  const result: VNode[] = []
  for (const node of nodes) {
    if (!isMeaningfulVNode(node)) continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      result.push(...collectMeaningfulVNodes(node.children as VNode[]))
      continue
    }
    result.push(node)
  }
  return result
}

export const PXSlot = defineComponent({
  name: 'PXSlot',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => {
      const raw = slots.default?.() ?? []
      const children = collectMeaningfulVNodes(raw)
      const first = children[0]
      if (!first) return null

      const merged = mergeSlotProps(
        attrs as Record<string, unknown>,
        (first.props ?? {}) as Record<string, unknown>,
      )
      // Avoid Vue's cloneVNode merging extraProps a second time (which duplicates handlers).
      const cloned = cloneVNode(first, undefined, true)
      cloned.props = merged

      if (children.length === 1) return cloned
      return h(Fragment, null, [cloned, ...children.slice(1)])
    }
  },
})
