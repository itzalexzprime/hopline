import { at, floor, gate, hanging, pinch, spikes, tower } from './parts.js';

export default Object.freeze({
  id: 'last-ridge',
  name: 'Last Ridge',
  difficulty: 'Expert',
  music: 5,
  objects: Object.freeze([
    ...gate('fast', 8),
    ...spikes(24, 3), ...spikes(37, 3), ...at('saw', 50), ...floor(61, 2), ...spikes(63, 4),
    ...floor(67, 2), ...at('orb', 82, 2), ...spikes(80, 5), ...spikes(96, 3),
    ...at('pad', 110), ...tower(115, 3, 2), ...spikes(117, 5), ...spikes(136, 3),
    // Wave through a narrow canyon.
    ...gate('mid', 150), ...gate('toWave', 158),
    ...pinch(172, 2, 4), ...pinch(181, 4, 4), ...pinch(190, 1, 4), ...pinch(200, 4, 3),
    ...pinch(210, 2, 3), ...pinch(220, 5, 3), ...pinch(230, 3, 4, 3), ...pinch(242, 1, 4),
    // Ball.
    ...gate('toBall', 256, 3),
    ...spikes(274, 4), ...hanging(287, 4), ...at('saw', 300), ...at('saw', 301),
    ...hanging(313, 5), ...spikes(327, 5), ...hanging(340, 4), ...spikes(352, 3),
    // Flight.
    ...gate('toShip', 366), ...gate('fast', 372, 3),
    ...pinch(390, 3, 3), ...pinch(406, 5, 3, 2), ...at('saw', 422, 4), ...pinch(436, 2, 3),
    ...pinch(452, 4, 3, 3), ...at('saw', 470, 6), ...pinch(484, 1, 4),
    ...gate('toCube', 500, 3),
    // The final climb.
    ...spikes(520, 3), ...spikes(534, 3), ...at('saw', 548), ...floor(560, 2),
    ...spikes(562, 4), ...floor(566, 2), ...spikes(582, 3),
    ...at('finish', 600),
  ]),
});
