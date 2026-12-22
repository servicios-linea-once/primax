// @vitest-environment jsdom
import { effectScope } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ariaHideOutside,
  checkA11yBasics,
  createA11yEngine,
  resolveAccessibleName,
  useA11yEngine,
} from '../src/engine/a11yEngine'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('ariaHideOutside', () => {
  it('restores original aria-hidden and inert values after out-of-order nested cleanups', () => {
    const bg = document.createElement('div')
    bg.setAttribute('aria-hidden', 'false')
    const inertBg = document.createElement('div')
    inertBg.setAttribute('inert', '')
    const wrap = document.createElement('div')
    const modalA = document.createElement('div')
    const modalB = document.createElement('div')
    wrap.append(modalA, modalB)
    document.body.append(bg, inertBg, wrap)

    const restoreA = ariaHideOutside([modalA])
    expect(bg.getAttribute('aria-hidden')).toBe('true')
    expect(bg.hasAttribute('inert')).toBe(true)
    expect(modalB.getAttribute('aria-hidden')).toBe('true')
    expect(wrap.hasAttribute('aria-hidden')).toBe(false)

    const restoreB = ariaHideOutside([modalB])
    expect(bg.getAttribute('aria-hidden')).toBe('true')
    expect(modalA.getAttribute('aria-hidden')).toBe('true')
    expect(modalB.getAttribute('aria-hidden')).toBe('true') // hidden by A

    // Closing A before B keeps bg hidden until B closes
    restoreA()
    restoreA() // idempotent
    expect(bg.getAttribute('aria-hidden')).toBe('true')
    expect(bg.hasAttribute('inert')).toBe(true)
    expect(modalB.hasAttribute('aria-hidden')).toBe(false)

    restoreB()
    expect(bg.getAttribute('aria-hidden')).toBe('false')
    expect(bg.hasAttribute('inert')).toBe(false)
    expect(inertBg.hasAttribute('inert')).toBe(true)
    expect(inertBg.hasAttribute('aria-hidden')).toBe(false)
  })

  it('skips live regions, script/style/template tags, target ancestors, and custom skip callback', () => {
    const live = document.createElement('div')
    live.setAttribute('aria-live', 'polite')
    const pxLive = document.createElement('div')
    pxLive.setAttribute('data-px-live-region', '')
    const script = document.createElement('script')
    const style = document.createElement('style')
    const tpl = document.createElement('template')
    const skipped = document.createElement('div')
    skipped.id = 'keep-me'
    const other = document.createElement('div')
    const container = document.createElement('section')
    const target = document.createElement('div')
    container.append(target)
    document.body.append(
      live,
      pxLive,
      script,
      style,
      tpl,
      skipped,
      other,
      container,
    )

    const restore = ariaHideOutside([target], {
      skip: (el) => el.id === 'keep-me',
    })
    for (const el of [live, pxLive, script, style, tpl, skipped, container]) {
      expect(el.hasAttribute('aria-hidden')).toBe(false)
      expect(el.hasAttribute('inert')).toBe(false)
    }
    expect(other.getAttribute('aria-hidden')).toBe('true')
    expect(other.hasAttribute('inert')).toBe(true)
    restore()

    // useInert: false / useAriaHidden: false flags
    const onlyAria = ariaHideOutside([target], { useInert: false })
    expect(other.getAttribute('aria-hidden')).toBe('true')
    expect(other.hasAttribute('inert')).toBe(false)
    onlyAria()

    const onlyInert = ariaHideOutside([target], { useAriaHidden: false })
    expect(other.hasAttribute('aria-hidden')).toBe(false)
    expect(other.hasAttribute('inert')).toBe(true)
    onlyInert()
  })

  it('preserves nested live regions inside non-target containers and treats root target as no-op', () => {
    const app = document.createElement('div')
    const main = document.createElement('main')
    const nestedLive = document.createElement('div')
    nestedLive.setAttribute('aria-live', 'polite')
    const nestedPxWrap = document.createElement('div')
    const nestedPxLive = document.createElement('div')
    nestedPxLive.setAttribute('data-px-live-region', '')
    nestedPxWrap.append(nestedPxLive)
    app.append(main, nestedLive, nestedPxWrap)

    const modal = document.createElement('div')
    document.body.append(app, modal)

    const restore = ariaHideOutside([modal])
    expect(app.hasAttribute('aria-hidden')).toBe(false)
    expect(app.hasAttribute('inert')).toBe(false)
    expect(main.getAttribute('aria-hidden')).toBe('true')
    expect(nestedLive.hasAttribute('aria-hidden')).toBe(false)
    expect(nestedPxWrap.hasAttribute('aria-hidden')).toBe(false)
    expect(nestedPxLive.hasAttribute('aria-hidden')).toBe(false)
    restore()

    const rootRestore = ariaHideOutside([document.body])
    expect(app.hasAttribute('aria-hidden')).toBe(false)
    expect(modal.hasAttribute('aria-hidden')).toBe(false)
    rootRestore()
  })
})

describe('resolveAccessibleName and checkA11yBasics', () => {
  it('resolves accessible names from labelledby, label, for, alt, textContent, and title', () => {
    document.body.innerHTML = `
      <span id="lbl-1">Primero</span>
      <span id="lbl-2">Segundo</span>
      <button id="b-ref" aria-labelledby="lbl-1 lbl-2"></button>
      <button id="b-aria" aria-label="  Cerrar  ">X</button>
      <label for="inp-for">Correo</label>
      <input id="inp-for" />
      <label>Teléfono <input id="inp-wrap" /></label>
      <img id="img-alt" alt="Logo Primax" />
      <button id="b-txt"><span>Guardar</span></button>
      <button id="b-title" title="Ayuda"></button>
    `
    expect(resolveAccessibleName(document.getElementById('b-ref')!)).toBe(
      'Primero Segundo',
    )
    expect(resolveAccessibleName(document.getElementById('b-aria')!)).toBe(
      'Cerrar',
    )
    expect(resolveAccessibleName(document.getElementById('inp-for')!)).toBe(
      'Correo',
    )
    expect(resolveAccessibleName(document.getElementById('inp-wrap')!)).toBe(
      'Teléfono',
    )
    expect(resolveAccessibleName(document.getElementById('img-alt')!)).toBe(
      'Logo Primax',
    )
    expect(resolveAccessibleName(document.getElementById('b-txt')!)).toBe(
      'Guardar',
    )
    expect(resolveAccessibleName(document.getElementById('b-title')!)).toBe(
      'Ayuda',
    )
  })

  it('reports duplicate-id, button-name, input-label (incl. broken labelledby), and img-alt without false positives', () => {
    document.body.innerHTML = `
      <div id="dup"></div>
      <span id="dup"></span>
      <button id="no-name"></button>
      <button aria-hidden="true"></button>
      <div inert><button></button><img src="a.png" /></div>
      <input id="bad-ref" aria-labelledby="no-existe" />
      <input type="hidden" />
      <input type="submit" value="OK" />
      <img src="dec.png" alt="" />
      <img src="role.png" role="presentation" />
      <img id="missing-alt" src="x.png" />
    `
    const issues = checkA11yBasics(document.body)
    const codes = issues.map((i) => i.code)
    expect(codes).toContain('duplicate-id')
    expect(codes).toContain('button-name')
    expect(codes).toContain('input-label')
    expect(codes).toContain('img-alt')
    expect(issues).toHaveLength(4)
  })

  it('scopes lookups to detached subtrees and ignores option text inside wrapping labels', () => {
    const detached = document.createElement('div')
    detached.innerHTML = `
      <label for="d-inp">Nombre</label>
      <input id="d-inp" />
      <label id="unlabeled-wrap"><select id="sel"><option>Perú</option><option>Chile</option></select></label>
      <label id="labeled-wrap">País <select id="sel-ok"><option>Perú</option></select></label>
    `
    expect(resolveAccessibleName(detached.querySelector('#sel')!)).toBe('')
    expect(resolveAccessibleName(detached.querySelector('#sel-ok')!)).toBe(
      'País',
    )
    const issues = checkA11yBasics(detached)
    expect(issues).toHaveLength(1)
    expect(issues[0]?.code).toBe('input-label')
    expect(issues[0]?.element.id).toBe('sel')
  })
})

describe('createA11yEngine / useA11yEngine', () => {
  it('tracks keyboard/pointer modality, routes announcements, and releases hideOutside on stop', () => {
    const announceSpy = vi.fn()
    const target = document.createElement('div')
    const other = document.createElement('div')
    document.body.append(target, other)

    const engine = createA11yEngine()
    engine.start()
    engine.start() // idempotent

    // Modifier-only key does not flip modality
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }))
    expect(engine.modality.value).toBe('pointer')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    expect(engine.modality.value).toBe('keyboard')
    document.dispatchEvent(new Event('pointerdown'))
    expect(engine.modality.value).toBe('pointer')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(engine.modality.value).toBe('keyboard')
    document.dispatchEvent(new Event('touchstart'))
    expect(engine.modality.value).toBe('pointer')

    expect(engine.announce('Hola')).toBe(false)
    engine.setAnnouncer(announceSpy)
    expect(engine.announce('   ')).toBe(false)
    expect(engine.announce('  Listo  ', 'assertive')).toBe(true)
    expect(announceSpy).toHaveBeenCalledWith('Listo', 'assertive')
    expect(engine.announce('Info', 'loud' as unknown as 'polite')).toBe(true)
    expect(announceSpy).toHaveBeenLastCalledWith('Info', 'polite')

    engine.hideOutside([target])
    expect(other.getAttribute('aria-hidden')).toBe('true')
    document.dispatchEvent(new Event('pointerdown'))
    expect(engine.modality.value).toBe('pointer')
    engine.stop()
    expect(other.hasAttribute('aria-hidden')).toBe(false)

    // After stop, listeners are removed
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    expect(engine.modality.value).toBe('pointer')

    // useA11yEngine auto-stops with effectScope
    const scope = effectScope()
    const scoped = scope.run(() => useA11yEngine())!
    scoped.hideOutside([target])
    expect(other.getAttribute('aria-hidden')).toBe('true')
    scope.stop()
    expect(other.hasAttribute('aria-hidden')).toBe(false)
  })
})
