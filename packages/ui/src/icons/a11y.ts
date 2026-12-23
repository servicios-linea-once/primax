export interface PXIconA11yOptions {
  label?: string
  decorative?: boolean
  focusable?: boolean
  title?: string
  titleId?: string
}

export interface PXIconA11yAttrs {
  'aria-hidden'?: 'true'
  role?: 'img'
  'aria-label'?: string
  'aria-labelledby'?: string
  focusable?: 'false'
}

export interface PXIconA11yResolution {
  isDecorative: boolean
  title: string | null
  attrs: PXIconA11yAttrs
}

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/
let titleIdSeq = 0

export function createIconTitleId(prefix = 'px-icon-title'): string {
  const safePrefix = SAFE_ID_RE.test(prefix.trim())
    ? prefix.trim()
    : 'px-icon-title'
  titleIdSeq += 1
  return `${safePrefix}-${titleIdSeq}`
}

export function resolveIconA11y(
  options: PXIconA11yOptions = {},
  defaultDecorative = true,
): PXIconA11yResolution {
  const titleText = options.label?.trim() || options.title?.trim() || ''
  const isDecorative =
    options.decorative === true || (!titleText && defaultDecorative !== false)

  if (isDecorative) {
    return {
      isDecorative: true,
      title: null,
      attrs: {
        'aria-hidden': 'true',
        ...(options.focusable === true ? {} : { focusable: 'false' }),
      },
    }
  }

  if (!titleText) {
    return {
      isDecorative: false,
      title: null,
      attrs: {
        role: 'img',
        ...(options.focusable === true ? {} : { focusable: 'false' }),
      },
    }
  }

  const rawTitleId = options.titleId?.trim() ?? ''
  const safeTitleId =
    rawTitleId && SAFE_ID_RE.test(rawTitleId) ? rawTitleId : ''

  const attrs: PXIconA11yAttrs = safeTitleId
    ? { role: 'img', 'aria-labelledby': safeTitleId }
    : { role: 'img', 'aria-label': titleText }

  if (options.focusable !== true) {
    attrs.focusable = 'false'
  }

  return {
    isDecorative: false,
    title: titleText,
    attrs,
  }
}
