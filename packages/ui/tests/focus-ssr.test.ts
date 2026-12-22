// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { expect, it } from 'vitest'
import {
  PXFocusScope,
  PXFocusTrap,
  PXRovingFocusGroup,
  PXRovingFocusItem,
  focusElement,
  getFocusableElements,
  isFocusableElement,
  resolveNavigationIndex,
  restoreFocus,
} from '../src/focus/index'

it('runs all @primaxui/ui/focus exports safely under Node SSR without DOM globals', async () => {
  expect(typeof document).toBe('undefined')
  expect(typeof window).toBe('undefined')

  expect(isFocusableElement(null)).toBe(false)
  expect(getFocusableElements(null)).toEqual([])
  expect(focusElement(null)).toBe(false)
  expect(restoreFocus(null)).toBe(false)
  expect(
    resolveNavigationIndex('ArrowLeft', {
      currentIndex: 0,
      count: 3,
      dir: 'rtl',
    }),
  ).toBe(1)

  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          PXFocusScope,
          { trapped: true },
          {
            default: () =>
              h(
                PXFocusTrap,
                { active: true },
                {
                  default: () =>
                    h(
                      PXRovingFocusGroup,
                      { dir: 'rtl' },
                      {
                        default: () =>
                          h(
                            PXRovingFocusItem,
                            { value: 'a' },
                            {
                              default: ({ tabIndex }: { tabIndex: number }) =>
                                h('button', { tabindex: tabIndex }, 'A'),
                            },
                          ),
                      },
                    ),
                },
              ),
          },
        ),
    }),
  )
  expect(html).toContain('<button tabindex="0">A</button>')
  expect(html).toContain('dir="rtl"')
})
