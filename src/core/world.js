import { OBJECTS, rotatedBox } from './objects.js';

const RUN_OUT = 10;

function place(object, id) {
  const def = OBJECTS[object.t];
  // Portals stay upright whatever their rotation.
  const local = def.box && (def.group === 'portal' ? def.box : rotatedBox(def.box, object.r));
  const box = local && Object.freeze({
    x0: object.x + local.x0,
    y0: object.y + local.y0,
    x1: object.x + local.x1,
    y1: object.y + local.y1,
  });
  return Object.freeze({
    id, t: object.t, r: object.r, def, box, cx: object.x + 0.5, cy: object.y + 0.5,
  });
}

/** Indexes a level by column so each step only looks at what is nearby. */
export function buildWorld(level) {
  const items = level.objects.map(place);
  const columns = new Map();
  items.forEach((item) => {
    const column = Math.floor(item.cx);
    const list = columns.get(column);
    if (list) list.push(item);
    else columns.set(column, [item]);
  });
  const finishes = items.filter((i) => i.def.group === 'finish').map((i) => i.cx);
  const lastX = items.reduce((max, i) => Math.max(max, i.cx), 10);
  const endX = finishes.length ? Math.min(...finishes) : lastX + RUN_OUT;
  return Object.freeze({ items, columns, endX });
}

export function near(world, x, reach = 2) {
  const found = [];
  for (let c = Math.floor(x - reach); c <= Math.floor(x + reach); c += 1) {
    const list = world.columns.get(c);
    if (list) found.push(...list);
  }
  return found;
}
