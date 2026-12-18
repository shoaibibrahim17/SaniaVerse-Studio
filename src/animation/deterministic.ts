import { interpolate, spring } from 'remotion';

/**
 * Deterministic 0..1 progress across a frame window.
 */
export function frameProgress(
  frame: number,
  startFrame: number,
  durationFrames: number,
): number {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Smooth deterministic spring helper for UI cards and transitions.
 */
export function smoothSpring(
  frame: number,
  fps: number,
  delayFrames = 0,
  damping = 16,
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: {
      damping,
      stiffness: 110,
      mass: 0.9,
    },
  });
}
