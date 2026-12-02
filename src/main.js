import { createAudio } from './game/audio.js';
import { createEditor } from './editor/editor.js';
import { createStore } from './storage.js';
import { h, openDialog } from './ui/dom.js';
import { createPlayScreen } from './ui/play-screen.js';
import { createLevelList, createMenu, createMyLevels } from './ui/screens.js';
import { askForCode, openShared, showShare } from './ui/share.js';

const root = document.getElementById('app');
const store = createStore();
const audio = createAudio({ muted: store.muted() });
let screen = null;

function show(next) {
  screen?.destroy?.();
  screen = next;
  root.replaceChildren(next.el);
  next.mounted?.();
}

function play(level, { practice = false, startX = 0, back, record = false } = {}) {
  show(createPlayScreen({
    level,
    practice,
    startX,
    audio,
    onExit: back,
    onBest: record && !practice ? (percent) => store.recordBest(level.id, percent) : null,
  }));
}

function edit(id, view) {
  const level = store.level(id);
  if (!level) {
    go('mine');
    return;
  }
  show(createEditor({
    level,
    store,
    view,
    handlers: {
      back: () => go('mine'),
      share: showShare,
      test: (draft, startX, camera) => play(draft, { startX, back: () => edit(id, camera) }),
    },
  }));
}

const shared = {
  play: (level) => play(level, { back: () => go('menu') }),
  keep: (level) => edit(store.createLevel(level).id),
};
const openCode = () => askForCode(shared);

function remove(level) {
  openDialog('Delete this level?', [h('p', {}, `"${level.name}" will be gone for good.`)], [
    { label: 'Delete', run: () => { store.deleteLevel(level.id); go('mine'); }, primary: true },
    { label: 'Keep it' },
  ]);
}

function go(name) {
  const screens = {
    menu: () => createMenu({
      go,
      openCode,
      muted: store.muted,
      toggleSound: () => {
        const muted = !store.muted();
        store.setMuted(muted);
        audio.setMuted(muted);
      },
    }),
    levels: () => createLevelList({
      go,
      store,
      play: (level, practice) => play(level, { practice, record: true, back: () => go('levels') }),
    }),
    mine: () => createMyLevels({
      go,
      store,
      edit,
      remove,
      openCode,
      share: showShare,
      play: (level) => play(level, { back: () => go('mine') }),
    }),
  };
  show(screens[name]());
}

/** A shared link carries the level after the # sign. */
function openFromAddress() {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith('#play=')) return;
  window.history.replaceState(null, '', pathname + search);
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  go('menu');
  openShared(hash, shared);
}

// Sound may only start after the player has touched the page.
window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('hashchange', openFromAddress);
go('menu');
openFromAddress();
