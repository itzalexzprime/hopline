import { at, floor, gate, pinch, spikes, thorns, tower } from './parts.js';

export default Object.freeze({
  id: 'first-light',
  name: 'First Light',
  difficulty: 'Easy',
  music: 0,
  objects: Object.freeze([
    // Learning to jump.
    ...spikes(16), ...spikes(28), ...spikes(40, 2), ...spikes(52), ...spikes(59),
    // Stepping onto blocks.
    ...floor(70, 4), ...tower(78, 2, 4), ...floor(86, 5), ...spikes(95, 2),
    ...floor(106, 14), ...spikes(113, 1, 1), ...thorns(124, 3),
    // Pads and orbs.
    ...at('pad', 138), ...tower(142, 3, 3),
    ...spikes(156), ...spikes(168, 2),
    ...at('orb', 182, 2), ...spikes(180, 4),
    ...spikes(196), ...floor(204, 3), ...spikes(212, 2),
    // A first flight.
    ...gate('toShip', 224),
    ...pinch(240, 1, 6), ...pinch(254, 3, 6), ...pinch(268, 2, 5, 2),
    ...pinch(284, 1, 5), ...pinch(298, 3, 5, 2), ...pinch(314, 2, 5),
    ...gate('toCube', 328, 3),
    // Home straight.
    ...spikes(346), ...spikes(357, 2), ...floor(368, 3), ...floor(375, 3, 0),
    ...spikes(385), ...at('pad', 396), ...spikes(398, 3), ...spikes(412, 2),
    ...at('finish', 430),
  ]),
});
