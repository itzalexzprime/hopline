// Where the player has been. Times are in physics steps (240 a second).
export const TRAIL_LIFE = Object.freeze({ cube: 190, ship: 150, ball: 110, wave: 320 });
const EVERY = Object.freeze({ cube: 14, ship: 5, ball: 11, wave: 6 });

const point = (state) => ({
  x: state.x, y: state.y, born: state.ticks, mode: state.mode,
});

/** Returns the trail after one physics step. */
export function recordTrail(trail, previous, state) {
  const { mode } = state;
  const turned = mode === 'wave' && previous.mode === 'wave'
    && Math.sign(previous.vy) !== Math.sign(state.vy);
  const due = state.ticks % EVERY[mode] === 0 && !(mode === 'cube' && state.grounded);
  // The first point of a ship, ball or wave is taken at once.
  const first = mode !== 'cube' && trail[trail.length - 1]?.mode !== mode;
  if (!turned && !due && !first) return trail;

  const added = turned ? point(previous) : point(state);
  return [...trail.filter((p) => state.ticks - p.born < TRAIL_LIFE[p.mode]), added];
}

/** Splits the trail into stretches of one mode, oldest first. */
export const trailRuns = (trail) => trail.reduce((runs, p) => {
  const run = runs[runs.length - 1];
  if (run?.mode !== p.mode) return [...runs, { mode: p.mode, points: [p] }];
  return [...runs.slice(0, -1), { mode: run.mode, points: [...run.points, p] }];
}, []);
