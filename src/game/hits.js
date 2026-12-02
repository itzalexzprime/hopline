// The accent played on each jump, made from the song's own drum and instrument.
const chordRoot = (song, step) => song.chords[Math.floor(step / song.bar) % song.chords.length][0]
  + song.key;

/** Keeps the accent in a bright but comfortable range. */
const bright = (note) => ((((note - 24) % 12) + 12) % 12) + 36;

// Songs without an arpeggio sound of their own borrow a close one.
const STAND_IN = Object.freeze({ none: 'piano', pluck: 'marimba' });
const arpSound = (song) => STAND_IN[song.sound.arp] ?? song.sound.arp;

export function hitNotes(song, step) {
  const kit = song.classic ? undefined : song.sound.kit;
  const color = song.classic ? undefined : arpSound(song);
  return [
    { voice: 'kick', color: kit, steps: 1 },
    {
      voice: 'arp', color, note: bright(chordRoot(song, step)), steps: 2,
    },
  ];
}
