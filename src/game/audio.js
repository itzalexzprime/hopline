// Our own music, written as note numbers (semitones above A2; null is a rest).
export const TRACKS = Object.freeze([
  {
    name: 'Morning walk',
    bpm: 112,
    bass: [0, null, 7, null, 3, null, 10, null, 5, null, 12, null, 3, null, 7, null],
    lead: [24, null, null, 27, 31, null, 27, null, 29, null, null, 31, 27, null, 24, null],
  },
  {
    name: 'Crossing',
    bpm: 128,
    bass: [0, 0, null, 0, -4, -4, null, -4, 3, 3, null, 3, -2, -2, null, -2],
    lead: [24, 31, 27, 31, 20, 27, 24, 27, 27, 34, 31, 34, 22, 29, 26, 29],
  },
  {
    name: 'High ridge',
    bpm: 144,
    bass: [0, 12, 0, 12, 1, 13, 1, 13, -4, 8, -4, 8, -2, 10, -2, 10],
    lead: [36, null, 31, 34, null, 31, 36, 39, 32, null, 27, 32, 34, null, 29, 34],
  },
]);

const hertz = (note) => 110 * 2 ** (note / 12);

export function createAudio({ muted = false } = {}) {
  let context = null;
  let master = null;
  let timer = null;
  let isMuted = muted;

  function ready() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    if (!context) {
      context = new Context();
      master = context.createGain();
      master.gain.value = isMuted ? 0 : 0.5;
      master.connect(context.destination);
    }
    // Browsers keep sound paused until the player has touched the page.
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  }

  function tone(out, { freq, at, length, type, volume, slide }) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length);
  }

  let bus = null;

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    // Dropping the bus silences notes already scheduled.
    if (bus) bus.disconnect();
    bus = null;
  }

  function play(index) {
    stop();
    if (!ready()) return;
    const track = TRACKS[index] ?? TRACKS[0];
    const length = 60 / track.bpm / 2;
    const out = context.createGain();
    out.connect(master);
    bus = out;
    let beat = 0;
    let next = context.currentTime + 0.05;
    timer = setInterval(() => {
      while (next < context.currentTime + 0.15) {
        const i = beat % 16;
        const bass = track.bass[i];
        const lead = track.lead[i];
        if (bass !== null) {
          tone(out, { freq: hertz(bass), at: next, length: length * 0.9, type: 'triangle', volume: 0.35 });
        }
        if (lead !== null) {
          tone(out, { freq: hertz(lead), at: next, length: length * 0.8, type: 'square', volume: 0.06 });
        }
        if (i % 4 === 0) {
          tone(out, { freq: 130, slide: 45, at: next, length: 0.14, type: 'sine', volume: 0.6 });
        }
        if (i % 4 === 2) {
          tone(out, { freq: 6000, at: next, length: 0.03, type: 'square', volume: 0.03 });
        }
        next += length;
        beat += 1;
      }
    }, 25);
  }

  function crash() {
    stop();
    if (!ready()) return;
    tone(master, { freq: 220, slide: 40, at: context.currentTime, length: 0.3, type: 'sawtooth', volume: 0.25 });
  }

  function cheer() {
    stop();
    if (!ready()) return;
    [24, 28, 31, 36].forEach((note, i) => tone(master, {
      freq: hertz(note), at: context.currentTime + i * 0.12, length: 0.35, type: 'triangle', volume: 0.3,
    }));
  }

  function setMuted(value) {
    isMuted = value;
    if (master) master.gain.value = value ? 0 : 0.5;
  }

  return { play, stop, crash, cheer, setMuted, unlock: ready };
}
