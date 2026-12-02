import { stepSeconds } from './score.js';

/**
 * The outputs for one playing of a song: direct sound, an echo, a send to the
 * shared room and a bus that dips with the kick.
 */
export function createBand(context, song, { master, reverb, noise }) {
  const gain = (value) => {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  };
  const dry = gain(song.volume ?? 1);
  const duck = gain(1);
  const echo = gain(0.7);
  const room = gain(song.space);
  const feedback = gain(0.34);
  const wet = gain(0.35);
  const delay = context.createDelay(1.5);
  delay.delayTime.value = Math.min(1.4, stepSeconds(song) * song.echo);

  echo.connect(delay).connect(feedback).connect(delay);
  delay.connect(wet).connect(dry);
  duck.connect(dry);
  dry.connect(master);
  room.connect(reverb);

  const nodes = [dry, duck, echo, room, delay, feedback, wet];
  return {
    dry,
    duck,
    echo,
    room,
    noise,
    /** Silences it all. The echo loops back on itself, so every part is unplugged. */
    unplug() {
      feedback.gain.value = 0;
      nodes.forEach((node) => node.disconnect());
    },
  };
}
