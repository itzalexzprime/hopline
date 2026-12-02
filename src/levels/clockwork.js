import { at, floor, gate, hanging, pinch, spikes, tower } from './parts.js';

export default Object.freeze({
  id: 'clockwork',
  name: 'Clockwork',
  difficulty: 'Hard',
  music: 4,
  objects: Object.freeze([
    ...spikes(14, 3), ...at('saw', 25), ...spikes(35, 2), ...at('saw', 44), ...at('saw', 45),
    ...floor(56, 2), ...spikes(58, 3), ...floor(61, 2), ...spikes(63, 3), ...floor(66, 2),
    ...at('pad', 78), ...at('saw', 82), ...at('saw', 83), ...spikes(95, 3),
    // Slow gears.
    ...gate('slow', 106),
    ...spikes(118, 2), ...spikes(128, 2), ...at('saw', 138), ...spikes(147, 2),
    // Fast gears.
    ...gate('fast', 158),
    ...spikes(176, 3), ...at('saw', 190), ...spikes(204, 3), ...tower(217, 2, 3),
    ...spikes(220, 4), ...spikes(238, 2),
    ...gate('mid', 252), ...gate('toBall', 260),
    ...at('saw', 278), ...at('saw', 279), ...at('saw', 292, 9), ...at('saw', 293, 9),
    ...spikes(305, 4), ...hanging(317, 4), ...at('saw', 330), ...hanging(342, 3),
    ...gate('toShip', 354, 3),
    ...at('saw', 372, 2), ...pinch(386, 4, 4), ...at('saw', 398, 7), ...pinch(412, 1, 4, 2),
    ...at('saw', 426, 5), ...pinch(440, 3, 4), ...pinch(453, 5, 4),
    ...gate('toCube', 468, 3),
    ...spikes(486, 3), ...at('orb', 500, 2), ...spikes(498, 5), ...at('saw', 514),
    ...spikes(526, 3), ...at('finish', 542),
  ]),
});
