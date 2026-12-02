import { at, floor, gate, hanging, spikes, tower } from './parts.js';

export default Object.freeze({
  id: 'undertow',
  name: 'Undertow',
  difficulty: 'Medium',
  music: 1,
  objects: Object.freeze([
    ...spikes(14), ...spikes(25, 2), ...floor(36, 3), ...spikes(46, 3),
    // Pulled to the ceiling and back by pads.
    ...at('padFlip', 60), ...hanging(78, 2), ...hanging(90), ...hanging(101, 2),
    ...at('padFlip', 114, 9, 2), ...spikes(132, 2), ...spikes(144, 3),
    // Rolling.
    ...gate('toBall', 156),
    ...spikes(172, 2), ...hanging(185, 3), ...spikes(198, 3), ...tower(210, 1, 3),
    ...hanging(222, 4), ...spikes(236, 4), ...hanging(249, 3), ...spikes(261, 2),
    ...hanging(272, 2), ...spikes(283, 2),
    ...gate('toCube', 296),
    // Upside down again, on foot.
    ...gate('flip', 308),
    ...hanging(326, 3), ...hanging(338, 2), ...hanging(349, 3),
    ...gate('unflip', 362, 8),
    ...at('pad', 380), ...spikes(382, 4), ...spikes(396, 2),
    ...at('orb', 410, 2), ...spikes(408, 5), ...spikes(424, 3),
    ...at('finish', 442),
  ]),
});
