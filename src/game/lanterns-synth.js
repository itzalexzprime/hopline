// The instruments of Last Ridge's song, frozen as published. See lanterns.js.
const hertz = (note) => 110 * 2 ** (note / 12);

/** Fades a gain up, then down to silence. */
function envelope(context, { at, length, volume, attack = 0.005 }) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, attack + 0.01));
  return gain;
}

function tone(context, outputs, {
  freq, at, length, type, volume, attack, slide, detune = 0, cutoff, cutoffEnd,
}) {
  const osc = context.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  osc.detune.value = detune;
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, at + length);
  const gain = envelope(context, { at, length, volume, attack });
  let source = osc;
  if (cutoff) {
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, at);
    if (cutoffEnd) filter.frequency.exponentialRampToValueAtTime(cutoffEnd, at + length);
    source = osc.connect(filter);
  }
  source.connect(gain);
  [outputs].flat().forEach((out) => gain.connect(out));
  osc.start(at);
  osc.stop(at + length + 0.05);
}

function hiss(context, out, buffer, { at, length, volume, type, freq }) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  source.connect(filter).connect(envelope(context, { at, length, volume })).connect(out);
  source.start(at);
  source.stop(at + length + 0.05);
}

/** A felt piano: a soft fundamental with two quieter, shorter overtones. */
function piano(context, outputs, { at, note, length }, volume) {
  const freq = hertz(note);
  const ring = length + 1.2;
  [[1, 1, 1], [2, 0.28, 0.55], [3, 0.09, 0.3]].forEach(([multiple, level, share]) => tone(
    context,
    outputs,
    {
      freq: freq * multiple, at, length: ring * share, type: 'sine', volume: volume * level, attack: 0.012,
    },
  ));
  tone(context, outputs, {
    freq, at, length: ring * 0.5, type: 'triangle', volume: volume * 0.25, detune: 6, cutoff: 1800,
  });
}

const LEADS = {
  piano: (context, outputs, note) => piano(context, outputs, note, 0.17),
};

/** `band` has the dry output, echo and room sends, a ducking bus and a noise buffer. */
export const LANTERN_INSTRUMENTS = Object.freeze({
  kick(context, { dry, duck }, { at }) {
    tone(context, dry, { freq: 120, slide: 44, at, length: 0.28, type: 'sine', volume: 0.55 });
    // The pads dip on each kick, for a gentle electronic pulse.
    duck.gain.setValueAtTime(0.45, at);
    duck.gain.linearRampToValueAtTime(1, at + 0.22);
  },
  snare(context, { dry, room, noise }, { at }) {
    hiss(context, dry, noise, { at, length: 0.09, volume: 0.11, type: 'bandpass', freq: 2400 });
    hiss(context, room, noise, { at, length: 0.07, volume: 0.09, type: 'bandpass', freq: 1700 });
  },
  hat(context, { dry, noise }, { at }) {
    hiss(context, dry, noise, { at, length: 0.035, volume: 0.045, type: 'highpass', freq: 9000 });
  },
  bass(context, { dry }, { at, note, length }) {
    const freq = hertz(note - 12);
    tone(context, dry, { freq: freq * 2, at, length, type: 'sine', volume: 0.2, attack: 0.02 });
    tone(context, dry, { freq, at, length, type: 'sine', volume: 0.16, attack: 0.02 });
    tone(context, dry, {
      freq: freq * 2, at, length, type: 'sawtooth', volume: 0.04, cutoff: 700, cutoffEnd: 160,
    });
  },
  pad(context, { duck, room }, { at, note, length }) {
    [-11, 11].forEach((detune) => tone(context, [duck, room], {
      freq: hertz(note), at, length: length * 1.15, type: 'triangle', volume: 0.028,
      attack: length * 0.35, detune, cutoff: 1500,
    }));
  },
  keys(context, { dry, room }, note) {
    piano(context, [dry, room], note, 0.12);
  },
  arp(context, { dry, echo }, { at, note, length }) {
    tone(context, [dry, echo], {
      freq: hertz(note), at, length: length * 1.6, type: 'square', volume: 0.018,
      cutoff: 2600, cutoffEnd: 700,
    });
  },
  lead(context, { dry, echo, room }, note) {
    (LEADS[note.color] ?? LEADS.piano)(context, [dry, echo, room], note);
  },
});
