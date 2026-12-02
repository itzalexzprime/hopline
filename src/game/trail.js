// Where the player has been. Times are in physics steps (240 a second).
export const TRAIL_LIFE = Object.freeze({ cube: 80, ship: 130, ball: 80, wave: 320 });
const EVERY = 3;
const MITER_LIMIT = 1.6;

const point = (state) => ({
  x: state.x, y: state.y, born: state.ticks, mode: state.mode,
});

/** Returns the trail after one physics step. */
export function recordTrail(trail, previous, state) {
  const { mode } = state;
  const turned = mode === 'wave' && previous.mode === 'wave'
    && Math.sign(previous.vy) !== Math.sign(state.vy);
  const due = state.ticks % EVERY === 0 && !(mode === 'cube' && state.grounded);
  if (!turned && !due) return trail;

  const added = turned ? point(previous) : point(state);
  return [...trail.filter((p) => state.ticks - p.born < TRAIL_LIFE[p.mode]), added];
}

/** Splits the trail into unbroken stretches of one mode, oldest first. */
export const trailRuns = (trail) => trail.reduce((runs, p) => {
  const run = runs[runs.length - 1];
  const last = run?.points[run.points.length - 1];
  if (run?.mode !== p.mode || p.born - last.born > EVERY * 2) {
    return [...runs, { mode: p.mode, points: [p] }];
  }
  return [...runs.slice(0, -1), { mode: run.mode, points: [...run.points, p] }];
}, []);

const direction = (from, to) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
};

/** The corners of a band along the points: down one side, then back up the other. */
export function ribbonOutline(allPoints, widthAt) {
  // Two points in one place have no direction between them, which would bulge the band.
  const points = allPoints.filter((p, i) => i === 0
    || Math.hypot(p.x - allPoints[i - 1].x, p.y - allPoints[i - 1].y) > 0.02);
  const sides = points.map((p, i) => {
    const into = direction(points[i - 1] ?? p, i ? p : points[1] ?? p);
    const out = points[i + 1] ? direction(p, points[i + 1]) : into;
    const sum = { x: into.x + out.x, y: into.y + out.y };
    const length = Math.hypot(sum.x, sum.y) || 1;
    // At a bend the corner reaches further out, so the band does not pinch.
    const stretch = Math.min(MITER_LIMIT, 2 / length);
    const half = (widthAt(p) / 2) * stretch;
    const nx = (-sum.y / length) * half;
    const ny = (sum.x / length) * half;
    return [{ x: p.x + nx, y: p.y + ny }, { x: p.x - nx, y: p.y - ny }];
  });
  return [...sides.map((s) => s[0]), ...sides.map((s) => s[1]).reverse()];
}
