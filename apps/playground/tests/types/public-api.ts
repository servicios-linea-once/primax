import {
  resolveNavigationIndex,
  type PXFocusScopeProps,
  type PXNavOrientation,
} from '@primaxui/ui/focus'
import {
  computePositionFromRects,
  type PXDismissableLayerProps,
  type PXOverlayProps,
  type PXPlacement,
} from '@primaxui/ui/layers'
import {
  useSelection,
  type PXDisclosureOptions,
  type PXFormControlOptions,
  type PXSelectionMode,
} from '@primaxui/ui/state'
import {
  sanitizeNamespacePrefix,
  type PXAnnouncePoliteness,
  type PXDirection,
} from '@primaxui/ui/a11y'
import {
  createEventBus,
  type PXDragAxis,
  type PXEventBus,
} from '@primaxui/ui/events'
import {
  normalizePointerType,
  type PXPointerKind,
  type PXSwipeDirection,
} from '@primaxui/ui/interactions'
import {
  createZIndexManager,
  type PXA11yIssueCode,
  type PXLayerLevel,
  type PXModality,
} from '@primaxui/ui/engine'
import {
  createPrimaxConfig,
  validateStandardSchema,
  type PXSchemaResult,
  type PXStandardSchema,
  type PXDensityMode,
  type PXFormValidateOn,
  type PXThemeMode,
} from '@primaxui/ui/core'
import type {
  PXPortalProps,
  PXPresenceProps,
  PXPrimitiveProps,
} from '@primaxui/ui/headless'
import {
  createDataEngine,
  filterRows,
  sortRows,
  paginateRows,
  type PXPage,
} from '@primaxui/ui/data'
import {
  createSelectionEngine,
  parseIsoDate,
  type PXCalendarDate,
  type PXEngineSelectionMode,
} from '@primaxui/ui/utils'
import {
  createKeyboardEngine,
  createStateStore,
  exportToCsv,
  resolveBreakpoint,
  sanitizeUrl,
  type PXRuntimeBreakpoint,
} from '@primaxui/ui/runtime'
import {
  PXIcon,
  PXIconProvider,
  createCssIconProvider,
  createIconCache,
  createIconContext,
  createIconFontProvider,
  createIconLoader,
  createIconRegistry,
  createIconTheme,
  createIconifyProvider,
  createRemoteIconProvider,
  createCustomIconProvider,
  createMultiCollectionManager,
  resolveDefaultCollection,
  resolveDefaultIcon,
  createGlobalIconConfig,
  resolveIconOptions,
  type PXRemoteIconProviderOptions,
  type PXCustomIconProviderOptions,
  type PXIconCollectionEntry,
  type PXMultiCollectionManager,
  type PXIconResolvedOptions,
  createLocalSvgProvider,
  createNpmPackageProvider,
  createSpriteIconProvider,
  createSvgSprite,
  createVueIconProvider,
  parseIconName,
  registerFallbackIcons,
  registerSemanticAliases,
  resolveIconA11y,
  sanitizeSvg,
  type PXIconFormat,
  type PXIconTheme,
} from '@primaxui/ui/icons'
import type { PXButtonProps } from '@primaxui/ui'
import type { MotionSpec } from '@primaxui/motion'
import { createMotionPlugin } from '@primaxui/motion/vue'
import { fade, profile, scale } from '@primaxui/motion-presets'

const button = { href: '#input-title', variant: 'link' } satisfies PXButtonProps
const primitive = { as: 'section', asChild: false } satisfies PXPrimitiveProps
const portal = { to: 'body', defer: true } satisfies PXPortalProps
const presence = { present: true, forceMount: false } satisfies PXPresenceProps
const scope = { trapped: true, loop: true } satisfies PXFocusScopeProps
const orientation: PXNavOrientation = 'horizontal'
const layer = {
  active: true,
  disableOutsidePointerEvents: false,
} satisfies PXDismissableLayerProps
const overlay = { open: true, lockScroll: false } satisfies PXOverlayProps
const placement: PXPlacement = 'bottom-start'
const mode: PXSelectionMode = 'multiple'
const dir: PXDirection = 'rtl'
const politeness: PXAnnouncePoliteness = 'polite'
const disclosureOpts = { defaultOpen: false } satisfies PXDisclosureOptions
const controlOpts = { id: () => 'demo' } satisfies PXFormControlOptions
sanitizeNamespacePrefix('Acme')
useSelection({ mode: () => mode })
computePositionFromRects(
  { x: 0, y: 0, width: 20, height: 20 },
  { width: 40, height: 40 },
  { placement },
)
resolveNavigationIndex('ArrowRight', { currentIndex: 0, count: 3, orientation })
void primitive
void portal
void presence
void scope
void layer
void overlay
void dir
void politeness
void disclosureOpts
void controlOpts
const entrance = {
  version: 1,
  id: 'dialog',
  target: 'dialog',
  recipe: 'fade',
  trigger: 'enter',
  durationMs: profile('smooth').durationMs,
  delayMs: 0,
  easing: 'ease-out',
  reduced: 'static',
} satisfies MotionSpec

createMotionPlugin({ fade, scale, global: { durationMs: entrance.durationMs } })

// @ts-expect-error MotionSpec requires numeric durations.
const textDuration: MotionSpec = { ...entrance, durationMs: '200' }
// @ts-expect-error strictNullChecks rejects null for numeric durations.
const missingDuration: MotionSpec = { ...entrance, durationMs: null }
// @ts-expect-error Public variants use the declared literal union.
const invalidVariant: PXButtonProps = { ...button, variant: 'unknown' }
// @ts-expect-error PXPresence requires boolean present prop.
const invalidPresence: PXPresenceProps = { present: 'yes' }
void invalidPresence
// @ts-expect-error PXNavOrientation uses declared literal union.
const invalidOrientation: PXNavOrientation = 'diagonal'
void invalidOrientation
// @ts-expect-error PXPlacement uses declared literal union.
const invalidPlacement: PXPlacement = 'center'
void invalidPlacement
// @ts-expect-error PXSelectionMode uses declared literal union.
const invalidMode: PXSelectionMode = 'range'
void invalidMode
// @ts-expect-error PXDirection uses declared literal union.
const invalidDir: PXDirection = 'auto'
void invalidDir
// @ts-expect-error PXAnnouncePoliteness uses declared literal union.
const invalidPoliteness: PXAnnouncePoliteness = 'loud'
void invalidPoliteness
const dragAxis: PXDragAxis = 'x'
void dragAxis
// @ts-expect-error PXDragAxis uses declared literal union.
const invalidAxis: PXDragAxis = 'z'
void invalidAxis
const bus: PXEventBus<{ ready: boolean }> = createEventBus<{ ready: boolean }>()
bus.emit('ready', true)
// @ts-expect-error PXEventBus enforces payload type for declared events.
bus.emit('ready', 'yes')
const pointerKind: PXPointerKind = normalizePointerType('pen')
void pointerKind
// @ts-expect-error PXPointerKind uses declared literal union.
const invalidPointerKind: PXPointerKind = 'stylus'
void invalidPointerKind
const swipeDir: PXSwipeDirection = 'left'
void swipeDir
// @ts-expect-error PXSwipeDirection uses declared literal union.
const invalidSwipeDir: PXSwipeDirection = 'diagonal'
void invalidSwipeDir
const layerLevel: PXLayerLevel = 'modal'
void createZIndexManager().allocate('api-test', layerLevel)
// @ts-expect-error PXLayerLevel uses declared literal union.
const invalidLayerLevel: PXLayerLevel = 'dialog'
void invalidLayerLevel
const engineModality: PXModality = 'keyboard'
void engineModality
// @ts-expect-error PXModality uses declared literal union.
const invalidModality: PXModality = 'voice'
void invalidModality
const a11yCode: PXA11yIssueCode = 'button-name'
void a11yCode
// @ts-expect-error PXA11yIssueCode uses declared literal union.
const invalidA11yCode: PXA11yIssueCode = 'contrast'
void invalidA11yCode
const themeMode: PXThemeMode = 'system'
void createPrimaxConfig({ theme: themeMode })
// @ts-expect-error PXThemeMode uses declared literal union.
const invalidThemeMode: PXThemeMode = 'solarized'
void invalidThemeMode
const densityMode: PXDensityMode = 'compact'
void densityMode
// @ts-expect-error PXDensityMode uses declared literal union.
const invalidDensityMode: PXDensityMode = 'tiny'
void invalidDensityMode
const validateOn: PXFormValidateOn = 'blur'
void validateOn
// @ts-expect-error PXFormValidateOn uses declared literal union.
const invalidValidateOn: PXFormValidateOn = 'focus'
void invalidValidateOn
// @ts-expect-error Motion profile names use the declared literal union.
profile('unknown')

const numberSchema = {
  '~standard': {
    version: 1,
    vendor: 'primax-test',
    validate: (input) => ({ value: Number(input) }),
  },
} satisfies PXStandardSchema<number>
const numericResult: Promise<PXSchemaResult<number>> = validateStandardSchema(
  numberSchema,
  '42',
)
void numericResult

const demoRows = [{ id: 1, active: true }]
const demoData = createDataEngine(demoRows, (row) => row.id)
const demoFiltered = filterRows(demoData.rows, [(row) => row.active])
const demoSorted = sortRows(demoFiltered, [
  { compare: (a, b) => a.id - b.id, direction: 'asc' },
])
const demoPage: PXPage<{ id: number; active: boolean }> = paginateRows(
  demoSorted,
  1,
  10,
)
void demoPage
// @ts-expect-error The index preserves numeric key types.
demoData.getRow('1')

const selMode: PXEngineSelectionMode = 'multiple'
const selEngine = createSelectionEngine<number>({ mode: selMode })
selEngine.select(1)
// @ts-expect-error PXEngineSelectionMode uses declared literal union.
const invalidSelMode: PXEngineSelectionMode = 'range'
void invalidSelMode
const calDate: PXCalendarDate | null = parseIsoDate('2026-12-22')
void calDate
// @ts-expect-error Numeric selection engine rejects string keys.
selEngine.select('1')

const kb = createKeyboardEngine({ platform: 'mac' })
kb.dispatch({ key: 'k', metaKey: true })
const rtStore = createStateStore({ initial: 0, historyLimit: 3 })
rtStore.set(1)
const csvOut: string = exportToCsv([{ id: 1 }])
const bp: PXRuntimeBreakpoint = resolveBreakpoint(1024)
const safeHref: string | null = sanitizeUrl('https://example.com')
void csvOut
void bp
void safeHref
// @ts-expect-error PXRuntimeBreakpoint uses declared literal union.
const invalidBp: PXRuntimeBreakpoint = '3xl'
void invalidBp

const iconCtx = createIconContext({ registry: createIconRegistry() })
const iconRef = parseIconName('lucide:check')
const iconFmt: PXIconFormat = 'svg'
const iconCache = createIconCache({ maxEntries: 32 })
const iconLoader = createIconLoader(iconCtx, { cache: iconCache })
registerFallbackIcons(iconCtx.registry)
registerSemanticAliases(iconCtx.registry)
const iconTheme: Readonly<PXIconTheme> = createIconTheme({ size: 'lg' })
const iconA11y = resolveIconA11y({ label: 'Guardar' })
const iconClean = sanitizeSvg('<path d="M1 1"/>')
const iconLocalSvg = createLocalSvgProvider({
  collection: 'demo',
  icons: { dot: iconClean },
})
const iconVue = createVueIconProvider({ collection: 'vue-demo', icons: {} })
const iconNpm = createNpmPackageProvider({ collection: 'npm-demo', icons: {} })
const iconIconify = createIconifyProvider({ collections: {} })
const remoteOptions: PXRemoteIconProviderOptions = {
  baseUrl: 'https://icons.example',
}
const customOptions: PXCustomIconProviderOptions = {
  name: 'custom',
  resolve: () => ({ format: 'svg', body: iconClean }),
}
const entries: PXIconCollectionEntry[] = [
  { id: 'remote', adapter: createRemoteIconProvider(remoteOptions) },
  { id: 'custom', adapter: createCustomIconProvider(customOptions) },
]
const collections: PXMultiCollectionManager =
  createMultiCollectionManager(entries)
const resolved: PXIconResolvedOptions = resolveIconOptions(
  createGlobalIconConfig({
    defaultCollection: resolveDefaultCollection(collections.list(), 'custom'),
    fallback: resolveDefaultIcon([collections.resolveSync(iconRef), 'px:info']),
  }),
  { size: 'sm' },
)
void resolved

const iconSprite = createSvgSprite({ dot: iconClean })
const iconSpriteAdapter = createSpriteIconProvider({
  baseHref: '',
  prefix: 'px-',
  icons: iconSprite.ids,
})
const iconCss = createCssIconProvider({ prefix: 'i-px-' })
const iconFont = createIconFontProvider({ glyphs: { star: '★' } })
void iconNpm
void iconIconify
void iconSpriteAdapter
void iconCss
void iconFont
void iconTheme
void iconA11y
void iconLocalSvg
void iconVue
void iconLoader
void iconRef
void iconFmt
void PXIconProvider
type IconProps = InstanceType<typeof PXIcon>['$props']
const lazyIcon: IconProps = { name: 'demo:dot', lazy: true }
void lazyIcon
// @ts-expect-error lazy is an optional boolean.
const invalidLazyIcon: IconProps = { name: 'demo:dot', lazy: 1 }
void invalidLazyIcon
// @ts-expect-error PXIconFormat uses declared literal union.
const invalidIconFmt: PXIconFormat = 'png'
void invalidIconFmt
