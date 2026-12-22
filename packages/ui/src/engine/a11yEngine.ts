import { ref, type Ref } from 'vue'
import { registerCleanup } from './dom'

export type PXModality = 'keyboard' | 'pointer' | 'virtual'
export type PXA11yIssueCode =
  'duplicate-id' | 'button-name' | 'input-label' | 'img-alt'

export interface PXAriaHideOptions {
  root?: Element | null
  useInert?: boolean
  useAriaHidden?: boolean
  skip?: (el: Element) => boolean
}

export interface PXA11yIssue {
  code: PXA11yIssueCode
  element: Element
  message: string
}

export type PXEngineAnnounceHandler = (
  message: string,
  politeness: 'polite' | 'assertive',
) => void

export interface PXA11yEngineOptions {
  root?: Element | null
  initialModality?: PXModality
}

export interface PXA11yEngine {
  modality: Readonly<Ref<PXModality>>
  setAnnouncer: (handler: PXEngineAnnounceHandler | null) => void
  announce: (message: string, politeness?: 'polite' | 'assertive') => boolean
  hideOutside: (
    targets: ReadonlyArray<Element | null | undefined>,
    options?: PXAriaHideOptions,
  ) => () => void
  audit: (root?: Element | null) => PXA11yIssue[]
  start: () => void
  stop: () => void
}

interface HiddenState {
  ariaCount: number
  prevAria: string | null
  inertCount: number
  prevInert: boolean
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT'])
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'])
const NON_LABEL_INPUT_TYPES = new Set([
  'hidden',
  'button',
  'submit',
  'reset',
  'image',
])

const hiddenStates = new WeakMap<Element, HiddenState>()

function shouldSkipElement(
  el: Element,
  skip?: (el: Element) => boolean,
): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true
  if (el.hasAttribute('aria-live') || el.hasAttribute('data-px-live-region')) {
    return true
  }
  return Boolean(skip?.(el))
}

function getOrCreateState(el: Element): HiddenState {
  let state = hiddenStates.get(el)
  if (!state) {
    state = {
      ariaCount: 0,
      prevAria: el.getAttribute('aria-hidden'),
      inertCount: 0,
      prevInert: el.hasAttribute('inert'),
    }
    hiddenStates.set(el, state)
  }
  return state
}

function hideElement(
  el: Element,
  useAriaHidden: boolean,
  useInert: boolean,
): { aria: boolean; inert: boolean } {
  const state = getOrCreateState(el)
  const applied = { aria: false, inert: false }
  if (useAriaHidden) {
    if (state.ariaCount === 0) state.prevAria = el.getAttribute('aria-hidden')
    state.ariaCount += 1
    el.setAttribute('aria-hidden', 'true')
    applied.aria = true
  }
  if (useInert) {
    if (state.inertCount === 0) state.prevInert = el.hasAttribute('inert')
    state.inertCount += 1
    el.setAttribute('inert', '')
    applied.inert = true
  }
  return applied
}

function restoreElement(
  el: Element,
  applied: { aria: boolean; inert: boolean },
): void {
  const state = hiddenStates.get(el)
  if (!state) return
  if (applied.aria && state.ariaCount > 0) {
    state.ariaCount -= 1
    if (state.ariaCount === 0) {
      if (state.prevAria === null) el.removeAttribute('aria-hidden')
      else el.setAttribute('aria-hidden', state.prevAria)
    }
  }
  if (applied.inert && state.inertCount > 0) {
    state.inertCount -= 1
    if (state.inertCount === 0) {
      if (!state.prevInert) el.removeAttribute('inert')
    }
  }
}

export function ariaHideOutside(
  targets: ReadonlyArray<Element | null | undefined>,
  options: PXAriaHideOptions = {},
): () => void {
  if (typeof document === 'undefined') return () => {}
  const root = options.root ?? document.body
  if (!root) return () => {}

  const useAriaHidden = options.useAriaHidden !== false
  const useInert = options.useInert !== false
  if (!useAriaHidden && !useInert) return () => {}

  const targetSet = new Set<Element>()
  const ancestors = new Set<Element>()
  const addAncestors = (el: Element) => {
    let cursor = el.parentElement
    while (cursor && cursor !== root) {
      ancestors.add(cursor)
      cursor = cursor.parentElement
    }
  }
  for (const t of targets) {
    if (!t) continue
    if (t === root) return () => {}
    targetSet.add(t)
    addAncestors(t)
  }
  for (const live of root.querySelectorAll(
    '[aria-live], [data-px-live-region]',
  )) {
    addAncestors(live)
  }

  const affected: Array<{
    el: Element
    applied: { aria: boolean; inert: boolean }
  }> = []

  const walk = (parent: Element) => {
    for (const child of parent.children) {
      if (targetSet.has(child) || shouldSkipElement(child, options.skip)) {
        continue
      }
      if (ancestors.has(child)) {
        walk(child)
        continue
      }
      affected.push({
        el: child,
        applied: hideElement(child, useAriaHidden, useInert),
      })
    }
  }
  walk(root)

  let cleaned = false
  return () => {
    if (cleaned) return
    cleaned = true
    for (const entry of affected) {
      restoreElement(entry.el, entry.applied)
    }
  }
}

function escapeId(id: string): string {
  return typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
    ? CSS.escape(id)
    : id.replace(/([^\w-])/g, '\\$1')
}

function getElementByIdInRoot(
  root: Document | Element | ShadowRoot,
  id: string,
): Element | null {
  if ('getElementById' in root && typeof root.getElementById === 'function') {
    return root.getElementById(id)
  }
  return root.querySelector(`#${escapeId(id)}`)
}

function readLabelText(label: Element): string {
  const clone = label.cloneNode(true) as Element
  for (const ctrl of clone.querySelectorAll('input, select, textarea')) {
    ctrl.remove()
  }
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim()
}

export function resolveAccessibleName(
  el: Element,
  root?: Document | Element | ShadowRoot,
): string {
  const nodeRoot = el.getRootNode()
  const scope =
    root ??
    (nodeRoot instanceof Element ||
    (typeof Document !== 'undefined' && nodeRoot instanceof Document) ||
    (typeof ShadowRoot !== 'undefined' && nodeRoot instanceof ShadowRoot)
      ? nodeRoot
      : el.ownerDocument) ??
    null

  const labelledBy = el.getAttribute('aria-labelledby')
  if (labelledBy && scope) {
    const parts: string[] = []
    for (const id of labelledBy.split(/\s+/)) {
      if (!id) continue
      const refEl = getElementByIdInRoot(scope, id)
      const txt = refEl?.textContent?.trim()
      if (txt) parts.push(txt)
    }
    if (parts.length > 0) return parts.join(' ')
  }

  const ariaLabel = el.getAttribute('aria-label')?.trim()
  if (ariaLabel) return ariaLabel

  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
    const id = el.getAttribute('id')
    if (id && scope) {
      const lbl = scope.querySelector(`label[for="${escapeId(id)}"]`)
      const txt = lbl ? readLabelText(lbl) : ''
      if (txt) return txt
    }
    const parentLabel = el.closest('label')
    if (parentLabel) {
      const txt = readLabelText(parentLabel)
      if (txt) return txt
    }
  }

  if (tag === 'IMG') {
    const alt = el.getAttribute('alt')?.trim()
    if (alt) return alt
  }

  const text =
    tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA'
      ? ''
      : (el.textContent?.trim() ?? '')
  if (text) return text

  return el.getAttribute('title')?.trim() ?? ''
}

function isHiddenFromA11y(el: Element): boolean {
  return Boolean(el.closest('[hidden], [aria-hidden="true"], [inert]'))
}

export function checkA11yBasics(root?: Element | null): PXA11yIssue[] {
  if (typeof document === 'undefined') return []
  const container = root ?? document.body
  if (!container) return []

  const issues: PXA11yIssue[] = []
  const seenIds = new Set<string>()
  const docRoot = container.isConnected
    ? (container.getRootNode() as Document | Element | ShadowRoot)
    : container

  for (const el of container.querySelectorAll('[id]')) {
    const id = el.getAttribute('id')?.trim()
    if (!id) continue
    if (seenIds.has(id)) {
      issues.push({
        code: 'duplicate-id',
        element: el,
        message: `ID duplicado: "${id}"`,
      })
    } else {
      seenIds.add(id)
    }
  }

  for (const el of container.querySelectorAll('button, [role="button"]')) {
    if (isHiddenFromA11y(el)) continue
    if (!resolveAccessibleName(el, docRoot)) {
      issues.push({
        code: 'button-name',
        element: el,
        message: 'El botón no tiene nombre accesible',
      })
    }
  }

  for (const el of container.querySelectorAll('input, select, textarea')) {
    if (isHiddenFromA11y(el)) continue
    if (el.tagName === 'INPUT') {
      const type = (el.getAttribute('type') ?? 'text').toLowerCase()
      if (NON_LABEL_INPUT_TYPES.has(type)) continue
    }
    if (!resolveAccessibleName(el, docRoot)) {
      issues.push({
        code: 'input-label',
        element: el,
        message: 'El control de formulario no tiene etiqueta accesible',
      })
    }
  }

  for (const el of container.querySelectorAll('img')) {
    if (isHiddenFromA11y(el)) continue
    const role = el.getAttribute('role')
    if (role === 'presentation' || role === 'none') continue
    if (!el.hasAttribute('alt')) {
      issues.push({
        code: 'img-alt',
        element: el,
        message: 'La imagen no tiene atributo alt',
      })
    }
  }

  return issues
}

export function createA11yEngine(
  options: PXA11yEngineOptions = {},
): PXA11yEngine {
  const modality = ref<PXModality>(options.initialModality ?? 'pointer')
  let announcer: PXEngineAnnounceHandler | null = null
  let running = false
  const activeCleanups = new Set<() => void>()

  const onKeydown = (ev: Event) => {
    const key = (ev as KeyboardEvent).key
    if (MODIFIER_KEYS.has(key)) return
    modality.value = 'keyboard'
  }
  const onPointer = () => {
    modality.value = 'pointer'
  }

  function start() {
    if (running || typeof document === 'undefined') return
    running = true
    document.addEventListener('keydown', onKeydown, true)
    document.addEventListener('pointerdown', onPointer, true)
    document.addEventListener('touchstart', onPointer, true)
  }

  function stop() {
    if (running && typeof document !== 'undefined') {
      document.removeEventListener('keydown', onKeydown, true)
      document.removeEventListener('pointerdown', onPointer, true)
      document.removeEventListener('touchstart', onPointer, true)
    }
    running = false
    for (const cleanup of [...activeCleanups]) {
      activeCleanups.delete(cleanup)
      cleanup()
    }
  }

  function hideOutside(
    targets: ReadonlyArray<Element | null | undefined>,
    override?: PXAriaHideOptions,
  ): () => void {
    const restore = ariaHideOutside(targets, {
      root: options.root,
      ...override,
    })
    let done = false
    const wrapped = () => {
      if (done) return
      done = true
      activeCleanups.delete(wrapped)
      restore()
    }
    activeCleanups.add(wrapped)
    return wrapped
  }

  function announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): boolean {
    const trimmed = message.trim()
    if (!trimmed || !announcer) return false
    const safePoliteness: 'polite' | 'assertive' =
      politeness === 'assertive' ? 'assertive' : 'polite'
    announcer(trimmed, safePoliteness)
    return true
  }

  return {
    modality,
    setAnnouncer: (handler) => {
      announcer = handler
    },
    announce,
    hideOutside,
    audit: (root) => checkA11yBasics(root ?? options.root),
    start,
    stop,
  }
}

export function useA11yEngine(options: PXA11yEngineOptions = {}): PXA11yEngine {
  const engine = createA11yEngine(options)
  engine.start()
  registerCleanup(() => engine.stop())
  return engine
}
