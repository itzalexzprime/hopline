import { THEME } from './draw-objects.js';
import { progressOf } from './motion.js';

function ring(ctx, x, y, radius, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function dust(ctx, { x, y, g }, t) {
  ctx.fillStyle = THEME.ink;
  const floor = y - 0.45 * g;
  [-1, -0.6, 0.6, 1].forEach((side) => {
    const size = 0.13 * (1 - t);
    const reach = side * (0.4 + t * 0.9);
    ctx.fillRect(x + reach - size / 2, floor + g * t * 0.3 * Math.abs(side), size, size);
  });
}

export function drawEffects(ctx, effects, world) {
  effects.forEach((effect) => {
    const t = progressOf(effect);
    const out = 1 - (1 - t) * (1 - t); // fast then slow
    ctx.globalAlpha = 1 - t;
    if (effect.type === 'land') dust(ctx, effect, out);
    if (effect.type === 'morph') ring(ctx, effect.x, effect.y, 0.5 + out * 1.6, 0.14 * (1 - t), THEME.ink);
    if (effect.type === 'use') {
      const item = world.items[effect.item];
      if (item.def.group !== 'portal') ring(ctx, item.cx, item.cy, 0.35 + out, 0.16 * (1 - t), THEME.accent);
    }
  });
  ctx.globalAlpha = 1;
}
