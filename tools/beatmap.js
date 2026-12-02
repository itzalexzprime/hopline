// Writes src/levels/beats.js. Run after changing a level or a song: node tools/beatmap.js
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../src/levels/index.js';
import { TRACKS } from '../src/game/score.js';
import { beatmap } from './beatmap-core.js';

const rows = LEVELS.map((level) => {
  const map = beatmap(level, TRACKS[level.music]);
  if (!map.finished) throw new Error(`Could not follow ${level.name} to its finish.`);
  return `  '${level.id}': [${map.hits.join(', ')}],`;
});

writeFileSync(
  new URL('../src/levels/beats.js', import.meta.url),
  `// Made by tools/beatmap.js: the sixteenth notes on which each level makes you jump.
export const BEATS = Object.freeze({
${rows.join('\n')}
});
`,
);
