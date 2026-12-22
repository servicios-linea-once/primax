export {
  DEFAULT_Z_INDEX_BASE,
  createZIndexManager,
  type PXLayerLevel,
  type PXZIndexCollision,
  type PXZIndexEntry,
  type PXZIndexManager,
  type PXZIndexOptions,
} from './zIndex'

export {
  createLayerManager,
  getDefaultLayerManager,
  providePXLayerManager,
  useLayer,
  usePXLayerManager,
  type PXLayerManager,
  type PXLayerManagerOptions,
  type PXLayerRecord,
  type PXLayerRegisterOptions,
  type PXLayerUpdatePatch,
  type PXUseLayerOptions,
  type PXUseLayerReturn,
} from './layers'

export {
  ariaHideOutside,
  checkA11yBasics,
  createA11yEngine,
  resolveAccessibleName,
  useA11yEngine,
  type PXA11yEngine,
  type PXA11yEngineOptions,
  type PXA11yIssue,
  type PXA11yIssueCode,
  type PXAriaHideOptions,
  type PXEngineAnnounceHandler,
  type PXModality,
} from './a11yEngine'

export type { PXEngineTarget } from './dom'
