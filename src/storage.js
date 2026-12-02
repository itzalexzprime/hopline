import { validateLevel } from './core/level.js';

const KEY = 'hopline.v1';

const empty = () => ({ levels: [], best: {}, muted: false });

function readLevel(entry) {
  try {
    return typeof entry.id === 'string' ? { id: entry.id, ...validateLevel(entry) } : null;
  } catch {
    return null;
  }
}

/** Saved levels, best scores and settings. Works (without saving) if storage is blocked. */
export function createStore(backing = () => window.localStorage) {
  let data = empty();
  try {
    const saved = JSON.parse(backing().getItem(KEY));
    if (saved) {
      data = {
        levels: (Array.isArray(saved.levels) ? saved.levels : []).map(readLevel).filter(Boolean),
        best: saved.best && typeof saved.best === 'object' ? saved.best : {},
        muted: saved.muted === true,
      };
    }
  } catch {
    data = empty();
  }

  function write(next) {
    data = next;
    try {
      backing().setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  const newId = () => `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

  return {
    levels: () => data.levels,
    level: (id) => data.levels.find((l) => l.id === id),
    /** Adds or replaces a level. Returns false if the browser would not keep it. */
    saveLevel(level) {
      const others = data.levels.filter((l) => l.id !== level.id);
      return write({ ...data, levels: [level, ...others] });
    },
    createLevel(source = { name: 'My level', music: 0, objects: [] }) {
      const level = { id: newId(), ...validateLevel(source) };
      write({ ...data, levels: [level, ...data.levels] });
      return level;
    },
    deleteLevel(id) {
      return write({ ...data, levels: data.levels.filter((l) => l.id !== id) });
    },
    best: (id) => Number(data.best[id]) || 0,
    recordBest(id, percent) {
      if (percent <= (Number(data.best[id]) || 0)) return true;
      return write({ ...data, best: { ...data.best, [id]: percent } });
    },
    muted: () => data.muted,
    setMuted: (muted) => write({ ...data, muted }),
  };
}
