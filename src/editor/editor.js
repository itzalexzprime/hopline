import { LIMITS, WORLD_HEIGHT } from '../core/config.js';
import { OBJECTS, OBJECT_IDS } from '../core/objects.js';
import { cleanName } from '../core/level.js';
import { drawObject, THEME } from '../game/draw-objects.js';
import { applyCamera, drawBackdrop, fitCanvas } from '../game/render.js';
import { TRACKS } from '../game/audio.js';
import { button, h, toast } from '../ui/dom.js';
import { commit, createHistory, erase, place, redo, undo } from './model.js';

const TOOLS = [['draw', 'Draw'], ['erase', 'Erase'], ['move', 'Move']];

function paletteIcon(type) {
  const canvas = h('canvas', { width: 80, height: 80, 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');
  const tall = OBJECTS[type].group === 'portal';
  const finish = type === 'finish';
  const unit = tall ? 24 : 44;
  ctx.setTransform(unit, 0, 0, -unit, 40 - unit / 2, 40 + unit / 2);
  if (finish) ctx.setTransform(14, 0, 0, -8, 33, 80);
  drawObject(ctx, { t: type }, 0, 0);
  return canvas;
}

/** The level editor. `handlers` covers leaving, testing and sharing. */
export function createEditor({ level, store, view, handlers }) {
  let history = createHistory(level.objects);
  let meta = { name: level.name, music: level.music };
  let draft = null; // objects during an unfinished stroke
  let tool = 'draw';
  let type = 'block';
  let rotation = 0;
  let camera = view ?? { left: -2, zoom: 1, centre: 4.5 };
  let gesture = null;
  let frame = 0;
  let warned = false;
  const pointers = new Map();
  const abort = new AbortController();
  const { signal } = abort;

  const canvas = h('canvas', { class: 'stage', 'aria-label': 'Level grid' });
  const ctx = canvas.getContext('2d');
  const objects = () => draft ?? history.present;
  const current = () => ({ id: level.id, ...meta, objects: history.present });

  function save() {
    if (!store.saveLevel(current()) && !warned) {
      warned = true;
      toast("Couldn't save in this browser. Use Share to keep a copy.");
    }
  }

  const unit = () => (canvas.clientHeight / 13) * camera.zoom;

  function moveCamera(left, centre = camera.centre) {
    camera = {
      ...camera,
      left: Math.max(-4, Math.min(LIMITS.length - 6, left)),
      centre: Math.max(0, Math.min(WORLD_HEIGHT, centre)),
    };
  }

  function zoomBy(factor) {
    const zoom = Math.max(0.5, Math.min(2.5, camera.zoom * factor));
    camera = { ...camera, zoom, centre: zoom <= 1 ? 4.5 : camera.centre };
  }

  function cellAt(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.floor(camera.left + (event.clientX - rect.left) / unit()),
      y: Math.floor(camera.centre - (event.clientY - rect.top - rect.height / 2) / unit()),
    };
  }

  function applyAt(event, mode) {
    const { x, y } = cellAt(event);
    draft = mode === 'erase'
      ? erase(objects(), x, y)
      : place(objects(), { t: type, x, y, r: rotation });
  }

  function endStroke() {
    if (!draft) return;
    const next = commit(history, draft);
    draft = null;
    if (next !== history) {
      history = next;
      save();
    }
  }

  const middle = () => {
    const points = [...pointers.values()];
    return {
      x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
      y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size > 1) {
      draft = null; // a second finger means "move", so take back the first one's mark
      gesture = { kind: 'move', last: middle() };
      return;
    }
    if (tool === 'move' || e.button === 1) {
      gesture = { kind: 'move', last: middle() };
    } else {
      gesture = { kind: tool === 'erase' || e.button === 2 ? 'erase' : 'draw' };
      applyAt(e, gesture.kind);
    }
  }, { signal });

  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gesture.kind !== 'move') {
      applyAt(e, gesture.kind);
      return;
    }
    const now = middle();
    const dx = (now.x - gesture.last.x) / unit();
    const dy = (now.y - gesture.last.y) / unit();
    moveCamera(camera.left - dx, camera.zoom > 1 ? camera.centre + dy : camera.centre);
    gesture = { ...gesture, last: now };
  }, { signal });

  ['pointerup', 'pointercancel'].forEach((name) => canvas.addEventListener(name, (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size) {
      gesture = { kind: 'move', last: middle() };
      return;
    }
    gesture = null;
    endStroke();
  }, { signal }));

  canvas.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey) zoomBy(e.deltaY > 0 ? 0.9 : 1.1);
    else moveCamera(camera.left + (e.deltaX + e.deltaY) / unit());
  }, { signal, passive: false });

  const doUndo = () => { history = undo(history); save(); };
  const doRedo = () => { history = redo(history); save(); };

  const toolButtons = TOOLS.map(([id, label]) => button(label, () => setTool(id)));
  const typeButtons = OBJECT_IDS.map((id) => button(
    paletteIcon(id),
    () => {
      type = id;
      setTool('draw');
    },
    { 'aria-label': OBJECTS[id].label, title: OBJECTS[id].label },
  ));
  const typeName = h('span', { class: 'type-name' });

  function setTool(next) {
    tool = next;
    TOOLS.forEach(([id], i) => toolButtons[i].setAttribute('aria-pressed', String(id === tool)));
    OBJECT_IDS.forEach((id, i) => typeButtons[i].setAttribute('aria-pressed', String(id === type)));
    typeName.textContent = `${OBJECTS[type].label}, turned ${rotation * 90}°`;
  }

  function rotate() {
    rotation = (rotation + 1) % 4;
    setTool('draw');
  }

  const test = (fromView) => {
    endStroke();
    const startX = fromView ? Math.max(0, Math.floor(camera.left + 3)) : 0;
    handlers.test(current(), startX, camera);
  };

  const nameBox = h('input', {
    value: meta.name,
    maxlength: LIMITS.name,
    'aria-label': 'Level name',
    onchange: (e) => {
      meta = { ...meta, name: cleanName(e.target.value) };
      save();
    },
  });
  const musicBox = h(
    'select',
    {
      'aria-label': 'Music',
      onchange: (e) => {
        meta = { ...meta, music: Number(e.target.value) };
        save();
      },
    },
    TRACKS.map((t, i) => h('option', { value: i, selected: i === meta.music }, t.name)),
  );

  const el = h(
    'div',
    { class: 'screen editor' },
    h(
      'div',
      { class: 'bar' },
      button('Back', () => { endStroke(); handlers.back(); }),
      nameBox,
      musicBox,
      button('↶', doUndo, { 'aria-label': 'Undo', title: 'Undo' }),
      button('↷', doRedo, { 'aria-label': 'Redo', title: 'Redo' }),
      button('−', () => zoomBy(0.8), { 'aria-label': 'Zoom out', title: 'Zoom out' }),
      button('+', () => zoomBy(1.25), { 'aria-label': 'Zoom in', title: 'Zoom in' }),
      button('Test', () => test(false), { class: 'primary' }),
      button('From here', () => test(true), { title: 'Test from this part of the level' }),
      button('Share', () => { endStroke(); handlers.share(current()); }),
    ),
    canvas,
    h(
      'div',
      { class: 'bar tools' },
      toolButtons,
      button('Turn', rotate),
      typeName,
      h('div', { class: 'palette' }, typeButtons),
    ),
  );

  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, select, textarea') || document.querySelector('dialog[open]')) return;
    const command = e.ctrlKey || e.metaKey;
    const actions = {
      KeyZ: command ? (e.shiftKey ? doRedo : doUndo) : null,
      KeyY: command ? doRedo : null,
      KeyR: command ? null : rotate,
      KeyE: () => setTool('erase'),
      KeyB: () => setTool('draw'),
      KeyV: () => setTool('move'),
      ArrowLeft: () => moveCamera(camera.left - 3),
      ArrowRight: () => moveCamera(camera.left + 3),
      KeyA: () => moveCamera(camera.left - 3),
      KeyD: () => moveCamera(camera.left + 3),
    };
    if (!actions[e.code]) return;
    e.preventDefault();
    actions[e.code]();
  }, { signal });

  function draw() {
    frame = requestAnimationFrame(draw);
    const size = fitCanvas(canvas);
    if (!size.width || !size.height) return;
    const seen = applyCamera(ctx, size, { ...camera, unit: unit() });
    drawBackdrop(ctx, seen);

    ctx.fillStyle = 'rgba(38, 50, 41, 0.18)';
    const line = 1 / unit();
    for (let x = Math.floor(seen.left); x < seen.right; x += 1) ctx.fillRect(x, 0, line, WORLD_HEIGHT);
    for (let y = 1; y < WORLD_HEIGHT; y += 1) ctx.fillRect(seen.left, y, seen.right - seen.left, line);
    // Where the player starts.
    ctx.fillStyle = THEME.accent;
    ctx.fillRect(0, 0, 0.12, WORLD_HEIGHT);

    objects().forEach((o) => {
      if (o.x < seen.left - 2 || o.x > seen.right + 2) return;
      drawObject(ctx, o, o.x, o.y);
    });
  }

  setTool('draw');
  frame = requestAnimationFrame(draw);

  return {
    el,
    destroy() {
      endStroke();
      cancelAnimationFrame(frame);
      abort.abort();
    },
  };
}
