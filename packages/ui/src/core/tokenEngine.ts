import { isPlainObject, isUnsafeKey } from './core'

export interface PXTokenTree {
  [key: string]: string | number | PXTokenTree
}

export interface PXTokenEngineOptions {
  tokens?: PXTokenTree
  prefix?: string
}

export interface PXTokenEngine {
  flatten: () => Record<string, string>
  get: (path: string) => string | undefined
  set: (path: string, value: string | number) => void
  resolve: (pathOrValue: string) => string
  resolveAll: () => Record<string, string>
  toCssVars: () => Record<string, string>
  toCssBlock: (selector?: string) => string
}

const TOKEN_REF_RE = /\{([^{}]+)\}/g

function hasSafePath(path: string): boolean {
  if (!path.trim()) return false
  return path.split('.').every((seg) => {
    const s = seg.trim()
    return s.length > 0 && !isUnsafeKey(s)
  })
}

function normalizePath(path: string): string {
  return path
    .split('.')
    .map((s) => s.trim())
    .join('.')
}

function sanitizeCssValue(value: string): string {
  return value.replace(/[\r\n;{}]/g, '').trim()
}

function sanitizeCssSelector(selector: string): string {
  return selector.replace(/[\r\n;{}]/g, '').trim() || ':root'
}

function toKebabSegment(segment: string): string {
  return segment
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

function flattenTree(
  tree: PXTokenTree,
  prefix: string,
  out: Record<string, string>,
): void {
  for (const rawKey of Object.keys(tree)) {
    const key = rawKey.trim()
    if (!key || isUnsafeKey(key)) continue
    const val = tree[rawKey]
    const path = prefix ? `${prefix}.${key}` : key
    if (isPlainObject(val)) {
      flattenTree(val as PXTokenTree, path, out)
    } else if (typeof val === 'string' || typeof val === 'number') {
      out[path] = String(val)
    }
  }
}

export function createTokenEngine(
  options: PXTokenEngineOptions = {},
): PXTokenEngine {
  const store = new Map<string, string>()
  const prefix = toKebabSegment(options.prefix?.trim() || 'px') || 'px'

  if (options.tokens && isPlainObject(options.tokens)) {
    const flat: Record<string, string> = {}
    flattenTree(options.tokens, '', flat)
    for (const [k, v] of Object.entries(flat)) {
      if (hasSafePath(k)) store.set(normalizePath(k), v)
    }
  }

  function resolveValue(
    raw: string,
    stack: Set<string>,
    memo: Map<string, string>,
    depth: number,
  ): string {
    if (depth > 32) return raw
    return raw.replace(TOKEN_REF_RE, (match, refName: string) => {
      const key = refName.trim()
      if (!hasSafePath(key) || stack.has(key)) return match
      const normKey = normalizePath(key)
      const cached = memo.get(normKey)
      if (cached !== undefined) return cached
      const target = store.get(normKey)
      if (target === undefined) return match
      stack.add(normKey)
      const resolved = resolveValue(target, stack, memo, depth + 1)
      stack.delete(normKey)
      if (resolved.length > 4096) return match
      memo.set(normKey, resolved)
      return resolved
    })
  }

  function resolve(pathOrValue: string): string {
    const trimmed = pathOrValue.trim()
    if (hasSafePath(trimmed)) {
      const norm = normalizePath(trimmed)
      if (store.has(norm)) {
        return resolveValue(store.get(norm)!, new Set([norm]), new Map(), 0)
      }
    }
    return resolveValue(pathOrValue, new Set(), new Map(), 0)
  }

  function flatten(): Record<string, string> {
    const out: Record<string, string> = {}
    for (const [k, v] of store) out[k] = v
    return out
  }

  function resolveAll(): Record<string, string> {
    const out: Record<string, string> = {}
    for (const [k] of store) out[k] = resolve(k)
    return out
  }

  function toCssVars(): Record<string, string> {
    const vars: Record<string, string> = {}
    for (const [k] of store) {
      const cssName = `--${prefix}-${k.split('.').map(toKebabSegment).filter(Boolean).join('-')}`
      vars[cssName] = sanitizeCssValue(resolve(k))
    }
    return vars
  }

  function toCssBlock(selector = ':root'): string {
    const safeSelector = sanitizeCssSelector(selector)
    const entries = Object.entries(toCssVars()).map(
      ([name, value]) => `  ${name}: ${sanitizeCssValue(value)};`,
    )
    return `${safeSelector} {\n${entries.join('\n')}\n}`
  }

  return {
    flatten,
    get: (path) =>
      hasSafePath(path) ? store.get(normalizePath(path)) : undefined,
    set: (path, value) => {
      if (!hasSafePath(path)) return
      store.set(normalizePath(path), String(value))
    },
    resolve,
    resolveAll,
    toCssVars,
    toCssBlock,
  }
}
