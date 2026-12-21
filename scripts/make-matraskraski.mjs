// Математические раскраски — site/shablony/matematicheskie-raskraski/. Запуск: node scripts/make-matraskraski.mjs (нужен Edge).
// Берёт рисунки «по номерам» (scripts/risunki/nomera/) и вместо номера цвета ставит пример; ответы подписаны в кружках цветов справа.
// Пример должен целиком и с запасом лечь внутрь участка, иначе участок уже закрашен. STAT=1 — только посчитать.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';
import { NOMERA } from './make-nomera.mjs';

const N = 'site/shablony/matematicheskie-raskraski/';
mkdirSync(N, { recursive: true });
const MIN = 2.6; // мм, мельче пример ребёнок не прочтёт
const GAP = 0.8; // мм от надписи до контура

/** [раздел, название, вид примеров, рисунки]. Разбор Dot 22.12: в первом классе короткие листы, до 20 — без перехода и с переходом. */
export const SETS = [
  ['uchastki-plyus', 'В пределах 10: сложение', 'plus10', ['cvetok', 'grib', 'korablik', 'gruzovik', 'shar', 'utenok', 'morozhenoe', 'rybka']],
  ['uchastki-10', 'В пределах 10: сложение и вычитание', 'pm10', ['cvetok', 'grib', 'korablik', 'gruzovik', 'shar', 'utenok', 'morozhenoe', 'rybka']],
  ['uchastki-20b', 'В пределах 20 без перехода через десяток', 'pm20b', ['rybka', 'ded-moroz', 'parusnik', 'edinorog', 'shar', 'morozhenoe', 'raketa', 'sova']],
  ['uchastki-20', 'В пределах 20 с переходом через десяток', 'pm20', ['ded-moroz', 'parusnik', 'edinorog', 'tyulpany', 'raketa', 'cherepaha', 'sova', 'rybka']],
  ['uchastki-100b', 'В пределах 100 без перехода через десяток', 'pm100b', ['cvetok', 'grib', 'korablik', 'gruzovik', 'shar', 'utenok', 'morozhenoe', 'rybka']],
  ['uchastki-100', 'В пределах 100 с переходом через десяток', 'pm100', ['shar', 'utenok', 'morozhenoe', 'rybka', 'ded-moroz', 'parusnik', 'raketa', 'grib']],
  ['uchastki-umnozhenie', 'Умножение', 'mul', ['raketa', 'sova', 'cherepaha', 'parusnik', 'kot', 'tyulpany', 'lisa', 'ded-moroz']],
  ['uchastki-delenie', 'Деление', 'div', ['edinorog', 'sova', 'lisa', 'ded-moroz', 'raketa', 'parusnik', 'rybka', 'morozhenoe']],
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
  const pool = { plus10: range(4, 10), pm10: range(1, 10), pm20b: range(10, 19), pm20: [...range(2, 9), ...range(11, 18)], div: range(1, 9),
    pm100b: range(21, 98).filter((v) => v % 10), pm100: range(21, 98).filter((v) => v % 10),
    mul: [...new Set(range(2, 9).flatMap((x) => range(2, 9).map((y) => x * y)))].filter((v) => v > 9) }[kind]
    .filter((v) => examples(kind, v).length >= (kind === 'mul' ? 2 : 3)); // один-два примера на ответ — весь участок одинаковый
  if (n > pool.length) throw new Error(`${kind}: цветов ${n}, ответов ${pool.length}`);
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n).sort((x, y) => x - y);
}
/** Все примеры с ответом a. */
function examples(kind, a) {
  const out = [];
  const each = (f) => { for (const x of range(0, 99)) for (const y of range(0, 99)) { const e = f(x, y); if (e) out.push(e); } };
  if (kind === 'plus10') each((x, y) => x >= 1 && y >= 1 && x + y === a && `${x}+${y}`);
  if (kind === 'pm10') {
    each((x, y) => x >= 1 && y >= 1 && x + y === a && `${x}+${y}`);
    each((x, y) => x <= 10 && y >= 1 && x - y === a && `${x}−${y}`);
    out.push(`${a}+0`, `${a}−0`); // ноль — изредка, по одному на ответ
  }
  // Без перехода: единицы не переходят через десяток (13+4, 17−5, 15−5)
  if (kind === 'pm20b') {
    each((x, y) => x >= 10 && x <= 19 && y >= 1 && (x % 10) + y <= 9 && x + y === a && `${x}+${y}`);
    each((x, y) => x >= 11 && x <= 19 && y >= 1 && y <= x % 10 && x - y === a && `${x}−${y}`);
  }
  // С переходом: 8+5, 14−6
  if (kind === 'pm20') {
    each((x, y) => x >= 2 && x <= 9 && y >= 2 && y <= 9 && x + y === a && a > 10 && `${x}+${y}`);
    each((x, y) => x >= 11 && x <= 18 && y >= 2 && y <= 9 && y > x % 10 && x - y === a && `${x}−${y}`);
  }
  // До 100: второе число — однозначное или круглые десятки (без перехода), однозначное или двузначное (с переходом)
  const one = (y) => y >= 1 && y <= 9;
  if (kind === 'pm100b') {
    each((x, y) => x >= 10 && (one(y) || (y % 10 === 0 && y >= 10)) && (x % 10) + (y % 10) <= 9 && x + y === a && `${x}+${y}`);
    each((x, y) => x >= 20 && (one(y) || (y % 10 === 0 && y >= 10)) && x % 10 >= y % 10 && x - y === a && x - y >= 10 && `${x}−${y}`);
  }
  if (kind === 'pm100') {
    each((x, y) => x >= 11 && x % 10 && (y >= 2 && y <= 9 || (y >= 11 && y % 10 && x >= y)) && (x % 10) + (y % 10) >= 10 && x + y === a && `${x}+${y}`);
    each((x, y) => x >= 21 && (y >= 2 && y <= 9 || (y >= 11 && y % 10)) && x % 10 < y % 10 && x - y === a && `${x}−${y}`);
  }
  if (kind === 'mul') each((x, y) => x >= 2 && x <= 9 && y >= 2 && y <= 9 && x * y === a && `${x}·${y}`);
  if (kind === 'div') each((x, y) => y >= 2 && y <= 9 && x === a * y && `${x}:${y}`);
  return [...new Set(out)];
}
// Проверка: у каждого ответа есть примеры, и каждый сходится
for (const kind of ['plus10', 'pm10', 'pm20b', 'pm20', 'pm100b', 'pm100', 'mul', 'div']) {
  for (const a of answers(kind, { plus10: 7, pm10: 10, pm20b: 10, pm20: 12, pm100b: 11, pm100: 11, mul: 10, div: 9 }[kind], rng(kind))) {
    const list = examples(kind, a);
    if (!list.length) throw new Error(`нет примеров ${kind} ${a}`);
    for (const e of list) {
      const [x, op, y] = e.split(/([+−·:])/).map((v, k) => (k === 1 ? v : +v));
      if ({ '+': x + y, '−': x - y, '·': x * y, ':': x / y }[op] !== a) throw new Error(`плохой пример ${e} = ${a}`);
    }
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
  const holes = ps.filter((p) => p !== outer && p.area < outer.area && inside(outer.pts, p.pts[0]));
  return { d: [outer, ...holes].map((p) => p.d).join(''), has: (q) => inside(outer.pts, q) && !holes.some((h) => inside(h.pts, q)) };
}

const read = (n) => JSON.parse(readFileSync(new URL(`./risunki/nomera/nomera-${n}.json`, import.meta.url), 'utf8'));
const dark = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 135; };
const KEY = 190;
const width = (e) => [...e].reduce((w, c) => w + (c === '·' || c === ':' ? 0.32 : 0.6), 0); // в долях размера шрифта

/** Лист: примеры на участках и столбик «ответ — цвет». Второй лист — цветной образец. */
function build(id, kind, set) {
  const j = read(id);
  const r = rng(set + id);
  const ans = answers(kind, j.colors.length, r);
  const s = Math.min(272 / j.h, 172 / j.w);
  const cap = j.colors.length <= 5 ? 56 : j.colors.length <= 8 ? 40 : 24;
  const ps = j.colors.map((c) => parts(c.d));
  const labels = [];
  const fill = new Map((j.fill ?? []).map(([n, d]) => [d, n]));
  const used = new Map(); // примеры по кругу, чтобы на листе было побольше разных
  const next = (a) => {
    let list = used.get(a);
    if (!list?.length) {
      const all = examples(kind, a);
      const zero = all.filter((e) => /[+−]0$/.test(e));
      list = all.filter((e) => !zero.includes(e)).sort(() => r() - 0.5);
      if (zero.length && r() < 0.5) list.splice(Math.floor(r() * list.length), 0, pick(r, zero));
      if (!list.length) list = zero;
    }
    used.set(a, list);
    return list.shift();
  };
  const tries = [];
  for (const [a, b, size, n] of j.nums) {
    const e = next(ans[n - 1]);
    const reg = region(ps[n - 1], [a * j.k, b * j.k]);
    const w = width(e);
    // Надпись не ближе 10 мм к краю листа и не на столбике цветов; вся рамка вокруг неё — внутри участка
    const fits = (mm) => {
      const half = (w * mm) / 2;
      const x = Math.min(Math.max(6 + a * s, 10 + half), 182 - half);
      const y = Math.min(Math.max(9 + b * s, 10 + mm), 284);
      if (!reg) return [x, y];
      const [hx, hy] = [half + GAP, 0.36 * mm + GAP];
      for (const [u, v] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]]) {
        if (!reg.has([((x + u * hx - 6) / s) * j.k, ((y + v * hy - 9) / s) * j.k])) return null;
      }
      return [x, y];
    };
    let mm = Math.min(size >= cap ? size * s : (size * s * 1.6) / Math.max(w, 1.8), 7);
    let at = null;
    for (; mm >= MIN && !(at = fits(mm)); mm *= 0.9);
    tries.push({ n, reg, label: at ? [(at[0] - 6) / s, (at[1] - 9) / s, mm / s, e] : reg ? null : [a, b, MIN / s, e] });
  }
  // На большом участке бывает несколько примеров: если хоть один поместился, лишний просто убираем, участок не закрашиваем (разбор Dot 22.12)
  const fitted = new Set(tries.filter((t) => t.label && t.reg).map((t) => t.reg.d));
  for (const t of tries) {
    if (t.label) labels.push(t.label);
    else if (!fitted.has(t.reg.d)) fill.set(t.reg.d, t.n);
  }
  // Проверка: на закрашенном участке не осталось примера
  for (const t of tries) if (t.label && t.reg && fill.has(t.reg.d)) throw new Error(`${id}: пример на закрашенном участке`);
  const page = (sample) => {
    const [x, y] = [6, 9];
    const art = (sample ? j.colors.map((c) => `<path d="${c.d}" fill="${c.hex}" fill-rule="evenodd"/>`).join('') : [...fill].map(([d, n]) => `<path d="${d}" fill="${j.colors[n - 1].hex}" fill-rule="evenodd"/>`).join('')) + `<path d="${j.ink}" fill="${sample ? '#111' : '#666'}" fill-rule="evenodd"/>`;
    const nums = sample ? '' : labels.map(([a, b, f, e]) => text(e, a, b + f * 0.36, f, '')).join('');
    const step = Math.min(24, 245 / j.colors.length);
    const key = j.colors.map((c, i) => {
      const top = 14 + i * step;
      const words = c.name.split('-');
      return `<circle cx="${KEY}" cy="${top + 5}" r="6" fill="${c.hex}" stroke="#444" stroke-width=".3"/>${text(ans[i], KEY, top + 7.1, ans[i] > 9 ? 5.2 : 6, 'b', ` style="fill:${dark(c.hex) ? '#fff' : '#222'}"`)}` + words.map((w, q) => text(w + (q < words.length - 1 ? '-' : ''), KEY, top + 14.6 + q * 3.3, 3.1, '')).join('');
    }).join('');
    const end = 14 + j.colors.length * step;
    const name = NOMERA.find((z) => z[0] === id)[1];
    const note = sample ? '' : ['белое без примера', '— не красить,', 'закрашенное', 'не трогать'].map((t, q) => text(t, KEY, end + 4 + q * 3.4, 2.8, '')).join('');
    return sheet(P, `<g transform="translate(${x} ${y}) scale(${s})"><g transform="scale(${1 / j.k})">${art}</g>${nums}</g>` + key + note + text(sample ? `${name}: ответы` : `${name}: реши и раскрась`, x + (j.w * s) / 2, y + j.h * s + 7.5, 5.4) + text('книжкой.рф', KEY, 290, 2.8, 's'), false);
  };
  return { j, labels, filled: fill.size - (j.fill ?? []).length, pages: [page(false), page(true)] };
}

const word = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'пример' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'примера' : 'примеров');
const jobs = [];
const cards = {};
for (const [set, title, kind, ids] of SETS) {
  const all = [];
  for (const id of ids) {
    if (!existsSync(new URL(`./risunki/nomera/nomera-${id}.json`, import.meta.url))) throw new Error('нет рисунка ' + id);
    const { j, labels, filled, pages } = build(id, kind, set);
    if (process.env.STAT) { console.log(set.padEnd(20), id.padEnd(11), 'примеров', labels.length, 'разных', new Set(labels.map((l) => l[3])).size, 'закрашено', filled); continue; }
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
    (cards[set] ??= []).push(card(file, `${name}: ${labels.length} ${word(labels.length)}`, `Математическая раскраска ${title.replace('В пределах', 'в пределах').replace(/^(Умножение|Деление)$/, (m) => 'на ' + m.toLowerCase())}: ${name.toLowerCase().replace('дед мороз', 'Дед Мороз')}`));
  }
  if (!process.env.STAT) jobs.push((p) => writePdf(p, `${N}${set}-vse.pdf`, `Математические раскраски: ${title.toLowerCase()}`, [...all.map((x) => x[0]), ...all.map((x) => x[1])]));
}
if (!process.env.STAT) {
  await run(jobs);
  if (existsSync(`${N}index.html`)) fillPics(`${N}index.html`, cards);
}
