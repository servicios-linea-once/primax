export function createPresence(close: () => void) {
  let generation = 0
  let closing = false
  return {
    setOpen(open: boolean): number {
      closing = !open
      return ++generation
    },
    complete(token: number) {
      if (!closing || token !== generation) return
      closing = false
      close()
    },
  }
}
