import { isUnsafeIconKey } from './contracts'

export interface PXSvgNodeDescriptor {
  tag: string
  attrs: Record<string, string>
  children: PXSvgNodeDescriptor[]
}

export interface PXExtractSvgOptions {
  defaultViewBox?: string
  sanitize?: boolean
}

export const DEFAULT_ICON_VIEW_BOX = '0 0 24 24'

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

const NAMED_ENTITIES: Readonly<Record<string, string>> =
  /* @__PURE__ */ Object.freeze({
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    colon: ':',
    newline: '\n',
    tab: '\t',
  })

const ENTITY_RE = /&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi
const TAG_RE = /<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^>]*?)(\/?)>/g
const ATTR_RE =
  /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g
const UNSAFE_VALUE_RE = /(?:javascript|vbscript|data)\s*:/i
const LOCAL_URL_RE = /^url\(\s*#[a-zA-Z0-9_-]+\s*\)$/i
const COMMENT_OR_CDATA_RE = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/g
const XML_PROLOG_RE = /<\?[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>/gi
const SVG_ROOT_RE = /<svg\b([^>]*)>([\s\S]*?)<\/svg\s*>/i
const SVG_SELF_CLOSING_RE = /<svg\b([^>]*)\/>/i

function stripControlChars(value: string): string {
  let out = ''
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code > 0x1f && code !== 0x7f) out += value[i]
  }
  return out
}

function escapeXmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export function decodeHtmlEntities(value: string): string {
  if (typeof value !== 'string' || !value.includes('&')) {
    return typeof value === 'string' ? value : ''
  }
  return value.replace(ENTITY_RE, (full, entity: string) => {
    const lower = entity.toLowerCase()
    if (lower.startsWith('#x')) {
      const code = Number.parseInt(lower.slice(2), 16)
      if (Number.isInteger(code) && code >= 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code)
      }
      return full
    }
    if (lower.startsWith('#')) {
      const code = Number.parseInt(lower.slice(1), 10)
      if (Number.isInteger(code) && code >= 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code)
      }
      return full
    }
    if (Object.hasOwn(NAMED_ENTITIES, lower) && full.endsWith(';')) {
      return NAMED_ENTITIES[lower]!
    }
    return full
  })
}

export function sanitizeViewBox(
  raw: unknown,
  fallback: string = DEFAULT_ICON_VIEW_BOX,
): string {
  if (typeof raw !== 'string') return fallback
  const parts = raw
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return fallback
  }
  const [minX, minY, width, height] = parts as [number, number, number, number]
  if (width <= 0 || height <= 0) return fallback
  return `${minX} ${minY} ${width} ${height}`
}

export function isSafeSpriteHref(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const decoded = decodeHtmlEntities(raw)
  const clean = stripControlChars(decoded).trim()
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
    const decoded = decodeHtmlEntities(val)
    const cleanVal = stripControlChars(decoded)
    if (UNSAFE_VALUE_RE.test(cleanVal) || /\\|\/\*|\*\//.test(cleanVal))
      continue
    if (/url\s*\(/i.test(cleanVal) && !LOCAL_URL_RE.test(cleanVal.trim())) {
      continue
    }
    out[name] = decoded
  }
  return out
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
      if (tag === skipTag) {
        if (isClosing) {
          skipDepth -= 1
          if (skipDepth === 0) skipTag = ''
        } else if (!isSelfClosing && skipTag === 'foreignobject') {
          skipDepth += 1
        }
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

function serializeNodes(nodes: readonly PXSvgNodeDescriptor[]): string {
  return nodes
    .map((node) => {
      const attrs = Object.keys(node.attrs)
        .map((key) => ` ${key}="${escapeXmlAttr(node.attrs[key]!)}"`)
        .join('')
      if (node.children.length === 0) {
        return `<${node.tag}${attrs}/>`
      }
      return `<${node.tag}${attrs}>${serializeNodes(node.children)}</${node.tag}>`
    })
    .join('')
}

export function sanitizeSvg(input: string): string {
  if (typeof input !== 'string' || !input.trim()) return ''
  return serializeNodes(parseSvgNodes(input))
}

function readRawViewBox(rawAttrs: string): string | undefined {
  ATTR_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = ATTR_RE.exec(rawAttrs)) !== null) {
    if ((match[1] ?? '').toLowerCase() === 'viewbox') {
      return match[2] ?? match[3] ?? match[4]
    }
  }
  return undefined
}

export function extractSvgBodyAndViewBox(
  svg: string,
  options: PXExtractSvgOptions = {},
): { body: string; viewBox: string } | null {
  if (typeof svg !== 'string') return null
  const trimmed = svg
    .replace(XML_PROLOG_RE, '')
    .replace(COMMENT_OR_CDATA_RE, '')
    .trim()
  if (!trimmed) return null

  const defaultViewBox = sanitizeViewBox(
    options.defaultViewBox,
    DEFAULT_ICON_VIEW_BOX,
  )
  const shouldSanitize = options.sanitize !== false

  const rootMatch = SVG_ROOT_RE.exec(trimmed)
  if (rootMatch) {
    const viewBox = sanitizeViewBox(
      readRawViewBox(rootMatch[1] ?? ''),
      defaultViewBox,
    )
    const inner = rootMatch[2] ?? ''
    return {
      viewBox,
      body: shouldSanitize ? sanitizeSvg(inner) : inner.trim(),
    }
  }

  const selfMatch = SVG_SELF_CLOSING_RE.exec(trimmed)
  if (selfMatch) {
    const viewBox = sanitizeViewBox(
      readRawViewBox(selfMatch[1] ?? ''),
      defaultViewBox,
    )
    return { viewBox, body: '' }
  }

  return {
    viewBox: defaultViewBox,
    body: shouldSanitize ? sanitizeSvg(trimmed) : trimmed,
  }
}
