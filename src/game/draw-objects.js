// All drawing here is in block units with y pointing up.
export const THEME = Object.freeze({
  sky: '#CBD3C4',
  ground: '#AFBBA7',
  ink: '#263229',
  block: '#63755F',
  accent: '#DDA83F',
  grid: 'rgba(38, 50, 41, 0.08)',
});

const LINE = 0.07;

function path(ctx, points, close = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

function paint(ctx, fill, stroke = THEME.ink, width = LINE) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

const circle = (ctx, x, y, radius) => {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
};

function block(ctx, height) {
  const y = 1 - height;
  ctx.beginPath();
  ctx.rect(0.02, y + 0.02, 0.96, height - 0.04);
  paint(ctx, THEME.block);
}

function spike(ctx, height) {
  path(ctx, [[0.03, 0], [0.5, height], [0.97, 0]]);
  paint(ctx, THEME.ink, THEME.ink, 0.04);
}

function saw(ctx, time) {
  const teeth = 12;
  const points = Array.from({ length: teeth * 2 }, (_, i) => {
    const angle = (i / (teeth * 2)) * Math.PI * 2 + time * 4;
    const radius = i % 2 ? 0.6 : 0.8;
    return [0.5 + Math.cos(angle) * radius, 0.5 + Math.sin(angle) * radius];
  });
  path(ctx, points);
  paint(ctx, THEME.ink);
  circle(ctx, 0.5, 0.5, 0.18);
  paint(ctx, THEME.sky, null);
}

function dome(ctx, width, height) {
  ctx.beginPath();
  ctx.ellipse(0.5, 0, width / 2, height, 0, 0, Math.PI);
  ctx.closePath();
  paint(ctx, THEME.accent);
}

const arrowUp = (ctx, x, y, size) => {
  path(ctx, [[x - size, y], [x, y + size], [x + size, y]], false);
  paint(ctx, null);
};

const arrowDown = (ctx, x, y, size) => {
  path(ctx, [[x - size, y], [x, y - size], [x + size, y]], false);
  paint(ctx, null);
};

function orb(ctx, radius, time) {
  circle(ctx, 0.5, 0.5, radius + 0.14 + Math.sin(time * 5) * 0.04);
  paint(ctx, null, THEME.ink, 0.04);
  circle(ctx, 0.5, 0.5, radius);
  paint(ctx, THEME.accent);
}

const PORTAL_MARKS = {
  toCube: (ctx) => {
    ctx.beginPath();
    ctx.rect(0.3, 0.3, 0.4, 0.4);
    paint(ctx, THEME.ink);
  },
  toShip: (ctx) => {
    path(ctx, [[0.24, 0.35], [0.8, 0.5], [0.24, 0.65], [0.36, 0.5]]);
    paint(ctx, THEME.ink);
  },
  toBall: (ctx) => {
    circle(ctx, 0.5, 0.5, 0.22);
    paint(ctx, THEME.ink);
  },
  toWave: (ctx) => {
    path(ctx, [[0.24, 0.4], [0.4, 0.62], [0.58, 0.38], [0.76, 0.6]], false);
    paint(ctx, null, THEME.ink, 0.1);
  },
  unflip: (ctx) => { arrowDown(ctx, 0.5, 0.62, 0.2); arrowDown(ctx, 0.5, 0.9, 0.2); },
  flip: (ctx) => { arrowUp(ctx, 0.5, 0.38, 0.2); arrowUp(ctx, 0.5, 0.1, 0.2); },
};

function chevrons(ctx, count) {
  Array.from({ length: count }, (_, i) => 0.5 + (i - (count - 1) / 2) * 0.17).forEach((x) => {
    path(ctx, [[x - 0.07, 0.68], [x + 0.07, 0.5], [x - 0.07, 0.32]], false);
    paint(ctx, null);
  });
}

function portal(ctx, type) {
  ctx.beginPath();
  ctx.roundRect(0.12, -0.95, 0.76, 2.9, 0.38);
  paint(ctx, null, THEME.ink, 0.22);
  paint(ctx, null, THEME.accent, 0.12);
  circle(ctx, 0.5, 0.5, 0.4);
  paint(ctx, THEME.sky);
  const speed = { slow: 1, mid: 2, fast: 3 }[type];
  if (speed) chevrons(ctx, speed);
  else PORTAL_MARKS[type](ctx);
}

function finish(ctx) {
  for (let y = 0; y < 10; y += 0.5) {
    const odd = Math.round(y * 2) % 2 !== 0;
    ctx.fillStyle = THEME.ink;
    ctx.fillRect(odd ? 0.5 : 0, y, 0.5, 0.5);
  }
}

const PAINTERS = {
  block: (ctx) => block(ctx, 1),
  half: (ctx) => block(ctx, 0.5),
  spike: (ctx) => spike(ctx, 1),
  spikeSmall: (ctx) => spike(ctx, 0.5),
  saw,
  pad: (ctx) => dome(ctx, 0.86, 0.3),
  padLow: (ctx) => dome(ctx, 0.62, 0.16),
  padFlip: (ctx) => { dome(ctx, 0.86, 0.2); arrowUp(ctx, 0.5, 0.34, 0.16); },
  orb: (ctx, time) => orb(ctx, 0.34, time),
  orbLow: (ctx, time) => orb(ctx, 0.22, time),
  orbFlip: (ctx, time) => {
    orb(ctx, 0.34, time);
    arrowUp(ctx, 0.5, 0.58, 0.13);
    arrowDown(ctx, 0.5, 0.42, 0.13);
  },
};

/** Draws one object with its cell's lower left corner at (x, y). */
export function drawObject(ctx, { t, r = 0 }, x, y, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (t === 'finish') {
    // The line always spans the whole height, wherever it was placed.
    ctx.translate(0, -y);
    finish(ctx);
  } else if (PAINTERS[t]) {
    ctx.translate(0.5, 0.5);
    ctx.rotate((-r * Math.PI) / 2);
    ctx.translate(-0.5, -0.5);
    PAINTERS[t](ctx, time);
  } else {
    portal(ctx, t);
  }
  ctx.restore();
}

/** Our character: a square with a small square eye looking ahead. */
export function drawPlayer(ctx, state, look = { angle: state.angle, tilt: 0, squash: 0 }) {
  ctx.save();
  ctx.translate(state.x, state.y);
  const { mode, g } = state;
  // Squash on landing, anchored to the surface the player landed on.
  const squash = Math.sin(look.squash * Math.PI) * 0.16;
  if (squash > 0 && (mode === 'cube' || mode === 'ball')) {
    ctx.translate(0, -0.45 * g * squash);
    ctx.scale(1 + squash, 1 - squash);
  }
  const eye = (x, y, size) => {
    ctx.fillStyle = THEME.ink;
    ctx.fillRect(x, y, size, size);
  };
  if (mode === 'cube') {
    ctx.rotate((-look.angle * Math.PI) / 180);
    ctx.beginPath();
    ctx.roundRect(-0.45, -0.45, 0.9, 0.9, 0.1);
    paint(ctx, THEME.accent);
    eye(0.06, 0.02, 0.22);
  } else if (mode === 'ship') {
    ctx.scale(1, g);
    ctx.rotate(look.tilt);
    ctx.beginPath();
    ctx.roundRect(-0.26, 0, 0.46, 0.46, 0.08);
    paint(ctx, THEME.accent);
    eye(-0.02, 0.18, 0.13);
    path(ctx, [[-0.55, 0.06], [0.6, 0], [0.3, -0.36], [-0.4, -0.36]]);
    paint(ctx, THEME.block);
  } else if (mode === 'ball') {
    ctx.rotate((-state.x / 0.45) * g);
    circle(ctx, 0, 0, 0.45);
    paint(ctx, THEME.accent);
    eye(0.04, 0.04, 0.2);
  } else {
    ctx.rotate(Math.atan2(state.vy, state.speed));
    path(ctx, [[0.36, 0], [-0.3, 0.3], [-0.14, 0], [-0.3, -0.3]]);
    paint(ctx, THEME.accent);
  }
  ctx.restore();
}
