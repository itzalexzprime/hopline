// Distances are in blocks, times in seconds.
export const DT = 1 / 240;
export const WORLD_HEIGHT = 10;
export const HALF = 0.45; // half the player's size
export const HAZARD_HALF = 0.34; // spikes and saws forgive a graze
export const INNER_HALF = 0.15; // touching a block with this core is a crash
export const WAVE_HALF = 0.22;
export const STEP_UP = 0.35; // how far into a surface still counts as landing on it
export const SPEEDS = Object.freeze({ slow: 8, mid: 10, fast: 12.5 });

export const CUBE = Object.freeze({ gravity: 88, jump: 19, maxFall: 26 });
export const SHIP = Object.freeze({ lift: 38, fall: 34, max: 10 });
export const BALL = Object.freeze({ gravity: 70, kick: 3, maxFall: 24 });

export const PAD_LAUNCH = Object.freeze({ pad: 25, padLow: 15 });
export const ORB_LAUNCH = Object.freeze({ orb: 19, orbLow: 14 });
export const FLIP_LAUNCH = 8;

export const LIMITS = Object.freeze({ objects: 3000, length: 1000, name: 32, music: 8 });
