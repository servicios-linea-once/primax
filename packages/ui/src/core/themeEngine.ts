import { computed, getCurrentScope, onScopeDispose, ref, type Ref } from 'vue'
import type { PXContrastMode, PXDensityMode, PXThemeMode } from './core'

export type PXResolvedTheme = 'light' | 'dark'

export interface PXThemeEngineOptions {
  mode?: PXThemeMode
  contrast?: PXContrastMode
  density?: PXDensityMode
  target?: Element | null
  attribute?: string
  contrastAttribute?: string
  densityAttribute?: string
  syncClasses?: boolean
}

export interface PXThemeEngine {
  mode: Readonly<Ref<PXThemeMode>>
  resolved: Readonly<Ref<PXResolvedTheme>>
  contrast: Readonly<Ref<PXContrastMode>>
  density: Readonly<Ref<PXDensityMode>>
  setMode: (next: PXThemeMode) => void
  setContrast: (next: PXContrastMode) => void
  setDensity: (next: PXDensityMode) => void
  toggleMode: () => void
  apply: (target?: Element | null) => void
  stop: () => void
}

const VALID_MODES = new Set<PXThemeMode>(['light', 'dark', 'system'])
const VALID_CONTRAST = new Set<PXContrastMode>(['normal', 'high'])
const VALID_DENSITY = new Set<PXDensityMode>([
  'dense',
  'compact',
  'default',
  'comfortable',
  'spacious',
])
const DARK_QUERY = '(prefers-color-scheme: dark)'

export function createThemeEngine(
  options: PXThemeEngineOptions = {},
): PXThemeEngine {
  const mode = ref<PXThemeMode>(
    options.mode && VALID_MODES.has(options.mode) ? options.mode : 'system',
  )
  const contrast = ref<PXContrastMode>(
    options.contrast && VALID_CONTRAST.has(options.contrast)
      ? options.contrast
      : 'normal',
  )
  const density = ref<PXDensityMode>(
    options.density && VALID_DENSITY.has(options.density)
      ? options.density
      : 'default',
  )

  const themeAttr = options.attribute || 'data-px-theme'
  const contrastAttr = options.contrastAttribute || 'data-px-contrast'
  const densityAttr = options.densityAttribute || 'data-px-density'
  const syncClasses = Boolean(options.syncClasses)

  const mql =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DARK_QUERY)
      : null
  const systemDark = ref(Boolean(mql?.matches))

  const resolved = computed<PXResolvedTheme>(() => {
    if (mode.value === 'dark') return 'dark'
    if (mode.value === 'light') return 'light'
    return systemDark.value ? 'dark' : 'light'
  })

  function apply(customTarget?: Element | null) {
    if (typeof document === 'undefined') return
    const el =
      customTarget !== undefined
        ? customTarget
        : (options.target ?? document.documentElement)
    if (!el) return
    el.setAttribute(themeAttr, resolved.value)
    el.setAttribute(contrastAttr, contrast.value)
    el.setAttribute(densityAttr, density.value)
    if (syncClasses) {
      el.classList.toggle('dark', resolved.value === 'dark')
      el.classList.toggle('light', resolved.value === 'light')
    }
  }

  const onMediaChange = (ev: MediaQueryListEvent) => {
    systemDark.value = ev.matches
    if (mode.value === 'system') apply()
  }

  let stopped = false
  if (mql) mql.addEventListener('change', onMediaChange)
  apply()

  function setMode(next: PXThemeMode) {
    if (!VALID_MODES.has(next)) return
    mode.value = next
    apply()
  }

  function setContrast(next: PXContrastMode) {
    if (!VALID_CONTRAST.has(next)) return
    contrast.value = next
    apply()
  }

  function setDensity(next: PXDensityMode) {
    if (!VALID_DENSITY.has(next)) return
    density.value = next
    apply()
  }

  function toggleMode() {
    setMode(resolved.value === 'dark' ? 'light' : 'dark')
  }

  function stop() {
    if (stopped) return
    stopped = true
    mql?.removeEventListener('change', onMediaChange)
  }

  return {
    mode,
    resolved,
    contrast,
    density,
    setMode,
    setContrast,
    setDensity,
    toggleMode,
    apply,
    stop,
  }
}

export function useThemeEngine(
  options: PXThemeEngineOptions = {},
): PXThemeEngine {
  const engine = createThemeEngine(options)
  if (getCurrentScope()) onScopeDispose(() => engine.stop())
  return engine
}
