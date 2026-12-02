import { createSession } from '../game/session.js';
import { button, h } from './dom.js';

const portrait = () => window.matchMedia('(orientation: portrait) and (pointer: coarse)');

/** The game with its progress bar, pause panel and finish panel. */
export function createPlayScreen({ level, practice = false, startX = 0, audio, onExit, onBest }) {
  const abort = new AbortController();
  const { signal } = abort;
  const canvas = h('canvas', { class: 'stage', 'aria-label': `Playing ${level.name}` });
  const fill = h('span');
  const bar = h('div', { class: 'progress', 'aria-hidden': 'true' }, fill);
  const percentText = h('span', { class: 'percent' });
  const attemptText = h('span');
  const overlay = h('div', { class: 'overlay', hidden: true });
  let session = null;
  let shown = '';
  let drawn = {};

  function panel(title, actions) {
    overlay.replaceChildren(h('div', { class: 'panel' }, h('h2', {}, title), actions));
  }

  function change({ percent, attempts, paused, won }) {
    // Touch the page only when something changed: this runs every frame.
    const done = won ? 100 : percent;
    if (done !== drawn.percent) {
      fill.style.transform = `scaleX(${done / 100})`;
      percentText.textContent = `${done}%`;
    }
    if (attempts !== drawn.attempts) attemptText.textContent = `Attempt ${attempts}`;
    drawn = { percent: done, attempts };
    const next = won ? 'won' : paused ? 'paused' : '';
    if (next === shown) return;
    shown = next;
    overlay.hidden = !next;
    if (next === 'won') {
      panel(practice ? 'Practice run finished' : 'Level finished', [
        h('p', {}, `Attempts: ${attempts}`),
        button('Play again', () => session.replay(), { class: 'primary' }),
        button('Leave', onExit),
      ]);
    } else if (next === 'paused') {
      panel('Paused', [
        button('Resume', () => session.setPaused(false), { class: 'primary' }),
        button('Start over', () => session.replay()),
        button('Leave', onExit),
      ]);
    }
  }

  const el = h(
    'div',
    { class: 'screen play' },
    canvas,
    h(
      'div',
      { class: 'hud' },
      button('Pause', () => session.setPaused(true)),
      attemptText,
      bar,
      percentText,
    ),
    practice && h(
      'div',
      { class: 'checkpoints' },
      button('Set checkpoint', () => session.addCheckpoint()),
      button('Remove checkpoint', () => session.removeCheckpoint()),
    ),
    overlay,
    h('div', { class: 'turn' }, h('p', {}, 'Turn your phone sideways to play.'), button('Leave', onExit)),
  );

  function start() {
    session = createSession({
      canvas, level, practice, startX, audio, on: { change, progress: onBest ?? (() => {}) },
    });
    if (portrait().matches) session.setPaused(true);
  }

  window.addEventListener('keydown', (e) => {
    if (!session || e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      session.setPaused(!session.isPaused());
    }
    if (e.code === 'KeyZ' && practice) session.addCheckpoint();
    if (e.code === 'KeyX' && practice) session.removeCheckpoint();
  }, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) session?.setPaused(true);
  }, { signal });
  portrait().addEventListener('change', (e) => {
    if (e.matches) session?.setPaused(true);
  }, { signal });

  return {
    el,
    mounted: start,
    destroy() {
      session?.destroy();
      abort.abort();
    },
  };
}
