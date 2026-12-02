import { LIMITS, WORLD_HEIGHT } from '../core/config.js';

const HISTORY_SIZE = 200;

const inCell = (x, y) => (o) => o.x === x && o.y === y;

export function place(objects, object) {
  const { t, x, y, r } = object;
  if (x < 0 || x >= LIMITS.length || y < 0 || y >= WORLD_HEIGHT) return objects;
  const there = objects.find(inCell(x, y));
  if (there && there.t === t && there.r === r) return objects;
  const rest = objects.filter((o) => !inCell(x, y)(o) && !(t === 'finish' && o.t === 'finish'));
  if (rest.length >= LIMITS.objects) return objects;
  return [...rest, { t, x, y, r }];
}

export function erase(objects, x, y) {
  return objects.some(inCell(x, y)) ? objects.filter((o) => !inCell(x, y)(o)) : objects;
}

export const createHistory = (present) => ({ past: [], present, future: [] });

export function commit(history, next) {
  if (next === history.present) return history;
  const past = [...history.past, history.present].slice(-HISTORY_SIZE);
  return { past, present: next, future: [] };
}

export function undo(history) {
  const { past, present, future } = history;
  if (!past.length) return history;
  return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] };
}

export function redo(history) {
  const { past, present, future } = history;
  if (!future.length) return history;
  return { past: [...past, present], present: future[0], future: future.slice(1) };
}
