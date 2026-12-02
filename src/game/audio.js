import { TRACKS, notesAt, stepSeconds } from './score.js';
import { INSTRUMENTS, createReverb, hertz, noiseBuffer, tone } from './synth.js';
import { createBand } from './band.js';
import { hitNotes } from './hits.js';
import { LANTERN_INSTRUMENTS } from './lanterns-synth.js';

export { TRACKS };

const VOLUME = 0.55;
const AHEAD = 0.15; // how far in advance notes are scheduled, in seconds

export function createAudio({ muted = false } = {}) {
  let context = null;
  let master = null;
  let noise = null;
  let reverb = null;
  let band = null;
  let timer = null;
  let isMuted = muted;

  function ready() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    if (!context) {
      context = new Context();
      master = context.createGain();
      master.gain.value = isMuted ? 0 : VOLUME;
      // Keeps the busy parts from clipping.
      const limiter = context.createDynamicsCompressor();
      master.connect(limiter).connect(context.destination);
      noise = noiseBuffer(context);
      // Phones get a shorter room, which costs much less to compute.
      reverb = createReverb(context, window.matchMedia('(pointer: coarse)').matches ? 1.2 : 2.8);
      reverb.connect(master);
    }
    // Browsers keep sound paused until the player has touched the page.
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    // Disconnecting silences notes already scheduled. The echo loops back on itself,
    // so every part is unplugged, or old loops would pile up with each new attempt.
    band?.unplug();
    band = null;
  }

  /**
   * Plays a song, optionally from part way in, so it stays in time with the level.
   * `hits` lists the sixteenth notes, counted from the level's start, that get an accent.
   */
  function play(index, fromSeconds = 0, hits = []) {
    stop();
    if (isMuted || !ready()) return;
    const song = TRACKS[index] ?? TRACKS[0];
    const length = stepSeconds(song);
    const playing = createBand(context, song, { master, reverb, noise });
    band = playing;
    const instruments = song.classic ? LANTERN_INSTRUMENTS : INSTRUMENTS;
    const lead = 0.03;
    const from = fromSeconds + lead + (context.outputLatency || context.baseLatency || 0);
    const accents = new Set(hits);
    let step = Math.ceil(from / length);
    let next = context.currentTime + lead + (step * length - from);
    const schedule = () => {
      // Skip anything missed while the browser was busy.
      while (next < context.currentTime) {
        step += 1;
        next += length;
      }
      while (next < context.currentTime + AHEAD) {
        const at = next;
        notesAt(song, step).forEach((n) => {
          const late = (n.delay ?? 0) * length;
          instruments[n.voice](context, playing, { ...n, at: at + late, length: n.steps * length });
        });
        // Accents are never swung: they mark the exact moment to jump.
        if (accents.has(step)) {
          hitNotes(song, step).forEach((n) => {
            instruments[n.voice](context, playing, { ...n, at, length: n.steps * length });
          });
        }
        next += length;
        step += 1;
      }
    };
    schedule();
    timer = setInterval(schedule, 25);
  }

  function crash() {
    stop();
    if (isMuted || !ready()) return;
    tone(context, master, {
      freq: 220, slide: 40, at: context.currentTime, length: 0.35, type: 'sawtooth', volume: 0.25, cutoff: 900,
    });
  }

  function cheer() {
    stop();
    if (isMuted || !ready()) return;
    [24, 28, 31, 36].forEach((note, i) => tone(context, master, {
      freq: hertz(note), at: context.currentTime + i * 0.12, length: 0.45, type: 'triangle', volume: 0.3,
    }));
  }

  function setMuted(value) {
    isMuted = value;
    if (master) master.gain.value = value ? 0 : VOLUME;
  }

  return { play, stop, crash, cheer, setMuted, unlock: ready };
}
