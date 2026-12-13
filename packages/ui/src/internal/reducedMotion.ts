export function observeReduced(notify: (value: boolean) => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const update = (event: MediaQueryListEvent) => notify(event.matches)
  notify(media.matches)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}
