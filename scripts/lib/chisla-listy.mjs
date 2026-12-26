// Листы страниц «Римские цифры» и «Число прописью»: таблицы, памятки, задания с ответами.
import { drobnoe, poryadkovoeSklonenie, propisyu, sklonenie, sobiratelnoe } from '../../site/js/engine/chislitelnye.js';
import { vSvg } from '../../site/js/engine/list.js';
import { vek, vRimskie } from '../../site/js/engine/rimskie.js';
import { exerciseTasks, listRimskie } from '../../site/js/engine/rimskie-list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { P, rule, sheet, text } from './listy.mjs';
import { abzac, f1, kartinka, naStole, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';
import { imya } from './zony-listy.mjs';

const list = (l) => sheet(P, tekst(vSvg(l)));
const KR = '#c2185b';
const kart = (r, x, y, a) => kartinka(r, f1(x), f1(y), a);
const krupno = (s, x, y, size, c = '#222', cls = 'b') => text(s, f1(x), f1(y), size, cls, ` style="fill:${c}"`);
const setka = (x, y, w, h, kol, ryad) => `<path d="${Array.from({ length: kol + 1 }, (_, i) => `M${f1(x + (i * w) / kol)} ${f1(y)}v${f1(h)}`).join('')}${Array.from({ length: ryad + 1 }, (_, i) => `M${f1(x)} ${f1(y + (i * h) / ryad)}h${f1(w)}`).join('')}" fill="none" stroke="#777" stroke-width=".35"/>`;
const punktir = (x, y, w, h, kol, ryad) => setka(x, y, w, h, kol, ryad).replace('fill="none" stroke="#777" stroke-width=".35"', 'class="cut"');
/** Ответы вверх ногами внизу листа. */
const vverhNogami = (s) => `<g transform="rotate(180 105 281)">${vpisat(s, 105, 282.4, 3.8, 150, 's')}</g>`;
const ramka = (x, y, w, h, fon = '#fff') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="${fon}" stroke="#222" stroke-width=".5"/>`;

/* ---------- Римские цифры ---------- */
const GDE = [
  ['bashnya', 'На башенных часах', 'Стрелка показывает на VIII. Который это час?', '8 часов'],
  ['kniga', 'В книгах', 'Сказка напечатана в томе IV. Какой это том?', 'том 4'],
  ['kolizey', 'В рассказах о прошлом', 'Колизей построили в I веке. Какой это век?', '1 век'],
  ['svitok', 'В названиях веков', 'Мы живём в XXI веке. Какой это век?', '21 век'],
  ['arka', 'На старых зданиях', 'На арке написано MDCCC. Какой это год?', '1800 год'],
  ['monety', 'Рядом с именами царей', 'На монете Пётр I. Каким по счёту был царь с этим именем?', 'первым'],
];
/** Где встречаются римские цифры: картинка, вопрос, строка для ответа. */
const gde = (otv) => sheet(P, `${zagolovok('Где встречаются римские цифры', otv ? 'Ответы' : 'Рассмотри картинки и ответь на вопросы обычными числами')}${imya(otv)}${GDE.map(([k, t, v, o], i) => {
  const [x, y] = [12 + (i % 2) * 95, 42 + Math.floor(i / 2) * 80]; const a = abzac(v, x + 4, y + 56, 83, 4.6, 6)[0];
  return `${ramka(x, y, 91, 76)}${kart(k, x + 27, y + 9, 40)}${vpisat(t, x + 45.5, y + 7.4, 5, 84)}${a}${otv ? text(o, x + 45.5, y + 72, 6, 'b', ` style="fill:${KR}"`) : rule(x + 8, x + 83, y + 72)}`;
}).join('')}`);
/** Памятка для младших: знаки и палочки, примеры сложения и вычитания. */
function maloy() {
  const ZN = [['I', 'один', 'палочка'], ['V', 'пять', 'раскрытая ладонь'], ['X', 'десять', 'две ладони']];
  let s = zagolovok('Римские цифры для малышей', 'Хватит трёх знаков, чтобы записать числа от 1 до 20');
  s += ZN.map(([z, n, p], i) => { const x = 12 + i * 63; return `${ramka(x, 34, 60, 48, '#fff8d9')}${text(z, x + 30, 56, 20, 'b', ` style="fill:${KR}"`)}${text(n, x + 30, 67, 6)}${vpisat(p, x + 30, 76, 4.6, 54, 's')}`; }).join('');
  const R = [['Маленький знак справа – прибавляем', [['VI', '5 + 1 = 6'], ['VII', '5 + 1 + 1 = 7'], ['XII', '10 + 1 + 1 = 12']]], ['Маленький знак слева – отнимаем', [['IV', '5 − 1 = 4'], ['IX', '10 − 1 = 9'], ['XIV', '10 + 4 = 14']]]];
  s += R.map(([t, p], j) => { const y = 96 + j * 46; return `${text(t, 12, y, 6, 'b l')}${p.map(([a, b], i) => `${ramka(12 + i * 63, y + 5, 60, 28)}${text(a, 42 + i * 63, y + 18, 12, 'b', ` style="fill:${KR}"`)}${text(b, 42 + i * 63, y + 28, 5.4)}`).join('')}`; }).join('');
  s += text('Запомни', 12, 192, 6, 'b l');
  let y = 202; for (const t of ['Одинаковых знаков подряд бывает не больше трёх: III – это 3, а 4 пишут уже иначе, IV.', 'Знак V не повторяют. Две пятёрки – это X.', 'Числа читают слева направо: XVI – это десять, пять и один, шестнадцать.', 'Сложи римские числа из счётных палочек: так они запоминаются быстрее.']) { const [r, n] = abzac(t, 20, y, 108, 5, 7); s += `<circle cx="14.500" cy="${f1(y - 1.6)}" r="1.600" fill="${KR}"/>${r}`; y = n + 2.5; }
  return [sheet(P, `${s}${kart('palochki', 134, 200, 62)}`)];
}
const rim = (vid) => () => listRimskie(vid).map(list);
const R = (n) => vRimskie(n).rimskoe;
const do20 = () => [sheet(P, `${zagolovok('Римские цифры от 1 до 20')}${setka(12, 30, 186, 244, 4, 5)}${Array.from({ length: 20 }, (_, i) => { const [x, y] = [12 + ((i % 4) + 0.5) * 46.5, 30 + Math.floor(i / 4) * 48.8]; return `${krupno(i + 1, x, y + 18, 12)}${krupno(R(i + 1), x, y + 38, 15, KR)}`; }).join('')}`)];
const do100 = () => [sheet(P, `${zagolovok('Римские цифры от 1 до 100')}${setka(10, 28, 190, 250, 10, 10)}${Array.from({ length: 100 }, (_, i) => { const [x, y] = [10 + ((i % 10) + 0.5) * 19, 28 + Math.floor(i / 10) * 25]; return `${krupno(i + 1, x, y + 9.6, 6)}${vpisat(R(i + 1), x, y + 19, 7.4, 17).replace(/>/, ` style="fill:${KR}">`)}`; }).join('')}`)];
const veka = () => [sheet(P, `${zagolovok('Таблица веков', 'Первый и последний год каждого века')}${setka(12, 32, 186, 242, 1, 22)}<path d="M50 32v242M126 32v242" stroke="#777" stroke-width=".35"/>${text('Век', 31, 39.6, 5.4)}${text('Наша эра', 88, 39.6, 5.4)}${text('До нашей эры', 162, 39.6, 5.4)}${Array.from({ length: 21 }, (_, i) => { const [a, b, y] = [vek((i + 1) * 100), vek((i + 1) * 100, true), 50.7 + i * 11]; return `${krupno(a.rimskiy, 31, y, 6.6, KR)}${text(`${a.nachalo}–${a.konec}`, 88, y, 6, '')}${text(`${b.nachalo}–${b.konec}`, 162, y, 6, '')}`; }).join('')}`)];
function pravila() {
  let s = `${zagolovok('Римские цифры: семь знаков и правила')}${[1, 5, 10, 50, 100, 500, 1000].map((n, i) => `${ramka(12 + i * 26.6, 30, 25.6, 36, '#fff8d9')}${krupno(R(n), 24.8 + i * 26.6, 48, 15, KR)}${text(n, 24.8 + i * 26.6, 60, 7)}`).join('')}`;
  const PR = [
    ['Меньший знак справа прибавляем', ['XVI = 10 + 5 + 1 = 16', 'LX = 50 + 10 = 60']], ['Меньший знак слева вычитаем, таких пар всего шесть', ['IV = 4, XL = 40, CD = 400', 'IX = 9, XC = 90, CM = 900']],
    ['I, X, C и M повторяем не больше трёх раз подряд', ['III = 3, XXX = 30', 'CCC = 300, MMM = 3000']], ['V, L и D не повторяем', ['10 – это X, а не VV', '100 – это C, а не LL']],
    ['Записываем по разрядам: тысячи, сотни, десятки, единицы', ['49 = 40 + 9 = XLIX', '2026 = 2000 + 20 + 6 = MMXXVI']], ['Нуля в римской записи нет, а самое большое учебное число – 3999', ['3999 = MMMCMXCIX']],
  ];
  let y = 82;
  PR.forEach(([z, p], i) => { s += `<circle cx="18" cy="${f1(y - 1.8)}" r="5" fill="#ffd200" stroke="#222" stroke-width=".5"/>${text(i + 1, 18, f1(y + 0.4), 6)}${vpisat(z, 28, y, 5.8, 168, 'b l')}${p.map((q, j) => krupno(q, 28 + j * 86, y + 11, 6, KR, 'b l')).join('')}`; y += 32; });
  return [sheet(P, s)];
}
const kartochki = () => [false, true].map((rr) => sheet(P, `${zagolovok(rr ? 'Карточки: римские числа' : 'Карточки: обычные числа', 'Разрежь по пунктиру и найди пары')}${punktir(12, 32, 186, 244, 4, 5)}${Array.from({ length: 20 }, (_, i) => krupno(rr ? R(i + 1) : i + 1, 12 + ((i % 4) + 0.5) * 46.5, 32 + (Math.floor(i / 4) + 0.5) * 48.8 + 5, 15, rr ? KR : '#222')).join('')}`));
const zadaniya = (n, t) => () => [false, true].map((otv) => sheet(P, `${zagolovok(`Римские цифры: ${t}`, otv ? 'Ответы' : 'Обычные числа запиши римскими цифрами, а римские – обычными')}${imya(otv)}${exerciseTasks(n).map((q, i, a) => { const h = a.length > 12 ? 27 : 38; const [x, y] = [12 + (i % 2) * 95, 42 + Math.floor(i / 2) * h]; const vopros = q.q.replace(/^[^:]+: /, ''); return `${ramka(x, y, 91, h - 4)}${vpisat(vopros, x + 23, y + h / 2 + 1.6, 9.5, 40)}${/год| г\./.test(vopros) ? text('век', x + 49.5, y + h / 2 + 1, 5, '') : text('=', x + 49, y + h / 2 + 1, 8)}${otv ? krupno(q.a, x + 70, y + h / 2 + 1.4, q.a.length > 7 ? 7.4 : 9, KR) : rule(x + 55, x + 86, f1(y + h / 2 + 2.6))}`; }).join('')}`));
const RIMSKIE = [
  { id: 'rimskie-cifry-1-20', r: 'tablicy', n: 'Римские цифры от 1 до 20', alt: 'крупная таблица, по четыре числа в ряду', t: 'Римские цифры от 1 до 20', listy: do20 },
  { id: 'rimskie-cifry-1-100', r: 'tablicy', n: 'Римские цифры от 1 до 100', alt: 'вся сотня на одном листе', t: 'Римские цифры от 1 до 100', listy: do100 },
  { id: 'rimskie-cifry-veka', r: 'tablicy', n: 'Таблица веков', alt: 'с I по XXI век, годы нашей эры и до нашей эры', t: 'Таблица веков римскими цифрами', listy: veka },
  { id: 'rimskie-cifry-dlya-detey', r: 'pamyatki', n: 'Римские цифры для малышей', alt: 'три знака, шесть примеров и четыре правила', t: 'Римские цифры для малышей', listy: maloy },
  { id: 'rimskie-cifry-pravila', r: 'pamyatki', n: 'Семь знаков и правила', alt: 'I, V, X, L, C, D, M и шесть правил с примерами', t: 'Семь римских знаков и правила', listy: pravila },
  { id: 'rimskie-cifry-ciferblat', r: 'pamyatki', n: 'Циферблат с римскими цифрами', alt: 'круг и две стрелки, которые вырезают', t: 'Циферблат с римскими цифрами', listy: rim('clock') },
  { id: 'rimskie-cifry-kartochki', r: 'igry', n: 'Карточки: найди пару', alt: '20 обычных чисел и 20 римских, разрезать по пунктиру', t: 'Римские цифры, карточки', listy: kartochki },
  { id: 'rimskie-cifry-loto', r: 'igry', n: 'Римское лото', alt: 'два поля и карточки для двух игроков', t: 'Римское лото', listy: rim('lotto') },
  { id: 'rimskie-cifry-palochki', r: 'igry', n: 'Переложи одну палочку', alt: 'шесть неверных равенств и ответы', t: 'Римские цифры, задачи с палочками', listy: rim('sticks') },
  { id: 'rimskie-cifry-gde', r: 'zadaniya', n: 'Где встречаются римские цифры', alt: 'шесть картинок с вопросами и ответы', t: 'Где встречаются римские цифры', listy: () => [gde(false), gde(true)] },
  { id: 'rimskie-cifry-zadaniya-1', r: 'zadaniya', n: 'Задания, числа до 20', alt: '12 заданий и ответы', t: 'Римские цифры, задания до 20', listy: zadaniya(1, 'числа до 20') },
  { id: 'rimskie-cifry-zadaniya-2', r: 'zadaniya', n: 'Задания, числа до 100', alt: '12 заданий и ответы', t: 'Римские цифры, задания до 100', listy: zadaniya(2, 'числа до 100') },
  { id: 'rimskie-cifry-zadaniya-3', r: 'zadaniya', n: 'Задания, большие числа и века', alt: '16 заданий и ответы', t: 'Римские цифры, большие числа и века', listy: zadaniya(3, 'большие числа и века') },
];

/* ---------- Числительные ---------- */
const PAD = [['И.', 'сколько?'], ['Р.', 'скольких?'], ['Д.', 'скольким?'], ['В.', 'сколько?'], ['Т.', 'сколькими?'], ['П.', 'о скольких?']];
const PADP = [['И.', 'который?'], ['Р.', 'которого?'], ['Д.', 'которому?'], ['В.', 'который?'], ['Т.', 'которым?'], ['П.', 'о котором?']];
/** Форма, где то, что отличается от именительного падежа, выделено цветом. */
function forma(osn, f, x, y, size, w) {
  const s = f1(Math.min(size, (size * w) / shirina(f, size, true))); const [a, b] = [osn.split(' '), f.split(' ')];
  const kuski = b.map((sl, i) => { const o = a.length === b.length ? a[i] : ''; let p = 0; while (p < sl.length && sl[p] === o[p]) p++; return p === sl.length && sl.length === o.length ? sl : `${sl.slice(0, p)}<tspan font-weight="700" fill="${KR}">${sl.slice(p) || ''}</tspan>`; });
  return `<text class="l" x="${f1(x)}" y="${f1(y)}" font-size="${s}">${kuski.join(' ')}</text>`;
}
/** Лист с таблицами по падежам. gruppy: [[[заголовок, шесть форм], …], …]; niz(y) – что нарисовать под таблицами. */
function sklon(t, chto, gruppy, { h = 0, niz = () => '', pad = PAD, pusto = false, imyaNaListe = false } = {}) {
  const y0 = imyaNaListe ? 44 : 33; const hh = Math.min(13.4, (276 - y0 - h - (gruppy.length - 1) * 7) / (gruppy.length * 7)); let s = zagolovok(t, chto) + (imyaNaListe ? imya(false) : ''); let y = y0;
  for (const g of gruppy) {
    const [x0, lev] = [12, 38]; const w = (186 - lev) / g.length; const size = Math.min(6.6, hh * 0.52);
    s += `<rect x="${x0}" y="${f1(y)}" width="186" height="${f1(hh)}" fill="#fff3a6"/><path d="${Array.from({ length: 8 }, (_, i) => `M${x0} ${f1(y + i * hh)}h186`).join('')}M${x0} ${f1(y)}v${f1(hh * 7)}${Array.from({ length: g.length + 1 }, (_, i) => `M${f1(x0 + lev + i * w)} ${f1(y)}v${f1(hh * 7)}`).join('')}" fill="none" stroke="#777" stroke-width=".35"/>`;
    s += g.map(([z], i) => vpisat(z, x0 + lev + (i + 0.5) * w, y + hh * 0.68, size * 1.12, w - 4)).join('');
    pad.forEach(([p, v], r) => { const yy = y + (r + 1.66) * hh; s += `${text(p, x0 + 2.5, f1(yy), f1(size), 'b l')}${vpisat(v, x0 + 10, yy, size * 0.74, lev - 11, 's l')}`; if (!pusto) s += g.map(([, f], i) => forma(f[0], f[r], x0 + lev + i * w + 3, yy, size, w - 5)).join(''); });
    y += hh * 7 + 7;
  }
  return sheet(P, s + niz(y));
}
const formy = (tab) => tab.stroki.map((r) => r.forma);
const kol = (n, z = n.toLocaleString('ru-RU'), o = {}) => [z, formy(sklonenie(n, o))];
/** Под таблицей: вставь числительное; ответы вверх ногами. */
const vstav = (pary) => (y) => `${text('Вставь числительное словами', 12, y + 4, 6, 'b l')}${pary.map(([a, b], i) => { const yy = y + 17 + i * 12; const w = shirina(a, 5.6, false); const w2 = shirina(b, 5.6, false); return `${text(a, 12, yy, 5.6, 'l')}${rule(f1(12 + w + 3), f1(12 + w + 73), f1(yy + 0.8))}${text(b, f1(12 + w + 76), yy, 5.6, 'l')}${w2 > 0 ? '' : ''}`; }).join('')}${vverhNogami(`Ответы: ${pary.map((p) => p[2]).join('; ')}`)}`;
const abz = (s) => (y) => abzac(s, 12, y + 4, 186, 5.4, 7.6)[0];
const bez = (n, z) => [z, sklonenie(n).stroki.map((r) => r.forma.split(' ').slice(1).join(' '))];
const drob = (c, z, w) => [w === undefined ? `${c}/${z}` : '0,5', formy(w === undefined ? drobnoe(c, z) : drobnoe(c, z, { celoe: w }))];
const por = (n, z, o = {}) => [z, formy(poryadkovoeSklonenie(n, o))];
const [d1, d2] = [[['24', 24], ['50', 50], ['200', 200], ['47', 47]], [['80', 80], ['500', 500], ['90', 90], ['235', 235]]];
const prosklonyay = () => [false, true].flatMap((otv) => [d1, d2].map((d, i) => sklon(`Просклоняй числительные, лист ${i + 1}`, otv ? 'Ответы' : 'Запиши число словами в каждом падеже', [d.slice(0, 2), d.slice(2)].map((g) => g.map(([z, n]) => kol(n, z))), { pusto: !otv, imyaNaListe: !otv })));
/** Числа с… по… прописью, в два столбца. */
const propis = (a, b, size) => { const n = (b - a + 1) / 2; const h = Math.min(24, 244 / n); return sheet(P, `${zagolovok(`Числа от ${a} до ${b} прописью`)}${setka(12, 28, 186, h * n, 2, n)}${Array.from({ length: n * 2 }, (_, i) => { const [x, y] = [12 + Math.floor(i / n) * 93, 28 + (i % n) * h + h / 2 + size * 0.35]; return `${krupno(a + i, x + 11, y, size * 1.1, KR)}${text(propisyu(a + i), x + 22, f1(y), size, 'l')}`; }).join('')}`); };
const NAPISHI = [[6, 12, 17, 19, 40, 56, 80, 91, 107, 243, 506, 999], [24, 35, 111, 205, 381, 480, 700, 804, 1000, 2027, 12045, 105000]];
const napishi = () => [false, true].flatMap((otv) => NAPISHI.map((a, k) => sheet(P, `${zagolovok(`Напиши числа прописью, лист ${k + 1}`, otv ? 'Ответы' : 'Запиши каждое число словами')}${imya(otv)}${a.map((n, i) => { const y = 43 + i * 19.4; return `${ramka(12, y, 38, 14, '#fff8d9')}${krupno(n.toLocaleString('ru-RU'), 31, y + 9.6, 8, KR)}${otv ? vpisat(propisyu(n), 56, y + 9.4, 6.4, 140, 'l') : rule(56, 198, f1(y + 11.4))}`; }).join('')}`)));
const q = (id, r, n, alt, listy) => ({ id: `chislitelnye-${id}`, r, n, alt, t: n, listy });
const CHISLITELNYE = [
  { id: 'chisla-propisyu-1-20', r: 'propis', n: 'Числа от 1 до 20 прописью', alt: 'крупная таблица для первого класса', t: 'Числа от 1 до 20 прописью', listy: () => [propis(1, 20, 8.4)] },
  { id: 'chisla-propisyu-1-100', r: 'propis', n: 'Числа от 1 до 100 прописью', alt: 'две таблицы: до пятидесяти и до ста', t: 'Числа от 1 до 100 прописью', listy: () => [propis(1, 50, 5.8), propis(51, 100, 5.8)] },
  { id: 'chisla-propisyu-zadaniya', r: 'propis', n: 'Напиши числа прописью', alt: '24 числа от 6 до 105 000 и ответы', t: 'Напиши числа прописью', listy: napishi },
  q('1-4', 'sklonenie', 'Склонение 1, 2, 3, 4', 'таблица по падежам с мужским, женским и средним родом', () => [sklon('Склонение числительных 1, 2, 3, 4', 'Цветом выделено то, что меняется', [[kol(1, 'один'), kol(1, 'одна', { rod: 'f' }), kol(1, 'одно', { rod: 'n' })], [kol(2, 'два'), kol(2, 'две', { rod: 'f' }), kol(3, 'три'), kol(4, 'четыре')]], { h: 26, niz: abz('Винительный падеж зависит от предмета: вижу один стол, два стола, но одного ученика, двух учеников, трёх собак, четырёх птиц.') })]),
  q('5-30', 'sklonenie', 'Склонение чисел от 5 до 20 и 30', 'таблицы по падежам, образец – слово «пять»', () => [sklon('Склонение чисел от 5 до 20 и 30', 'Как слово «ночь»: ночь, ночи, ночью', [[kol(5, 'пять'), kol(8, 'восемь'), kol(10, 'десять')], [kol(11, 'одиннадцать'), kol(20, 'двадцать'), kol(30, 'тридцать')]], { h: 26, niz: abz('Так же склоняются шесть, семь, девять и все числа на -надцать. В творительном падеже говорят и «восемью», и «восьмью».') })]),
  q('40-90-100', 'sklonenie', 'Склонение 40, 90 и 100', 'две формы на шесть падежей и пять примеров', () => [sklon('Склонение 40, 90 и 100', 'Всего две формы: сорок – сорока, девяносто – девяноста, сто – ста', [[kol(40, 'сорок'), kol(90, 'девяносто'), kol(100, 'сто')]], { h: 90, niz: vstav([['Не хватает (40)', 'рублей.', 'сорока'], ['Подошёл к (90)', 'годам.', 'девяноста'], ['Праздник со (100)', 'шарами.', 'ста'], ['Рассказ о (40)', 'щенках.', 'сорока'], ['Около (100)', 'человек.', 'ста']]) })]),
  q('50-80', 'sklonenie', 'Склонение 50, 60, 70, 80', 'изменяются обе части слова, пять примеров', () => [sklon('Склонение 50, 60, 70 и 80', 'Меняются обе части: пять-десят, пяти-десяти', [[kol(50, 'пятьдесят'), kol(60, 'шестьдесят'), kol(70, 'семьдесят'), kol(80, 'восемьдесят')]], { h: 90, niz: vstav([['Около (50)', 'страниц.', 'пятидесяти'], ['К (70)', 'задачам.', 'семидесяти'], ['Автобус с (60)', 'пассажирами.', 'шестьюдесятью'], ['В (80)', 'километрах от города.', 'восьмидесяти'], ['Нет (70)', 'тетрадей.', 'семидесяти']]) })]),
  q('200-900', 'sklonenie', 'Склонение сотен', 'от двухсот до девятисот по падежам', () => [sklon('Склонение сотен: от 200 до 900', 'Меняются обе части: две-сти, двух-сот, двум-стам', [[kol(200, 'двести'), kol(300, 'триста'), kol(400, 'четыреста')], [kol(500, 'пятьсот'), kol(600, 'шестьсот'), kol(700, 'семьсот')], [kol(800, 'восемьсот'), kol(900, 'девятьсот')]])]),
  q('tysyacha', 'sklonenie', 'Склонение тысячи и миллиона', 'таблицы по падежам и примеры с рублями', () => [sklon('Склонение тысячи, миллиона и миллиарда', 'Склоняются как обычные существительные', [[bez(1000, 'тысяча'), bez(1000000, 'миллион'), bez(1000000000, 'миллиард')], [kol(2000), kol(5000), kol(3000000)]], { h: 26, niz: abz('После этих слов предметы стоят в родительном падеже множественного числа: к двум тысячам рублей, с миллионом жителей.') })]),
  q('sostavnye', 'sklonenie', 'Склонение составных числительных', '25, 143, 365 и 1 005 по всем падежам', () => [sklon('Склонение составных числительных', 'У количественного числа меняется каждое слово', [[kol(25), kol(143)], [kol(365), kol(1005)]], { h: 26, niz: abz('Удобно менять слова по одному: триста – трёхсот, шестьдесят – шестидесяти, пять – пяти. Получается: нет трёхсот шестидесяти пяти.') })]),
  q('drobnye', 'vidy', 'Склонение дробных числительных', 'одна пятая, три пятых, две третьих, ноль целых пять десятых', () => [sklon('Склонение дробных числительных', 'Меняются и числитель, и знаменатель', [[drob(1, 5), drob(3, 5)], [drob(2, 3), drob(5, 10, 0)]], { h: 26, niz: abz('Дробь управляет родительным падежом единственного числа: три пятых метра, к трём пятым метра, пять десятых литра.') })]),
  q('sobiratelnye', 'vidy', 'Собирательные числительные', 'от двое до десятеро по падежам', () => [sklon('Собирательные числительные', 'Двое детей, трое друзей, четверо котят', [[2, 3, 4], [5, 6, 7], [8, 9, 10]].map((g) => g.map((n) => { const f = formy(sobiratelnoe(n)); return [f[0], f]; })), { h: 24, niz: abz('С названиями девочек и женщин собирательные не употребляют: две девочки, три ученицы. В таблице винительный падеж для живых: вижу двоих детей.') })]),
  q('poryadkovye', 'vidy', 'Порядковые числительные', 'третий, двадцать пятый и 2027-й по падежам', () => [sklon('Склонение порядковых числительных', 'У составного числа меняется только последнее слово', [[por(3, 'третий'), por(3, 'третья', { rod: 'f' }), por(3, 'третье', { rod: 'n' })], [por(25, '25-й'), por(2027, '2027-й')]], { h: 26, pad: PADP, niz: abz('В датах: первое сентября, к первому сентября, до двадцать пятого мая, в две тысячи двадцать седьмом году.') })]),
  q('prosklonyay', 'zadaniya', 'Просклоняй числительные', 'восемь чисел по всем падежам и ответы', prosklonyay),
];

/* ---------- Главные картинки и карточки каталога ---------- */
const odin = (a, id, s = 0) => a.find((x) => x.id === id).listy()[s];
const karta = (t, pod, kuski) => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kuski}${vpisat(t, 60, 92, 13, 92)}${vpisat(pod, 60, 102, 7.4, 92)}</svg>`;
const glavnaya = (a, b, c) => stol(`${naStole(438, 190, 188, 6, a)}${naStole(104, 192, 188, -6, b)}${naStole(272, 186, 222, 1, c)}${karandash(18, 330, -14, '#2f7d4f')}`);
export const NABORY_LISTOV = {
  'rimskie-cifry': {
    LISTY: RIMSKIE,
    svgKarty: () => karta('Римские цифры', 'перевод и таблицы', `${krupno('XIV', 40, 42, 26, KR)}${krupno('= 14', 40, 66, 20)}${kart('chasy', 66, 26, 42)}`),
    svgGlavnaya: () => glavnaya(odin(RIMSKIE, 'rimskie-cifry-ciferblat'), odin(RIMSKIE, 'rimskie-cifry-1-20'), odin(RIMSKIE, 'rimskie-cifry-gde')),
  },
  'chislo-propisyu': {
    LISTY: CHISLITELNYE,
    svgKarty: () => karta('Число прописью', 'и склонение по падежам', `${krupno('325', 60, 40, 27, KR)}${vpisat('триста', 60, 53, 11, 92)}${vpisat(propisyu(25), 60, 66, 11, 92)}${text('с тремястами', 60, 77, 7, 's')}`),
    svgGlavnaya: () => glavnaya(odin(CHISLITELNYE, 'chislitelnye-200-900'), odin(CHISLITELNYE, 'chisla-propisyu-1-100'), odin(CHISLITELNYE, 'chislitelnye-50-80')),
  },
};
export const gotovit = () => zagruzit('rimskie-cifry', ['kolizey', 'bashnya', 'kniga', 'svitok', 'palochki', 'arka', 'monety', 'chasy', 'muzey']);
for (const { LISTY } of Object.values(NABORY_LISTOV)) for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
