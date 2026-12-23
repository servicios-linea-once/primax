import { defineIconAdapter } from './adapter'
import {
  isUnsafeIconKey,
  type PXIconAdapter,
  type PXIconSource,
} from './contracts'
import { extractSvgBodyAndViewBox } from './sanitizeSvg'

export interface PXRemoteIconProviderOptions {
  name?: string
  /** Trusted configuration. Without allowedOrigins, only this origin is authorized. */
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

function discard(
  body?: ReadableStream | ReadableStreamDefaultReader<Uint8Array> | null,
) {
  // A custom transport can reject or stall during cancellation.
  void body?.cancel().catch(() => {})
  return null
}

async function readSvg(
  response: Response,
  limit: number,
  signal?: AbortSignal,
) {
  const bounded = limit > 0
  if (bounded && Number(response.headers?.get('content-length')) > limit) {
    return discard(response.body)
  }
  if (!response.body) {
    const text = await response.text()
    return !bounded || new TextEncoder().encode(text).length <= limit
      ? text
      : null
  }
  const reader = response.body.getReader()
  const abort = () => discard(reader)
  signal?.addEventListener('abort', abort, { once: true })
  try {
    const decoder = new TextDecoder()
    let text = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) return signal?.aborted ? null : text + decoder.decode()
      limit -= value.byteLength
      if (bounded && limit < 0) return discard(reader)
      text += decoder.decode(value, { stream: true })
    }
  } finally {
    signal?.removeEventListener('abort', abort)
    reader.releaseLock()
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
      if (
        typeof input !== 'string' ||
        !/^https?:\/\/[^/@]+(?:\/|$)/i.test(input) ||
        /[\\?#\s]/.test(input)
      )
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
            controller?.signal.aborted ||
            !response.ok ||
            response.redirected ||
            (response.url && response.url !== url.href)
          )
            return discard(response.body)
          return readSvg(response, maxBytes, controller?.signal)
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
