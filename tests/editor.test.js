import { test } from 'node:test';
import assert from 'node:assert/strict';
import { place, erase, createHistory, commit, undo, redo } from '../src/editor/model.js';
import { createStore } from '../src/storage.js';

const block = { t: 'block', x: 1, y: 0, r: 0 };

test('placing replaces what was in the cell without changing the old list', () => {
  const before = [block];
  const after = place(before, { t: 'spike', x: 1, y: 0, r: 0 });
  assert.deepEqual(after.map((o) => o.t), ['spike']);
  assert.deepEqual(before, [block]);
});

test('nothing changes when the same thing is placed or an empty cell erased', () => {
  const list = [block];
  assert.equal(place(list, { ...block }), list);
  assert.equal(erase(list, 5, 5), list);
});

test('there is only ever one finish line', () => {
  const one = place([], { t: 'finish', x: 10, y: 0, r: 0 });
  const two = place(one, { t: 'finish', x: 20, y: 3, r: 0 });
  assert.deepEqual(two.map((o) => o.x), [20]);
});

test('placing outside the level or past the object limit does nothing', () => {
  const list = [block];
  assert.equal(place(list, { ...block, x: -1 }), list);
  assert.equal(place(list, { ...block, y: 10 }), list);
  const full = Array.from({ length: 3000 }, (_, i) => ({ ...block, x: i % 1000, y: Math.floor(i / 1000) }));
  assert.equal(place(full, { ...block, x: 0, y: 9 }), full);
});

test('undo and redo walk through changes', () => {
  let h = createHistory([]);
  h = commit(h, [block]);
  assert.deepEqual(undo(h).present, []);
  assert.deepEqual(redo(undo(h)).present, [block]);
  assert.equal(commit(h, h.present), h);
});

test('the store survives blocked or damaged browser storage', () => {
  const blocked = createStore(() => { throw new Error('blocked'); });
  const level = blocked.createLevel();
  assert.equal(blocked.saveLevel(level), false);
  assert.equal(blocked.levels().length, 1);
  const damaged = createStore(() => ({ getItem: () => '{"levels":[{"id":"a","objects":[{"t":"nope"}]}]}', setItem() {} }));
  assert.deepEqual(damaged.levels(), []);
});
