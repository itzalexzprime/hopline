// The basic sound sources the instruments are built from.
export const hertz = (note) => 110 * 2 ** (note / 12);

/** Fades a gain up, then down to silence. */
function envelope(context, { at, length, volume, attack = 0.005 }) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, attack + 0.01));
  return gain;
}

export function tone(context, outputs, {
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

/** A short burst of filtered noise, for drums. */
export function hiss(context, outputs, buffer, {
  at, length, volume, type, freq,
}) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  const gain = envelope(context, { at, length, volume });
  source.connect(filter).connect(gain);
  [outputs].flat().forEach((out) => gain.connect(out));
  source.start(at);
  source.stop(at + length + 0.05);
}

export function noiseBuffer(context) {
  const buffer = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
  buffer.getChannelData(0).set(Float32Array.from({ length: buffer.length }, () => Math.random() * 2 - 1));
  return buffer;
}

/** A made-up room: noise that dies away, used to give everything space. */
export function createReverb(context, seconds = 2.8) {
  const length = Math.floor(context.sampleRate * seconds);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  [0, 1].forEach((channel) => impulse.getChannelData(channel).set(
    Float32Array.from({ length }, (_, i) => (Math.random() * 2 - 1) * (1 - i / length) ** 3),
  ));
  const reverb = context.createConvolver();
  reverb.buffer = impulse;
  return reverb;
}
