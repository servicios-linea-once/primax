// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import {
  FOCUSABLE_SELECTOR,
  focusElement,
  getFocusableElements,
  isFocusableElement,
  restoreFocus,
} from '../src/focus/focusManagement'

const hosts: HTMLElement[] = []
afterEach(() => {
  while (hosts.length > 0) hosts.pop()?.remove()
})

function mountHtml(html: string): HTMLElement {
  const el = document.createElement('div')
  el.innerHTML = html
  document.body.append(el)
  hosts.push(el)
  return el
}

it('returns enabled focusable controls in DOM order and skips ineligible elements', () => {
  const host = mountHtml(`
    <button id="b1">First</button>
    <button id="b-dis" disabled>Disabled</button>
    <input id="i-hidden" type="hidden" />
    <input id="i1" type="text" />
    <a id="a-nohref">No href</a>
    <a id="a1" href="#ok">Link</a>
    <div id="d-neg" tabindex="-1">Programmatic</div>
    <div id="d-pos" tabindex="0">Tabbable</div>
    <div hidden><button id="b-hid">Hidden</button></div>
    <div inert><button id="b-inert">Inert</button></div>
    <div aria-hidden="true"><button id="b-aria">Aria hidden</button></div>
    <div style="display: none"><button id="b-none">Display none</button></div>
    <button id="b-vis" style="visibility: hidden">Invisible</button>
    <div id="ce-true" contenteditable="true">Editable</div>
    <div id="ce-false" contenteditable="false">Readonly</div>
    <select id="s1"><option>One</option></select>
    <textarea id="t1"></textarea>
    <fieldset disabled><button id="b-fs">Fieldset disabled</button></fieldset>
  `)

  expect(typeof FOCUSABLE_SELECTOR).toBe('string')
  const ids = getFocusableElements(host).map((el) => el.id)
  expect(ids).toEqual(['b1', 'i1', 'a1', 'd-pos', 'ce-true', 's1', 't1'])

  const withNeg = getFocusableElements(host, {
    includeNegativeTabIndex: true,
  }).map((el) => el.id)
  expect(withNeg).toContain('d-neg')
  expect(withNeg).not.toContain('b-dis')
  expect(withNeg).not.toContain('b-none')
  expect(withNeg).not.toContain('b-vis')
  expect(withNeg).not.toContain('b-aria')
  expect(withNeg).not.toContain('b-inert')
  expect(withNeg).not.toContain('b-hid')
  expect(withNeg).not.toContain('b-fs')
})

it('validates individual nodes via isFocusableElement and handles empty container', () => {
  const host = mountHtml('<button id="ok">OK</button><span id="no">No</span>')
  expect(isFocusableElement(host.querySelector('#ok'))).toBe(true)
  expect(isFocusableElement(host.querySelector('#no'))).toBe(false)
  expect(isFocusableElement(null)).toBe(false)
  expect(getFocusableElements(null)).toEqual([])
})

it('focusElement focuses target and returns whether activeElement matches', () => {
  const host = mountHtml(
    '<button id="one">One</button><button id="two" disabled>Two</button>',
  )
  const one = host.querySelector<HTMLElement>('#one')!
  const two = host.querySelector<HTMLElement>('#two')!
  expect(focusElement(one)).toBe(true)
  expect(document.activeElement).toBe(one)
  expect(focusElement(two)).toBe(false)
  expect(focusElement(null)).toBe(false)
})

it('restoreFocus restores connected focusable element or falls back safely', () => {
  const host = mountHtml(
    '<button id="prev">Prev</button><div id="prog" tabindex="-1">Prog</div><button id="fb">FB</button>',
  )
  const prev = host.querySelector<HTMLElement>('#prev')!
  const prog = host.querySelector<HTMLElement>('#prog')!
  const fb = host.querySelector<HTMLElement>('#fb')!

  expect(restoreFocus(prev, fb)).toBe(true)
  expect(document.activeElement).toBe(prev)

  expect(restoreFocus(prog, fb)).toBe(true)
  expect(document.activeElement).toBe(prog)

  prev.remove()
  expect(restoreFocus(prev, fb)).toBe(true)
  expect(document.activeElement).toBe(fb)

  fb.setAttribute('disabled', '')
  expect(restoreFocus(prev, fb)).toBe(false)
  expect(restoreFocus(null, null)).toBe(false)
})

it('excludes closed details, orphan summary, case-insensitive contenteditable false, and invalid tabindex', () => {
  const host = mountHtml(`
    <details id="det-closed">
      <summary id="sum-first">Open</summary>
      <summary id="sum-second">Second</summary>
      <button id="det-hidden-btn">Inside closed</button>
    </details>
    <details open>
      <summary id="sum-open">Open summary</summary>
      <button id="det-open-btn">Inside open</button>
    </details>
    <summary id="sum-orphan">Orphan</summary>
    <div id="ce-upper" contenteditable="FALSE">Not editable</div>
    <div id="tab-bad" tabindex="abc">Bad tabindex</div>
    <div id="tab-empty" tabindex="">Empty tabindex</div>
    <button id="dis-prev" disabled>Disabled prev</button>
    <button id="valid-fb">Fallback</button>
  `)

  expect(FOCUSABLE_SELECTOR).toContain('[tabindex]:not([tabindex="-1"])')
  const ids = getFocusableElements(host).map((el) => el.id)
  expect(ids).toEqual(['sum-first', 'sum-open', 'det-open-btn', 'valid-fb'])

  const disPrev = host.querySelector<HTMLElement>('#dis-prev')!
  const validFb = host.querySelector<HTMLElement>('#valid-fb')!
  expect(restoreFocus(disPrev, validFb)).toBe(true)
  expect(document.activeElement).toBe(validFb)
})
