// Keep the expensive lighting tier stable. Sustained overload switches to the
// existing compact lighting for this scene. Resolution can still recover.
export function frameBudget() {
  return { frames: 0, seconds: 0, healthy: 0, slow: 0 };
}

export function sampleFrame(
  sample: ReturnType<typeof frameBudget>,
  delta: number,
  dpr: number,
  ceiling: number,
) {
  // Clamp outliers so one compile or a background tab cannot set the tier.
  if (delta <= 0 || delta >= 1) return dpr;
  sample.frames++;
  sample.seconds += Math.min(delta, 0.125);
  if (sample.frames < 6 || sample.seconds < 0.6) return dpr;

  const fps = sample.frames / sample.seconds;
  sample.frames = sample.seconds = 0;
  sample.healthy = fps > 55 ? sample.healthy + 1 : 0;
  sample.slow = fps < 28 ? sample.slow + 1 : 0;
  if (fps < 40) return Math.max(0.75, dpr - (fps < 25 ? 0.5 : 0.25));
  if (sample.healthy >= 6) {
    sample.healthy = 0;
    return Math.min(ceiling, dpr + 0.25);
  }
  return dpr;
}
