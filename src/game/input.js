const KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);

/**
 * One button, from touch, mouse or keys.
 * A tap shorter than a frame still counts for one step.
 */
export function createInput(surface, isActive) {
  const down = new Set();
  let tapped = false;
  const abort = new AbortController();
  const { signal } = abort;

  const press = (id) => {
    down.add(id);
    tapped = true;
  };
  const release = (id) => down.delete(id);

  surface.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    press(`p${e.pointerId}`);
  }, { signal });
  ['pointerup', 'pointercancel'].forEach((type) => {
    window.addEventListener(type, (e) => release(`p${e.pointerId}`), { signal });
  });
  window.addEventListener('keydown', (e) => {
    if (!KEYS.has(e.code) || !isActive()) return;
    e.preventDefault();
    if (!e.repeat) press(e.code);
  }, { signal });
  window.addEventListener('keyup', (e) => release(e.code), { signal });
  window.addEventListener('blur', () => down.clear(), { signal });
  surface.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });

  return {
    /** Whether the button counts as held for the next step. */
    read() {
      const held = down.size > 0 || tapped;
      tapped = false;
      return held;
    },
    clear() {
      down.clear();
      tapped = false;
    },
    destroy: () => abort.abort(),
  };
}
