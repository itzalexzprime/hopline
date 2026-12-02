import { at, floor, gate, ledge, pinch, spikes, thorns, tower } from './parts.js';

export default Object.freeze({
  id: 'pebble-run',
  name: 'Pebble Run',
  difficulty: 'Easy',
  music: 3,
  objects: Object.freeze([
    ...thorns(15, 2), ...thorns(27, 3), ...spikes(40), ...floor(50, 3),
    ...tower(57, 2, 3), ...tower(64, 3, 3), ...spikes(76),
    // A run of low pads.
    ...at('padLow', 88), ...thorns(90, 3), ...at('padLow', 101), ...thorns(103, 3),
    ...at('pad', 116), ...ledge(121, 5, 2), ...spikes(122, 3), ...spikes(136),
    // Stepping stones.
    ...floor(148, 3), ...thorns(151, 3), ...floor(154, 3), ...thorns(157, 3),
    ...floor(160, 3), ...spikes(173, 2),
    // First orbs.
    ...at('orb', 188, 2), ...spikes(186, 4), ...at('orbLow', 204, 1), ...thorns(202, 5),
    ...spikes(218),
    // Slow, wide flight.
    ...gate('toShip', 230),
    ...pinch(248, 0, 7), ...pinch(264, 3, 7), ...pinch(280, 1, 6, 2), ...pinch(298, 2, 6),
    ...gate('toCube', 314, 3),
    ...spikes(332), ...thorns(344, 3), ...floor(356, 4), ...spikes(368, 2),
    ...at('finish', 388),
  ]),
});
