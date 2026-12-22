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
  const parts = path.split('.')
  return parts.every((seg) => seg.length > 0 && !isUnsafeKey(seg))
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
  for (const key of Object.keys(tree)) {
    if (isUnsafeKey(key)) continue
    const val = tree[key]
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
      if (hasSafePath(k)) store.set(k, v)
    }
  }

  function resolveValue(raw: string, stack: Set<string>): string {
    return raw.replace(TOKEN_REF_RE, (match, refName: string) => {
      const key = refName.trim()
      if (!hasSafePath(key) || stack.has(key)) return match
      const target = store.get(key)
      if (target === undefined) return match
      stack.add(key)
      const resolved = resolveValue(target, stack)
      stack.delete(key)
      return resolved
    })
  }

  function resolve(pathOrValue: string): string {
    if (store.has(pathOrValue)) {
      const stack = new Set([pathOrValue])
      return resolveValue(store.get(pathOrValue)!, stack)
    }
    return resolveValue(pathOrValue, new Set())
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
      vars[cssName] = resolve(k)
    }
    return vars
  }

  function toCssBlock(selector = ':root'): string {
    const entries = Object.entries(toCssVars()).map(
      ([name, value]) => `  ${name}: ${value};`,
    )
    return `${selector} {\n${entries.join('\n')}\n}`
  }

  return {
    flatten,
    get: (path) => (hasSafePath(path) ? store.get(path.trim()) : undefined),
    set: (path, value) => {
      const trimmed = path.trim()
      if (!hasSafePath(trimmed)) return
      store.set(trimmed, String(value))
    },
    resolve,
    resolveAll,
    toCssVars,
    toCssBlock,
  }
}
