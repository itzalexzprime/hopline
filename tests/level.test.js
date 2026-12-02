import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel, encodeLevel, decodeLevel } from '../src/core/level.js';

const good = { name: 'Mine', music: 1, objects: [{ t: 'block', x: 3, y: 0, r: 0 }, { t: 'spike', x: 5, y: 2, r: 2 }] };

test('a level survives a round trip through a share code', async () => {
  const code = await encodeLevel(good);
  assert.match(code, /^H1[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodeLevel(code), good);
});

test('broken codes are rejected with a readable message', async () => {
  for (const bad of ['', 'hello', 'H1', 'H1!!!!', 'H1AAAA', 'x'.repeat(300000)]) {
    await assert.rejects(decodeLevel(bad), /level code/i);
  }
});

test('unknown objects and out of range values are rejected', () => {
  const withObject = (o) => ({ ...good, objects: [o] });
  assert.throws(() => validateLevel(withObject({ t: '__proto__', x: 1, y: 0, r: 0 })));
  assert.throws(() => validateLevel(withObject({ t: 'block', x: 1001, y: 0, r: 0 })));
  assert.throws(() => validateLevel(withObject({ t: 'block', x: 1.5, y: 0, r: 0 })));
  assert.throws(() => validateLevel(withObject({ t: 'block', x: 1, y: 10, r: 0 })));
  assert.throws(() => validateLevel({ ...good, objects: new Array(3001).fill(good.objects[0]) }));
  assert.throws(() => validateLevel(null));
});

test('names are trimmed to a sensible length', () => {
  assert.equal(validateLevel({ ...good, name: 'a'.repeat(100) }).name.length, 32);
  assert.equal(validateLevel({ ...good, name: '   ' }).name, 'Untitled');
});
