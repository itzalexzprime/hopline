// Small building pieces for our own levels. Each returns a list of objects.
export const at = (t, x, y = 0, r = 0) => [{ t, x, y, r }];

const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

export const spikes = (x, count = 1, y = 0) => range(0, count).flatMap((i) => at('spike', x + i, y));
export const hanging = (x, count = 1, y = 9) => range(0, count).flatMap((i) => at('spike', x + i, y, 2));
export const thorns = (x, count, y = 0) => range(0, count).flatMap((i) => at('spikeSmall', x + i, y));
export const floor = (x, width, y = 0) => range(x, x + width).flatMap((c) => at('block', c, y));
export const ledge = (x, width, y) => range(x, x + width).flatMap((c) => at('half', c, y));
export const tower = (x, height, width = 1) => range(x, x + width)
  .flatMap((c) => range(0, height).flatMap((y) => at('block', c, y)));
export const drop = (x, height, width = 1) => range(x, x + width)
  .flatMap((c) => range(10 - height, 10).flatMap((y) => at('block', c, y)));

/** Two pillars leaving rows [gapFrom, gapFrom + gap) open. */
export const pinch = (x, gapFrom, gap, width = 1) => [
  ...tower(x, gapFrom, width),
  ...drop(x, 10 - gapFrom - gap, width),
];

/** A portal in a wall, so it cannot be flown past. */
export const gate = (t, x, y = 1) => [
  ...at(t, x, y),
  ...tower(x, Math.max(0, y - 1)),
  ...drop(x, Math.max(0, 8 - y)),
];
