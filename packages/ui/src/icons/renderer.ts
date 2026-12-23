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

export interface PXSvgNodeDescriptor {
  tag: string
  attrs: Record<string, string>
  children: PXSvgNodeDescriptor[]
}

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

const ALLOWED_TAGS = new Set([
  'path',
  'circle',
  'ellipse',
  'rect',
  'line',
  'polyline',
  'polygon',
  'g',
])

const ALLOWED_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'points',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'fill-rule',
  'clip-rule',
  'transform',
])

const TAG_RE = /<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^>]*?)(\/?)>/g
const ATTR_RE =
  /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g
const UNSAFE_VALUE_RE = /(?:javascript|vbscript|data)\s*:/i
const LOCAL_URL_RE = /^url\(\s*#[a-zA-Z0-9_-]+\s*\)$/i
const COMMENT_OR_CDATA_RE = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/g
const BLOCKED_PXICON_ATTR_RE =
  /^(?:inner|outer)html$|^(?:textcontent|v-html|aria-hidden|role|aria-label)$/i

function stripControlChars(value: string): string {
  let out = ''
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code > 0x1f && code !== 0x7f) out += value[i]
  }
  return out
}

function isSafeSpriteHref(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const clean = stripControlChars(raw).trim()
  if (!clean || UNSAFE_VALUE_RE.test(clean)) return null
  if (clean.startsWith('#')) return clean
  const slashNorm = clean.replace(/^[\\/]+/, (m) => m.replaceAll('\\', '/'))
  if (slashNorm.startsWith('//')) return null
  if (
    clean.startsWith('/') ||
    clean.startsWith('./') ||
    clean.startsWith('../')
  ) {
    return clean
  }
  return null
}

function parseSafeAttrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {}
  ATTR_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = ATTR_RE.exec(raw)) !== null) {
    const name = (match[1] ?? '').toLowerCase()
    if (!ALLOWED_ATTRS.has(name) || isUnsafeIconKey(name)) continue
    const val = match[2] ?? match[3] ?? match[4] ?? ''
    const cleanVal = stripControlChars(val)
    if (UNSAFE_VALUE_RE.test(cleanVal)) continue
    if (/url\s*\(/i.test(cleanVal) && !LOCAL_URL_RE.test(cleanVal.trim())) {
      continue
    }
    out[name] = val
  }
  return out
}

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

export function parseSvgNodes(body: string): PXSvgNodeDescriptor[] {
  if (typeof body !== 'string' || !body.trim()) return []
  const cleaned = body.replace(COMMENT_OR_CDATA_RE, '')
  const roots: PXSvgNodeDescriptor[] = []
  const stack: PXSvgNodeDescriptor[] = []
  let skipDepth = 0
  let skipTag = ''

  TAG_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = TAG_RE.exec(cleaned)) !== null) {
    const full = match[0]
    const isClosing = full.startsWith('</')
    const tag = (match[1] ?? '').toLowerCase()
    const rawAttrs = match[2] ?? ''
    const isSelfClosing = match[3] === '/'

    if (skipDepth > 0) {
      if (tag === skipTag && !isSelfClosing) {
        skipDepth += isClosing ? -1 : 1
        if (skipDepth === 0) skipTag = ''
      }
      continue
    }

    if (isClosing) {
      if (stack.length > 0 && stack[stack.length - 1]?.tag === tag) {
        stack.pop()
      }
      continue
    }

    if (!ALLOWED_TAGS.has(tag)) {
      if (
        !isSelfClosing &&
        (tag === 'script' || tag === 'style' || tag === 'foreignobject')
      ) {
        skipTag = tag
        skipDepth = 1
      }
      continue
    }

    const node: PXSvgNodeDescriptor = {
      tag,
      attrs: parseSafeAttrs(rawAttrs),
      children: [],
    }
    const parent = stack[stack.length - 1]
    if (parent) parent.children.push(node)
    else roots.push(node)

    if (!isSelfClosing) {
      stack.push(node)
    }
  }
  return roots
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
            viewBox: def.viewBox ?? '0 0 24 24',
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
            viewBox: def.viewBox ?? '0 0 24 24',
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
