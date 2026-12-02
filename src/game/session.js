import { DT } from '../core/config.js';
import { buildWorld, startState, step } from '../core/physics.js';
import { BEATS } from '../levels/beats.js';
import { THEME } from './draw-objects.js';
import { createInput } from './input.js';
import { age, blend, createLook, eventsBetween, follow } from './motion.js';
import { createMeter, measure } from './quality.js';
import { drawBurst, drawScene, fitCanvas } from './render.js';
import { recordTrail } from './trail.js';

const RESPAWN_AFTER = 0.7;
const FADE_IN = 0.25;
const AUTO_CHECKPOINT_TICKS = 480;
const MAX_FRAME = 0.1; // never leap ahead after a stall or a hidden tab

/**
 * Runs one level on a canvas until destroyed.
 * `on.change` reports progress for the screen to show.
 */
export function createSession({
  canvas, level, practice, startX = 0, audio, on,
}) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const showRate = new URLSearchParams(window.location.search).has('fps');
  let meter = createMeter();
  let cost = { physics: 0, draw: 0 };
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
  // Built-in levels have hits on their jumps; a test run from the middle has no timing to match.
  const hits = startX ? [] : BEATS[level.id] ?? [];
  const music = () => audio.play(level.music, state.ticks * DT, hits);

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
    trail = recordTrail(trail, previous, state);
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

    const started = performance.now();
    if (!paused) {
      if (elapsed > 0) meter = measure(meter, elapsed);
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

    const simulated = performance.now();
    const between = state.dead || state.won ? 1 : Math.min(1, owed / DT);
    const shown = blend(previous, state, between);
    look = follow(look, shown, paused ? 0 : elapsed, landed);
    landed = false;

    const size = fitCanvas(canvas, meter.scale);
    if (!size.width || !size.height) return;
    drawScene(ctx, size, {
      world, state: shown, look, effects, trail, time, checkpoints,
      fade: attempts > 1 ? Math.max(0, 1 - since / FADE_IN) : 0,
    });
    if (state.dead) drawBurst(ctx, state, deadFor);
    if (!showRate) return;
    // Averaged over many frames, because phone browsers round their clocks.
    cost = {
      physics: cost.physics * 0.97 + (simulated - started) * 0.03,
      draw: cost.draw * 0.97 + (performance.now() - simulated) * 0.03,
    };
    drawRate(size);
  }

  /** Shown when the address ends in ?fps, to find what is slow on a real phone. */
  function drawRate({ width, height, ratio }) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = THEME.ink;
    ctx.font = '14px sans-serif';
    const text = [
      `${Math.round(meter.fps)} fps`,
      `physics ${cost.physics.toFixed(1)} ms`,
      `draw ${cost.draw.toFixed(1)} ms`,
      `${canvas.width}x${canvas.height} q${meter.scale}`,
    ].join(', ');
    ctx.fillText(text, Math.max(60, width * 0.08), height - 10);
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
