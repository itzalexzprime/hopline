// Everything about how movement looks. Nothing here changes how a level plays.
const SNAP_DISTANCE = 2;
const EFFECT_LIFE = Object.freeze({ land: 0.3, use: 0.4, morph: 0.45 });
const SQUASH_TIME = 0.18;

const mix = (a, b, t) => a + (b - a) * t;
// Frame-rate independent easing towards a target.
const ease = (from, to, rate, dt) => mix(from, to, 1 - Math.exp(-rate * dt));

/** The state to draw, part way (0 to 1) from the previous step to the current one. */
export function blend(previous, current, t) {
  if (Math.abs(current.x - previous.x) > SNAP_DISTANCE) return current;
  return {
    ...current,
    x: mix(previous.x, current.x, t),
    y: mix(previous.y, current.y, t),
    angle: mix(previous.angle, current.angle, t),
  };
}

export const createLook = (state) => ({ angle: state.angle, tilt: 0, squash: 0 });

/** Eases the drawn pose towards the physics state. `landed` starts a squash. */
export function follow(look, state, dt, landed = false) {
  const airborne = !state.grounded;
  const tilt = state.mode === 'ship' ? Math.atan2(state.vy * state.g, state.speed ?? 10) * 0.7 : 0;
  return {
    angle: airborne ? state.angle : ease(look.angle, state.angle, 28, dt),
    tilt: ease(look.tilt, tilt, 18, dt),
    squash: landed ? 1 : Math.max(0, look.squash - dt / SQUASH_TIME),
  };
}

/** What happened between two physics steps that deserves a visual effect. */
export function eventsBetween(previous, current) {
  const at = { x: current.x, y: current.y, g: current.g, age: 0 };
  const events = [];
  const hit = !previous.grounded && current.grounded && Math.abs(previous.vy) > 4;
  if (hit && current.mode !== 'wave') events.push({ ...at, type: 'land' });
  if (current.used.length > previous.used.length) {
    events.push({ ...at, type: 'use', item: current.used[current.used.length - 1] });
  }
  if (current.mode !== previous.mode) events.push({ ...at, type: 'morph' });
  return events;
}

export const progressOf = (effect) => effect.age / EFFECT_LIFE[effect.type];

export const age = (effects, dt) => effects
  .map((e) => ({ ...e, age: e.age + dt }))
  .filter((e) => progressOf(e) < 1);
