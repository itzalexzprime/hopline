// Shapes are given for a one-block cell, pointing up, with y growing upwards.
const rect = (x0, y0, x1, y1) => Object.freeze({ x0, y0, x1, y1 });
const kind = (group, label, extra = {}) => Object.freeze({ group, label, ...extra });

const PORTAL = rect(0.1, -1, 0.9, 2);
const PAD = rect(0.1, 0, 0.9, 0.2);

// Order matters: share codes store the position in this list. Only append.
export const OBJECTS = Object.freeze({
  block: kind('solid', 'Block', { box: rect(0, 0, 1, 1) }),
  half: kind('solid', 'Half block', { box: rect(0, 0.5, 1, 1) }),
  spike: kind('hazard', 'Spike', { box: rect(0.4, 0, 0.6, 0.5) }),
  spikeSmall: kind('hazard', 'Small spike', { box: rect(0.4, 0, 0.6, 0.25) }),
  saw: kind('hazard', 'Saw', { radius: 0.55 }),
  pad: kind('pad', 'Jump pad', { box: PAD }),
  padLow: kind('pad', 'Low pad', { box: PAD }),
  padFlip: kind('pad', 'Gravity pad', { box: PAD }),
  orb: kind('orb', 'Jump orb', { radius: 0.65 }),
  orbLow: kind('orb', 'Low orb', { radius: 0.65 }),
  orbFlip: kind('orb', 'Gravity orb', { radius: 0.65 }),
  toCube: kind('portal', 'Cube portal', { box: PORTAL, mode: 'cube' }),
  toShip: kind('portal', 'Ship portal', { box: PORTAL, mode: 'ship' }),
  toBall: kind('portal', 'Ball portal', { box: PORTAL, mode: 'ball' }),
  toWave: kind('portal', 'Wave portal', { box: PORTAL, mode: 'wave' }),
  unflip: kind('portal', 'Gravity down', { box: PORTAL, gravity: 1 }),
  flip: kind('portal', 'Gravity up', { box: PORTAL, gravity: -1 }),
  slow: kind('portal', 'Slow speed', { box: PORTAL, speed: 'slow' }),
  mid: kind('portal', 'Normal speed', { box: PORTAL, speed: 'mid' }),
  fast: kind('portal', 'Fast speed', { box: PORTAL, speed: 'fast' }),
  finish: kind('finish', 'Finish line'),
});

export const OBJECT_IDS = Object.freeze(Object.keys(OBJECTS));

/** Turns a box clockwise inside its cell, a quarter turn per step of r. */
export function rotatedBox(box, r) {
  const { x0, y0, x1, y1 } = box;
  if (r === 1) return rect(y0, 1 - x1, y1, 1 - x0);
  if (r === 2) return rect(1 - x1, 1 - y1, 1 - x0, 1 - y0);
  if (r === 3) return rect(1 - y1, x0, 1 - y0, x1);
  return box;
}
