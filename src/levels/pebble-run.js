import { at, floor, gate, pinch, spikes, thorns } from './parts.js';

// The beginner level: one thing at a time, with plenty of room between.
export default Object.freeze({
  id: 'pebble-run',
  name: 'Pebble Run',
  difficulty: 'Easy',
  music: 3,
  objects: Object.freeze([
    ...thorns(18, 1), ...thorns(32, 1), ...spikes(46), ...thorns(60, 2), ...spikes(74),
    // Hopping onto low blocks.
    ...floor(88, 5), ...floor(106, 8), ...spikes(128),
    // A jump pad does the work for you.
    ...at('pad', 142), ...spikes(144, 2), ...thorns(164, 1), ...spikes(176),
    ...floor(190, 6), ...spikes(210),
    // Slow, wide flight.
    ...gate('toShip', 224),
    ...pinch(244, 0, 7), ...pinch(262, 3, 7), ...pinch(280, 1, 7), ...pinch(298, 2, 7),
    ...gate('toCube', 314, 3),
    ...spikes(334), ...thorns(348, 2), ...spikes(362),
    ...at('finish', 380),
  ]),
});
