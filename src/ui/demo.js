import { buildWorld, startState, step } from '../core/physics.js';
import { DT } from '../core/config.js';
import { blend } from '../game/motion.js';
import { drawScene, fitCanvas } from '../game/render.js';

const SPIKES = [12, 22, 23, 33, 46];
const demoLevel = {
  objects: [
    ...SPIKES.map((x) => ({ t: 'spike', x, y: 0, r: 0 })),
    { t: 'finish', x: 56, y: 0, r: 0 },
  ],
};

// The title screen hops by itself, using the real physics.
const wantsJump = (s) => [12, 22, 33, 46].some((x) => s.x > x - 1.75 && s.x < x - 1.45);

export function createDemo(canvas) {
  const ctx = canvas.getContext('2d');
  const world = buildWorld(demoLevel);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let state = startState(world);
  let previous = state;
  let trail = [];
  let owed = 0;
  let last = null;
  let frame = 0;

  function advance() {
    previous = state;
    state = step(world, state, wantsJump(state));
    if (state.ticks % 14 === 0 && !state.grounded) {
      trail = [...trail.slice(-40), { x: state.x, y: state.y, born: state.ticks }];
    }
    if (state.dead || state.won) {
      state = startState(world);
      trail = [];
    }
  }

  // Without motion, show one frozen mid-hop.
  if (still) for (let i = 0; i < 300; i += 1) advance();

  function tick(now) {
    frame = requestAnimationFrame(tick);
    owed += still || last === null ? 0 : Math.min((now - last) / 1000, 0.1);
    last = now;
    for (; owed >= DT; owed -= DT) advance();
    const size = fitCanvas(canvas);
    if (size.width && size.height) drawScene(ctx, size, { world, state: blend(previous, state, owed / DT), trail, time: 0 });
  }

  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
