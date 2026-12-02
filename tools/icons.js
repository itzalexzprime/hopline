// Draws the home screen icons as PNG files: node tools/icons.js
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const colour = {
  sky: [203, 211, 196], ink: [38, 50, 41], accent: [221, 168, 63],
};

// On a 64 by 64 grid, matching icon.svg.
function pixel(x, y) {
  const inside = (x0, y0, x1, y1) => x >= x0 && x < x1 && y >= y0 && y < y1;
  if (inside(41, 19, 48, 26)) return colour.ink;
  if (inside(28, 14, 52, 38)) return colour.accent;
  if (inside(24, 10, 56, 42)) return colour.ink;
  if (inside(8, 50, 20, 54) || inside(20, 46, 26, 52) || inside(25, 42, 30, 48)) return colour.ink;
  return colour.sky;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function png(size) {
  const rows = Buffer.concat(Array.from({ length: size }, (_, row) => Buffer.from([
    0,
    ...Array.from({ length: size }, (__, col) => pixel((col * 64) / size, (row * 64) / size)).flat(),
  ])));
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

[180, 512].forEach((size) => writeFileSync(new URL(`../icon-${size}.png`, import.meta.url), png(size)));
