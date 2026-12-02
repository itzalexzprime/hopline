import { THEME } from './draw-objects.js';
import { TRAIL_LIFE, ribbonOutline, trailRuns } from './trail.js';

// `back` and `down` move the start of the trail to where it leaves the player.
const STYLES = Object.freeze({
  cube: { width: 0.34, alpha: 0.55, back: 0, down: 0 },
  ship: { width: 0.34, alpha: 0.85, back: 0.45, down: 0.2 },
  ball: { width: 0.6, alpha: 0.5, back: 0, down: 0 },
  wave: { width: 0.36, alpha: 1, back: 0, down: 0, edge: true },
});

/** 1 for a new point, falling to 0 as it expires. */
const freshness = (p, now) => Math.max(0, 1 - (now - p.born) / TRAIL_LIFE[p.mode]);

/** One filled shape per stretch, so there are no beads or overlapping blobs. */
function ribbon(ctx, points, now, style) {
  const outline = ribbonOutline(points, (p) => style.width * freshness(p, now));
  ctx.beginPath();
  outline.forEach(({ x, y }, i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.globalAlpha = style.alpha;
  ctx.fillStyle = THEME.accent;
  ctx.fill();
  if (style.edge) {
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 0.06;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** `head` is where the player is drawn now, so the ribbon reaches right up to it. */
export function drawTrail(ctx, trail, now, head) {
  const runs = trailRuns(trail);
  runs.forEach((run, i) => {
    const style = STYLES[run.mode];
    const live = i === runs.length - 1 && head && !head.dead && run.mode === head.mode
      && !(head.mode === 'cube' && head.grounded);
    const points = live
      ? [...run.points.filter((p) => p.x < head.x), {
        x: head.x, y: head.y, born: now, mode: run.mode,
      }]
      : run.points;
    const shown = points
      .filter((p) => freshness(p, now) > 0)
      .map((p) => ({ ...p, x: p.x - style.back, y: p.y - style.down * (head?.g ?? 1) }));
    if (shown.length > 1) ribbon(ctx, shown, now, style);
  });
}
