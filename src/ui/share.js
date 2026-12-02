import { decodeLevel, encodeLevel } from '../core/level.js';
import { h, openDialog, toast } from './dom.js';

const LINK_KEY = '#play=';

/** Takes a bare code or a whole shared link. */
export function codeFrom(text) {
  const at = text.indexOf(LINK_KEY);
  return (at >= 0 ? text.slice(at + LINK_KEY.length) : text).trim();
}

async function copy(field) {
  try {
    await navigator.clipboard.writeText(field.value);
    toast('Copied');
  } catch {
    field.select();
    toast('Select the text and copy it yourself.');
  }
  return false; // keep the dialog open
}

export async function showShare(level) {
  try {
    const code = await encodeLevel(level);
    const base = `${window.location.origin}${window.location.pathname}`;
    const link = h('textarea', { readonly: true, rows: 3, 'aria-label': 'Link' });
    link.value = `${base}${LINK_KEY}${code}`;
    const raw = h('textarea', { readonly: true, rows: 3, 'aria-label': 'Code' });
    raw.value = code;
    openDialog(
      `Share ${level.name}`,
      [h('p', {}, 'Link'), link, h('p', {}, 'Code'), raw],
      [
        { label: 'Copy link', run: () => copy(link), primary: true },
        { label: 'Copy code', run: () => copy(raw) },
        { label: 'Close' },
      ],
    );
  } catch (error) {
    toast(`Couldn't make a share code. ${error.message}`);
  }
}

/** Shows what a code holds and lets the player play it or keep it. */
export async function openShared(text, { play, keep }) {
  let level;
  try {
    level = await decodeLevel(codeFrom(text));
  } catch (error) {
    toast(error.message);
    return false;
  }
  openDialog(
    level.name,
    [h('p', {}, `A shared level with ${level.objects.length} objects.`)],
    [
      { label: 'Play', run: () => play(level), primary: true },
      { label: 'Save a copy and edit', run: () => keep(level) },
      { label: 'Cancel' },
    ],
  );
  return true;
}

export function askForCode(handlers) {
  const box = h('textarea', { rows: 4, 'aria-label': 'Level code or link', placeholder: 'H1…' });
  openDialog('Open a code', [box], [
    { label: 'Open', run: () => openShared(box.value, handlers), primary: true },
    { label: 'Cancel' },
  ]);
}
