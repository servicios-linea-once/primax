import { isUnsafeObjectKey } from './securityUtils'

export interface PXKeyEventTargetLike {
  tagName?: string
  isContentEditable?: boolean
  getAttribute?: (name: string) => string | null
}

export interface PXKeyEventLike {
  key: string
  code?: string
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  metaKey?: boolean
  repeat?: boolean
  isComposing?: boolean
  target?: PXKeyEventTargetLike | null
}

export interface PXNormalizedCombo {
  key: string
  ctrl: boolean
  shift: boolean
  alt: boolean
  meta: boolean
  signature: string
}

export interface PXShortcutRegistration {
  id: string
  combo: string
  handler: (event: PXKeyEventLike) => void | boolean
  scope?: string
  priority?: number
  allowInEditable?: boolean
  allowRepeat?: boolean
  enabled?: boolean
}

export interface PXKeyboardEngineOptions {
  platform?: 'mac' | 'other'
  defaultScope?: string
  sequenceTimeoutMs?: number
  now?: () => number
}

export interface PXKeyboardEngine {
  register: (shortcut: PXShortcutRegistration) => () => void
  setScope: (scope: string) => void
  getScope: () => string
  dispatch: (event: PXKeyEventLike) => boolean
  resetSequence: () => void
  list: () => PXShortcutRegistration[]
  clear: () => void
}

const KEY_ALIASES: Readonly<Record<string, string>> = Object.assign(
  Object.create(null) as Record<string, string>,
  {
    esc: 'escape',
    space: 'space',
    spacebar: 'space',
    ' ': 'space',
    return: 'enter',
    del: 'delete',
    up: 'arrowup',
    down: 'arrowdown',
    left: 'arrowleft',
    right: 'arrowright',
  },
)

const EDITABLE_TAGS = new Set(['input', 'textarea', 'select'])

function normalizeKeyToken(raw: string): string {
  const lower = raw === ' ' ? ' ' : raw.trim().toLowerCase()
  return Object.hasOwn(KEY_ALIASES, lower) ? KEY_ALIASES[lower]! : lower
}

function buildSignature(
  ctrl: boolean,
  alt: boolean,
  shift: boolean,
  meta: boolean,
  key: string,
): string {
  const parts: string[] = []
  if (ctrl) parts.push('ctrl')
  if (alt) parts.push('alt')
  if (shift) parts.push('shift')
  if (meta) parts.push('meta')
  parts.push(key)
  return parts.join('+')
}

export function normalizeKeyCombo(
  combo: string,
  options: { platform?: 'mac' | 'other' } = {},
): PXNormalizedCombo {
  const isMac = options.platform === 'mac'
  let ctrl = false
  let alt = false
  let shift = false
  let meta = false
  let key = ''

  if (combo === ' ') {
    key = 'space'
  } else if (combo.trim() === '+') {
    key = '+'
  } else {
    const hasTrailingPlus = combo.endsWith('++')
    const rawCombo = hasTrailingPlus ? combo.slice(0, -1) : combo
    const tokens = rawCombo.split('+').map((t) => (t === ' ' ? ' ' : t.trim()))
    for (const token of tokens) {
      if (!token) continue
      const lower = token.toLowerCase()
      if (lower === 'mod') {
        if (isMac) meta = true
        else ctrl = true
      } else if (lower === 'ctrl' || lower === 'control') {
        ctrl = true
      } else if (lower === 'alt' || lower === 'option' || lower === 'opt') {
        alt = true
      } else if (lower === 'shift') {
        shift = true
      } else if (
        lower === 'meta' ||
        lower === 'cmd' ||
        lower === 'command' ||
        lower === 'win'
      ) {
        meta = true
      } else {
        key = normalizeKeyToken(token)
      }
    }
    if (hasTrailingPlus) key = '+'
  }

  return {
    key,
    ctrl,
    shift,
    alt,
    meta,
    signature: buildSignature(ctrl, alt, shift, meta, key),
  }
}

function eventToSignature(event: PXKeyEventLike): string {
  return buildSignature(
    Boolean(event.ctrlKey),
    Boolean(event.altKey),
    Boolean(event.shiftKey),
    Boolean(event.metaKey),
    normalizeKeyToken(event.key),
  )
}

export function matchesKeyCombo(
  event: PXKeyEventLike,
  combo: string,
  options: { platform?: 'mac' | 'other' } = {},
): boolean {
  const normalized = normalizeKeyCombo(combo, options)
  if (!normalized.key) return false
  return eventToSignature(event) === normalized.signature
}

export function isEditableTarget(target: PXKeyEventLike['target']): boolean {
  if (!target) return false
  if (target.isContentEditable) return true
  const tag = target.tagName?.toLowerCase()
  if (tag && EDITABLE_TAGS.has(tag)) return true
  const ce = target.getAttribute?.('contenteditable')
  if (ce !== null && ce !== undefined) {
    const lower = ce.trim().toLowerCase()
    if (lower === '' || lower === 'true' || lower === 'plaintext-only') {
      return true
    }
  }
  return false
}

interface CompiledShortcut {
  reg: PXShortcutRegistration
  steps: string[]
  priority: number
  order: number
}

export function createKeyboardEngine(
  options: PXKeyboardEngineOptions = {},
): PXKeyboardEngine {
  const platform = options.platform ?? 'other'
  const sequenceTimeoutMs = options.sequenceTimeoutMs ?? 800
  const now = options.now ?? (() => Date.now())
  let activeScope = options.defaultScope ?? '*'
  let seq = 0
  let buffer: string[] = []
  let lastKeyAt = 0
  const entries = new Map<string, CompiledShortcut>()

  function resetSequence() {
    buffer = []
    lastKeyAt = 0
  }

  function register(shortcut: PXShortcutRegistration): () => void {
    const id = shortcut.id
    if (!id || isUnsafeObjectKey(id)) return () => {}
    const parts =
      shortcut.combo === ' '
        ? [' ']
        : shortcut.combo.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return () => {}
    const steps: string[] = []
    for (const part of parts) {
      const normalized = normalizeKeyCombo(part, { platform })
      if (!normalized.key) return () => {}
      steps.push(normalized.signature)
    }

    const compiled: CompiledShortcut = {
      reg: shortcut,
      steps,
      priority: shortcut.priority ?? 0,
      order: ++seq,
    }
    entries.set(id, compiled)
    return () => {
      if (entries.get(id) === compiled) entries.delete(id)
    }
  }

  function sortedActive(): CompiledShortcut[] {
    return [...entries.values()]
      .filter((entry) => {
        if (entry.reg.enabled === false) return false
        const scope = entry.reg.scope ?? '*'
        return scope === '*' || scope === activeScope
      })
      .sort((a, b) => b.priority - a.priority || b.order - a.order)
  }

  function dispatch(event: PXKeyEventLike): boolean {
    if (event.isComposing) return false
    const editable = isEditableTarget(event.target)
    const sig = eventToSignature(event)
    const ts = now()
    if (buffer.length > 0 && ts - lastKeyAt > sequenceTimeoutMs) {
      resetSequence()
    }

    const candidates = sortedActive().filter((entry) => {
      if (event.repeat && !entry.reg.allowRepeat) return false
      if (editable && !entry.reg.allowInEditable) return false
      return true
    })

    const nextSeq = [...buffer, sig]
    const maxLen = candidates.reduce(
      (max, entry) => Math.max(max, entry.steps.length),
      1,
    )

    // Check exact sequence matches (preferring longest sequence, then priority)
    const matches = candidates
      .filter((entry) => {
        if (entry.steps.length === 1) return entry.steps[0] === sig
        if (nextSeq.length < entry.steps.length) return false
        const slice = nextSeq.slice(nextSeq.length - entry.steps.length)
        return entry.steps.every((step, idx) => step === slice[idx])
      })
      .sort(
        (a, b) =>
          b.steps.length - a.steps.length ||
          b.priority - a.priority ||
          b.order - a.order,
      )

    for (const match of matches) {
      const result = match.reg.handler(event)
      if (result !== false) {
        resetSequence()
        return true
      }
    }

    // Track partial prefix for multi-step sequences
    const hasPrefix =
      maxLen > 1 &&
      candidates.some((entry) => {
        if (entry.steps.length <= 1) return false
        for (
          let len = Math.min(nextSeq.length, entry.steps.length - 1);
          len >= 1;
          len -= 1
        ) {
          const tail = nextSeq.slice(nextSeq.length - len)
          if (tail.every((s, i) => s === entry.steps[i])) return true
        }
        return false
      })

    if (hasPrefix) {
      buffer = nextSeq.slice(-maxLen)
      lastKeyAt = ts
    } else {
      resetSequence()
    }
    return false
  }

  return {
    register,
    setScope: (scope) => {
      if (scope.trim()) activeScope = scope
      resetSequence()
    },
    getScope: () => activeScope,
    dispatch,
    resetSequence,
    list: () => [...entries.values()].map((e) => e.reg),
    clear: () => {
      entries.clear()
      resetSequence()
    },
  }
}
