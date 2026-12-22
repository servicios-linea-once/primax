export function createController(durationMs: number, now: () => number) {
  const duration = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0
  let position = 0
  let direction = 1
  let started: number | undefined
  let result: 'finished' | 'cancelled' | undefined

  function finish() {
    if (result) return
    position = direction === 1 ? duration : 0
    result = 'finished'
    started = undefined
  }

  function sync() {
    if (started === undefined) return
    const time = now()
    position += direction * Math.max(0, time - started)
    started = time
    if (direction === 1 ? position >= duration : position <= 0) finish()
  }

  function play() {
    if (result || started !== undefined) return
    if (!duration) return finish()
    started = now()
  }

  return {
    get progress() {
      sync()
      return duration ? position / duration : 1
    },
    get currentTime() {
      sync()
      return position
    },
    get reversed() {
      return direction === -1
    },
    get result() {
      sync()
      return result
    },
    play,
    resume: play,
    pause() {
      sync()
      started = undefined
    },
    reverse() {
      sync()
      if (!result) direction *= -1
    },
    seek(ms: number) {
      sync()
      if (!result && Number.isFinite(ms))
        position = Math.min(duration, Math.max(0, ms))
    },
    finish,
    cancel() {
      sync()
      if (!result) result = 'cancelled'
      started = undefined
    },
  }
}
