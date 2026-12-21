// Лабиринт: коридоры строятся как дерево, поэтому между любыми двумя клетками ровно один путь.
// Без внешнего вида — проверяется автотестом. Нужен и странице, и scripts/make-zadaniya.mjs.

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const LEVELS = {
  prostye: { w: 7, h: 8, title: 'Простые', age: '4–5 лет' },
  srednie: { w: 11, h: 13, title: 'Средние', age: '5–6 лет' },
  slozhnye: { w: 17, h: 20, title: 'Сложные', age: '6–7 лет' },
  trudnye: { w: 25, h: 30, title: 'Трудные', age: '8 лет и старше' },
};
/** Кто идёт, к чему, задание, подпись. Рисунки — shablony/labirinty/kartinki/. */
export const PAIRS = [
  ['krolik', 'morkov', 'Помоги кролику найти морковку', 'Кролик и морковка'],
  ['sobaka', 'myach', 'Помоги собачке найти мяч', 'Собачка и мяч'],
  ['pchela', 'n6', 'Помоги пчёлке долететь до цветов', 'Пчёлка и цветы'],
  ['koshka', 'domoy', 'Помоги кошке вернуться домой', 'Кошка и дом'],
  ['kosmonavt', 'raketa', 'Помоги космонавту вернуться в ракету', 'Космонавт и ракета'],
  ['medved', 'samovar', 'Помоги медведю дойти до самовара', 'Медведь и самовар'],
  ['snegovik', 'varezhka', 'Помоги снеговику найти варежку', 'Снеговик и варежка'],
  ['dedmoroz', 'elka', 'Помоги Деду Морозу дойти до ёлки', 'Дед Мороз и ёлка'],
  ['raketa', 'planeta', 'Помоги ракете долететь до планеты', 'Ракета и планета'],
];
export const rectMask = (w, h) => Array.from({ length: h }, () => '#'.repeat(w));

/** Случайные числа с зерном: один и тот же лист при каждой сборке. */
export function seeded(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

/** @param mask строки, «#» — клетка лабиринта, остальное — пусто */
export function makeMaze(mask, rnd = Math.random) {
  const h = mask.length;
  const w = mask[0].length;
  const inside = (x, y) => mask[y]?.[x] === '#';
  const links = Array.from({ length: w * h }, () => [false, false, false, false]);
  const cells = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) cells.push([x, y]);
  const seen = new Set();
  const stack = [cells[Math.floor(rnd() * cells.length)]];
  seen.add(stack[0][1] * w + stack[0][0]);
  while (stack.length) {
    const [x, y] = stack.at(-1);
    const free = [0, 1, 2, 3].filter((d) => inside(x + DIRS[d][0], y + DIRS[d][1]) && !seen.has((y + DIRS[d][1]) * w + x + DIRS[d][0]));
    if (!free.length) {
      stack.pop();
      continue;
    }
    const d = free[Math.floor(rnd() * free.length)];
    const [nx, ny] = [x + DIRS[d][0], y + DIRS[d][1]];
    links[y * w + x][d] = true;
    links[ny * w + nx][(d + 2) % 4] = true;
    seen.add(ny * w + nx);
    stack.push([nx, ny]);
  }
  if (seen.size !== cells.length) throw new Error('фигура из нескольких кусков');
  return { w, h, inside, links, cells };
}

/** Расстояния от клетки и откуда пришли. */
function walk(m, [sx, sy]) {
  const from = new Map([[sy * m.w + sx, -1]]);
  const dist = new Map([[sy * m.w + sx, 0]]);
  const queue = [[sx, sy]];
  for (const [x, y] of queue) {
    DIRS.forEach(([dx, dy], d) => {
      const k = (y + dy) * m.w + x + dx;
      if (!m.links[y * m.w + x][d] || from.has(k)) return;
      from.set(k, y * m.w + x);
      dist.set(k, dist.get(y * m.w + x) + 1);
      queue.push([x + dx, y + dy]);
    });
  }
  return { from, dist };
}
export function solve(m, a, b) {
  const { from } = walk(m, a);
  const path = [];
  for (let k = b[1] * m.w + b[0]; k !== -1; k = from.get(k)) path.push([k % m.w, Math.floor(k / m.w)]);
  return path.reverse();
}

/** Вход и выход: у прямоугольника — сверху слева и снизу справа, у фигуры — две самые далёкие клетки у края. */
function doorsOf(m, figure) {
  if (!figure) return [[0, 0, 0, -1], [m.w - 1, m.h - 1, 0, 1]];
  const edge = m.cells.flatMap(([x, y]) => {
    const d = DIRS.find(([dx, dy]) => !m.inside(x + dx, y + dy));
    return d ? [[x, y, ...d]] : [];
  });
  const far = (c) => {
    const { dist } = walk(m, c);
    return edge.reduce((best, e) => (dist.get(e[1] * m.w + e[0]) > dist.get(best[1] * m.w + best[0]) ? e : best));
  };
  const a = far(edge[0]);
  const b = far(a);
  return a[1] <= b[1] ? [a, b] : [b, a];
}

/** Несколько попыток, берём ту, где путь ближе всего к 45 % клеток: не прямиком и не через всё поле. */
export function goodMaze(mask, { rnd = Math.random, figure = false, tries = 24 } = {}) {
  let best;
  for (let i = 0; i < tries; i++) {
    const maze = makeMaze(mask, rnd);
    const doors = doorsOf(maze, figure);
    const path = solve(maze, doors[0], doors[1]);
    const miss = Math.abs(path.length / maze.cells.length - 0.45);
    if (!best || miss < best.miss) best = { maze, doors, path, miss };
  }
  return best;
}

/** Стены отрезками [x1, y1, x2, y2] в клетках; соседние склеены в одну линию. */
export function walls(m, doors = []) {
  const isDoor = (x, y, dx, dy) => doors.some((d) => (d[0] === x && d[1] === y && d[2] === dx && d[3] === dy) || (d[0] === x + dx && d[1] === y + dy && d[2] === -dx && d[3] === -dy));
  const wall = (x, y, d) => {
    const [dx, dy] = DIRS[d];
    const [a, b] = [m.inside(x, y), m.inside(x + dx, y + dy)];
    if (isDoor(x, y, dx, dy)) return false;
    return a && b ? !m.links[y * m.w + x][d] : a !== b;
  };
  const out = [];
  const lines = (n, len, test, seg) => {
    for (let i = 0; i <= n; i++) {
      let from = -1;
      for (let j = 0; j <= len; j++) {
        const on = j < len && test(i, j);
        if (on && from < 0) from = j;
        if (!on && from >= 0) {
          out.push(seg(i, from, j));
          from = -1;
        }
      }
    }
  };
  lines(m.h, m.w, (y, x) => wall(x, y - 1, 1), (y, a, b) => [a, y, b, y]);
  lines(m.w, m.h, (x, y) => wall(x - 1, y, 0), (x, a, b) => [x, a, x, b]);
  return out;
}

/** Место на листе А4, мм: клетка, левый верхний угол, рисунки 26 × 26 у входа и выхода. */
export function geometry({ w, h }) {
  const s = Math.min(180 / w, 200 / h);
  const x = 105 - (w * s) / 2;
  const y = 52;
  const pic = (cx) => Math.max(8, Math.min(176, cx - 13));
  return { s, x, y, line: Math.max(0.7, Math.min(1.6, s * 0.1)), start: [pic(x + s / 2), y - 32], finish: [pic(x + (w - 0.5) * s), y + h * s + 5] };
}
const n2 = (v) => Number(v.toFixed(2));
export const wallsPath = (m, doors, g) => walls(m, doors).map(([a, b, c, d]) => `M${n2(g.x + a * g.s)} ${n2(g.y + b * g.s)}L${n2(g.x + c * g.s)} ${n2(g.y + d * g.s)}`).join('');
/** Точки пути в миллиметрах вместе с шагом за вход и выход. */
export const pathPoints = (doors, path, g) => {
  const out = ([x, y, dx, dy]) => [x + dx * 0.7, y + dy * 0.7];
  return [out(doors[0]), ...path, out(doors[1])].map(([x, y]) => [n2(g.x + (x + 0.5) * g.s), n2(g.y + (y + 0.5) * g.s)]);
};
