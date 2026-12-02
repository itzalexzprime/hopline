import { DT } from '../core/config.js';
import { buildWorld, startState, step } from '../core/physics.js';
import { createInput } from './input.js';
import { age, blend, createLook, eventsBetween, follow } from './motion.js';
import { drawBurst, drawScene, fitCanvas } from './render.js';

const RESPAWN_AFTER = 0.7;
const FADE_IN = 0.25;
const AUTO_CHECKPOINT_TICKS = 480;
const MAX_FRAME = 0.1; // never leap ahead after a stall or a hidden tab

/**
 * Runs one level on a canvas until destroyed.
 * `on.change` reports progress for the screen to show.
 */
export function createSession({ canvas, level, practice, startX = 0, audio, on }) {
  const ctx = canvas.getContext('2d');
  const world = buildWorld(level);
  const first = startState(world, startX);

  let state = first;
  let previous = first;
  let look = createLook(first);
  let effects = [];
  let landed = false;
  let since = 0; // seconds since this attempt began
  let trail = [];
  let checkpoints = [];
  let attempts = 1;
  let paused = false;
  let deadFor = 0;
  let owed = 0;
  let last = null;
  let frame = 0;
  let time = 0;

  const input = createInput(canvas, () => !paused && !state.won);
  const percent = () => Math.min(100, Math.floor((state.x / world.endX) * 100));
  const report = () => on.change({ percent: percent(), attempts, paused, won: state.won });

  // The song follows the level, so a checkpoint or resume picks up at the same spot.
  const music = () => audio.play(level.music, state.ticks * DT);

  function restart() {
    const checkpoint = checkpoints[checkpoints.length - 1];
    state = checkpoint ? { ...checkpoint, buffer: false } : first;
    previous = state;
    look = createLook(state);
    effects = [];
    since = 0;
    trail = [];
    deadFor = 0;
    owed = 0;
    input.clear();
    attempts += 1;
    music();
    report();
  }

  function addCheckpoint() {
    if (practice && !state.dead && !state.won) checkpoints = [...checkpoints, state];
  }

  function advance() {
    previous = state;
    state = step(world, state, input.read());
    const events = eventsBetween(previous, state);
    if (events.length) effects = [...effects, ...events];
    landed = landed || events.some((e) => e.type === 'land');
    if (state.ticks % 14 === 0 && !state.grounded) {
      trail = [...trail.slice(-40), { x: state.x, y: state.y, born: state.ticks }];
    }
    const lastTick = checkpoints[checkpoints.length - 1]?.ticks ?? 0;
    if (practice && state.grounded && state.ticks - lastTick >= AUTO_CHECKPOINT_TICKS) {
      addCheckpoint();
    }
    if (state.dead) {
      audio.crash();
      on.progress(percent());
    }
    if (state.won) {
      audio.cheer();
      on.progress(100);
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const elapsed = last === null ? 0 : Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    if (!paused) {
      time += elapsed;
      since += elapsed;
      effects = age(effects, elapsed);
      if (state.dead) {
        deadFor += elapsed;
        if (deadFor >= RESPAWN_AFTER) restart();
      } else if (!state.won) {
        owed += elapsed;
        while (owed >= DT && !state.dead && !state.won) {
          advance();
          owed -= DT;
        }
        report();
      }
    }

    const between = state.dead || state.won ? 1 : Math.min(1, owed / DT);
    const shown = blend(previous, state, between);
    look = follow(look, shown, paused ? 0 : elapsed, landed);
    landed = false;

    const size = fitCanvas(canvas);
    if (!size.width || !size.height) return;
    drawScene(ctx, size, {
      world, state: shown, look, effects, trail, time, checkpoints,
      fade: attempts > 1 ? Math.max(0, 1 - since / FADE_IN) : 0,
    });
    if (state.dead) drawBurst(ctx, state, deadFor);
  }

  function setPaused(value) {
    if (state.won || paused === value) return;
    paused = value;
    input.clear();
    if (paused) audio.stop();
    else music();
    report();
  }

  music();
  report();
  frame = requestAnimationFrame(tick);

  return {
    setPaused,
    isPaused: () => paused,
    addCheckpoint,
    removeCheckpoint() {
      checkpoints = checkpoints.slice(0, -1);
    },
    replay() {
      checkpoints = [];
      attempts = 0;
      paused = false;
      restart();
    },
    destroy() {
      cancelAnimationFrame(frame);
      input.destroy();
      audio.stop();
    },
  };
}
