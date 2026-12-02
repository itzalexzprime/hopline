import { THEME } from './draw-objects.js';
import { TRAIL_LIFE, trailRuns } from './trail.js';

/** 1 for a new point, falling to 0 as it expires. */
const freshness = (p, now) => Math.max(0, 1 - (now - p.born) / TRAIL_LIFE[p.mode]);

function dot(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Outlines the dot just drawn. */
function rim(ctx, fresh) {
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 0.04 * fresh;
  ctx.stroke();
}

function segment(ctx, from, to, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

/** A solid ribbon with an ink edge, narrowing towards its tail. */
function ribbon(ctx, points, now, width) {
  ctx.lineCap = 'round';
  // All the edge first, then all the fill, so that joins stay clean.
  [[0.1, THEME.ink], [0, THEME.accent]].forEach(([edge, colour]) => {
    for (let i = 1; i < points.length; i += 1) {
      const fresh = freshness(points[i], now);
      if (fresh > 0) segment(ctx, points[i - 1], points[i], width * (0.25 + 0.75 * fresh) + edge * fresh, colour);
    }
  });
}

const PAINTERS = {
  // The dotted line the cube leaves behind each hop.
  cube(ctx, points, now) {
    points.forEach((p) => {
      const fresh = freshness(p, now);
      if (fresh <= 0) return;
      ctx.globalAlpha = Math.min(1, fresh * 1.6);
      dot(ctx, p.x, p.y, 0.04 + 0.07 * fresh);
    });
  },
  wave(ctx, points, now) {
    ribbon(ctx, points, now, 0.34);
    for (let i = 1; i < points.length; i += 1) {
      const fresh = freshness(points[i], now);
      if (fresh > 0) segment(ctx, points[i - 1], points[i], 0.1 * fresh, THEME.sky);
    }
  },
  // Exhaust: puffs that swell and thin out behind the hull.
  ship(ctx, points, now) {
    points.forEach((p, i) => {
      const fresh = freshness(p, now);
      if (fresh <= 0) return;
      ctx.globalAlpha = Math.min(1, fresh * 1.3);
      const drift = (i % 2 ? 1 : -1) * (1 - fresh) * 0.12;
      dot(ctx, p.x - 0.5, p.y - 0.2 + drift, 0.09 + (1 - fresh) * 0.14);
      rim(ctx, fresh);
    });
  },
  // Fading copies of the ball.
  ball(ctx, points, now) {
    points.forEach((p) => {
      const fresh = freshness(p, now);
      if (fresh <= 0) return;
      ctx.globalAlpha = fresh * 0.8;
      dot(ctx, p.x, p.y, 0.12 + 0.28 * fresh);
      rim(ctx, fresh);
    });
  },
};

/** `head` is where the player is drawn now, so a ribbon reaches right up to it. */
export function drawTrail(ctx, trail, now, head) {
  const runs = trailRuns(trail);
  runs.forEach((run, i) => {
    const live = i === runs.length - 1 && head && run.mode === head.mode && !head.dead;
    const points = live && run.mode === 'wave'
      ? [...run.points, { x: head.x, y: head.y, born: now, mode: 'wave' }]
      : run.points;
    ctx.fillStyle = THEME.accent;
    PAINTERS[run.mode](ctx, points, now);
    ctx.globalAlpha = 1;
  });
}
