import { LEVELS } from '../levels/index.js';
import { button, h } from './dom.js';
import { createDemo } from './demo.js';

export function createMenu({ go, muted, toggleSound, openCode }) {
  const canvas = h('canvas', { class: 'backdrop', 'aria-hidden': 'true' });
  const sound = button(muted() ? 'Sound off' : 'Sound on', () => {
    toggleSound();
    sound.textContent = muted() ? 'Sound off' : 'Sound on';
  });
  const full = document.documentElement.requestFullscreen && button('Full screen', () => {
    const done = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    done.catch(() => {});
  });
  let stop = () => {};
  const el = h(
    'div',
    { class: 'screen menu' },
    canvas,
    h(
      'div',
      { class: 'front' },
      h('h1', {}, h('img', { src: 'logo.svg', alt: 'hopline', width: 360, height: 120 })),
      h(
        'nav',
        { class: 'row' },
        button('Play', () => go('levels'), { class: 'primary' }),
        button('Level editor', () => go('mine')),
        button('Open a code', openCode),
      ),
      h('div', { class: 'row quiet' }, sound, full),
    ),
  );
  return { el, mounted: () => { stop = createDemo(canvas); }, destroy: () => stop() };
}

const page = (title, back, ...body) => ({
  el: h(
    'div',
    { class: 'screen page' },
    h('header', {}, button('Back', back), h('h2', {}, title)),
    ...body,
  ),
});

export function createLevelList({ go, store, play }) {
  return page('Levels', () => go('menu'), h(
    'ul',
    { class: 'list' },
    LEVELS.map((level) => h(
      'li',
      {},
      h(
        'div',
        {},
        h('h3', {}, level.name),
        h('p', {}, `${level.difficulty}. Best: ${store.best(level.id)}%`),
      ),
      button('Play', () => play(level, false), { class: 'primary' }),
      button('Practice', () => play(level, true)),
    )),
  ));
}

export function createMyLevels({ go, store, edit, play, share, openCode, remove }) {
  const levels = store.levels();
  return page(
    'Your levels',
    () => go('menu'),
    h(
      'div',
      { class: 'row' },
      button('New level', () => edit(store.createLevel().id), { class: 'primary' }),
      button('Open a code', openCode),
    ),
    levels.length === 0 && h('p', {}, 'Build your first level. It saves itself in this browser.'),
    h(
      'ul',
      { class: 'list' },
      levels.map((level) => h(
        'li',
        {},
        h('div', {}, h('h3', {}, level.name), h('p', {}, `Objects: ${level.objects.length}`)),
        button('Edit', () => edit(level.id), { class: 'primary' }),
        button('Play', () => play(level)),
        button('Share', () => share(level)),
        button('Delete', () => remove(level)),
      )),
    ),
  );
}
