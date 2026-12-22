// Run from apps/playground after the production build.
import { chromium } from 'playwright-core'
import { readdir } from 'node:fs/promises'
import { cpus } from 'node:os'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  channel: process.env.PX_BROWSER_CHANNEL,
})
try {
  const files = new Map([['/', 'dist/index.html']])
  for (const file of await readdir('dist/assets'))
    files.set('/assets/' + file, 'dist/assets/' + file)
  console.log(browser.version(), cpus()[0]?.model)
  for (const mode of ['ui', 'smooth', 'none']) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'no-preference',
    })
    await page.route('http://localhost/**', (route) => {
      const path = files.get(new URL(route.request().url()).pathname)
      return path ? route.fulfill({ path }) : route.fulfill({ status: 404 })
    })
    await page.goto(
      'http://localhost/' + (mode === 'ui' ? '' : '?motion=' + mode),
    )
    await page.getByRole('textbox', { name: 'Nombre' }).fill('Carla')
    const cdp = await page.context().newCDPSession(page)
    async function heap() {
      await cdp.send('HeapProfiler.collectGarbage')
      return (await cdp.send('Runtime.getHeapUsage')).usedSize
    }
    const before = await heap()
    const stats = await page.evaluate(async () => {
      const dialog = document.querySelector('dialog')
      const review = document.querySelector('form button[type=submit]')
      const samples = []
      let last
      let frame
      function record(time) {
        if (last !== undefined) samples.push(time - last)
        last = time
        frame = requestAnimationFrame(record)
      }
      frame = requestAnimationFrame(record)
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
      for (let i = 0; i < 5; i++) {
        review.focus()
        review.click()
        await wait(260)
        if (!dialog.open) throw Error('Dialog did not open')
        dialog.querySelector('button').click()
        await wait(230)
        if (dialog.open || document.activeElement !== review)
          throw Error('Focus was not restored')
      }
      cancelAnimationFrame(frame)
      samples.sort((a, b) => a - b)
      return {
        samples: samples.length,
        p95ms: Number(samples[Math.ceil(samples.length * 0.95) - 1].toFixed(2)),
        over33ms: samples.filter((n) => n > 33.34).length,
        activeAnimations: document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity).length,
      }
    })
    console.log(mode, { ...stats, heapDeltaBytes: (await heap()) - before })
    assert.equal(stats.activeAnimations, 0)
    await page.close()
  }
} finally {
  await browser.close()
}
