// The instruments. Each one schedules a single note with Web Audio.
export const hertz = (note) => 110 * 2 ** (note / 12);

/** Fades a gain up quickly, then down to silence. */
function envelope(context, { at, length, volume, attack = 0.005 }) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, attack + 0.01));
  return gain;
}

export function tone(context, out, {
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
  source.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export function noiseBuffer(context) {
  const buffer = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
  buffer.getChannelData(0).set(Float32Array.from({ length: buffer.length }, () => Math.random() * 2 - 1));
  return buffer;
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

/** `band` has the dry output, the echo send and a noise buffer. */
export const INSTRUMENTS = Object.freeze({
  kick(context, { dry }, { at }) {
    tone(context, dry, { freq: 150, slide: 42, at, length: 0.22, type: 'sine', volume: 0.8 });
  },
  snare(context, { dry, noise }, { at }) {
    hiss(context, dry, noise, { at, length: 0.16, volume: 0.28, type: 'bandpass', freq: 1900 });
    tone(context, dry, { freq: 210, slide: 120, at, length: 0.1, type: 'triangle', volume: 0.2 });
  },
  hat(context, { dry, noise }, { at }) {
    hiss(context, dry, noise, { at, length: 0.05, volume: 0.1, type: 'highpass', freq: 8000 });
  },
  bass(context, { dry }, { at, note, length }) {
    const freq = hertz(note);
    tone(context, dry, { freq, at, length, type: 'sawtooth', volume: 0.22, cutoff: 1200, cutoffEnd: 180 });
    tone(context, dry, { freq: freq / 2, at, length, type: 'sine', volume: 0.25 });
  },
  pad(context, { dry }, { at, note, length }) {
    [-9, 9].forEach((detune) => tone(context, dry, {
      freq: hertz(note), at, length, type: 'sawtooth', volume: 0.028, attack: 0.25, detune, cutoff: 1400,
    }));
  },
  arp(context, { dry, echo }, { at, note, length }) {
    const settings = { freq: hertz(note), at, length: length * 1.4, type: 'triangle', volume: 0.07 };
    tone(context, dry, settings);
    tone(context, echo, settings);
  },
  lead(context, { dry, echo }, { at, note, length }) {
    [-7, 7].forEach((detune) => {
      const settings = {
        freq: hertz(note), at, length, type: 'square', volume: 0.045, attack: 0.012, detune, cutoff: 3200,
      };
      tone(context, dry, settings);
      tone(context, echo, settings);
    });
  },
});
