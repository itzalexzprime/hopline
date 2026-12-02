import { at, floor, gate, hanging, ledge, pinch, spikes, thorns, tower } from './parts.js';

export default Object.freeze({
  id: 'switchback',
  name: 'Switchback',
  difficulty: 'Medium',
  music: 1,
  objects: Object.freeze([
    ...spikes(14, 2), ...spikes(25, 3), ...floor(36, 3), ...tower(42, 2, 3),
    ...spikes(45, 3), ...floor(48, 3), ...spikes(60, 2),
    ...at('pad', 70), ...ledge(73, 6, 2), ...ledge(82, 5, 2), ...spikes(79, 12),
    ...spikes(103, 2),
    // Rolling between floor and ceiling.
    ...gate('toBall', 114),
    ...spikes(130, 3), ...hanging(144, 3), ...spikes(158, 4), ...hanging(172, 4),
    ...spikes(186, 3), ...hanging(199, 3), ...spikes(212, 3),
    ...gate('toCube', 226),
    // Upside down.
    ...gate('flip', 238),
    ...hanging(256, 2), ...hanging(268), ...hanging(279, 3), ...hanging(292, 2),
    ...gate('unflip', 302, 8),
    // Orb hops.
    ...spikes(320, 4), ...at('orb', 322, 2),
    ...at('padLow', 334), ...thorns(335, 1),
    ...at('orbLow', 349, 1), ...spikes(347, 4),
    // Tighter flight.
    ...gate('toShip', 362),
    ...pinch(376, 2, 4), ...pinch(389, 4, 4, 2), ...pinch(403, 1, 4),
    ...pinch(416, 4, 4), ...pinch(429, 2, 4, 3),
    ...gate('toCube', 444, 3),
    ...spikes(462, 2), ...spikes(473, 3), ...spikes(486),
    ...at('finish', 500),
  ]),
});
