// Движок карточек по математике для 2, 3 и 4 классов: партии вариантов, схемы, листы А4, проверка ответов.
// Без DOM: работает в браузере и в тестах Node.
import { IMENA, KLASSY, TEMY, chastyeVoprosy, sposobZanyatiy, temaPoId, temyKlassa } from './karmat-temy.js';
import { skl, fmt, zadaniyaTemy } from './karmat-zad.js';
import { shirina } from './shirina.js';
import { chasti, kusochki, shirinaRyada } from './drob-pokaz.js';
import { vSvg } from './list.js';

export { IMENA, KLASSY, TEMY, chastyeVoprosy, sposobZanyatiy, temaPoId, temyKlassa, skl, fmt };

export const OTV_CVET = '#b30062';

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** Псевдослучайный генератор mulberry32 с удобными методами. */
function gen(seed) {
  let a = seed >>> 0;
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next();
  return {
    i: (x, y) => x + Math.floor(next() * (y - x + 1)),
    p: (arr) => arr[Math.floor(next() * arr.length)],
  };
}
const hesh = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

/* ---------- Схемы: части листа в миллиметрах, одни и те же на экране и в PDF ---------- */
const FS = 4.8;
const tx = (t, x, y, o = {}) => ({ t: String(t), x, y, size: FS, ...o });
const put = (d, lw = 0.45, fill = 'none') => ({ d, m: [0, 0, 1], stroke: '#222', lw, fill });
const n2 = (v) => Math.round(v * 100) / 100;
const lin = (x1, y1, x2, y2, lw) => put(`M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`, lw);
const rect = (x, y, w, h, fill = 'none', lw = 0.4) => put(`M${n2(x)} ${n2(y)}h${n2(w)}v${n2(h)}h${n2(-w)}Z`, lw, fill);
const krug = (cx, cy, r, fill = 'none', lw = 0.4) => put(`${Array.from({ length: 36 }, (_, i) => `${i ? 'L' : 'M'}${n2(cx + r * Math.cos((i * Math.PI) / 18))} ${n2(cy + r * Math.sin((i * Math.PI) / 18))}`).join('')}Z`, lw, fill);

const SHEMY = {
  otrezok({ chasti, vsego }) {
    const W = 80;
    const out = [lin(1, 7, W - 1, 7, 0.6), lin(1, 4.5, 1, 9.5), lin(W - 1, 4.5, W - 1, 9.5)];
    const sh = (W - 2) / Math.max(1, chasti.length);
    chasti.forEach((c, i) => {
      if (i) out.push(lin(1 + i * sh, 4.5, 1 + i * sh, 9.5));
      out.push(tx(c, 1 + (i + 0.5) * sh, 4.2));
    });
    if (vsego) out.push(put(`M1 10.5L3 12H${W - 3}L${W - 1} 10.5`, 0.3), tx(vsego, W / 2, 16.2));
    return { w: W, h: vsego ? 17 : 11, chasti: out };
  },
  pryam({ a, b, ed }) {
    return { w: 62, h: 19, chasti: [rect(1, 1, 40, 12, '#fff3c9', 0.5), tx(`${a} ${ed}`, 21, 18), tx(`${b} ${ed}`, 43, 8.8, { sleva: true })] };
  },
  chasy({ h, m }) {
    const c = 12;
    const ugol = (dolya) => (dolya * 2 - 0.5) * Math.PI;
    const out = [krug(c, c, 11.6, '#fff', 0.6)];
    for (let i = 1; i <= 12; i++) {
      const a = ugol(i / 12);
      if (i % 3 === 0) out.push(tx(i, c + 8.3 * Math.cos(a), c + 8.3 * Math.sin(a) + 1.6, { size: 4.8 }));
      else out.push(lin(c + 9.8 * Math.cos(a), c + 9.8 * Math.sin(a), c + 11.4 * Math.cos(a), c + 11.4 * Math.sin(a), 0.4));
    }
    const am = ugol(m / 60);
    const ah = ugol(((h % 12) + m / 60) / 12);
    out.push(lin(c, c, c + 4.6 * Math.cos(ah), c + 4.6 * Math.sin(ah), 1.4), lin(c, c, c + 8.6 * Math.cos(am), c + 8.6 * Math.sin(am), 0.6), krug(c, c, 0.7, '#222'));
    return { w: 24, h: 24, chasti: out };
  },
  lomanaya({ a, b }) {
    return { w: 70, h: 14, chasti: [put('M2 12L34 4L66 11', 0.6), krug(2, 12, 0.8, '#222'), krug(34, 4, 0.8, '#222'), krug(66, 11, 0.8, '#222'), tx(`${a} см`, 14, 5.5), tx(`${b} см`, 55, 4.8)] };
  },
  dvaOtrezka({ a, b }) {
    const k = 56 / Math.max(a, b);
    const odin = (v, y) => [lin(1, y, 1 + v * k, y, 0.6), lin(1, y - 2, 1, y + 2), lin(1 + v * k, y - 2, 1 + v * k, y + 2), tx(`${v} см`, 60, y + 1.7, { sleva: true })];
    return { w: 76, h: 13, chasti: [...odin(a, 3.5), ...odin(b, 10)] };
  },
  tochki({ ryad, v }) {
    const out = [];
    for (let i = 0; i < ryad; i++) for (let j = 0; j < v; j++) out.push(krug(2 + j * 5, 2 + i * 4, 1.3, '#ffe27a', 0.35));
    return { w: v * 5, h: ryad * 4, chasti: out };
  },
  polosa({ n, k }) {
    const w = 64 / n;
    return { w: 66, h: 10, chasti: Array.from({ length: n }, (_, i) => rect(1 + i * w, 1, w, 8, i < k ? '#ffc400' : '#fff', 0.45)) };
  },
  tablica({ cifry }) {
    const imena = ['сот.т', 'дес.т', 'тыс.', 'сот.', 'дес.', 'ед.'];
    return { w: 80, h: 15, chasti: cifry.flatMap((c, i) => [rect(1 + i * 13, 1, 13, 6.5, '#ffe27a'), rect(1 + i * 13, 7.5, 13, 7, '#fff'), tx(imena[i], 7.5 + i * 13, 5.8, { size: 4.8 }), tx(c, 7.5 + i * 13, 12.8, { size: 5.2 })]) };
  },
  razryady({ s, d, e }) {
    const out = [];
    let x = 1;
    for (let i = 0; i < s; i++, x += 11) {
      out.push(rect(x, 1, 9, 9, '#ffe27a'));
      for (const q of [3, 6]) out.push(lin(x + q, 1, x + q, 10, 0.15), lin(x, 1 + q, x + 9, 1 + q, 0.15));
    }
    x += 2;
    for (let i = 0; i < d; i++, x += 3.2) out.push(rect(x, 1, 1.8, 9, '#ffc400', 0.3));
    x += 3;
    for (let i = 0; i < e; i++, x += 3) out.push(rect(x, 8, 2, 2, '#222', 0.2));
    return { w: Math.max(30, x + 1), h: 11, chasti: out };
  },
  ugolok({ a, b, c, d }) {
    return {
      w: 72,
      h: 25,
      chasti: [
        put('M13 6H35V12.5H55V19H13Z', 0.55, '#fff3c9'),
        ...Array.from({ length: 6 }, (_, i) => lin(14 + i * 3.6, 12.5, 16 + i * 3.6, 12.5, 0.25)),
        tx(`${a} см`, 24, 4.6), tx(`${b} см`, 1, 11, { sleva: true }), tx(`${d} см`, 57, 17.6, { sleva: true }), tx(`${c} см`, 34, 24),
      ],
    };
  },
};
export const shema = (ris) => SHEMY[ris.tip](ris);
export function shemaSvg(ris) {
  const s = shema(ris);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" width="${Math.round(s.w * 4)}" role="img" aria-label="Схема к заданию">${vSvg(s.chasti)}</svg>`;
}
const sdvig = (s, x, y) => s.chasti.map((q) => (q.t !== undefined ? { ...q, x: q.x + x, y: q.y + y } : { ...q, m: [x, y, 1] }));

/* ---------- Партии вариантов ---------- */
const klassIz = (klass) => (KLASSY.includes(Number(klass)) ? Number(klass) : 3);
const klyuch = (z) => z.q + JSON.stringify(z.ris);
/** «Сравни: 533 и 533» решать не нужно – такой вариант пересобирается. */
const pustoeSravnenie = (z) => z.vid === 'sravni' && /^[^:]+: (.+) и \1\.$/.test(z.q);
const chislaIz = (q) => String(q).replace(/(\d)[ \u00a0](\d{3})(?!\d)/g, '$1$2').match(/\d+/g) ?? [];
/** Числа одного задания не должны целиком повторяться в другом: так один ответ подсказывает соседний. */
const povtorChisel = (zz) => zz.some((z, i) => {
  const b = chislaIz(z.q).filter((n) => +n > 9);
  return b.length >= 2 && zz.some((y, j) => j !== i && b.every((n) => chislaIz(y.q).includes(n)));
});
const negoden = (kart, byli) => povtorChisel(kart.zadaniya) || kart.zadaniya.some((z) => byli.has(klyuch(z)) || pustoeSravnenie(z));

function kartochka(k, tema, variant, partiya, sol) {
  const osn = hesh(`${k}/${tema.id}/${partiya}`);
  const r = gen(osn + variant * 7919 + sol * 104729);
  const tv = gen(osn ^ 0x5bd1e995);
  const zadaniya = zadaniyaTemy(k, tema.id, r, (arr) => tv.p(arr));
  return { nomer: variant, variant, klass: k, temaId: tema.id, temaNazv: tema.nazv, pravilo: tema.pravilo, zadaniya };
}

export function sobratKartochki(klass, temaId, vid = '4', variantov = 4, partiya = 1) {
  const k = klassIz(klass);
  const v = ['1', '2', '4'].includes(String(vid)) ? String(vid) : '4';
  const nVar = Math.max(1, Math.min(6, Number(variantov) || 4));
  const tema = temaPoId(k, temaId);
  const p = Number(partiya) || 1;
  const kartochki = [];
  const byli = new Set();
  for (let i = 1; i <= nVar; i++) {
    let kart = kartochka(k, tema, i, p, 0);
    for (let sol = 1; sol < 40 && negoden(kart, byli); sol++) kart = kartochka(k, tema, i, p, sol);
    kart.zadaniya.forEach((z) => byli.add(klyuch(z)));
    kartochki.push(kart);
  }
  return { klass: k, temaId: tema.id, temaNazv: tema.nazv, vid: v, variantov: nVar, partiya: p, kartochki };
}

export function novyyTrenazher(klass, temaId, partiya = 1) {
  const n = sobratKartochki(klass, temaId, '4', 2, partiya);
  const [a, b] = n.kartochki;
  return [...a.zadaniya, ...b.zadaniya].slice(0, 8).map((z, i) => ({ n: i + 1, ...z, temaNazv: n.temaNazv }));
}

/* ---------- Проверка ответа ---------- */
export function normalizovat(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/кв\.?\s*(мм|см|дм|м)(?![а-я])/g, '$1²')
    .replace(/(мм|см|дм|м)2(?!\d)/g, '$1²')
    .replace(/[\s\u00a0()]/g, '')
    .replace(/ост\./g, 'ост')
    .replace(/\.+$/, '');
}

export function proveritOtvet(zadanie, vvod) {
  const nv = normalizovat(vvod);
  if (!nv) return { verno: false, pusto: true };
  const cands = [zadanie.otvet, ...(zadanie.altOtvety || [])].map(normalizovat);
  return { verno: cands.includes(nv), pusto: false };
}

export function analizTrenazhera(zapisi) {
  let verno = 0;
  const povtorit = new Set();
  for (const z of zapisi) {
    if (z.verno) verno++;
    else if (z.temaNazv) povtorit.add(z.temaNazv);
  }
  const vsego = zapisi.length;
  return { verno, vsego, povtorit: [...povtorit], soobshchenie: vsego === 0 ? 'Вы ещё не ответили на вопросы.' : `Верно ${verno} из ${vsego}.` };
}

/* ---------- Разрезные карточки «вопрос – ответ» ---------- */
const pary = (s) => s.split(';').map((x) => { const [v, o] = x.split('|'); return { v: v.trim(), o: o.trim() }; });
const tablUmn = (a, b) => a.flatMap((x) => b.map((y) => ({ v: `${x} · ${y}`, o: String(x * y) })));
const RAZREZ = {
  tablica: {
    2: () => tablUmn([2, 3, 4], [2, 3, 4, 5, 6, 7, 8, 9]),
    3: () => tablUmn([6, 7, 8, 9], [4, 5, 6, 7, 8, 9]),
    4: () => pary('25 · 4|100; 25 · 8|200; 50 · 6|300; 125 · 8|1000; 15 · 4|60; 15 · 6|90; 12 · 5|60; 14 · 5|70; 16 · 5|80; 18 · 5|90; 24 · 3|72; 36 · 2|72; 72 : 3|24; 96 : 4|24; 84 : 6|14; 91 : 7|13; 360 : 9|40; 480 : 6|80; 630 : 7|90; 1000 : 4|250; 40 · 30|1200; 200 · 6|1200; 4200 : 70|60; 5400 : 9|600'),
  },
  edinicy: {
    2: () => pary('1 см = ? мм|10 мм; 1 дм = ? см|10 см; 1 м = ? дм|10 дм; 1 м = ? см|100 см; 1 ч = ? мин|60 мин; 1 руб. = ? коп.|100 коп.; 2 дм = ? см|20 см; 3 см = ? мм|30 мм; 5 дм = ? см|50 см; 1 ч 10 мин = ? мин|70 мин; 1 ч 30 мин = ? мин|90 мин; 4 дм 5 см = ? см|45 см; 6 см 2 мм = ? мм|62 мм; 60 см = ? дм|6 дм; 80 см = ? дм|8 дм; 40 мм = ? см|4 см; 1 ч 20 мин = ? мин|80 мин; 100 коп. = ? руб.|1 руб.; 7 дм = ? см|70 см; 9 см = ? мм|90 мм; 3 м = ? дм|30 дм; 1 ч 15 мин = ? мин|75 мин; 50 см = ? дм|5 дм; 100 см = ? м|1 м'),
    3: () => pary('1 кг = ? г|1000 г; 1 м = ? см|100 см; 1 дм = ? мм|100 мм; 1 км = ? м|1000 м; 1 ч = ? мин|60 мин; 1 мин = ? с|60 с; 1 сут = ? ч|24 ч; 1 неделя = ? дн.|7 дн.; 2 кг = ? г|2000 г; 1 кг 500 г = ? г|1500 г; 3 м 20 см = ? см|320 см; 5000 г = ? кг|5 кг; 2 ч = ? мин|120 мин; 1 ч 40 мин = ? мин|100 мин; 3 мин = ? с|180 с; 400 см = ? м|4 м; 1 км 200 м = ? м|1200 м; 2 сут = ? ч|48 ч; 6 дм = ? мм|600 мм; 2 кг 250 г = ? г|2250 г; 90 мин = ? ч ? мин|1 ч 30 мин; 4500 м = ? км ? м|4 км 500 м; 3 кг 50 г = ? г|3050 г; 1 век = ? лет|100 лет'),
    4: () => pary('1 т = ? кг|1000 кг; 1 ц = ? кг|100 кг; 1 т = ? ц|10 ц; 1 м² = ? дм²|100 дм²; 1 дм² = ? см²|100 см²; 1 см² = ? мм²|100 мм²; 1 км² = ? м²|1 000 000 м²; 1 м² = ? см²|10 000 см²; 7 м² = ? дм²|700 дм²; 1 дм² = ? мм²|10 000 мм²; 3 т = ? кг|3000 кг; 4 ц = ? кг|400 кг; 2 м² = ? дм²|200 дм²; 5 дм² = ? см²|500 см²; 1 т 2 ц = ? кг|1200 кг; 2 ч 15 мин = ? мин|135 мин; 3 мин 20 с = ? с|200 с; 1 км 50 м = ? м|1050 м; 40 ц = ? т|4 т; 700 дм² = ? м²|7 м²; 3000 кг = ? ц|30 ц; 1 сут 6 ч = ? ч|30 ч; 1 кг 40 г = ? г|1040 г; 2 века = ? лет|200 лет'),
  },
  tretiy: {
    2: () => pary('8 + 7|15; 9 + 6|15; 7 + 5|12; 8 + 9|17; 6 + 8|14; 9 + 9|18; 13 − 7|6; 15 − 8|7; 12 − 5|7; 16 − 9|7; 14 − 6|8; 17 − 8|9; 27 + 8|35; 46 + 9|55; 38 + 7|45; 59 + 6|65; 34 − 7|27; 52 − 9|43; 61 − 4|57; 80 − 6|74; 36 + 24|60; 45 + 35|80; 70 − 28|42; 100 − 37|63'),
    3: () => pary('1/2 от 10|5; 1/2 от 24|12; 1/2 от 100|50; 1/3 от 9|3; 1/3 от 18|6; 1/3 от 27|9; 1/4 от 12|3; 1/4 от 20|5; 1/4 от 36|9; 1/5 от 25|5; 1/5 от 40|8; 1/5 от 50|10; 1/6 от 30|5; 1/6 от 48|8; 1/8 от 32|4; 1/8 от 56|7; 1/7 от 42|6; 1/9 от 45|5; 1/10 от 70|7; 1/3 от 60|20; 1/2 ч = ? мин|30 мин; 1/4 ч = ? мин|15 мин; 1/2 м = ? см|50 см; 1/4 м = ? см|25 см'),
    4: () => pary('2/3 от 15|10; 3/4 от 20|15; 2/5 от 25|10; 3/5 от 30|18; 4/5 от 45|36; 5/6 от 42|35; 3/8 от 40|15; 5/8 от 64|40; 2/7 от 49|14; 4/7 от 56|32; 3/10 от 90|27; 7/10 от 200|140; 2/9 от 81|18; 5/9 от 36|20; 3/4 ч = ? мин|45 мин; 2/3 ч = ? мин|40 мин; 3/5 м = ? см|60 см; 3/4 кг = ? г|750 г; 1/2 от ? = 18|36; 1/3 от ? = 25|75; 2/3 от ? = 12|18; 3/4 от ? = 30|40; 2/5 от ? = 16|40; 5/6 от ? = 35|42'),
  },
};
export const razrezKartochki = (klass, vid) => RAZREZ[vid][klassIz(klass)]();

/* ---------- Листы А4 ---------- */
const primT = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const primLevo = (t, x, y, size, o = {}) => primT(t, x, y, size, { sleva: true, ...o });
const primLin = (x1, y1, x2, y2, lw = 0.3, c = '#222') => ({ d: `M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`, m: [0, 0, 1], stroke: c, lw });
const primRamka = (x, y, w, h, fill = 'none', lw = 0.4) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#222', lw });

/** Ширина строки с дробями: «2/7» печатается с горизонтальной чертой и занимает меньше места. */
const dlina = (t, size, zhirno = false) => shirinaRyada(kusochki(t), size, zhirno);
/** Строка слева от x на базовой линии y; дроби – с чертой. */
export function strokaLista(t, x, y, size, o = {}) {
  const ryad = kusochki(t);
  return ryad.every((q) => typeof q === 'string') ? [primLevo(t, x, y, size, o)] : chasti(ryad, x, y, size, o).list;
}
/** Высокие строки (с дробью) раздвигаются: сколько добавить над строкой и под ней. */
export function mestoStrok(st, size, lh) {
  let y = 0;
  const bazy = st.map((s) => {
    const drob = kusochki(s).some((q) => typeof q !== 'string');
    const b = y + size * 0.85 + (drob ? size * 0.45 : 0);
    y += lh + (drob ? size * 0.75 : 0);
    return b;
  });
  return { bazy, h: y };
}

export function razbitStroki(t, w, size, zhirno = false) {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = st.at(-1) ? `${st.at(-1)} ${s}` : s;
    if (st.at(-1) && dlina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
}

/** Блоки заданий: у каждого высота h и функция рисования (y, прибавка к высоте). */
function blokiZadaniy(k, x, w, size) {
  const lh = size * 1.18;
  return k.zadaniya.map((z, i) => {
    const ris = z.ris ? shema(z.ris) : null;
    const ryadom = ris && w - ris.w - 3 >= 90;
    const tw = ryadom ? w - ris.w - 3 : w;
    const st = razbitStroki(`${i + 1}. ${z.q}`, tw, size);
    const hvost = dlina(st.at(-1), size);
    const m = mestoStrok(st, size, lh);
    const vStroku = !(ris && !ryadom) && hvost + 30 <= tw;
    const tekst = m.h + (vStroku ? 1 : size * 1.4);
    const h = !ris ? tekst : ryadom ? Math.max(tekst, ris.h) + 1 : tekst + ris.h + 1;
    return {
      h,
      risovat(y, dob) {
        const out = st.flatMap((s, j) => strokaLista(s, x, y + m.bazy[j], size));
        let niz = y + m.h;
        if (ris) {
          out.push(...sdvig(ris, ryadom ? x + w - ris.w : x + 3, ryadom ? y : niz));
          niz = ryadom ? Math.max(niz, y + ris.h - size) : niz + ris.h;
        }
        if (vStroku) {
          const yy = y + m.bazy.at(-1) + size * 0.15 + Math.min(dob, size);
          out.push(primLin(x + hvost + 4, yy, x + tw, yy, 0.25, '#777'));
        } else {
          const yy = Math.min(y + h + dob - 1.2, niz + size * 1.4 + Math.min(dob, size * 1.2));
          out.push(primLin(x + 5, yy, x + w, yy, 0.25, '#777'));
        }
        return out;
      },
    };
  });
}

/** Блоки ответов: с ходом решения или только итоги. */
function blokiOtvetov(k, x, w, size, sResh) {
  const lh = size * 1.22;
  return k.zadaniya.map((z, i) => {
    const otv = razbitStroki(`${i + 1}. Ответ: ${z.otvet}`, w, size, true);
    const resh = sResh ? razbitStroki(z.reshenie, w - 5, size) : [];
    const m = mestoStrok([...otv, ...resh], size, lh);
    return {
      h: m.h + 1,
      risovat: (y) => [
        ...otv.flatMap((s, j) => strokaLista(s, x, y + m.bazy[j], size, { zhirno: true, c: OTV_CVET })),
        ...resh.flatMap((s, j) => strokaLista(s, x + 5, y + m.bazy[otv.length + j], size, { c: '#333' })),
      ],
    };
  });
}

function narisovatKartochkuPdf(k, x, y, w, h, { otvety, size, sResh }) {
  const out = [primRamka(x, y, w, h, '#fff', 0.35), primRamka(x, y, w, 9, '#ffe27a', 0.35)];
  const nomer = `Вариант № ${k.variant}`;
  out.push(primLevo(otvety ? `${nomer}: ответы` : nomer, x + 3, y + 6.3, size, { zhirno: true }));
  if (!otvety) {
    const xi = x + 6 + shirina(nomer, size, true);
    out.push(primLevo('Имя:', xi, y + 6.3, size), primLin(xi + shirina('Имя:', size) + 1.5, y + 6.8, x + w - 3, y + 6.8, 0.25, '#444'));
  }
  const tx0 = x + 3.5;
  const tw = w - 7;
  const tema = razbitStroki(`${k.klass} класс. ${k.temaNazv}`, tw, size, true);
  tema.forEach((s, i) => out.push(primLevo(s, tx0, y + 9 + size + i * size * 1.2, size, { zhirno: true })));
  const verh = y + 9 + tema.length * size * 1.2 + 2;
  const mesto = y + h - 1 - verh;
  const summa = (b) => b.reduce((s, q) => s + q.h, 0);
  let bloki = otvety ? blokiOtvetov(k, tx0, tw, size, sResh) : blokiZadaniy(k, tx0, tw, size);
  if (otvety && summa(bloki) > mesto) bloki = blokiOtvetov(k, tx0, tw, size, false);
  const lishnee = mesto - summa(bloki);
  if (lishnee < 0) throw new Error(`Задания не помещаются на карточке: ${k.temaNazv}, не хватает ${Math.ceil(-lishnee)} мм`);
  const dob = lishnee / bloki.length;
  let cy = verh;
  for (const b of bloki) {
    out.push(...b.risovat(cy, dob));
    cy += b.h + dob;
  }
  return out;
}

const MESTA = {
  4: [[12, 14.5, 93, 133.75], [105, 14.5, 93, 133.75], [12, 148.25, 93, 133.75], [105, 148.25, 93, 133.75]],
  2: [[12, 14.5, 186, 133.75], [12, 148.25, 186, 133.75]],
  1: [[12, 14.5, 186, 267.5]],
};
const KEGL = { 4: 4.4, 2: 4.8, 1: 5.6 };

export function sobratListy(klass, temaId, vid = '4', variantov = 4, partiya = 1, sOtvety = false, sResh = true) {
  const nabor = sobratKartochki(klass, temaId, vid, variantov, partiya);
  const mesta = MESTA[nabor.vid];
  // неполный лист добираем копиями вариантов по кругу, чтобы не было пустых мест
  const vsego = sOtvety ? nabor.kartochki.length : Math.ceil(nabor.kartochki.length / mesta.length) * mesta.length;
  const vse = [];
  for (let i = 0; i < vsego; i += mesta.length) {
    const page = [primT(`Карточки по математике, ${nabor.klass} класс${sOtvety ? ': ответы' : ''}`, 105, 11, 5)];
    mesta.forEach(([x, y, w, h], j) => {
      if (i + j >= vsego) return;
      const k = nabor.kartochki[(i + j) % nabor.kartochki.length];
      page.push(...narisovatKartochkuPdf(k, x, y, w, h, { otvety: sOtvety, size: KEGL[nabor.vid], sResh }));
    });
    vse.push(page);
  }
  return vse;
}

export const tablicaTem = (klass) => temyKlassa(klass).map((t) => [t.nazv, t.obrazec]);
export const oshibkiKlassa = (klass) => temyKlassa(klass).map((t) => [t.nazv, t.chasto]);
