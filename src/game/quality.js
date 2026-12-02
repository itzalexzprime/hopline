// Keeps the frame rate up by drawing fewer pixels on screens that struggle.
const PIXEL_BUDGET = 1_000_000;
const WINDOW = 1; // seconds of frames judged at a time
const SLOW = 1 / 48;
const STEPS = Object.freeze([1, 0.8, 0.65]);

/** Canvas pixels per CSS pixel: sharp, but never more than the budget. */
export function pixelRatio(width, height, deviceRatio, scale) {
  const affordable = Math.sqrt(PIXEL_BUDGET / Math.max(1, width * height));
  return Math.min(deviceRatio, 2, Math.max(1, affordable)) * scale;
}

export const createMeter = () => ({
  time: 0, frames: 0, scale: 1, fps: 0,
});

/** Adds one frame's duration. Quality only steps down, so it cannot flicker back and forth. */
export function measure(meter, seconds) {
  const time = meter.time + seconds;
  const frames = meter.frames + 1;
  if (time < WINDOW) return { ...meter, time, frames };
  const average = time / frames;
  const lower = STEPS[Math.min(STEPS.indexOf(meter.scale) + 1, STEPS.length - 1)];
  return {
    time: 0, frames: 0, fps: 1 / average, scale: average > SLOW ? lower : meter.scale,
  };
}
