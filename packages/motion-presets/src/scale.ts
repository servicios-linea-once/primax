export function scale(enter: boolean): Keyframe[] {
  const frames = [{ scale: 0.98 }, { scale: 1 }]
  return enter ? frames : frames.reverse()
}
