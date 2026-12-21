// Математические раскраски — site/shablony/matematicheskie-raskraski/. Запуск: node scripts/make-matraskraski.mjs (нужен Edge).
// Берёт рисунки «по номерам» (scripts/risunki/nomera/) и вместо номера цвета ставит пример; ответы подписаны в кружках цветов справа.
// Куда пример не помещается крупно, участок уже закрашен. STAT=1 — только посчитать, сколько участков закрашено.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';
import { NOMERA } from './make-nomera.mjs';

const N = 'site/shablony/matematicheskie-raskraski/';
mkdirSync(N, { recursive: true });
const MIN = 2.6; // мм, мельче пример ребёнок не прочтёт

/** [раздел, название, вид примеров, рисунки] */
export const SETS = [
  ['uchastki-plyus', 'В пределах 10: сложение', 'plus10', ['cvetok', 'grib', 'korablik', 'gruzovik', 'shar', 'utenok', 'morozhenoe', 'rybka']],
  ['uchastki-10', 'В пределах 10: сложение и вычитание', 'pm10', ['shar', 'utenok', 'morozhenoe', 'rybka', 'ded-moroz', 'raketa', 'sova', 'cherepaha']],
  ['uchastki-20', 'В пределах 20', 'pm20', ['parusnik', 'edinorog', 'tyulpany', 'sova', 'korgi', 'ded-moroz', 'kot', 'babochka']],
  ['uchastki-umnozhenie', 'Умножение', 'mul', ['raketa', 'sova', 'cherepaha', 'parusnik', 'kot', 'domik', 'lisa', 'popugay']],
  ['uchastki-delenie', 'Деление', 'div', ['edinorog', 'tyulpany', 'babochka', 'domik', 'lisa', 'popugay', 'cherepaha', 'raketa']],
];

// Повторяемая случайность: одни и те же листы при каждой сборке
function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Ответы для цветов по порядку. */
function answers(kind, n, r) {
  const pool = { plus10: range(2, 10), pm10: range(1, 10), pm20: range(10, 20), div: range(1, 10),
    mul: [...new Set(range(2, 9).flatMap((x) => range(2, 9).map((y) => x * y)))].filter((v) => v > 9) }[kind];
  if (n > pool.length) throw new Error(`${kind}: цветов ${n}, ответов ${pool.length}`);
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n).sort((x, y) => x - y);
}
/** Пример с ответом a. */
function example(kind, a, r) {
  const add = (lo, hi) => { const x = pick(r, range(Math.max(lo, a - hi), Math.min(hi, a - lo))); return `${x}+${a - x}`; };
  const sub = (top) => { const x = pick(r, range(a + 1, top)); return `${x}−${x - a}`; };
  if (kind === 'plus10') return a === 1 ? pick(r, ['1+0', '0+1']) : add(1, 9);
  if (kind === 'pm10') return a < 10 && (a === 1 || r() < 0.5) ? sub(10) : a === 1 ? '1+0' : add(1, 9);
  if (kind === 'pm20') return a < 20 && r() < 0.5 ? sub(20) : add(Math.max(1, a - 10), 10);
  if (kind === 'mul') { const [x, y] = pick(r, range(2, 9).filter((d) => a % d === 0 && a / d <= 9 && a / d >= 2).map((d) => [d, a / d])); return `${x}·${y}`; }
  const y = pick(r, range(2, 9)); return `${a * y}:${y}`;
}
// Проверка примеров: ответ сходится, числа в пределах
for (const kind of ['plus10', 'pm10', 'pm20', 'mul', 'div']) {
  const r = rng(kind);
  for (const a of answers(kind, kind === 'plus10' ? 9 : 10, r)) for (let i = 0; i < 30; i++) {
    const e = example(kind, a, r);
    const [x, op, y] = e.split(/([+−·:])/).map((v, k) => (k === 1 ? v : +v));
    const v = { '+': x + y, '−': x - y, '·': x * y, ':': x / y }[op];
    const lim = { plus10: 10, pm10: 10, pm20: 20, mul: 81, div: 90 }[kind];
    if (v !== a || x > lim || y > lim || x < 0 || y < 0 || !Number.isInteger(v)) throw new Error(`плохой пример ${kind} ${e} = ${a}`);
  }
}

/** Участки рисунка: части пути цвета, в каждой — многоугольник по точкам. */
function parts(d) {
  return d.split('M').filter(Boolean).map((s) => {
    const n = s.match(/-?[\d.]+/g).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    let area = 0;
    pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; area += x * v - u * y; });
    return { d: 'M' + s, pts, area: Math.abs(area / 2) };
  });
}
const inside = (pts, [x, y]) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i], [p, q] = pts[j];
    if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) c = !c;
  }
  return c;
};
/** Участок, где стоит номер: самый маленький контур вокруг точки и дырки в нём. */
function region(ps, pt) {
  const outer = ps.filter((p) => inside(p.pts, pt)).sort((a, b) => a.area - b.area)[0];
  if (!outer) return null;
  return [outer, ...ps.filter((p) => p !== outer && p.area < outer.area && inside(outer.pts, p.pts[0]))].map((p) => p.d).join('');
}

const read = (n) => JSON.parse(readFileSync(new URL(`./risunki/nomera/nomera-${n}.json`, import.meta.url), 'utf8'));
const dark = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 135; };
const KEY = 190;

/** Лист: примеры на участках и столбик «ответ — цвет». Второй лист — цветной образец. */
function build(id, kind, set) {
  const j = read(id);
  const r = rng(set + id);
  const ans = answers(kind, j.colors.length, r);
  const s = Math.min(272 / j.h, 172 / j.w);
  const cap = j.colors.length <= 5 ? 56 : j.colors.length <= 8 ? 40 : 24;
  const ps = j.colors.map((c) => parts(c.d));
  const labels = [];
  // Пример не ближе 10 мм к краю листа и не залезает на столбик цветов справа
  const edge = (a, b, mm, e) => { const half = 0.3 * e.length * mm; const x = Math.min(Math.max(6 + a * s, 10 + half), 182 - half); const y = Math.min(Math.max(9 + b * s, 10 + mm), 284); return [(x - 6) / s, (y - 9) / s, mm / s, e]; };
  const fill = new Map((j.fill ?? []).map(([n, d]) => [d, n]));
  for (const [a, b, size, n] of j.nums) {
    const e = example(kind, ans[n - 1], r);
    const k = e.length <= 3 ? 0.9 : e.length === 4 ? 0.72 : 0.6;
    const mm = Math.min(size >= cap ? size * s : size * s * k, 7);
    if (mm >= MIN) { labels.push(edge(a, b, mm, e)); continue; }
    const d = region(ps[n - 1], [a * j.k, b * j.k]);
    if (d) fill.set(d, n);
    else labels.push(edge(a, b, MIN, e));
  }
  const page = (sample) => {
    const h = 272;
    const [x, y] = [6, 9];
    const art = (sample ? j.colors.map((c) => `<path d="${c.d}" fill="${c.hex}" fill-rule="evenodd"/>`).join('') : [...fill].map(([d, n]) => `<path d="${d}" fill="${j.colors[n - 1].hex}" fill-rule="evenodd"/>`).join('')) + `<path d="${j.ink}" fill="${sample ? '#111' : '#666'}" fill-rule="evenodd"/>`;
    const nums = sample ? '' : labels.map(([a, b, f, e]) => text(e, a, b + f * 0.36, f, '')).join('');
    const step = Math.min(24, 252 / j.colors.length);
    const key = j.colors.map((c, i) => {
      const top = 14 + i * step;
      const words = c.name.split('-');
      return `<circle cx="${KEY}" cy="${top + 5}" r="6" fill="${c.hex}" stroke="#444" stroke-width=".3"/>${text(ans[i], KEY, top + 7.1, ans[i] > 9 ? 5.2 : 6, 'b', ` style="fill:${dark(c.hex) ? '#fff' : '#222'}"`)}` + words.map((w, q) => text(w + (q < words.length - 1 ? '-' : ''), KEY, top + 14.6 + q * 3.3, 3.1, '')).join('');
    }).join('');
    const name = NOMERA.find((z) => z[0] === id)[1];
    return sheet(P, `<g transform="translate(${x} ${y}) scale(${s})"><g transform="scale(${1 / j.k})">${art}</g>${nums}</g>` + key + text('без примера —', KEY, 14 + j.colors.length * step + 4, 3, '') + text('белое', KEY, 14 + j.colors.length * step + 7.6, 3, '') + text(sample ? `${name}: ответы` : `${name}: реши и раскрась`, x + (j.w * s) / 2, y + j.h * s + 7.5, 5.4) + text('книжкой.рф', KEY, 290, 2.8, 's'), false);
  };
  return { j, labels, filled: fill.size - (j.fill ?? []).length, pages: [page(false), page(true)] };
}

const jobs = [];
const cards = {};
for (const [set, title, kind, ids] of SETS) {
  const all = [];
  for (const id of ids) {
    if (!existsSync(new URL(`./risunki/nomera/nomera-${id}.json`, import.meta.url))) throw new Error('нет рисунка ' + id);
    const { j, labels, filled, pages } = build(id, kind, set);
    if (process.env.STAT) { console.log(set.padEnd(11), id.padEnd(11), 'примеров', labels.length, 'закрашено', filled); continue; }
    all.push(pages);
    const name = NOMERA.find((z) => z[0] === id)[1];
    const file = `${set}-${id}`;
    jobs.push(async (p) => {
      await writePdf(p, `${N}${file}.pdf`, `Математическая раскраска: ${title.toLowerCase()}, ${name.toLowerCase()}`, pages);
      const s = 100 / j.h;
      const x = 50 - (j.w * s) / 2;
      const half = (sample, a, b) => `<svg x="${x}" y="0" width="${j.w * s}" height="100" viewBox="0 0 ${j.w} ${j.h}"><clipPath id="c${a}"><path d="M${a} 0H${b}V${j.h}H${a}Z"/></clipPath><g clip-path="url(#c${a})"><g transform="scale(${1 / j.k})">${sample ? j.colors.map((c) => `<path d="${c.d}" fill="${c.hex}" fill-rule="evenodd"/>`).join('') : ''}<path d="${j.ink}" fill="#222" fill-rule="evenodd"/></g>${sample ? '' : labels.map(([q, w, f, e]) => text(e, q, w + f * 0.5, f * 1.3, '')).join('')}</g></svg>`;
      await writeWebp(p, `${N}${file}.webp`, half(false, 0, j.w / 2) + half(true, j.w / 2, j.w));
    });
    (cards[set] ??= []).push(card(file, name, `Математическая раскраска ${title.replace('В пределах', 'в пределах').replace(/^(Умножение|Деление)$/, (m) => 'на ' + m.toLowerCase())}: ${name.toLowerCase().replace('дед мороз', 'Дед Мороз')}`));
  }
  if (!process.env.STAT) jobs.push((p) => writePdf(p, `${N}${set}-vse.pdf`, `Математические раскраски: ${title.toLowerCase()}`, [...all.map((x) => x[0]), ...all.map((x) => x[1])]));
}
if (!process.env.STAT) {
  await run(jobs);
  if (existsSync(`${N}index.html`)) fillPics(`${N}index.html`, cards);
}
