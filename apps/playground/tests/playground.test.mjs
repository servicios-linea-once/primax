import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium, firefox, webkit } from 'playwright-core'

let browser
const files = new Map([['/', 'dist/index.html']])

before(async () => {
  for (const file of await readdir('dist/assets')) {
    files.set('/assets/' + file, 'dist/assets/' + file)
  }
  const engines = new Map([
    ['chromium', chromium],
    ['firefox', firefox],
    ['webkit', webkit],
  ])
  const engine = engines.get(process.env.PX_BROWSER_ENGINE ?? 'chromium')
  assert.ok(engine, 'PX_BROWSER_ENGINE must be chromium, firefox or webkit')
  browser = await engine.launch(
    engine === chromium ? { channel: process.env.PX_BROWSER_CHANNEL } : {},
  )
})

after(() => browser?.close())

function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const value = Number(channel) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)]
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05)
}

async function checkContrast(page) {
  const colors = await page.locator('main').evaluate((main) => {
    const context = document
      .createElement('canvas')
      .getContext('2d', { willReadFrequently: true })
    function rgb(value) {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)
      return Array.from(context.getImageData(0, 0, 1, 1).data)
    }
    const sample = document.createElement('span')
    main.append(sample)
    const colors = {}
    for (const token of [
      'primary',
      'neutral',
      'secondary',
      'success',
      'info',
      'warning',
      'error',
      'canvas',
      'surface',
      'on-primary',
      'primary-hover',
      'muted',
      'text',
      'focus',
      'border',
    ]) {
      if (!getComputedStyle(main).getPropertyValue('--px-' + token))
        throw Error('Missing token: ' + token)
      sample.style.color = 'var(--px-' + token + ')'
      colors[token] = rgb(getComputedStyle(sample).color)
    }
    sample.remove()
    return colors
  })
  function check(a, b, threshold) {
    const ratio = contrast(colors[a], colors[b])
    assert.ok(
      ratio >= threshold,
      `${a} / ${b}: ${ratio.toFixed(2)} < ${threshold}`,
    )
  }
  for (const background of ['surface', 'canvas']) {
    for (const text of [
      'text',
      'muted',
      'primary',
      'neutral',
      'secondary',
      'success',
      'info',
      'warning',
      'error',
    ]) {
      check(text, background, 4.5)
    }
    check('focus', background, 3)
    check('border', background, 3)
  }
  check('on-primary', 'primary', 4.5)
  check('on-primary', 'primary-hover', 4.5)
}

async function checkButtons(page) {
  const group = page.getByRole('group', { name: 'Variantes de botón' })
  const buttons = group.getByRole('button')
  const tones = page.locator('input[name="color"]')
  assert.equal(await tones.count(), 7)
  assert.equal(await buttons.count(), 7)
  const fills = new Set()

  for (const tone of await tones.all()) {
    await tone.check()
    const color = await tone.inputValue()
    await page.mouse.move(0, 0)
    const samples = await buttons.evaluateAll((elements) => {
      // Convert both rgb() and color(srgb ...) to the same 8-bit sRGB representation.
      const context = document
        .createElement('canvas')
        .getContext('2d', { willReadFrequently: true })
      function rgb(value) {
        context.clearRect(0, 0, 1, 1)
        context.fillStyle = value
        context.fillRect(0, 0, 1, 1)
        return Array.from(context.getImageData(0, 0, 1, 1).data)
      }
      return elements.map((element) => {
        const style = getComputedStyle(element)
        const fill = rgb(style.backgroundColor)
        const surface = getComputedStyle(
          element.closest('.examples'),
        ).backgroundColor
        const stops =
          style.backgroundImage.match(
            /(?:rgba?|color|oklch|oklab)\([^)]+\)/g,
          ) ?? []
        return {
          variant: element.textContent.trim(),
          text: rgb(style.color),
          background: fill[3] ? fill : rgb(surface),
          transparent: fill[3] === 0,
          border: rgb(style.borderColor),
          underline: style.textDecorationLine.includes('underline'),
          stops: stops.map(rgb),
        }
      })
    })
    for (const sample of samples) {
      const label = color + '/' + sample.variant
      assert.equal(
        sample.stops.length,
        sample.variant === 'gradient' ? 2 : 0,
        label,
      )
      assert.equal(
        sample.transparent,
        ['link', 'ghost'].includes(sample.variant),
        label,
      )
      assert.equal(sample.underline, sample.variant === 'link', label)
      assert.equal(
        sample.border[3] > 0,
        ['outline', 'subtle'].includes(sample.variant),
        label,
      )
      if (sample.variant === 'solid') fills.add(sample.background.join(','))
      for (const background of [sample.background, ...sample.stops]) {
        const ratio = contrast(sample.text, background)
        assert.ok(ratio >= 4.5, label + ' contrast ' + ratio.toFixed(2))
      }
    }
  }
  assert.equal(fills.size, 7)
}

async function checkHover(page) {
  const group = page.getByRole('group', { name: 'Variantes de botón' })
  const styles = (locator) =>
    locator.evaluate((element) => {
      const style = getComputedStyle(element)
      return [
        style.backgroundImage,
        style.backgroundColor,
        style.color,
        style.textDecorationThickness,
      ]
    })
  await page.mouse.move(0, 0)
  for (const button of await group.getByRole('button').all()) {
    const initial = await styles(button)
    await button.hover()
    assert.notDeepEqual(await styles(button), initial, await button.innerText())
  }
  const disabled = page.getByRole('button', { name: 'Deshabilitado' })
  const inactive = await styles(disabled)
  await disabled.hover()
  assert.deepEqual(await styles(disabled), inactive)
}

async function playground(t, width, reducedMotion, prefix = '') {
  const page = await browser.newPage({
    viewport: { width, height: 800 },
    colorScheme: 'light',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(5000)
  // Serve the production bundle directly, even where loopback connections are unavailable.
  await page.route('http://localhost/**', (route) => {
    const pathname = new URL(route.request().url()).pathname
    const path =
      pathname.startsWith(prefix + '/') &&
      files.get(pathname.slice(prefix.length))
    return path ? route.fulfill({ path }) : route.fulfill({ status: 404 })
  })
  await page.emulateMedia({ reducedMotion })
  assert.equal(
    await page.evaluate(
      () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    ),
    reducedMotion === 'reduce',
  )
  return page
}

for (const width of [375, 1280]) {
  test(`Playground a ${width} px`, { timeout: 45000 }, async (t) => {
    const page = await playground(t, width, 'reduce')
    await page.goto('http://localhost/')
    const button = (name) => page.getByRole('button', { name, exact: true })

    await t.test(
      'validación, Escape, reapertura y confirmación por teclado',
      async () => {
        const field = page.getByRole('textbox', { name: 'Nombre' })
        const review = button('Revisar')
        const dialog = page.getByRole('dialog', {
          name: 'Confirmar participante',
        })
        await review.press('Enter')
        await page.getByRole('alert').waitFor()
        assert.equal(await field.getAttribute('aria-invalid'), 'true')
        assert.ok(await field.evaluate((el) => el.matches(':focus')))
        await field.fill('Carla')
        await page.keyboard.press('Tab')
        assert.ok(await review.evaluate((el) => el.matches(':focus-visible')))
        for (let i = 0; i < 3; i++) {
          await review.press('Enter')
          await dialog.waitFor()
          assert.ok(
            await button('Cerrar').evaluate((el) => el.matches(':focus')),
          )
          await page.keyboard.press('Tab')
          assert.ok(
            await button('Agregar').evaluate((el) => el.matches(':focus')),
          )
          await page.keyboard.press('Escape')
          await dialog.waitFor({ state: 'hidden' })
          assert.ok(await review.evaluate((el) => el.matches(':focus')))
        }
        await review.press('Enter')
        await dialog.waitFor()
        await button('Agregar').press('Enter')
        await page.getByRole('cell', { name: 'Carla' }).waitFor()
        assert.equal(await field.inputValue(), '')
      },
    )

    await t.test(
      'selección global, paginación, orden y recuperación de errores',
      async () => {
        await button('Añadir 7 ejemplos').click()
        const all = page.getByRole('checkbox', { name: /Seleccionar todas/ })
        await all.press('Space')
        await page.getByText('8 de 8 seleccionados').waitFor()
        await button('Siguiente').click()
        assert.equal(await page.locator('tbody input:checked').count(), 3)
        await page.locator('tbody input').first().press('Space')
        assert.ok(await all.evaluate((el) => el.indeterminate))
        await button('Nombre').press('Enter')
        await page.getByText('Página 1 de 2').waitFor()
        assert.equal(
          await page.locator('tbody td:last-child').first().innerText(),
          'Alba',
        )
        const view = page.getByRole('combobox', { name: 'Vista' })
        await view.selectOption('loading')
        await page.getByText('Cargando…').waitFor()
        await view.selectOption('error')
        await page.getByRole('alert').waitFor()
        await view.selectOption('ready')
        await page.getByText('7 de 8 seleccionados').waitFor()
        await page.locator('main').evaluate((el) => {
          el.dir = 'rtl'
        })
        await all.press('Space')
        await page.getByText('8 de 8 seleccionados').waitFor()
        assert.equal(await page.locator('tbody input:checked').count(), 5)
      },
    )

    await t.test(
      'densidad compacta y personalización de un componente',
      async () => {
        const control = button('Revisar')
        const input = page.getByRole('textbox', { name: 'Nombre' })
        const cell = page.locator('tbody td').last()
        const height = (locator) =>
          locator.evaluate((el) => el.getBoundingClientRect().height)
        const controls = [control, input, cell]
        const normal = await Promise.all(controls.map(height))
        const dialogPadding = () =>
          page
            .locator('dialog')
            .evaluate((el) => parseFloat(getComputedStyle(el).paddingTop))
        const initialPadding = await dialogPadding()
        await button('Compacto').click()
        assert.ok((await dialogPadding()) < initialPadding)
        for (const [index, locator] of controls.entries()) {
          assert.ok((await height(locator)) < normal[index])
        }
        await control.evaluate((el) =>
          el.style.setProperty('--px-button-radius', '17px'),
        )
        assert.equal(
          await control.evaluate((el) => getComputedStyle(el).borderRadius),
          '17px',
        )
        assert.notEqual(
          await input.evaluate((el) => getComputedStyle(el).borderRadius),
          '17px',
        )
        await button('Compacto').click()
        assert.deepEqual(await Promise.all(controls.map(height)), normal)
      },
    )

    await t.test(
      'contraste, tema, movimiento reducido y adaptación al ancho disponible',
      async () => {
        const main = page.locator('main')
        const spinner = button('Guardando').locator('span')
        assert.equal(
          await spinner.evaluate((el) => getComputedStyle(el).animationName),
          'none',
        )
        const light = await main.evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        )
        await checkContrast(page)
        await checkButtons(page)
        await checkHover(page)
        await button('Tema oscuro').click()
        await checkContrast(page)
        await checkButtons(page)
        await checkHover(page)
        assert.equal(await main.getAttribute('data-px-theme'), 'dark')
        assert.notEqual(
          await main.evaluate((el) => getComputedStyle(el).backgroundColor),
          light,
        )
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
      },
    )

    await t.test(
      'link sin destino activa la acción y href navega al formulario',
      async () => {
        await page.getByRole('radio', { name: 'error' }).check()
        await button('link').press('Space')
        assert.match(
          await page.locator('.snippet').innerText(),
          /variant="link" color="error"/,
        )
        await button('Incrementar').press('Enter')
        assert.equal(await page.locator('.result output').innerText(), '1')
        await page
          .getByRole('link', { name: 'Ir al formulario' })
          .press('Enter')
        await page.waitForURL('**/#input-title')
      },
    )
  })
}

async function trackMotion(page) {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    window.effects = []
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args)
      const target = this.closest('button, [role="alert"], dialog, tbody tr')
      const frames = animation.effect.getKeyframes()
      window.effects.push({
        target: target?.getAttribute('role') ?? target?.localName,
        opacity: frames.some((frame) => 'opacity' in frame),
        scale: frames.some(
          (frame) => 'scale' in frame || frame.transform?.includes('scale'),
        ),
        duration: animation.effect.getTiming().duration,
      })
      // Keep the entrance in flight even on a slow runner.
      if (target?.localName === 'dialog' && window.holdEntrance) {
        animation.pause()
        animation.currentTime = animation.effect.getTiming().duration / 2
        window.entrance = animation
      }
      return animation
    }
  })
}

for (const width of [375, 1280]) {
  for (const [mode, preference] of [
    ['ui', 'no-preference'],
    ['smooth', 'no-preference'],
    ['none', 'no-preference'],
    ['smooth', 'reduce'],
  ]) {
    test(`Alta por teclado a ${width} px · ${mode} · ${preference}`, async (t) => {
      const page = await playground(t, width, preference)
      await trackMotion(page)
      await page.goto(
        mode === 'ui'
          ? 'http://localhost/'
          : 'http://localhost/?motion=' + mode,
      )
      const button = (name) => page.getByRole('button', { name, exact: true })
      const field = page.getByRole('textbox', { name: 'Nombre' })
      const review = button('Revisar')
      const dialog = page.getByRole('dialog', {
        name: 'Confirmar participante',
      })
      const alert = page.getByRole('alert')
      const animated = mode === 'smooth' && preference === 'no-preference'

      await review.press('Enter')
      assert.equal(await alert.innerText(), 'Escribe tu nombre.')
      assert.equal(
        await field.getAttribute('aria-describedby'),
        await alert.getAttribute('id'),
      )
      assert.ok(await field.evaluate((el) => el.matches(':focus')))
      if (!animated)
        assert.equal(
          await alert.evaluate((el) => getComputedStyle(el).opacity),
          '1',
        )
      await field.fill('Carla')
      await page.keyboard.press('Tab')
      assert.ok(await review.evaluate((el) => el.matches(':focus-visible')))
      if (animated)
        await page.evaluate(() => {
          window.holdEntrance = true
        })
      await page.keyboard.press('Enter')
      await dialog.waitFor()
      assert.ok(await button('Cerrar').evaluate((el) => el.matches(':focus')))
      if (animated) {
        assert.equal(
          await page.evaluate(() => {
            window.holdEntrance = false
            return window.entrance?.playState
          }),
          'paused',
        )
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.ok(await review.evaluate((el) => el.matches(':focus')))
      await page.keyboard.press('Enter')
      await dialog.waitFor()
      await page.keyboard.press('Tab')
      const confirm = button('Agregar')
      assert.ok(await confirm.evaluate((el) => el.matches(':focus')))
      // Two activations in one turn, before Vue updates the DOM.
      await confirm.evaluate((el) => {
        el.addEventListener('click', () => el.click(), {
          capture: true,
          once: true,
        })
      })
      await page.keyboard.press('Enter')
      await dialog.waitFor({ state: 'hidden' })
      assert.ok(await review.evaluate((el) => el.matches(':focus')))
      assert.equal(await field.inputValue(), '')
      assert.equal(await alert.count(), 0)
      assert.deepEqual(
        await page.locator('tbody td:last-child').allTextContents(),
        ['Carla'],
      )

      const effects = await page.evaluate(() => window.effects)
      if (animated) {
        for (const [target, property] of [
          ['button', 'scale'],
          ['alert', 'opacity'],
          ['dialog', 'scale'],
          ['dialog', 'opacity'],
          ['tr', 'opacity'],
        ]) {
          assert.ok(
            effects.some(
              (effect) =>
                effect.target === target &&
                effect[property] &&
                effect.duration > 0,
            ),
            `Falta ${property} en ${target}`,
          )
        }
      } else assert.deepEqual(effects, [])

      const first = page.getByRole('checkbox', {
        name: 'Seleccionar fila 1',
        exact: true,
      })
      await first.press('Space')
      await button('Añadir 7 ejemplos').press('Enter')
      await button('Siguiente').press('Enter')
      await page.getByText('1 de 8 seleccionados').waitFor()
      assert.equal(await page.locator('tbody input:checked').count(), 0)
      await button('Anterior').press('Enter')
      assert.ok(await first.isChecked())
      await button('Compacto').press('Space')
      await button('Tema oscuro').press('Space')
      assert.equal(
        await page.locator('main').getAttribute('data-px-density'),
        'compact',
      )
      assert.equal(
        await page.locator('main').getAttribute('data-px-theme'),
        'dark',
      )
      await page.getByRole('link', { name: 'Ir al formulario' }).press('Enter')
      await page.waitForURL('**#input-title')
    })
  }

  test(`Preferencia reducida durante la apertura a ${width} px`, async (t) => {
    const page = await playground(t, width, 'no-preference')
    await trackMotion(page)
    await page.goto('http://localhost/?motion=smooth')
    await page.getByRole('textbox', { name: 'Nombre' }).fill('Carla')
    await page.evaluate(() => {
      window.holdEntrance = true
    })
    const review = page.getByRole('button', { name: 'Revisar' })
    await review.press('Enter')
    await page.getByRole('dialog').waitFor()
    assert.equal(
      await page.evaluate(() => window.entrance?.playState),
      'paused',
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() =>
      ['idle', 'finished'].includes(window.entrance.playState),
    )
    assert.ok(
      await page
        .getByRole('button', { name: 'Cerrar' })
        .evaluate((el) => el.matches(':focus')),
    )
    const count = await page.evaluate(() => window.effects.length)
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    assert.ok(await review.evaluate((el) => el.matches(':focus')))
    assert.equal(await page.evaluate(() => window.effects.length), count)
  })
}

test('la salida mantiene el nombre confirmado y devuelve el foco inmediatamente', async (t) => {
  const page = await playground(t, 375, 'no-preference')
  await trackMotion(page)
  await page.goto('http://localhost/?motion=smooth')
  const review = page.getByRole('button', { name: 'Revisar' })
  await page.getByRole('textbox', { name: 'Nombre' }).fill('Carla')
  await review.press('Enter')
  await page.getByRole('dialog').waitFor()
  await page.evaluate(() => {
    window.holdEntrance = true
  })
  await page.getByRole('button', { name: 'Agregar' }).press('Enter')
  const panel = page.locator('dialog[data-px-leaving][inert]')
  await panel.waitFor({ state: 'visible' })
  assert.ok(await review.evaluate((el) => el.matches(':focus')))
  assert.equal(await panel.locator('strong').textContent(), 'Carla')
  await page.evaluate(() => window.entrance.finish())
  await panel.waitFor({ state: 'detached' })
})

test('sin WAAPI, el diálogo acepta Escape y reapertura rápida a 320 px', async (t) => {
  const page = await playground(t, 320, 'no-preference')
  await page.addInitScript(() => {
    Element.prototype.animate = undefined
  })
  await page.goto('http://localhost/?motion=smooth')
  await page.getByRole('textbox', { name: 'Nombre' }).fill('Elena')
  const review = page.getByRole('button', { name: 'Revisar' })
  const dialog = page.getByRole('dialog')
  await review.press('Enter')
  await dialog.waitFor()
  await page.keyboard.press('Escape')
  assert.ok(await review.evaluate((el) => el.matches(':focus')))
  await page.keyboard.press('Enter')
  await dialog.waitFor()
  await page.waitForFunction(
    () => !document.querySelector('dialog > div').style.transition,
  )
  assert.ok(
    await dialog.evaluate(
      (el) => el.open && el.contains(document.activeElement),
    ),
  )
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  )
  await page.keyboard.press('Escape')
  await page.waitForFunction(
    () => !document.querySelector('dialog[data-px-leaving]'),
  )
  assert.equal(
    await page.locator('dialog > div').evaluate((el) => el.style.cssText),
    '',
  )
})

test('Vite carga el CSS y Motion desde un subdirectorio', async (t) => {
  const prefix = '/demos/primax'
  const page = await playground(t, 375, 'no-preference', prefix)
  const missing = []
  page.on('response', (response) => {
    if (response.status() >= 400) missing.push(new URL(response.url()).pathname)
  })
  await trackMotion(page)
  await page.goto('http://localhost' + prefix + '/?motion=smooth')
  assert.deepEqual(missing, [])
  await page.getByRole('textbox', { name: 'Nombre' }).fill('Elena')
  assert.ok(
    await page
      .locator('main')
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue('--px-primary').trim(),
      ),
  )
  await page.evaluate(() => {
    window.holdEntrance = true
  })
  await page.getByRole('button', { name: 'Revisar' }).press('Enter')
  await page.getByRole('dialog').waitFor()
  assert.equal(await page.evaluate(() => window.entrance?.playState), 'paused')
  assert.deepEqual(missing, [])
})

test('El CSS distribuido conserva utilidades, tokens y estilos del consumidor', async (t) => {
  const page = await playground(t, 375, 'reduce')
  await page.goto('http://localhost/')
  const button = page.getByRole('button', { name: 'Revisar', exact: true })
  const style = await button.evaluate((el) => {
    const computed = getComputedStyle(el)
    return { display: computed.display, padding: computed.paddingInlineStart }
  })
  assert.match(style.display, /^(?:inline-)?flex$/)
  assert.ok(Number.parseFloat(style.padding) > 0)
  await page.getByRole('textbox', { name: 'Nombre' }).fill('Elena')
  await button.press('Enter')
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  const ratio = await dialog.evaluate(
    (el) => Number.parseFloat(getComputedStyle(el).maxWidth) / innerWidth,
  )
  assert.ok(Math.abs(ratio - 0.92) < 0.01)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })

  const defaults = await page.evaluate(() => {
    const iframe = document.createElement('iframe')
    document.body.append(iframe)
    try {
      const form = document.createElement('form')
      const control = document.createElement('button')
      control.textContent = 'Control del sitio'
      form.append(control)
      document.body.append(form)
      const reference = iframe.contentDocument.body.appendChild(
        control.cloneNode(true),
      )
      const border = (node) =>
        node.ownerDocument.defaultView.getComputedStyle(node).borderTopStyle
      const result = [border(control), border(reference)]
      form.remove()
      return result
    } finally {
      iframe.remove()
    }
  })
  assert.equal(defaults[0], defaults[1])
})
