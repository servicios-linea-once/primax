import { defineIconAdapter } from './adapter'
import {
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconSource,
} from './contracts'
import { extractSvgBodyAndViewBox } from './sanitizeSvg'

export interface PXRemoteIconProviderOptions {
  name?: string
  baseUrl: string
  allowedOrigins?: readonly string[]
  collection?: string
  fetch?: typeof fetch
  allowHttp?: boolean
  timeoutMs?: number
  maxBytes?: number
  sanitize?: boolean
  defaultViewBox?: string
  buildUrl?: (ref: PXIconSource, baseUrl: string) => string
  priority?: number
}

function safeSegment(key: string) {
  return /^[\w-][\w.-]*$/.test(key) && !isUnsafeIconKey(key)
}

async function readSvg(response: Response, limit: number) {
  if (!(limit > 0)) return response.text()
  if (Number(response.headers?.get('content-length')) > limit) {
    await response.body?.cancel()
    return null
  }
  if (!response.body) {
    const text = await response.text()
    return new TextEncoder().encode(text).length <= limit ? text : null
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    limit -= value.byteLength
    if (limit < 0) {
      await reader.cancel()
      return null
    }
    text += decoder.decode(value, { stream: true })
  }
}

export function createRemoteIconProvider(
  options: PXRemoteIconProviderOptions,
): PXIconAdapter {
  const {
    baseUrl,
    fetch,
    timeoutMs = 0,
    maxBytes = 0,
    collection,
    buildUrl,
    allowHttp,
  } = options
  function validate(input: string) {
    try {
      if (!/^https?:\/\/[^/]+/i.test(input) || /[\\@?#\s]/.test(input))
        return null
      const url = new URL(input)
      return url.protocol === 'https:' || allowHttp === true ? url : null
    } catch {
      return null
    }
  }
  const base = validate(baseUrl)
  const origins = new Set(options.allowedOrigins ?? (base ? [base.origin] : []))
  function supports(ref: PXIconSource) {
    return (
      !!base &&
      origins.has(base.origin) &&
      typeof fetch === 'function' &&
      ref.valid &&
      (collection === undefined || collection === ref.collection) &&
      safeSegment(ref.collection) &&
      safeSegment(ref.name)
    )
  }
  return defineIconAdapter({
    name: options.name ?? 'remote',
    priority: options.priority ?? 0,
    supports,
    async load(ref) {
      let timer: ReturnType<typeof setTimeout> | undefined
      try {
        if (!supports(ref) || !fetch) return null
        const url = validate(
          buildUrl
            ? buildUrl(ref, baseUrl)
            : `${baseUrl.replace(/\/$/, '')}/${ref.collection}/${ref.name}.svg`,
        )
        if (!url || !origins.has(url.origin)) return null
        const controller = timeoutMs > 0 ? new AbortController() : null
        const request = async () => {
          const response = await fetch(url.href, {
            redirect: 'error',
            signal: controller?.signal,
          })
          if (
            !response.ok ||
            response.redirected ||
            (response.url && response.url !== url.href)
          )
            return null
          return readSvg(response, maxBytes)
        }
        const text = controller
          ? await Promise.race([
              request(),
              new Promise<null>((resolve) => {
                timer = setTimeout(() => {
                  controller.abort()
                  resolve(null)
                }, timeoutMs)
              }),
            ])
          : await request()
        const svg = text && extractSvgBodyAndViewBox(text, options)
        return svg && svg.body
          ? {
              format: 'svg',
              collection: ref.collection,
              name: ref.name,
              ...svg,
            }
          : null
      } catch {
        return null
      } finally {
        clearTimeout(timer)
      }
    },
  })
}
