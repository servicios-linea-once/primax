<script setup lang="ts">
import { ref } from 'vue'
import { PXButton, PXDialog, PXInput, PXTable } from '@primaxui/ui'
import { PXFocusScope, PXRovingFocusGroup } from '@primaxui/ui/focus'
import { PXPresence, PXPrimitive } from '@primaxui/ui/headless'
import {
  computePositionFromRects,
  PXDismissableLayer,
  PXOverlay,
} from '@primaxui/ui/layers'
import { PXDisclosure, PXFormControl, useSelection } from '@primaxui/ui/state'
import {
  PXDirectionProvider,
  PXLiveRegion,
  PXNamespaceProvider,
  PXVisuallyHidden,
} from '@primaxui/ui/a11y'
import {
  useDraggable,
  useDropZone,
  useResizeObserver,
} from '@primaxui/ui/events'
import { useGestures, useVirtualList } from '@primaxui/ui/interactions'
import { useA11yEngine, useLayer } from '@primaxui/ui/engine'
import { createPrimaxConfig, createTokenEngine } from '@primaxui/ui/core'
import { createLocaleEngine, createStorageEngine } from '@primaxui/ui/utils'
import { createKeyboardEngine, sanitizeUrl } from '@primaxui/ui/runtime'
import {
  PXIcon,
  PXIconProvider,
  createCssIconProvider,
  createIconContext,
  createIconFontProvider,
  createIconTheme,
  createIconifyProvider,
  createRemoteIconProvider,
  createCustomIconProvider,
  createMultiCollectionManager,
  resolveDefaultCollection,
  resolveDefaultIcon,
  createGlobalIconConfig,
  resolveIconOptions,
  createLocalSvgProvider,
  createNpmPackageProvider,
  createSvgSprite,
  registerFallbackIcons,
  sanitizeSvg,
} from '@primaxui/ui/icons'

const name = ref('')
const open = ref(false)
const rows = [{ id: 1, name: 'Elena' }]
const columns = [{ key: 'name', label: 'Nombre' }] as const
const dragRef = ref(null)
const dropRef = ref(null)
const { dragProps } = useDraggable(dragRef, {
  id: 'ui-only-drag',
  data: () => 'demo',
})
const { dropZoneProps } = useDropZone(dropRef, { id: 'ui-only-drop' })
void useResizeObserver(dropRef, () => {})
void useGestures(dragRef, {})
const virtualList = useVirtualList(rows, {
  estimateSize: 36,
  initialViewportSize: 72,
})
void useLayer(null, { id: 'ui-only-layer', level: 'modal' })
void useA11yEngine()
void createPrimaxConfig()
void createTokenEngine({ tokens: { color: { brand: '#0055ff' } } })
void createLocaleEngine({ locale: 'es' })
void createStorageEngine()
void createKeyboardEngine()
void sanitizeUrl('https://example.com')
const uiIconCtx = createIconContext()
registerFallbackIcons(uiIconCtx.registry)
void createIconTheme({ size: 'md' })
const dotProvider = createLocalSvgProvider({
  collection: 'demo',
  icons: { dot: async () => sanitizeSvg('<circle cx="12" cy="12" r="3"/>') },
})
void createNpmPackageProvider({ collection: 'npm-ui', icons: {} })
void createIconifyProvider({ collections: {} })
const collections = createMultiCollectionManager([
  {
    id: 'remote',
    adapter: createRemoteIconProvider({ baseUrl: 'https://icons.example' }),
  },
  { id: 'local', adapter: createCustomIconProvider({ name: 'local' }) },
])
void resolveIconOptions(
  createGlobalIconConfig({
    defaultCollection: resolveDefaultCollection(collections.list(), 'local'),
    fallback: resolveDefaultIcon(['local:dot']),
  }),
)

void createSvgSprite({ dot: '<circle cx="12" cy="12" r="3"/>' })
void createCssIconProvider({ prefix: 'i-px-' })
void createIconFontProvider({ glyphs: { star: '★' } })
void virtualList
void dragProps
void dropZoneProps
void useSelection({ mode: () => 'single' })
void computePositionFromRects(
  { x: 0, y: 0, width: 10, height: 10 },
  { width: 20, height: 20 },
)
</script>

<template>
  <PXNamespaceProvider prefix="px">
    <PXDirectionProvider dir="ltr">
      <PXPrimitive as="main">
        <PXIconProvider :initial-adapters="[dotProvider]">
          <PXIcon name="demo:dot" lazy />
        </PXIconProvider>
        <PXVisuallyHidden as="a" focusable href="#ui-only-name"
          >Saltar al campo</PXVisuallyHidden
        >
        <PXLiveRegion :message="open ? 'Diálogo abierto' : ''" />
        <PXFocusScope>
          <PXRovingFocusGroup>
            <PXFormControl id="ui-only-name">
              <PXInput v-model="name" label="Nombre" />
            </PXFormControl>
            <PXDisclosure :open="open" @open-change="open = $event">
              <template #default="{ triggerProps }">
                <PXButton v-bind="triggerProps">Revisar</PXButton>
              </template>
            </PXDisclosure>
          </PXRovingFocusGroup>
        </PXFocusScope>
        <PXOverlay :open="open" @dismiss="open = false" />
        <PXDismissableLayer :active="open" @dismiss="open = false">
          <PXPresence :present="open">
            <template #default="{ complete }">
              <PXDialog
                v-model="open"
                title="Confirmación"
                @update:model-value="(val) => !val && complete()"
              >
                {{ name }}
              </PXDialog>
            </template>
          </PXPresence>
        </PXDismissableLayer>
        <PXTable
          caption="Participantes"
          :columns="columns"
          :rows="rows"
          row-key="id"
        />
        <div ref="dragRef" v-bind="dragProps">Arrastrar</div>
        <div ref="dropRef" v-bind="dropZoneProps">Soltar aquí</div>
      </PXPrimitive>
    </PXDirectionProvider>
  </PXNamespaceProvider>
</template>
