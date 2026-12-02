import {
  BALL, CUBE, DT, FLIP_LAUNCH, HALF, HAZARD_HALF, INNER_HALF, ORB_LAUNCH, PAD_LAUNCH,
  SHIP, SPEEDS, STEP_UP, WAVE_HALF, WORLD_HEIGHT,
} from './config.js';
import { boxAt, overlaps, touchesCircle } from './collide.js';
import { buildWorld, near } from './world.js';

export { buildWorld };

const SPIN = 416; // degrees per second while a cube is in the air
const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));
const halfFor = (mode) => (mode === 'wave' ? WAVE_HALF : HALF);

/** Vertical speed after the player's input and gravity, before moving. */
function drive(s, held) {
  const { mode, g, speed } = s;
  if (mode === 'wave') return { vy: held ? g * speed : -g * speed, g };
  if (mode === 'ship') {
    const accel = held ? SHIP.lift : -SHIP.fall;
    return { vy: clamp(s.vy + g * accel * DT, SHIP.max), g };
  }
  if (mode === 'ball') {
    if (s.grounded && s.buffer) return { vy: g * BALL.kick, g: -g, used: true };
    return { vy: clamp(s.vy - g * BALL.gravity * DT, BALL.maxFall), g };
  }
  if (s.grounded && held) return { vy: g * CUBE.jump, g, used: true };
  return { vy: clamp(s.vy - g * CUBE.gravity * DT, CUBE.maxFall), g };
}

/** Pushes the player out of floors, ceilings and block tops or undersides. */
function resolveSolids(s, prevY, solids) {
  const half = halfFor(s.mode);
  const bounces = s.mode === 'ship' || s.mode === 'ball';
  let { y, vy } = s;
  let grounded = false;

  if (y - half <= 0) {
    y = half;
    vy = Math.max(vy, 0);
    grounded = s.g === 1;
  }
  if (y + half >= WORLD_HEIGHT) {
    y = WORLD_HEIGHT - half;
    vy = Math.min(vy, 0);
    grounded = grounded || s.g === -1;
  }

  if (s.mode !== 'wave') {
    solids.forEach(({ box }) => {
      if (!overlaps(boxAt(s.x, y, half), box)) return;
      // Measured away from gravity, so one rule covers both directions.
      const surface = s.g === 1 ? box.y1 : -box.y0;
      const underside = s.g === 1 ? box.y0 : -box.y1;
      const away = s.g * vy;
      if (away <= 0 && s.g * prevY - half >= surface - STEP_UP) {
        y = s.g * (surface + half);
        vy = 0;
        grounded = true;
      } else if (bounces && away > 0 && s.g * prevY + half <= underside + STEP_UP) {
        y = s.g * (underside - half);
        vy = 0;
      }
    });
  }

  const core = boxAt(s.x, y, s.mode === 'wave' ? WAVE_HALF : INNER_HALF);
  const dead = solids.some(({ box }) => overlaps(core, box));
  return { ...s, y, vy, grounded, dead };
}

function hitsHazard(s, hazards) {
  const body = boxAt(s.x, s.y, s.mode === 'wave' ? WAVE_HALF : HAZARD_HALF);
  return hazards.some((h) => (h.box
    ? overlaps(body, h.box)
    : touchesCircle(body, h.cx, h.cy, h.def.radius)));
}

function applyPortal(s, def) {
  if (def.mode && def.mode !== s.mode) {
    return { ...s, mode: def.mode, vy: s.vy * 0.5, grounded: false };
  }
  if (def.gravity && def.gravity !== s.g) return { ...s, g: def.gravity, grounded: false };
  if (def.speed) return { ...s, speed: SPEEDS[def.speed] };
  return s;
}

function applyItem(s, { t, def }) {
  if (def.group === 'portal') return applyPortal(s, def);
  if (t === 'padFlip' || t === 'orbFlip') {
    return { ...s, g: -s.g, vy: s.g * FLIP_LAUNCH, grounded: false };
  }
  const launch = def.group === 'pad' ? PAD_LAUNCH[t] : ORB_LAUNCH[t];
  return { ...s, vy: s.g * launch, grounded: false };
}

/** Pads and portals fire on touch; orbs also need a fresh press. Each fires once. */
function trigger(state, items) {
  const body = boxAt(state.x, state.y, HALF);
  return items.reduce((s, item) => {
    const { group } = item.def;
    if (group !== 'pad' && group !== 'orb' && group !== 'portal') return s;
    if (s.used.includes(item.id)) return s;
    const touching = group === 'orb'
      ? s.buffer && touchesCircle(body, item.cx, item.cy, item.def.radius)
      : overlaps(body, item.box);
    if (!touching) return s;
    const buffer = group === 'orb' ? false : s.buffer;
    return { ...applyItem(s, item), used: [...s.used, item.id], buffer };
  }, state);
}

const spin = (angle, grounded, g) => (grounded
  ? Math.round(angle / 90) * 90
  : angle + g * SPIN * DT);

/** Advances the game by one fixed step. Returns a new state and leaves the old one alone. */
export function step(world, state, held) {
  if (state.dead || state.won) return state;

  // A press stays "fresh" until it is used or released.
  const buffer = held && (state.buffer || !state.wasHeld);
  const ready = { ...state, buffer };
  const driven = drive(ready, held);
  const x = state.x + state.speed * DT;
  const moved = {
    ...ready,
    x,
    y: state.y + driven.vy * DT,
    vy: driven.vy,
    g: driven.g,
    buffer: driven.used ? false : buffer,
    wasHeld: held,
    ticks: state.ticks + 1,
  };

  const items = near(world, x);
  const solid = resolveSolids(moved, state.y, items.filter((i) => i.def.group === 'solid'));
  const dead = solid.dead || hitsHazard(solid, items.filter((i) => i.def.group === 'hazard'));
  if (dead) return { ...solid, dead: true };

  const after = trigger(solid, items);
  return {
    ...after,
    angle: after.mode === 'cube' ? spin(after.angle, after.grounded, after.g) : 0,
    won: after.x >= world.endX,
  };
}

const baseState = Object.freeze({
  x: HALF,
  y: HALF,
  vy: 0,
  g: 1,
  mode: 'cube',
  speed: SPEEDS.mid,
  angle: 0,
  grounded: true,
  buffer: false,
  wasHeld: false,
  used: Object.freeze([]),
  dead: false,
  won: false,
  ticks: 0,
});

function freeHeight(world, x, g, mode) {
  const half = halfFor(mode);
  const blocked = near(world, x, 3).filter((i) => ['solid', 'hazard'].includes(i.def.group));
  const heights = Array.from(
    { length: WORLD_HEIGHT },
    (_, i) => (g === 1 ? i + half : WORLD_HEIGHT - i - half),
  );
  const clear = (y) => {
    const ahead = { x0: x - half, y0: y - half, x1: x + 2, y1: y + half };
    return blocked.every((i) => !(i.box
      ? overlaps(ahead, i.box)
      : touchesCircle(ahead, i.cx, i.cy, i.def.radius)));
  };
  return heights.find(clear) ?? heights[0];
}

/** The state at the start, or at column x with every earlier portal already applied. */
export function startState(world, x = 0) {
  if (x <= 0) return baseState;
  const passed = world.items
    .filter((i) => i.def.group === 'portal' && i.cx < x)
    .sort((a, b) => a.cx - b.cx);
  const carried = passed.reduce((s, item) => applyPortal(s, item.def), baseState);
  const at = x + HALF;
  return {
    ...carried,
    x: at,
    y: freeHeight(world, at, carried.g, carried.mode),
    vy: 0,
    grounded: false,
    used: passed.map((i) => i.id),
  };
}
