import {
  defineComponent,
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
import { usePXIcons } from './provider'

import {
  DEFAULT_ICON_VIEW_BOX,
  isSafeSpriteHref,
  parseSvgNodes,
  sanitizeViewBox,
  type PXSvgNodeDescriptor,
} from './sanitizeSvg'

export { parseSvgNodes, type PXSvgNodeDescriptor }

export const ICON_SIZE_MAP: Readonly<
  Record<Exclude<PXIconSize, number>, number>
> = Object.freeze({
  '2xs': 12,
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
  '2xl': 32,
  '3xl': 40,
})

const BLOCKED_PXICON_ATTR_RE =
  /^(?:inner|outer)html$|^(?:textcontent|v-html|aria-hidden|role|aria-label)$/i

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

export const PXIcon = defineComponent({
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
    spin: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { attrs }) {
    const context = usePXIcons()

    return () => {
      const resolved = context.resolve(props.name, {
        fallback: props.fallback,
      })
      if (!resolved.found || !resolved.definition) return null

      const def = resolved.definition
      const safeAttrs = filterIconAttrs(attrs)
      const px = resolveIconSize(props.size, context.config.defaultSize)
      const strokeW = props.strokeWidth ?? context.config.defaultStrokeWidth
      const labelText = props.label?.trim() || def.label?.trim() || ''
      const isLabeled = Boolean(labelText) && props.decorative !== true

      const a11yAttrs: Record<string, unknown> = isLabeled
        ? { role: 'img', 'aria-label': labelText }
        : { 'aria-hidden': 'true' }

      const baseClass = [
        safeAttrs.class,
        def.className,
        props.spin ? 'animate-spin' : undefined,
      ].filter(Boolean)

      if (def.format === 'svg') {
        const children = renderSvgNodes(parseSvgNodes(def.body ?? ''))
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
          [h('use', { href: safeHref })],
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
          ...a11yAttrs,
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
          ...a11yAttrs,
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
            ...a11yAttrs,
          },
          def.glyph ?? '',
        )
      }

      return null
    }
  },
})
