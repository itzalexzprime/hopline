import { at, floor, gate, pinch, spikes, tower } from './parts.js';

export default Object.freeze({
  id: 'kite-string',
  name: 'Kite String',
  difficulty: 'Medium',
  music: 7,
  objects: Object.freeze([
    ...spikes(14, 2), ...floor(26, 3), ...spikes(36, 3),
    ...gate('toShip', 48),
    ...pinch(64, 1, 5), ...pinch(77, 4, 5), ...pinch(90, 2, 4, 2), ...pinch(104, 5, 4),
    ...at('saw', 118, 4), ...pinch(132, 1, 5, 3), ...pinch(147, 3, 4),
    ...at('saw', 160, 2), ...pinch(174, 2, 5),
    ...gate('toCube', 188, 3),
    ...spikes(206, 2), ...tower(217, 2, 2), ...spikes(228, 3),
    // Zigzag.
    ...gate('toWave', 242),
    ...pinch(258, 1, 6), ...pinch(269, 3, 6), ...pinch(280, 1, 5), ...pinch(291, 4, 5),
    ...pinch(302, 2, 5, 2), ...pinch(314, 3, 5),
    ...gate('toCube', 328, 3),
    ...spikes(346, 2),
    // Back into the air, faster.
    ...gate('toShip', 358), ...gate('fast', 366, 3),
    ...pinch(384, 3, 5), ...pinch(400, 1, 5), ...pinch(416, 4, 5, 2), ...pinch(434, 2, 5),
    ...gate('toCube', 450, 3), ...gate('mid', 456),
    ...spikes(472, 3), ...at('finish', 490),
  ]),
});
