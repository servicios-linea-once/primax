import { ICON_SIZE_MAP } from './config'
import {
  defineComponent,
  onMounted,
  shallowRef,
  watch,
  h,
  type Component,
  type PropType,
  type VNode,
} from 'vue'
import {
  isUnsafeIconKey,
  type PXIconDefinition,
  type PXIconSize,
} from './contracts'
import { resolveIconA11y } from './a11y'
import { createIconLoader, type PXIconLoader } from './loader'
import { sanitizeDefinition } from './npmPackageProvider'
import { usePXIcons, type PXIconContext } from './provider'

import {
  DEFAULT_ICON_VIEW_BOX,
  isSafeSpriteHref,
  parseSvgNodes,
  sanitizeViewBox,
  type PXSvgNodeDescriptor,
} from './sanitizeSvg'

export { parseSvgNodes, type PXSvgNodeDescriptor }

export { ICON_SIZE_MAP } from './config'

const BLOCKED_PXICON_ATTR_RE =
  /^(?:inner|outer)html$|^(?:textcontent|v-html|aria-hidden|role|aria-label|aria-labelledby|focusable)$/i

function filterIconAttrs(
  attrs: Record<string, unknown>,
): Record<string, unknown> {
  const safe: Record<string, unknown> = {}
  for (const key of Object.keys(attrs)) {
    if (isUnsafeIconKey(key) || BLOCKED_PXICON_ATTR_RE.test(key)) continue
    safe[key] = attrs[key]
  }
  return safe
}

export function resolveIconSize(
  size?: PXIconSize,
  fallback: PXIconSize = 'md',
): number {
  if (typeof size === 'number' && Number.isFinite(size) && size > 0) {
    return size
  }
  if (typeof size === 'string' && Object.hasOwn(ICON_SIZE_MAP, size)) {
    return ICON_SIZE_MAP[size as Exclude<PXIconSize, number>]
  }
  if (
    typeof fallback === 'number' &&
    Number.isFinite(fallback) &&
    fallback > 0
  ) {
    return fallback
  }
  if (typeof fallback === 'string' && Object.hasOwn(ICON_SIZE_MAP, fallback)) {
    return ICON_SIZE_MAP[fallback as Exclude<PXIconSize, number>]
  }
  return ICON_SIZE_MAP.md
}

function renderSvgNodes(nodes: readonly PXSvgNodeDescriptor[]): VNode[] {
  return nodes.map((node) =>
    h(
      node.tag,
      node.attrs,
      node.children.length > 0 ? renderSvgNodes(node.children) : undefined,
    ),
  )
}

const loaders = new WeakMap<PXIconContext, PXIconLoader>()

function loaderFor(context: PXIconContext) {
  let loader = loaders.get(context)
  if (!loader) {
    loader = createIconLoader(context)
    loaders.set(context, loader)
  }
  return loader
}

export const PXIcon = /* @__PURE__ */ defineComponent({
  name: 'PXIcon',
  inheritAttrs: false,
  props: {
    name: {
      type: [String, Object] as PropType<string | PXIconDefinition>,
      required: true,
    },
    size: {
      type: [String, Number] as PropType<PXIconSize>,
      default: undefined,
    },
    strokeWidth: {
      type: Number,
      default: undefined,
    },
    label: {
      type: String,
      default: undefined,
    },
    title: {
      type: String,
      default: undefined,
    },
    titleId: {
      type: String,
      default: undefined,
    },
    focusable: {
      type: Boolean,
      default: undefined,
    },
    decorative: {
      type: Boolean,
      default: undefined,
    },
    fallback: {
      type: [String, Object, null] as PropType<
        string | PXIconDefinition | null
      >,
      default: undefined,
    },
    lazy: { type: Boolean, default: false },
    spin: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { attrs }) {
    const context = usePXIcons()

    const loaded = shallowRef<PXIconDefinition | null>(null)
    const resolve = () =>
      context.resolve(props.name, { fallback: props.fallback })

    onMounted(() => {
      watch(
        () =>
          props.lazy && typeof props.name === 'string' ? props.name : null,
        async (name, _, onCleanup) => {
          loaded.value = null
          if (!name) return
          const sync = resolve()
          if (!sync.ref.valid || (sync.found && sync.source !== 'fallback'))
            return

          // Invalidate this consumer only. Other icons may share the request.
          let active = true
          onCleanup(() => {
            active = false
          })
          try {
            const loader = loaderFor(context)
            const { definition, ref } = await loader.load(name, {
              fallback: null,
            })
            if (!definition) return
            const safe = sanitizeDefinition(definition, ref, true)
            // An invalid response must not prevent a later explicit retry.
            if (!safe && loader.cache.get(ref.canonical) === definition) {
              loader.cache.delete(ref.canonical)
            }
            if (active) loaded.value = safe
          } catch {
            // Keep the synchronous fallback on failure.
          }
        },
        { immediate: true },
      )
    })

    return () => {
      const resolved = resolve()
      const def =
        resolved.found && resolved.source !== 'fallback'
          ? resolved.definition
          : (loaded.value ?? resolved.definition)
      if (!def) return null
      const safeAttrs = filterIconAttrs(attrs)
      const px = resolveIconSize(props.size, context.config.defaultSize)
      const strokeW = props.strokeWidth ?? context.config.defaultStrokeWidth
      const a11y = resolveIconA11y(
        {
          label:
            props.label?.trim() ||
            props.title?.trim() ||
            def.label?.trim() ||
            undefined,
          title: props.title,
          titleId: props.titleId,
          focusable: props.focusable,
          decorative: props.decorative,
        },
        context.config.decorativeByDefault,
      )
      const a11yAttrs = a11y.attrs as Record<string, unknown>
      const titleNode =
        !a11y.isDecorative && a11y.title && a11y.attrs['aria-labelledby']
          ? h('title', { id: a11y.attrs['aria-labelledby'] }, a11y.title)
          : null
      const nonSvgA11yAttrs: Record<string, unknown> =
        !a11y.isDecorative && a11y.title && a11y.attrs['aria-labelledby']
          ? {
              role: 'img',
              'aria-label': a11y.title,
              ...(a11y.attrs.focusable
                ? { focusable: a11y.attrs.focusable }
                : {}),
            }
          : a11yAttrs

      const baseClass = [
        safeAttrs.class,
        def.className,
        props.spin ? 'animate-spin' : undefined,
      ].filter(Boolean)

      if (def.format === 'svg') {
        const nodes = renderSvgNodes(parseSvgNodes(def.body ?? ''))
        const children = titleNode ? [titleNode, ...nodes] : nodes
        return h(
          'svg',
          {
            ...safeAttrs,
            xmlns: 'http://www.w3.org/2000/svg',
            viewBox: sanitizeViewBox(def.viewBox, DEFAULT_ICON_VIEW_BOX),
            width: px,
            height: px,
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': strokeW,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            class: baseClass.length > 0 ? baseClass : undefined,
            ...a11yAttrs,
          },
          children,
        )
      }

      if (def.format === 'sprite') {
        const safeHref = isSafeSpriteHref(def.href)
        if (!safeHref) return null
        const children = titleNode
          ? [titleNode, h('use', { href: safeHref })]
          : [h('use', { href: safeHref })]
        return h(
          'svg',
          {
            ...safeAttrs,
            viewBox: sanitizeViewBox(def.viewBox, DEFAULT_ICON_VIEW_BOX),
            width: px,
            height: px,
            fill: 'currentColor',
            class: baseClass.length > 0 ? baseClass : undefined,
            ...a11yAttrs,
          },
          children,
        )
      }

      if (def.format === 'component') {
        const comp = def.component
        if (!comp || (typeof comp !== 'object' && typeof comp !== 'function')) {
          return null
        }
        return h(comp as Component, {
          ...safeAttrs,
          width: px,
          height: px,
          class: baseClass.length > 0 ? baseClass : undefined,
          ...nonSvgA11yAttrs,
        })
      }

      if (def.format === 'css') {
        return h('span', {
          ...safeAttrs,
          style: {
            display: 'inline-block',
            width: `${px}px`,
            height: `${px}px`,
          },
          class: baseClass.length > 0 ? baseClass : undefined,
          ...nonSvgA11yAttrs,
        })
      }

      if (def.format === 'font') {
        return h(
          'span',
          {
            ...safeAttrs,
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: `${px}px`,
              lineHeight: 1,
            },
            class: baseClass.length > 0 ? baseClass : undefined,
            ...nonSvgA11yAttrs,
          },
          def.glyph ?? '',
        )
      }

      return null
    }
  },
})
