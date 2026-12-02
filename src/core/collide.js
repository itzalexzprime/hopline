export const boxAt = (x, y, half) => ({ x0: x - half, y0: y - half, x1: x + half, y1: y + half });

export const overlaps = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

export function touchesCircle(box, cx, cy, radius) {
  const dx = cx - Math.max(box.x0, Math.min(cx, box.x1));
  const dy = cy - Math.max(box.y0, Math.min(cy, box.y1));
  return dx * dx + dy * dy < radius * radius;
}
