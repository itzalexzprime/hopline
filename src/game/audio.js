import { TRACKS, notesAt, stepSeconds } from './score.js';
import { INSTRUMENTS, hertz, noiseBuffer, tone } from './synth.js';

export { TRACKS };

const VOLUME = 0.55;
const AHEAD = 0.15; // how far in advance notes are scheduled, in seconds

export function createAudio({ muted = false } = {}) {
  let context = null;
  let master = null;
  let noise = null;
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
    }
    // Browsers keep sound paused until the player has touched the page.
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  }

  /** A fresh set of outputs for one playing of a song, with its own echo. */
  function createBand(song) {
    const dry = context.createGain();
    const echo = context.createGain();
    const delay = context.createDelay(1);
    const feedback = context.createGain();
    const wet = context.createGain();
    delay.delayTime.value = stepSeconds(song) * 3;
    feedback.gain.value = 0.35;
    wet.gain.value = 0.4;
    echo.connect(delay).connect(feedback).connect(delay);
    delay.connect(wet).connect(dry);
    dry.connect(master);
    return { dry, echo, noise, feedback, nodes: [dry, echo, delay, feedback, wet] };
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    // Disconnecting silences notes already scheduled. The echo loops back on itself,
    // so every part is unplugged, or old loops would pile up with each new attempt.
    if (band) {
      band.feedback.gain.value = 0;
      band.nodes.forEach((node) => node.disconnect());
    }
    band = null;
  }

  /** Plays a song, optionally from part way in, so it stays in time with the level. */
  function play(index, fromSeconds = 0) {
    stop();
    if (!ready()) return;
    const song = TRACKS[index] ?? TRACKS[0];
    const length = stepSeconds(song);
    const playing = createBand(song);
    band = playing;
    let step = Math.ceil(fromSeconds / length);
    let next = context.currentTime + 0.05 + (step * length - fromSeconds);
    const schedule = () => {
      // Skip anything missed while the browser was busy.
      while (next < context.currentTime) {
        step += 1;
        next += length;
      }
      while (next < context.currentTime + AHEAD) {
        const at = next;
        notesAt(song, step).forEach((n) => {
          INSTRUMENTS[n.voice](context, playing, { at, note: n.note, length: n.steps * length });
        });
        next += length;
        step += 1;
      }
    };
    schedule();
    timer = setInterval(schedule, 25);
  }

  function crash() {
    stop();
    if (!ready()) return;
    tone(context, master, {
      freq: 220, slide: 40, at: context.currentTime, length: 0.35, type: 'sawtooth', volume: 0.25, cutoff: 900,
    });
  }

  function cheer() {
    stop();
    if (!ready()) return;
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
