// A drum kit per song, so the rhythm itself sounds different.
import { hiss, tone } from './voices.js';

// Kick: [start pitch, end pitch, length, volume]. Snare and hat: [filter, frequency, length, volume].
const KITS = Object.freeze({
  heart: { kick: [90, 42, 0.24, 0.5], snare: ['bandpass', 1200, 0.1, 0.08], hat: ['highpass', 6000, 0.09, 0.03] },
  snap: { kick: [130, 55, 0.18, 0.45], snare: ['bandpass', 3200, 0.05, 0.26], hat: ['highpass', 7500, 0.03, 0.05] },
  break: { kick: [170, 48, 0.2, 0.6], snare: ['bandpass', 1900, 0.15, 0.24], hat: ['highpass', 9500, 0.03, 0.05] },
  brush: { kick: [100, 60, 0.14, 0.3], snare: ['bandpass', 2600, 0.18, 0.07], hat: ['highpass', 8000, 0.08, 0.025] },
  tick: { kick: [220, 60, 0.09, 0.45], snare: ['highpass', 2200, 0.06, 0.14], hat: ['highpass', 11000, 0.015, 0.05] },
  dub: { kick: [100, 36, 0.45, 0.7], snare: ['bandpass', 800, 0.07, 0.3], hat: ['highpass', 5000, 0.05, 0.035] },
  clap: { kick: [120, 50, 0.2, 0.45], snare: ['bandpass', 1100, 0.09, 0.3], hat: ['bandpass', 6500, 0.04, 0.09] },
});

const noisy = (context, outputs, noise, [type, freq, length, volume], at) => hiss(
  context,
  outputs,
  noise,
  {
    at, length, volume, type, freq,
  },
);

export const DRUMS = Object.freeze({
  kick(context, { dry, duck }, { at, color }) {
    const [freq, slide, length, volume] = KITS[color].kick;
    tone(context, dry, {
      freq, slide, at, length, type: 'sine', volume,
    });
    // On the dub beat the pads dip with each kick.
    if (color === 'dub') {
      duck.gain.setValueAtTime(0.35, at);
      duck.gain.linearRampToValueAtTime(1, at + 0.25);
    }
  },
  snare(context, {
    dry, echo, room, noise,
  }, { at, color }) {
    noisy(context, color === 'dub' ? [dry, echo, room] : [dry, room], noise, KITS[color].snare, at);
    // A clap is several hands landing slightly apart.
    if (color === 'clap') {
      [0.012, 0.026].forEach((late) => noisy(context, dry, noise, KITS.clap.snare, at + late));
    }
  },
  hat(context, { dry, noise }, { at, color }) {
    noisy(context, dry, noise, KITS[color].hat, at);
  },
});
