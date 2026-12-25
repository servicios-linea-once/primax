import { build, normalizePath } from 'vite'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { test } from 'node:test'

const publicEntrypoints = {
  '@primaxui/ui': [
    './focus',
    './layers',
    './state',
    './a11y',
    './events',
    './interactions',
    './engine',
    './core',
    './data',
    './utils',
    './runtime',
    './icons',
    '.',
    './headless',
    './style.css',
    './palettes.css',
  ],
  '@primaxui/motion': ['.', './vue'],
  '@primaxui/motion-presets': ['.', './fade', './scale', './profiles'],
}

for (const [name, entries] of Object.entries(publicEntrypoints)) {
  test(`${name} exposes the declared ESM, types and asset paths`, async () => {
    const root = new URL('../', import.meta.resolve(name))
    const manifest = JSON.parse(
      await readFile(new URL('package.json', root), 'utf8'),
    )
    assert.equal(manifest.name, name)
    assert.equal(manifest.type, 'module')
    assert.deepEqual(Object.keys(manifest.exports).sort(), [...entries].sort())
    for (const entry of entries) {
      const specifier = entry === '.' ? name : name + entry.slice(1)
      const targets = manifest.exports[entry]
      if (typeof targets === 'string') {
        assert.ok(['./style.css', './palettes.css'].includes(entry))
        assert.equal(
          import.meta.resolve(specifier),
          new URL(targets, root).href,
        )
        const css = await readFile(new URL(targets, root), 'utf8')
        assert.ok(
          css.includes(
            entry === './style.css' ? '--px-primary' : '--px-tw-neutral-500',
          ),
        )
      } else {
        assert.equal(
          import.meta.resolve(specifier),
          new URL(targets.import, root).href,
        )
        await access(new URL(targets.import, root))
        await access(new URL(targets.types, root))
      }
    }
    assert.throws(() => import.meta.resolve(name + '/dist/index.js'), {
      code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    })
  })
}

test('Vue components keep their explicit PX names in the compiled package', async () => {
  const ui = await import('@primaxui/ui')
  for (const name of ['PXButton', 'PXDialog', 'PXInput', 'PXTable']) {
    assert.equal(ui[name].name, name)
  }
  assert.equal(typeof ui.observeReduced, 'function')

  const headless = await import('@primaxui/ui/headless')
  for (const name of ['PXPrimitive', 'PXSlot', 'PXPortal', 'PXPresence']) {
    assert.equal(headless[name].name, name)
  }
  const focus = await import('@primaxui/ui/focus')
  for (const name of [
    'PXFocusTrap',
    'PXFocusScope',
    'PXRovingFocusGroup',
    'PXRovingFocusItem',
  ]) {
    assert.equal(focus[name].name, name)
  }
  const layers = await import('@primaxui/ui/layers')
  for (const name of ['PXDismissableLayer', 'PXOverlay']) {
    assert.equal(layers[name].name, name)
  }
  const state = await import('@primaxui/ui/state')
  for (const name of [
    'PXCollection',
    'PXCollectionItem',
    'PXFormControl',
    'PXDisclosure',
  ]) {
    assert.equal(state[name].name, name)
  }
  const a11y = await import('@primaxui/ui/a11y')
  for (const name of [
    'PXNamespaceProvider',
    'PXDirectionProvider',
    'PXVisuallyHidden',
    'PXLiveRegion',
  ]) {
    assert.equal(a11y[name].name, name)
  }
  const events = await import('@primaxui/ui/events')
  for (const name of [
    'composeEventHandlers',
    'createEventBus',
    'useEventListener',
    'useResizeObserver',
    'useIntersectionObserver',
    'useMutationObserver',
    'useDraggable',
    'useDropZone',
  ]) {
    assert.equal(typeof events[name], 'function')
  }
  const interactions = await import('@primaxui/ui/interactions')
  for (const name of [
    'normalizePointerType',
    'usePointer',
    'computeTouchMetrics',
    'useTouch',
    'useGestures',
    'computeVirtualRange',
    'useVirtualList',
  ]) {
    assert.equal(typeof interactions[name], 'function')
  }
  const engine = await import('@primaxui/ui/engine')
  for (const name of [
    'createZIndexManager',
    'createLayerManager',
    'getDefaultLayerManager',
    'providePXLayerManager',
    'usePXLayerManager',
    'useLayer',
    'ariaHideOutside',
    'resolveAccessibleName',
    'checkA11yBasics',
    'createA11yEngine',
    'useA11yEngine',
  ]) {
    assert.equal(typeof engine[name], 'function')
  }
  const core = await import('@primaxui/ui/core')
  for (const name of [
    'createPrimaxConfig',
    'providePrimaxConfig',
    'usePrimaxConfig',
    'deepMerge',
    'isPlainObject',
    'isUnsafeKey',
    'cx',
    'createThemeEngine',
    'useThemeEngine',
    'createTokenEngine',
    'createVariantEngine',
    'createSlotVariants',
    'createFormEngine',
    'standardSchemaFieldRule',
    'validateStandardSchema',
  ]) {
    assert.equal(typeof core[name], 'function')
  }
  const { createDataEngine, filterRows, sortRows, paginateRows } =
    await import('@primaxui/ui/data')
  const { rows } = createDataEngine(
    [{ id: 2 }, { id: 0 }, { id: 1 }],
    (row) => row.id,
  )
  const filtered = filterRows(rows, [(row) => row.id > 0])
  const sorted = sortRows(filtered, [
    { compare: (a, b) => a.id - b.id, direction: 'asc' },
  ])
  assert.deepEqual(paginateRows(sorted, 1, 1).rows, [{ id: 1 }])
  assert.deepEqual(
    await core.validateStandardSchema(
      {
        '~standard': {
          version: 1,
          vendor: 'package-test',
          validate: (input) => ({ value: Number(input) }),
        },
      },
      '42',
    ),
    { ok: true, value: 42 },
  )
  async function collectCode(fileUrl, seen = new Set()) {
    if (seen.has(fileUrl.href)) return ''
    seen.add(fileUrl.href)
    const code = await readFile(fileUrl, 'utf8')
    let all = code
    for (const match of code.matchAll(
      /(?:import|export)\s+(?:[^'"]*\s+from\s+)?['"](\.[^'"]+\.js)['"]/g,
    )) {
      all += '\n' + (await collectCode(new URL(match[1], fileUrl), seen))
    }
    return all
  }
  const headlessCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/headless')),
  )
  const focusCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/focus')),
  )
  const layersCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/layers')),
  )
  const stateCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/state')),
  )
  const a11yCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/a11y')),
  )
  const eventsCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/events')),
  )
  const interactionsCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/interactions')),
  )
  const engineCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/engine')),
  )
  const coreCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/core')),
  )
  assert.ok(!headlessCode.includes('.css'))
  assert.ok(!focusCode.includes('.css'))
  assert.ok(!layersCode.includes('.css'))
  assert.ok(!stateCode.includes('.css'))
  assert.ok(!a11yCode.includes('.css'))
  assert.ok(!eventsCode.includes('.css'))
  assert.ok(!interactionsCode.includes('.css'))
  assert.ok(!engineCode.includes('.css'))
  assert.ok(!coreCode.includes('.css'))
  assert.ok(!/headless|focusManagement|PXFocus|PXRoving/.test(layersCode))
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable/.test(
      stateCode,
    ),
  )
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection/.test(
      a11yCode,
    ),
  )
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt/.test(
      eventsCode,
    ),
  )
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt|createEventBus|useDraggable|useDropZone|reducedMotion|customization/.test(
      interactionsCode,
    ),
  )
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt|createEventBus|useDraggable|useDropZone|useGestures|useVirtualList|reducedMotion|customization/.test(
      engineCode,
    ),
  )
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt|createEventBus|useDraggable|useDropZone|useGestures|useVirtualList|createLayerManager|ariaHideOutside|reducedMotion|customization|tailwind-variants/.test(
      coreCode,
    ),
  )
  const utils = await import('@primaxui/ui/utils')
  for (const name of [
    'createSelectionEngine',
    'isLeapYear',
    'daysInMonth',
    'isValidCalendarDate',
    'formatIsoDate',
    'parseIsoDate',
    'compareCalendarDates',
    'addDays',
    'addMonths',
    'isDateInBounds',
    'buildMonthGrid',
    'createLocaleEngine',
    'resolvePassThrough',
    'mergePassThrough',
    'resolvePassThroughSlots',
    'createMemoryStorage',
    'getBrowserStorage',
    'createStorageEngine',
  ]) {
    assert.equal(typeof utils[name], 'function')
  }
  const utilsCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/utils')),
  )
  assert.ok(!utilsCode.includes('.css'))
  assert.ok(
    !/from ['"]vue['"]|headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt|createEventBus|useDraggable|useDropZone|useGestures|useVirtualList|createLayerManager|ariaHideOutside|createPrimaxConfig|createDataEngine|reducedMotion|customization|tailwind-variants/.test(
      utilsCode,
    ),
  )
  const runtime = await import('@primaxui/ui/runtime')
  for (const name of [
    'isUnsafeObjectKey',
    'stripUnsafeKeys',
    'safeJsonParse',
    'safeJsonStringify',
    'escapeHtml',
    'escapeAttr',
    'sanitizeUrl',
    'neutralizeFormula',
    'normalizeKeyCombo',
    'matchesKeyCombo',
    'isEditableTarget',
    'createKeyboardEngine',
    'createStateStore',
    'createStateMachine',
    'exportToCsv',
    'exportToTsv',
    'exportToJson',
    'resolveBreakpoint',
    'isBreakpointAtLeast',
    'resolveResponsiveValue',
    'resolveResponsiveClasses',
    'createMediaMatcher',
  ]) {
    assert.equal(typeof runtime[name], 'function')
  }
  const runtimeCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/runtime')),
  )
  assert.ok(!runtimeCode.includes('.css'))
  assert.ok(
    !/from ['"]vue['"]|headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt|createEventBus|useDraggable|useDropZone|useGestures|useVirtualList|createLayerManager|ariaHideOutside|createPrimaxConfig|createDataEngine|createSelectionEngine|reducedMotion|customization|tailwind-variants/.test(
      runtimeCode,
    ),
  )
  const icons = await import('@primaxui/ui/icons')
  assert.equal(icons.PXIconProvider.name, 'PXIconProvider')
  assert.equal(icons.PXIcon.name, 'PXIcon')
  for (const name of [
    'isUnsafeIconKey',
    'parseIconName',
    'createIconRegistry',
    'defineIconAdapter',
    'createStaticMapAdapter',
    'createSvgBodyAdapter',
    'createAdapterManager',
    'resolveIcon',
    'resolveIconAsync',
    'createIconContext',
    'providePXIcons',
    'usePXIcons',
    'createIconCache',
    'createIconLoader',
    'createSemanticAliases',
    'registerSemanticAliases',
    'registerFallbackIcons',
    'createFallbackAdapter',
    'resolveIconSize',
    'parseSvgNodes',
    'decodeHtmlEntities',
    'sanitizeViewBox',
    'isSafeSpriteHref',
    'sanitizeSvg',
    'extractSvgBodyAndViewBox',
    'createIconTheme',
    'mergeIconThemes',
    'resolveIconThemeVars',
    'resolveIconThemeStyle',
    'createIconTitleId',
    'resolveIconA11y',
    'createLocalSvgProvider',
    'isVueComponentObject',
    'createVueIconProvider',
    'createNpmPackageProvider',
    'createIconifyProvider',
    'createRemoteIconProvider',
    'createCustomIconProvider',
    'createMultiCollectionManager',
    'resolveDefaultCollection',
    'resolveDefaultIcon',
    'createGlobalIconConfig',
    'resolveIconOptions',
    'createSvgSprite',
    'createSpriteIconProvider',
    'createCssIconProvider',
    'createIconFontProvider',
  ]) {
    assert.equal(typeof icons[name], 'function')
  }
  const iconsCode = await collectCode(
    new URL(import.meta.resolve('@primaxui/ui/icons')),
  )
  assert.ok(!iconsCode.includes('.css'))
  assert.ok(!iconsCode.includes('innerHTML'))
  assert.ok(
    !/headless|focusManagement|PXFocus|PXRoving|scrollLock|PXOverlay|PXDismissable|PXCollection|PXDisclosure|PXFormControl|useSelection|PXNamespace|PXDirection|PXVisuallyHidden|PXLiveRegion|createAnnouncer|resolvePt|createEventBus|useDraggable|useDropZone|useGestures|useVirtualList|createLayerManager|ariaHideOutside|createPrimaxConfig|createDataEngine|createSelectionEngine|createKeyboardEngine|reducedMotion|customization|tailwind-variants/.test(
      iconsCode,
    ),
  )
})

// Resolve from the consumer, including when CI copies this test into the tarball fixture.
const consumer = fileURLToPath(new URL('../', import.meta.url))
const iconsModule = normalizePath(
  fileURLToPath(import.meta.resolve('@primaxui/ui/icons')),
)
const entry = normalizePath(
  fileURLToPath(new URL('../icons-consumer.js', import.meta.url)),
)
for (const [name, limit] of [
  ['parseIconName', 1024],
  ['createIconRegistry', 4096],
  ['createLocalSvgProvider', 6144],
  ['createRemoteIconProvider', 7168],
  ['PXIcon', 20000],
]) {
  test(`tree shaking of @primaxui/ui/icons: ${name}`, async (t) => {
    const result = await build({
      root: consumer,
      configFile: false,
      logLevel: 'error',
      plugins: [
        {
          name: 'icons-consumer',
          resolveId(id) {
            if (id === entry) return entry
          },
          load(id) {
            if (id === entry)
              return `export { ${name} } from '@primaxui/ui/icons'`
          },
        },
      ],
      build: {
        write: false,
        minify: 'esbuild',
        rollupOptions: {
          input: entry,
          external: ['vue'],
          preserveEntrySignatures: 'strict',
          output: { format: 'es' },
        },
      },
    })
    const [chunk] = result.output
    assert.equal(result.output.length, 1)
    assert.equal(chunk.type, 'chunk')
    assert.deepEqual(chunk.exports, [name])
    assert.ok(chunk.moduleIds.includes(iconsModule))
    const bytes = Buffer.byteLength(chunk.code)
    t.diagnostic(`${name}: ${bytes} bytes, ${gzipSync(chunk.code).length} gzip`)
    assert.ok(bytes <= limit, `${name}: ${bytes} > ${limit}`)
    assert.doesNotMatch(chunk.code, /PXIconProvider|chevron-down|M5 12\.5l4\.5/)
    if (name !== 'PXIcon')
      assert.doesNotMatch(chunk.code, /defineComponent|PXIcon|onMounted/)
    assert.equal(
      chunk.code.includes('AbortController'),
      name === 'createRemoteIconProvider',
    )
  })
}
