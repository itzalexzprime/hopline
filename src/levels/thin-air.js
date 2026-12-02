import { at, floor, gate, hanging, pinch, spikes, thorns, tower } from './parts.js';

export default Object.freeze({
  id: 'thin-air',
  name: 'Thin Air',
  difficulty: 'Hard',
  music: 2,
  objects: Object.freeze([
    ...spikes(14, 3), ...spikes(24, 3), ...at('saw', 34, 0), ...floor(42, 2),
    ...spikes(44, 3), ...floor(47, 2), ...spikes(49, 3), ...floor(52, 2),
    ...at('orb', 64, 2), ...spikes(62, 5),
    // Speed up.
    ...gate('fast', 76),
    ...spikes(92, 3), ...spikes(106, 2), ...at('saw', 118, 0), ...spikes(130, 3),
    ...at('pad', 142), ...tower(146, 3, 2), ...spikes(148, 6),
    ...spikes(166, 2),
    // Wave.
    ...gate('mid', 178), ...gate('toWave', 186),
    ...pinch(200, 1, 5), ...pinch(210, 4, 5), ...pinch(220, 1, 4),
    ...pinch(230, 4, 4), ...pinch(240, 2, 4, 2), ...pinch(251, 5, 4),
    ...pinch(262, 2, 4),
    // Ball with saws.
    ...gate('toBall', 276, 3),
    ...at('saw', 294, 0), ...at('saw', 295, 0), ...hanging(308, 4), ...spikes(321, 4),
    ...at('saw', 335, 9), ...at('saw', 336, 9), ...spikes(348, 3), ...hanging(360, 3),
    // Last flight, fast.
    ...gate('toShip', 374), ...gate('fast', 380, 3),
    ...pinch(396, 3, 4), ...pinch(412, 5, 4, 2), ...pinch(430, 2, 4),
    ...at('saw', 444, 4), ...pinch(458, 3, 4, 3),
    ...gate('toCube', 474, 3), ...gate('mid', 480),
    ...spikes(496, 3), ...thorns(508, 3), ...spikes(521, 3),
    ...at('orb', 536, 2), ...spikes(534, 5),
    ...at('finish', 552),
  ]),
});
