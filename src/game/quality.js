// Keeps the frame rate up by drawing fewer pixels on screens that struggle.
const PIXEL_BUDGET = 1_000_000;
const WINDOW = 1; // seconds of frames judged at a time
const SLOW = 1 / 48;
const WORTH_IT = 1.1; // a step down must raise the frame rate this much
const STEPS = Object.freeze([1, 0.8, 0.65]);

/** Canvas pixels per CSS pixel: sharp, but never more than the budget. */
export function pixelRatio(width, height, deviceRatio, scale) {
  const affordable = Math.sqrt(PIXEL_BUDGET / Math.max(1, width * height));
  return Math.min(deviceRatio, 2, Math.max(1, affordable)) * scale;
}

export const createMeter = () => ({
  time: 0, frames: 0, scale: 1, fps: 0, before: 0, settled: false,
});

/**
 * Adds one frame's duration. If drawing less does not help, something else is
 * holding the frame rate (such as a phone's power saving), so full quality returns.
 */
export function measure(meter, seconds) {
  const time = meter.time + seconds;
  const frames = meter.frames + 1;
  if (time < WINDOW) return { ...meter, time, frames };
  const fps = frames / time;
  const next = {
    ...meter, time: 0, frames: 0, fps, before: 0,
  };
  if (meter.settled) return next;
  if (meter.before && fps < meter.before * WORTH_IT) return { ...next, scale: 1, settled: true };
  const step = STEPS.indexOf(meter.scale);
  if (1 / fps <= SLOW || step === STEPS.length - 1) return next;
  return { ...next, scale: STEPS[step + 1], before: fps };
}
