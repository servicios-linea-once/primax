const SAFE_TAG_RE = /^[a-z][a-z0-9-]*$/i
const UNSAFE_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
  'base',
  'template',
  'title',
  'noscript',
  'textarea',
  'frame',
  'frameset',
  'applet',
  'math',
  'svg',
  'img',
  'input',
  'br',
  'hr',
  'area',
  'col',
  'source',
  'track',
  'wbr',
])

export function resolveSafeLayerTag(tag: string | undefined): string {
  if (!tag) return 'div'
  const lower = tag.trim().toLowerCase()
  if (!SAFE_TAG_RE.test(lower) || UNSAFE_TAGS.has(lower)) return 'div'
  return lower
}
