// Листы А4 «Разбор слова по составу»: слова со школьными знаками, задания и карточки. Один набор частей идёт на экран и в PDF.
import { shirina } from './shirina.js';
import { chasti, vOsnove } from './sostav.js';

const [TUSH, SER, CVET] = ['#222222', '#777777', '#c2185b'];
const ok = (v) => Number(v.toFixed(2));
const chast = (d, o) => ({ d, m: [0, 0, 1], ...o });
export const linejka = (x1, x2, y, c = '#8a8a8a') => chast(`M${ok(x1)} ${ok(y)}H${ok(x2)}`, { stroke: c, lw: 0.3 });
export const pusto = (size) => size * 0.5; // ширина квадратика нулевого окончания

/** Ширина слова вместе с нулевым окончанием. */
export const shirinaSlova = (r, size) => { const ch = chasti(r); return shirina(ch.map((q) => q.t).join(''), size, true) + (ch.some((q) => q.v === 'ok' && !q.t) ? pusto(size) + size * 0.12 : 0); };

/** Слово со знаками: x — левый край, y — строка. tolko — какие знаки ставить. */
export function slovo(q, x, y, size, tolko = 'pr ko su ok so os') {
  const ch = chasti(q.r);
  const lw = ok(Math.max(0.3, size * 0.045));
  const znak = (d) => chast(d, { stroke: CVET, lw });
  const [verh, nad, pod] = [y - size * 0.84, y - size * 1.08, y + size * 0.3];
  const out = [];
  const osn = vOsnove(ch, q.ch);
  let kx = x;
  let nachalo = null;
  const mesta = ch.map((c) => { const w = c.v === 'ok' && !c.t ? pusto(size) + size * 0.12 : shirina(c.t, size, true); const m = [kx, kx + w]; kx += w; return m; });
  ch.forEach((c, i) => {
    const [a, b] = [mesta[i][0] + size * 0.03, mesta[i][1] - size * 0.03];
    if (tolko.includes(c.v)) {
      if (c.v === 'pr') out.push(znak(`M${ok(a)} ${ok(nad)}H${ok(b)}V${ok(verh)}`));
      if (c.v === 'ko') out.push(znak(`M${ok(a)} ${ok(verh)}Q${ok((a + b) / 2)} ${ok(nad - size * 0.18)} ${ok(b)} ${ok(verh)}`));
      if (c.v === 'su') out.push(znak(`M${ok(a)} ${ok(verh)}L${ok((a + b) / 2)} ${ok(nad)}L${ok(b)} ${ok(verh)}`));
      if (c.v === 'ok') { const [l, p] = c.t ? [a - size * 0.05, b + size * 0.05] : [a + size * 0.1, b]; out.push(znak(`M${ok(l)} ${ok(y - size * 0.72)}H${ok(p)}V${ok(y + size * 0.16)}H${ok(l)}Z`)); }
    }
    if (tolko.includes('os')) {
      if (osn[i] && nachalo === null) nachalo = a;
      if (nachalo !== null && (!osn[i] || i === ch.length - 1)) { const k = osn[i] ? b : mesta[i - 1][1] - size * 0.03; out.push(znak(`M${ok(nachalo)} ${ok(pod - size * 0.12)}V${ok(pod)}H${ok(k)}V${ok(pod - size * 0.12)}`)); nachalo = null; }
    }
  });
  // «удивил□ся»: после нулевого окончания внутри слова буквы сдвигаются
  const kuski = [];
  ch.forEach((c, i) => { if (!c.t) return; if (kuski.length && ch[i - 1].t) kuski.at(-1).t += c.t; else kuski.push({ t: c.t, x: ok(mesta[i][0]), y: ok(y), size, c: TUSH, sleva: true, zhirno: true }); });
  return [...kuski, ...out];
}
const vPole = (r, size, w) => ok(Math.min(size, (size * w) / shirinaSlova(r, size)));

const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
const shapka = (nazvanie, chto) => [
  { t: nazvanie, x: 105, y: 18, size: ok(Math.min(8.6, (8.6 * 184) / shirina(nazvanie, 8.6, true))), c: TUSH },
  { t: chto, x: 105, y: 25.6, size: ok(Math.min(4.6, (4.6 * 184) / shirina(chto, 4.6, true))), c: SER },
];
const imya = (y) => [{ t: 'Имя', x: 15, y, size: 4.6, c: SER, sleva: true }, linejka(25, 108, y + 0.6), { t: 'Дата', x: 118, y, size: 4.6, c: SER, sleva: true }, linejka(130, 195, y + 0.6)];
const porcii = (slova, n) => Array.from({ length: Math.max(1, Math.ceil(slova.length / n)) }, (_, i) => slova.slice(i * n, (i + 1) * n));
const golo = (q, x, y, size, w) => ({ t: q.s, x: ok(x), y: ok(y), size: ok(Math.min(size, (size * w) / shirina(q.s, size, true))), c: TUSH, sleva: true, zhirno: true });

/** Ответы: слова со знаками в две колонки. */
export const otvety = (slova, nazvanie, chto = 'Где словари расходятся, на странице сайта показан и второй вариант разбора') => { const s = slova.filter((q) => q.r); return s.length ? porcii(s, 32).map((c) => [
  ...shapka(nazvanie, chto),
  ...c.flatMap((q, i) => { const n = Math.max(10, Math.ceil(c.length / 2)); return slovo(q, 20 + Math.floor(i / n) * 93, 44 + (i % n) * Math.min(23, 246 / n), vPole(q.r, n > 12 ? 8 : 9.4, 78)); }), podval]) : []; };

/** «Выдели части слова»: 20 слов, у каждого строка для однокоренных. */
export const vydeli = (slova, nazvanie) => [...porcii(slova, 20).map((c, l) => [
  ...shapka(nazvanie, 'Выдели окончание, корень, приставку, суффикс и основу. На строке напиши два однокоренных слова'), ...imya(35),
  ...c.flatMap((q, i) => { const [x, y] = [15 + Math.floor(i / 10) * 93, 52 + (i % 10) * 23.6]; return [{ t: `${l * 20 + i + 1}`, x: x + 3, y, size: 3.6, c: SER }, golo(q, x + 9, y, 9.4, 76), linejka(x + 9, x + 85, y + 11)]; }), podval]), ...otvety(slova, `${nazvanie}: ответы`)];

/** «Найди корень» для второго класса: слово и две строки для родственных слов. */
export const koren = (slova, nazvanie) => [...porcii(slova, 14).map((c) => [
  ...shapka(nazvanie, 'Подбери два однокоренных слова, запиши их и выдели корень во всех трёх'), ...imya(35),
  ...c.flatMap((q, i) => { const y = 54 + i * 16.8; return [golo(q, 15, y, 9.4, 56), linejka(76, 132, y + 0.8), linejka(139, 195, y + 0.8)]; }), podval]), ...otvety(slova, `${nazvanie}: ответы`)];

const VOPROSY = ['Часть речи', 'Измени слово', 'Однокоренные', 'Приставка', 'Суффикс'];
/** Карточки: шесть на листе, вырезать по пунктиру. */
export const kartochki = (slova, nazvanie) => [...porcii(slova, 6).map((c, l) => [
  chast(`M105 8V289M8 ${ok(8 + 281 / 3)}H202M8 ${ok(8 + (281 * 2) / 3)}H202`, { stroke: '#b5b5b5', lw: 0.3 }),
  ...c.flatMap((q, i) => {
    const [x, y] = [12 + (i % 2) * 97, 8 + Math.floor(i / 2) * (281 / 3)];
    return [{ t: `Карточка ${l * 6 + i + 1}`, x: x + 1, y: y + 8.5, size: 3.8, c: SER, sleva: true }, golo(q, x + 1, y + 27, 12.5, 84), ...VOPROSY.flatMap((v, j) => { const yy = y + 45 + j * 10.4; return [{ t: v, x: x + 1, y: yy, size: 4.4, c: TUSH, sleva: true }, linejka(x + 3 + shirina(v, 4.4), x + 87, yy + 0.8)]; })];
  })]), ...otvety(slova, `${nazvanie}: ответы`)];

/** Слова уже со знаками: образец на стену или в тетрадь. */
export const spisok = (slova, nazvanie) => otvety(slova, nazvanie, 'Рамка: окончание. Дуга: корень. Уголок: приставка. Домик: суффикс. Скобка снизу: основа');

export const VIDY = { vydeli, koren, kartochki, spisok };
