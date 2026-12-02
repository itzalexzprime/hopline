import { LIMITS, WORLD_HEIGHT } from './config.js';
import { OBJECT_IDS } from './objects.js';

const PREFIX = 'H1';
const MAX_CODE = 200_000;
const MAX_JSON = 200_000;
const BAD_CODE = 'That level code is broken or incomplete.';

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

function validateObject(o) {
  const ok = o && OBJECT_IDS.includes(o.t)
    && isInt(o.x, 0, LIMITS.length - 1)
    && isInt(o.y, 0, WORLD_HEIGHT - 1)
    && isInt(o.r, 0, 3);
  if (!ok) throw new Error('This level has an object the game does not understand.');
  return { t: o.t, x: o.x, y: o.y, r: o.r };
}

export function cleanName(name) {
  const text = typeof name === 'string' ? name.trim().slice(0, LIMITS.name) : '';
  return text || 'Untitled';
}

/** Returns a clean copy of untrusted level data, or throws with a readable message. */
export function validateLevel(data) {
  if (!data || !Array.isArray(data.objects)) throw new Error('This is not a level.');
  if (data.objects.length > LIMITS.objects) {
    throw new Error(`Levels can have at most ${LIMITS.objects} objects.`);
  }
  return {
    name: cleanName(data.name),
    music: isInt(data.music, 0, LIMITS.music - 1) ? data.music : 0,
    objects: Array.from(data.objects, validateObject),
  };
}

/** Runs bytes through a (de)compression stream, stopping if the output grows too large. */
async function pipe(bytes, transform, limit) {
  const reader = new Blob([bytes]).stream().pipeThrough(transform).getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Error(BAD_CODE);
    }
    chunks.push(value);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

const toBase64Url = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
  .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

const fromBase64Url = (text) => Uint8Array.from(
  atob(text.replaceAll('-', '+').replaceAll('_', '/')),
  (c) => c.charCodeAt(0),
);

export async function encodeLevel(level) {
  const { name, music, objects } = validateLevel(level);
  const rows = objects.map((o) => [OBJECT_IDS.indexOf(o.t), o.x, o.y, o.r]);
  const json = new TextEncoder().encode(JSON.stringify({ n: name, m: music, o: rows }));
  const packed = await pipe(json, new CompressionStream('deflate-raw'), MAX_CODE);
  return PREFIX + toBase64Url(packed);
}

export async function decodeLevel(code) {
  const text = typeof code === 'string' ? code.trim() : '';
  if (!text.startsWith(PREFIX) || text.length > MAX_CODE) throw new Error(BAD_CODE);
  try {
    const packed = fromBase64Url(text.slice(PREFIX.length));
    const json = await pipe(packed, new DecompressionStream('deflate-raw'), MAX_JSON);
    const data = JSON.parse(new TextDecoder().decode(json));
    if (!Array.isArray(data.o) || data.o.length > LIMITS.objects) throw new Error(BAD_CODE);
    return validateLevel({
      name: data.n,
      music: data.m,
      objects: data.o.map(([i, x, y, r]) => ({ t: OBJECT_IDS[i], x, y, r })),
    });
  } catch (error) {
    throw new Error(BAD_CODE, { cause: error });
  }
}
