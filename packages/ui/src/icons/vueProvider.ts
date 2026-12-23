import type { Component } from 'vue'
import { defineIconAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconDefinition,
  type PXIconSource,
} from './contracts'
import { DEFAULT_ICON_VIEW_BOX, sanitizeViewBox } from './sanitizeSvg'

export type PXVueIconComponent = Component

export type PXVueIconSource =
  | PXVueIconComponent
  | (() => Promise<PXVueIconComponent | { default: PXVueIconComponent }>)

export interface PXVueIconProviderOptions {
  name?: string
  collection?: string
  icons: Record<string, PXVueIconSource>
  priority?: number
  viewBox?: string
}

export function isVueComponentObject(value: unknown): value is Component {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    typeof record.render === 'function' ||
    typeof record.setup === 'function' ||
    typeof record.template === 'string'
  )
}

function unwrapVueComponent(loaded: unknown): Component | null {
  if (isVueComponentObject(loaded) || typeof loaded === 'function') {
    return loaded as Component
  }
  if (loaded && typeof loaded === 'object' && 'default' in loaded) {
    const def = (loaded as { default: unknown }).default
    if (isVueComponentObject(def) || typeof def === 'function') {
      return def as Component
    }
  }
  return null
}

export function createVueIconProvider(
  options: PXVueIconProviderOptions,
): PXIconAdapter {
  const collection =
    typeof options.collection === 'string' && options.collection.trim()
      ? options.collection.trim()
      : DEFAULT_ICON_COLLECTION
  const adapterName =
    typeof options.name === 'string' && options.name.trim()
      ? options.name.trim()
      : `vue:${collection}`
  const viewBox = sanitizeViewBox(options.viewBox, DEFAULT_ICON_VIEW_BOX)
  const entries = new Map<string, PXVueIconSource>()

  if (options.icons && typeof options.icons === 'object') {
    for (const key of Object.keys(options.icons)) {
      if (isUnsafeIconKey(key)) continue
      const source = options.icons[key]
      if (isVueComponentObject(source) || typeof source === 'function') {
        entries.set(key, source)
      }
    }
  }

  function toDefinition(
    ref: PXIconSource,
    component: Component,
  ): PXIconDefinition {
    return {
      format: 'component',
      collection: ref.collection,
      name: ref.name,
      viewBox,
      component,
    }
  }

  return defineIconAdapter({
    name: adapterName,
    priority: options.priority ?? 0,
    supports: (ref) =>
      ref.valid &&
      ref.collection === collection &&
      !isUnsafeIconKey(ref.name) &&
      entries.has(ref.name),
    resolve: (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const source = entries.get(ref.name)
      if (!isVueComponentObject(source)) return null
      return toDefinition(ref, source)
    },
    load: async (ref) => {
      if (
        !ref.valid ||
        ref.collection !== collection ||
        isUnsafeIconKey(ref.name)
      ) {
        return null
      }
      const source = entries.get(ref.name)
      if (isVueComponentObject(source)) {
        return toDefinition(ref, source)
      }
      if (typeof source !== 'function') return null
      try {
        const raw = await source()
        const component = unwrapVueComponent(raw)
        if (!component) return null
        return toDefinition(ref, component)
      } catch {
        return null
      }
    },
  })
}
