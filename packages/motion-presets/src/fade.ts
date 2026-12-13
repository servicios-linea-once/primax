export function fade(enter: boolean): Keyframe[] {
  const frames = [{ opacity: 0 }, { opacity: 1 }]
  return enter ? frames : frames.reverse()
}
