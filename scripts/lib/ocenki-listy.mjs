// Листы страницы «Калькулятор оценок»: таблицы для оценок, шкала теста, средние баллы, задания.
import { vSvg } from '../../site/js/engine/list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { sredniy, zapis, skolkoNado, shkala, SHKALY, shtuk } from '../../site/js/engine/ocenki.js';
import { P, sheet, text } from './listy.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pole = (x, y, w, h, fill = 'none', lw = 0) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke: '#222', lw } : {}) });
const zagolovok = (t, pod) => [T(t, 105, 18, t.length > 34 ? 6.4 : 7.4), ...(pod ? [T(pod, 105, 25.5, 4, { c: '#444' })] : [])];
/** Таблица: shir – ширины столбцов, stroki – массивы ячеек; первая строка – шапка. */
function tablica(x, y, shir, vys, stroki, { size = 4, levyy = [0], shapka = 9, polosy = true } = {}) {
  const W = shir.reduce((a, b) => a + b, 0); const out = [pole(x, y, W, shapka, '#ffe27a')]; let q = y;
  stroki.forEach((s, i) => { const h = i ? vys : shapka;
    if (i && polosy && i % 2 === 0) out.push(pole(x, q, W, h, '#f6f3e8'));
    let a = x; s.forEach((c, j) => { if (c !== '') { const m = i ? size : Math.min(size, 3.7); const lev = levyy.includes(j) && i; const k = Math.min(1, (shir[j] - 3) / Math.max(1, shirina(String(c), m, true))); out.push(lev ? levo(c, a + 2, q + h / 2 + m * 0.35, m * k) : T(c, a + shir[j] / 2, q + h / 2 + m * 0.35, m * k)); } a += shir[j]; }); q += h; });
  let a = x; for (const w of [...shir, 0]) { out.push(liniya(a, y, a, q)); a += w; }
  q = y; stroki.forEach((_, i) => { out.push(liniya(x, q, x + W, q, i < 2 ? 0.5 : 0.3)); q += i ? vys : shapka; }); out.push(liniya(x, q, x + W, q, 0.5));
  return { chasti: out, niz: q };
}
const NACH = ['Русский язык', 'Литературное чтение', 'Математика', 'Окружающий мир', 'Английский язык', 'Музыка', 'ИЗО', 'Труд', 'Физкультура', '', '', ''];
const SRED = ['Русский язык', 'Литература', 'Английский язык', 'Алгебра (математика)', 'Геометрия', 'Вероятность и статистика', 'Информатика', 'История', 'Обществознание', 'География', 'Биология', 'Физика', 'Химия', 'Музыка', 'ИЗО', 'Труд', 'Физкультура', '', ''];
const chetvert = (pr, vys) => { const t = tablica(10, 44, [46, 100, 22, 22], vys, [['Предмет', 'Оценки', 'Средний балл', 'Выходит'], ...pr.map((p) => [p, '', '', ''])], { shapka: 10 });
  return [...zagolovok('Мои оценки за четверть'), levo('Имя, класс', 10, 35, 4), liniya(33, 36, 120, 36), levo('Четверть', 126, 35, 4), liniya(146, 36, 200, 36), ...t.chasti, levo('Средний балл = сложить оценки и разделить на их число.', 10, t.niz + 8, 4)]; };
const godovaya = (pr, vys) => { const t = tablica(10, 44, [58, 22, 22, 22, 22, 22, 22], vys, [['Предмет', '1 чет.', '2 чет.', '3 чет.', '4 чет.', 'Среднее', 'Год'], ...pr.map((p) => [p, '', '', '', '', '', ''])], { shapka: 10 });
  return [...zagolovok('Оценки за учебный год'), levo('Имя, класс', 10, 35, 4), liniya(33, 36, 120, 36), levo('Учебный год', 126, 35, 4), liniya(152, 36, 200, 36), ...t.chasti, levo('Как получают годовую оценку, решает школа. Чаще всего среднее округляют.', 10, t.niz + 8, 4)]; };
/** Сколько пятёрок исправит плохие оценки. */
function ispravim() {
  const nabory = [[2], [2, 2], [2, 2, 2], [3], [3, 3], [3, 3, 3], [4], [4, 4], [4, 4, 4], [2, 3], [2, 4], [3, 4], [2, 3, 4], [4, 4, 3], [4, 3, 3], [5, 2], [5, 3], [5, 4, 2], [5, 4, 3], [5, 5, 2]];
  const nado = (n, c) => { const k = skolkoNado(sredniy(n.map((o) => ({ o, v: 1 }))), c, 5); return k ? shtuk(k, 5) : 'уже выходит'; };
  const t = tablica(20, 50, [50, 60, 60], 9.6, [['Сейчас оценки', 'До четвёрки (3,5)', 'До пятёрки (4,5)'], ...nabory.map((n) => [n.join(', '), nado(n, 4), nado(n, 5)])], { shapka: 10, levyy: [], size: 4.3 });
  return [...zagolovok('Сколько пятёрок нужно, чтобы исправить', 'все оценки одного веса, средний балл округляется по правилам математики'), T('Одна двойка тянет вниз сильно: до средней четвёрки её вытащит одна пятёрка, до пятёрки – пять.', 105, 40, 3.7), ...t.chasti];
}
/** Средний балл по числу пятёрок и четвёрок. */
function tabSrednih(a, b) {
  const st = [[`${a === 5 ? 'пятёрок' : 'четвёрок'} →`, ...Array.from({ length: 11 }, (_, i) => i)], ...Array.from({ length: 11 }, (_, i) => [`${i}`, ...Array.from({ length: 11 }, (_, k) => { const s = sredniy([{ o: a, v: k }, { o: b, v: i }].filter((q) => q.v)); return s.ves ? zapis(s.ball) : '–'; })])];
  return st;
}
function srednie() {
  const sh = [26, ...Array(11).fill(14.9)]; const o = { shapka: 8, levyy: [], size: 3.8 };
  const v = tablica(10, 40, sh, 8, tabSrednih(5, 4), o), n = tablica(10, 154, sh, 8, tabSrednih(5, 3), o);
  return [...zagolovok('Таблица средних баллов'), levo('Пятёрки и четвёрки: столбец – сколько пятёрок, строка – сколько четвёрок', 10, 35.5, 4, { zhirno: true }), ...v.chasti, levo('Пятёрки и тройки: столбец – сколько пятёрок, строка – сколько троек', 10, 149.5, 4, { zhirno: true }), ...n.chasti, levo('Пример: 3 пятёрки и 2 четвёрки – ищем столбец 3 и строку 2 в первой таблице, там 4,6.', 10, 262, 4)];
}
const otdo = ([, a, b]) => (a === null ? '–' : a === b ? `${a}` : `${a}–${b}`);
function shkalaList() {
  const chisla = [...Array.from({ length: 16 }, (_, i) => i + 5), 22, 24, 25, 30, 35, 40];
  const t = tablica(18, 48, [42, 33, 33, 33, 33], 9.2, [['Всего заданий', 'на 5', 'на 4', 'на 3', 'на 2'], ...chisla.map((n) => [n, ...shkala(n, SHKALY.obychnaya).map(otdo)])], { shapka: 10, levyy: [], size: 4.3 });
  return [...zagolovok('Сколько верных ответов на какую оценку', 'пятёрка от 90 %, четвёрка от 70 %, тройка от 50 %'), T('Проценты выбирает учитель, это одна из частых шкал.', 105, 39, 3.8), ...t.chasti];
}
const klass = () => { const t = tablica(10, 34, [8, 62, ...Array(8).fill(15)], 7.6, [['№', 'Фамилия, имя', '', '', '', '', '', '', '', ''], ...Array.from({ length: 31 }, (_, i) => [i + 1, '', '', '', '', '', '', '', '', ''])], { shapka: 10, levyy: [], size: 3.7 });
  return [T('Оценки класса', 105, 17, 7), levo('Класс', 10, 28, 4), liniya(22, 29, 60, 29), levo('Предмет, четверть', 68, 28, 4), liniya(104, 29, 200, 29), ...t.chasti]; };
const ZAD = [
  ['Коля получил 5, 4, 4, 3 и 5. Какой у него средний балл?', [5, 4, 4, 3, 5]], ['У Лены оценки 4, 4, 5, 5. Найди средний балл.', [4, 4, 5, 5]],
  ['Петя получил 3, 4, 2, 5, 4, 3. Найди средний балл.', [3, 4, 2, 5, 4, 3]], ['У Оли пять пятёрок и одна двойка. Какой средний балл?', [5, 5, 5, 5, 5, 2]],
  ['У Миши четыре четвёрки и две тройки. Какой средний балл?', [4, 4, 4, 4, 3, 3]], ['У Кати 5, 5, 4. Какой станет средний балл, если она получит ещё 4?', [5, 5, 4, 4]],
];
const ZAD2 = [
  ['Света получила 4 и 3. Сколько пятёрок подряд нужно, чтобы средний балл стал не меньше 4,5?', () => { const k = skolkoNado(sredniy([{ o: 4, v: 1 }, { o: 3, v: 1 }]), 5, 5); return `${shtuk(k, 5)}: (4 + 3 + ${Array(k).fill(5).join(' + ')}) : ${k + 2} = ${zapis((7 + 5 * k) / (k + 2))}`; }],
  ['Контрольная весит 2, ответ у доски – 1. У Игоря 5 за контрольную и 3 за ответ. Найди средний балл.', () => `(5 · 2 + 3 · 1) : (2 + 1) = 13 : 3 ≈ ${zapis(13 / 3)}`],
];
function zadaniya(otvety) {
  const out = [...zagolovok(otvety ? 'Средний балл: ответы' : 'Средний балл: реши задачи', otvety ? '' : 'сложи все оценки и раздели на их число')]; let y = 38;
  [...ZAD.map(([q, o]) => [q, () => { const s = sredniy(o.map((x) => ({ o: x, v: 1 }))); return `${o.join(' + ')} = ${s.summa}; ${s.summa} : ${o.length} ${Math.abs(Math.round(s.ball * 100) / 100 - s.ball) < 1e-9 ? '=' : '≈'} ${zapis(s.ball)}`; }]), ...ZAD2].forEach(([q, f], i) => {
    const slova = `${i + 1}. ${q}`.split(' '); const st = ['']; for (const w of slova) { const p = `${st.at(-1)} ${w}`.trim(); if (shirina(p, 4.4) > 186) st.push(w); else st[st.length - 1] = p; }
    st.forEach((s, k) => out.push(levo(s, 12, y + k * 6.2, 4.4))); const n = y + st.length * 6.2;
    if (otvety) out.push(levo(f(), 18, n + 3, 4.6, { zhirno: true, c: '#b30062' })); else { out.push(liniya(18, n + 7, 198, n + 7, 0.2, '#888'), liniya(18, n + 16, 198, n + 16, 0.2, '#888')); }
    y = n + (otvety ? 12 : 22);
  }); return out;
}
const I = 'kalkulyator-ocenok'; const l = (...f) => () => f.map((g) => sheet(P, tekst(vSvg(g()))));
export const LISTY = [
  { id: `${I}-chetvert-1-4`, r: 'listy', n: 'Таблица оценок за четверть для начальной школы', alt: 'предметы 1–4 класса, место для оценок и среднего балла', t: 'Оценки за четверть, 1–4 класс', listy: l(() => chetvert(NACH, 17)) },
  { id: `${I}-chetvert-5-9`, r: 'listy', n: 'Таблица оценок за четверть для 5–11 класса', alt: 'предметы средней школы, место для оценок и среднего балла', t: 'Оценки за четверть, 5–11 класс', listy: l(() => chetvert(SRED, 11)) },
  { id: `${I}-god`, r: 'listy', n: 'Таблица оценок за год', alt: 'четыре четверти, среднее и годовая оценка', t: 'Оценки за год, 2 листа', listy: l(() => godovaya(NACH, 17), () => godovaya(SRED, 11)) },
  { id: `${I}-ispravit`, r: 'listy', n: 'Сколько пятёрок нужно, чтобы исправить двойку', alt: 'таблица: сколько пятёрок до четвёрки и до пятёрки', t: 'Как исправить двойку и тройку', listy: l(ispravim) },
  { id: `${I}-srednie-bally`, r: 'listy', n: 'Таблица средних баллов', alt: 'готовые средние баллы для пятёрок с четвёрками и тройками', t: 'Таблица средних баллов', listy: l(srednie) },
  { id: `${I}-shkala-testa`, r: 'listy', n: 'Шкала оценок за тест', alt: 'сколько верных ответов на 5, 4 и 3: от 5 до 40 заданий', t: 'Шкала для теста: 5–40 заданий', listy: l(shkalaList) },
  { id: `${I}-klass`, r: 'listy', n: 'Таблица оценок класса', alt: 'список на 31 ученика и восемь столбцов', t: 'Таблица оценок класса', listy: l(klass) },
  { id: `${I}-zadachi`, r: 'listy', n: 'Задачи на средний балл', alt: 'восемь задач и лист с ответами', t: 'Задачи на средний балл с ответами', listy: l(() => zadaniya(false), () => zadaniya(true)) },
];
const odin = (i, k = 0) => LISTY[i].listy()[k];
export const svgGlavnaya = () => stol(`${naStole(446, 196, 188, 6, odin(5))}${naStole(100, 196, 188, -6, odin(4))}${naStole(272, 188, 226, 1, odin(3))}${karandash(18, 336, -14, '#c2185b')}`);
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${[[5, '#1d7a37'], [4, '#2a5db0'], [5, '#1d7a37'], [3, '#b36b00']].map(([o, c], i) => `<rect x="${17 + i * 22}" y="20" width="19" height="24" rx="3" fill="${c}"/>${text(o, 26.5 + i * 22, 38, 17, 'b').replace('<text', '<text style="fill:#fff"')}`).join('')}${text('4,25', 60, 74, 26, 'b')}${vpisat('Калькулятор оценок', 60, 90, 9.6, 94)}${text('средний балл', 60, 102, 7.4, 's')}</svg>`;
for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
