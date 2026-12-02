import { OBJECTS } from '../core/objects.js';
import { drawObject } from './draw-objects.js';

// Shapes that never change are drawn once and then copied, which phones do far faster.
const SMALL = Object.freeze({
  left: -0.4, bottom: -0.4, width: 1.8, height: 1.8,
});
const TALL = Object.freeze({
  left: -0.2, bottom: -1.2, width: 1.4, height: 3.4,
});
const cache = new Map();

const cacheable = (type) => {
  const { group } = OBJECTS[type];
  return group === 'solid' || group === 'pad' || group === 'portal' || group === 'hazard';
};

function render(type, r, unit) {
  const bounds = OBJECTS[type].group === 'portal' ? TALL : SMALL;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(bounds.width * unit);
  canvas.height = Math.ceil(bounds.height * unit);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(unit, 0, 0, -unit, -bounds.left * unit, (bounds.bottom + bounds.height) * unit);
  drawObject(ctx, { t: type, r }, 0, 0);
  return { canvas, bounds };
}

function sprite(type, r, unit) {
  const key = `${type}:${r}:${unit}`;
  const found = cache.get(key);
  if (found) return found;
  // A resize or quality change makes every older size useless.
  if (cache.size && !cache.keys().next().value.endsWith(`:${unit}`)) cache.clear();
  const made = render(type, r, unit);
  cache.set(key, made);
  return made;
}

/** Draws a level item into a context set up in block units with y pointing up. */
export function stampObject(ctx, item, time, unit) {
  const x = item.cx - 0.5;
  const y = item.cy - 0.5;
  if (!cacheable(item.t)) {
    drawObject(ctx, item, x, y, time);
    return;
  }
  const spins = item.t === 'saw';
  const { canvas, bounds } = sprite(item.t, spins ? 0 : item.r, Math.round(unit));
  ctx.save();
  ctx.translate(item.cx, item.cy);
  if (spins) ctx.rotate(time * 4);
  // The picture is stored the right way up, so undo the flipped y axis.
  ctx.scale(1, -1);
  ctx.drawImage(canvas, bounds.left - 0.5, 0.5 - bounds.bottom - bounds.height, bounds.width, bounds.height);
  ctx.restore();
}
