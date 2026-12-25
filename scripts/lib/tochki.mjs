// Геометрия «соедини по точкам»: выбрать точки на контуре, расставить номера, проверить, что линии не пересекаются.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const off = (p, a, b) => { const l = dist(a, b) || 1e-9; return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; };

/** Ровно n точек контура (замкнутого, по порядку): углы и изгибы важнее прямых, соседи не ближе gap. */
export function pickPoints(line, n, gap) {
  const L = line.length;
  // Начинаем с самой верхней точки, вторая — самая далёкая от неё; дальше каждый раз добавляем ту, без которой ошибка больше всего
  const top = line.reduce((b, p, i) => (p[1] < line[b][1] ? i : b), 0);
  const far = line.reduce((b, p, i) => (dist(p, line[top]) > dist(line[b], line[top]) ? i : b), top);
  const set = [top, far].sort((a, b) => a - b);
  const best = (min) => {
    let r = [-1, -1];
    for (let k = 0; k < set.length; k++) {
      const [i, j] = [set[k], set[(k + 1) % set.length] + (k === set.length - 1 ? L : 0)];
      const [a, b] = [line[i], line[j % L]];
      for (let q = i + 1; q < j; q++) {
        const p = line[q % L];
        // На кривой без углов ошибка мала: немного добавляем за длину, чтобы не было длинных пустых участков
        const e = off(p, a, b) + Math.min(dist(p, a), dist(p, b)) * 0.06;
        if (e > r[0] && dist(p, a) >= min && dist(p, b) >= min && set.every((t) => dist(p, line[t]) >= min * 0.8)) r = [e, q % L];
      }
    }
    return r[1];
  };
  for (let min = gap; set.length < n; ) {
    const q = best(min);
    if (q < 0) { min *= 0.85; if (min < gap * 0.45) break; continue; }
    set.push(q);
    set.sort((a, b) => a - b);
  }
  const k = set.indexOf(top);
  return [...set.slice(k), ...set.slice(0, k)].map((i) => line[i]);
}

/** Есть ли пересечения у замкнутой ломаной. */
export function crosses(p) {
  const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const n = p.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (!i && j === n - 1) continue;
    const [a, b, c, d] = [p[i], p[i + 1], p[j], p[(j + 1) % n]];
    if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) return true;
  }
  return false;
}

const inside = ([x, y], poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > y) !== (poly[j][1] > y) && x < ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) r = !r; return r; };
/** Середины номеров: рядом со своей точкой, снаружи рисунка, не на чужих точках и номерах. */
export function placeLabels(dots, line, size, polshiriny = (i) => String(i + 1).length * 0.27) {
  const poly = line.filter((_, i) => i % 6 === 0);
  const placed = [];
  const put = ([x, y], i) => {
    const half = [polshiriny(i) * size, size * 0.38];
    let best = null;
    for (const r of [1.6, 2.6, 4, 5.5]) for (let a = 0; a < 16; a++) {
      const [c, s] = [Math.cos((a * Math.PI) / 8), Math.sin((a * Math.PI) / 8)];
      const at = [x + c * (r + half[0]), y + s * (r + half[1])];
      if (at[0] < 10 || at[0] > 200 || at[1] < 31 || at[1] > 276) continue;
      // Просвет до ближайшего чужого номера: вплотную «20» и «21» читаются как одно число
      const gap = placed.reduce((m, q, k) => (k === i ? m : Math.min(m, Math.max(Math.abs(q.at[0] - at[0]) - q.half[0] - half[0], Math.abs(q.at[1] - at[1]) - q.half[1] - half[1]))), 99);
      const near = dots.reduce((m, p, k) => (k === i ? m : Math.min(m, Math.hypot(Math.max(0, Math.abs(p[0] - at[0]) - half[0]), Math.max(0, Math.abs(p[1] - at[1]) - half[1])))), 99);
      const cost = (gap < 0.4 ? 100 : gap < 1.2 ? 30 : gap < 2 ? 5 : 0) + (near < 1.4 ? 40 : near < 2.4 ? 6 : 0) + (inside(at, poly) ? 5 : 0) + r;
      if (!best || cost < best.cost) best = { at, cost, half };
    }
    placed[i] = best;
  };
  // Второй и третий проход: соседи уже стоят, каждому номеру ищем место заново
  for (let pass = 0; pass < 3; pass++) dots.forEach(put);
  return placed.map((p) => p.at);
}
