// @vitest-environment jsdom
import { renderToString } from '@vue/server-renderer'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { expect, test, vi } from 'vitest'
import { PXInput } from '../src/index'

function inputApp() {
  return createSSRApp({
    setup() {
      const name = ref('')
      return () =>
        h(PXInput, {
          label: 'Nombre',
          modelValue: name.value,
          error: name.value ? undefined : 'Completa el nombre',
          'onUpdate:modelValue': (value) => {
            name.value = value
          },
        })
    },
  })
}

test('hydrates the generated field and error IDs and preserves two-way binding', async () => {
  const host = document.createElement('div')
  host.innerHTML = await renderToString(inputApp())
  const before = host.querySelector('input')!
  const warn = vi.fn()
  const client = inputApp()
  client.config.warnHandler = warn
  try {
    client.mount(host)
    expect(host.querySelector('input')).toBe(before)
    expect(host.querySelector('label')?.htmlFor).toBe(before.id)
    expect(before.getAttribute('aria-describedby')).toBe(
      host.querySelector('[role=alert]')?.id,
    )
    before.value = 'Elena'
    before.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(host.querySelector('[role=alert]')).toBeNull()
    expect(before.getAttribute('aria-invalid')).toBeNull()
    expect(warn).not.toHaveBeenCalled()
  } finally {
    client.unmount()
  }
})
