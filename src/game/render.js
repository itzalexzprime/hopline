import { WORLD_HEIGHT } from '../core/config.js';
import { drawEffects } from './draw-effects.js';
import { drawTrail } from './draw-trail.js';
import { pixelRatio } from './quality.js';
import { stampObject } from './sprites.js';
import { drawObject, drawPlayer, THEME } from './draw-objects.js';

const MIN_BLOCKS_WIDE = 18;
const BLOCKS_HIGH = 13;

// Asking an element its size can force the page to be laid out again,
// so it is asked once and then only when it actually changes.
const sizes = new WeakMap();
const watched = new WeakSet();

function sizeOf(canvas) {
  const known = sizes.get(canvas);
  if (known?.width) return known;
  const size = { width: canvas.clientWidth, height: canvas.clientHeight };
  if (!watched.has(canvas)) {
    watched.add(canvas);
    new ResizeObserver(() => sizes.delete(canvas)).observe(canvas);
  }
  sizes.set(canvas, size);
  return size;
}

/** Matches the canvas backing store to its size on screen. */
export function fitCanvas(canvas, scale = 1) {
  const { width, height } = sizeOf(canvas);
  const ratio = pixelRatio(width, height, window.devicePixelRatio || 1, scale);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  return { width, height, ratio };
}

export function playCamera(width, height, playerX) {
  const unit = Math.min(height / BLOCKS_HIGH, width / MIN_BLOCKS_WIDE);
  return { unit, left: playerX - (width / unit) * 0.3, centre: WORLD_HEIGHT / 2 };
}

/** Sets the context to block units for this camera and returns the visible range. */
export function applyCamera(ctx, { width, height, ratio }, { unit, left, centre }) {
  const originY = height / 2 + centre * unit;
  ctx.setTransform(unit * ratio, 0, 0, -unit * ratio, -left * unit * ratio, originY * ratio);
  return {
    left,
    right: left + width / unit,
    top: originY / unit,
    bottom: (originY - height) / unit,
  };
}

export function drawBackdrop(ctx, view) {
  const { left, right, top, bottom } = view;
  ctx.fillStyle = THEME.sky;
  ctx.fillRect(left, bottom, right - left, top - bottom);

  // A slow grid behind the level gives a sense of speed.
  const drift = left * 0.6;
  ctx.fillStyle = THEME.grid;
  for (let x = Math.floor((left - drift) / 2) * 2 + drift; x < right; x += 2) {
    ctx.fillRect(x, 0, 0.04, WORLD_HEIGHT);
  }
  for (let y = 2; y < WORLD_HEIGHT; y += 2) ctx.fillRect(left, y, right - left, 0.04);

  ctx.fillStyle = THEME.ground;
  if (bottom < 0) ctx.fillRect(left, bottom, right - left, -bottom);
  if (top > WORLD_HEIGHT) ctx.fillRect(left, WORLD_HEIGHT, right - left, top - WORLD_HEIGHT);
  ctx.fillStyle = THEME.ink;
  ctx.fillRect(left, -0.07, right - left, 0.07);
  ctx.fillRect(left, WORLD_HEIGHT, right - left, 0.07);
}

export function drawScene(ctx, size, {
  world, state, look, effects = [], trail, time, checkpoints = [], fade = 0,
}) {
  const camera = playCamera(size.width, size.height, state.x);
  const view = applyCamera(ctx, size, camera);
  drawBackdrop(ctx, view);

  world.items.forEach((item) => {
    if (item.cx < view.left - 2 || item.cx > view.right + 2) return;
    if (item.t === 'finish') return;
    stampObject(ctx, item, time, camera.unit * size.ratio);
  });
  drawObject(ctx, { t: 'finish' }, world.endX - 0.5, 0);

  ctx.fillStyle = THEME.ink;
  checkpoints.forEach((c) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-0.16, -0.16, 0.32, 0.32);
    ctx.restore();
  });

  drawTrail(ctx, trail, state.ticks, state);
  if (!state.dead) drawPlayer(ctx, state, look);
  drawEffects(ctx, effects, world);

  // A soft fade as a new attempt starts.
  if (fade > 0) {
    ctx.globalAlpha = fade;
    ctx.fillStyle = THEME.sky;
    ctx.fillRect(view.left, view.bottom, view.right - view.left, view.top - view.bottom);
    ctx.globalAlpha = 1;
  }
}

export function drawBurst(ctx, state, age) {
  ctx.fillStyle = THEME.accent;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 0.05;
  const size = Math.max(0, 0.28 - age * 0.3);
  // Pieces fly out fast, slow down and drop.
  const reach = 2.6 * (1 - Math.exp(-age * 6));
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const x = state.x + Math.cos(angle) * reach - size / 2;
    const y = state.y + Math.sin(angle) * reach - age * age * 4 - size / 2;
    ctx.fillRect(x, y, size, size);
    ctx.strokeRect(x, y, size, size);
  }
}
