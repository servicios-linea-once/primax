import { createStaticMapAdapter } from './adapter'
import {
  DEFAULT_ICON_COLLECTION,
  type PXIconAdapter,
  type PXIconDefinition,
} from './contracts'
import type { PXIconRegistry } from './registry'

function svgIcon(name: string, body: string): PXIconDefinition {
  return Object.freeze({
    format: 'svg',
    name,
    viewBox: '0 0 24 24',
    body,
  })
}

export const DEFAULT_FALLBACK_ICON: PXIconDefinition = /* @__PURE__ */ svgIcon(
  'info',
  '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.5" r="0.8"/>',
)

function createFallbackIcons() {
  return Object.freeze({
    check: svgIcon('check', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    close: svgIcon('close', '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>'),
    info: DEFAULT_FALLBACK_ICON,
    warning: svgIcon(
      'warning',
      '<path d="M12 3.5L21 20H3L12 3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r="0.8"/>',
    ),
    error: svgIcon(
      'error',
      '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6"/><path d="M15 9l-6 6"/>',
    ),
    search: svgIcon(
      'search',
      '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    ),
    'chevron-up': svgIcon('chevron-up', '<path d="M6 15l6-6 6 6"/>'),
    'chevron-down': svgIcon('chevron-down', '<path d="M6 9l6 6 6-6"/>'),
    'chevron-left': svgIcon('chevron-left', '<path d="M15 6l-6 6 6 6"/>'),
    'chevron-right': svgIcon('chevron-right', '<path d="M9 6l6 6-6 6"/>'),
    plus: svgIcon('plus', '<path d="M12 5v14"/><path d="M5 12h14"/>'),
    minus: svgIcon('minus', '<path d="M5 12h14"/>'),
    spinner: svgIcon('spinner', '<path d="M12 3a9 9 0 1 1-6.36 2.64"/>'),
    menu: svgIcon(
      'menu',
      '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    ),
    user: svgIcon(
      'user',
      '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.6-3.2 4.1-4.8 7-4.8s5.4 1.6 7 4.8"/>',
    ),
    home: svgIcon(
      'home',
      '<path d="M4 10.5L12 4l8 6.5"/><path d="M6.5 9.5V20h11V9.5"/>',
    ),
  })
}

export const FALLBACK_ICONS: Readonly<Record<string, PXIconDefinition>> =
  /* @__PURE__ */ createFallbackIcons()

export function registerFallbackIcons(
  registry: PXIconRegistry,
  collection: string = registry.getDefaultCollection(),
): number {
  return registry.registerCollection(collection, FALLBACK_ICONS)
}

export function createFallbackAdapter(
  name = 'px-fallback',
  collection: string = DEFAULT_ICON_COLLECTION,
  priority = -100,
): PXIconAdapter {
  return createStaticMapAdapter(name, collection, FALLBACK_ICONS, priority)
}
