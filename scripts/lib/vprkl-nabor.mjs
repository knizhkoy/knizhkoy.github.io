// Листы А4 для страниц «ВПР 5, 6, 7, 8 класс»: предметы и баллы, проверка, план, бланк результатов.
import { IMENA, PREDMETY } from '../../site/js/engine/vprkl-dannye.js';
import { KLASSY, shkaly, varianty, vremya } from '../../site/js/engine/vprkl.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const dia = ([a, b]) => (a === b ? String(a) : `${a}–${b}`);
const GR = ['обязательный', '1-й выбор', '2-й выбор'];

const predmety = (g) => {
  const out = zagolovok(`ВПР 2027 · ${g} класс · Предметы и время`, 'Русский язык и математика – у всех; ещё по одному предмету из двух групп назначат случайно');
  const tb = tablica(12, 32, [44, 30, 20, 20, 24, 48], 11, [['Предмет', 'Кто пишет', 'Заданий', 'Баллов', 'Уроков', 'Дата в школе'], ...PREDMETY[g].map(([k, gr, z, b, u]) => [IMENA[k], GR[gr], String(z), b ? String(b) : 'уточни', String(u), ''])], { size: 3.8, levyy: [0], shapka: 9.5 });
  out.push(...tb.chasti, levo('Баллы в отметку (описания ВПР 2027 года)', 12, tb.niz + 11, 4.6, { zhirno: true, c: OTV }));
  const sh = shkaly(g).filter((s) => s.level !== 'углублённый'); const vys = Math.min(8.5, (264 - tb.niz - 23) / sh.length);
  const t2 = tablica(12, tb.niz + 15, [94, 23, 23, 23, 23], vys, [['Предмет или курс', '«2»', '«3»', '«4»', '«5»'], ...sh.map((s) => [s.label.replace(' · базовый', ''), ...s.ranges.map(dia)])], { size: 3.6, levyy: [0], shapka: 8 });
  out.push(...t2.chasti, levo('Период ВПР на бумаге: 19 апреля – 21 мая 2027 года. Отметку в журнал ставит школа.', 12, Math.min(279, t2.niz + 8), 3.8));
  return out;
};

// проверка: по 8 вопросов на лист, ответы – отдельным листом
const proverka = (g, chast) => () => {
  const v = varianty(g).slice(chast * 8, chast * 8 + 8); const out = zagolovok(`Проверь себя перед ВПР · ${g} класс`, chast ? 'Лист 2: вопросы 9–16' : 'Обведи букву верного ответа. На всю проверку – 15 минут');
  if (!chast) out.push(levo('Имя', 12, 35, 4.2), liniya(22, 36, 120, 36), levo('Дата', 128, 35, 4.2), liniya(140, 36, 196, 36));
  const verh = chast ? 36 : 45; const shag = (278 - verh) / 8;
  v.forEach((q, i) => { const y = verh + i * shag; const a = abzac(`${q.n}. ${q.vopros}`, 12, y, 180, 4.3, { zhirno: true }); out.push(...a.chasti);
    const dl = Math.max(...q.otvety.map((x) => x.length)) > 46; let n = a.niz + 0.8;
    if (dl) q.otvety.forEach((x, k) => { out.push(levo(`${'АБВГ'[k]}) ${x}`, 18, n + k * 5.2, 4)); });
    else q.otvety.forEach((x, k) => { out.push(levo(`${'АБВГ'[k]}) ${x}`, k % 2 ? 106 : 18, n + (k > 1 ? 6.4 : 0), 4)); });
    if (i < 7) out.push(liniya(12, y + shag - 6.6, 196, y + shag - 6.6, 0.15, '#bbb')); });
  return out;
};
const otvety = (g) => () => {
  const out = zagolovok(`Ответы к проверке · ${g} класс`, 'Верно 14–16 – отлично; 10–13 – повтори слабые предметы; меньше 10 – начни с плана на шесть недель');
  let y = 36;
  for (const q of varianty(g)) { const a = abzac(`${q.n}. ${'АБВГ'[q.verno]}) ${q.otvety[q.verno]}${/[.!?]$/.test(q.otvety[q.verno]) ? '' : '.'} ${q.pochemu}`, 12, y, 184, 3.8, { shag: 5 }); out.push(...a.chasti); y = a.niz + 2.6; }
  if (y > 286) throw new Error(`ответы ${g}: ${y}`);
  return out;
};

const planL = (g) => () => {
  const out = zagolovok(`План подготовки к ВПР · ${g} класс`, 'Шесть недель, по два–три коротких занятия в неделю');
  const d = PREDMETY[g].filter((x) => x[1]).map((x) => IMENA[x[0]]);
  const rows = [['Неделя', 'Что сделать', 'Готово'], ['1', 'Пройди проверку из 16 вопросов и отметь слабые предметы. Уточни в школе даты.', ''], ['2', `Русский язык: пять заданий по трудной теме. ${d[0]}: один вариант без таймера.`, ''], ['3', `Математика: вариант по частям, разбор ошибок. ${d[d.length > 5 ? 3 : 3] ?? d[0]}: задания по номерам.`, ''], ['4', 'Русский язык и математика: повтори те номера, где были ошибки.', ''], ['5', 'Предметы, которые назначила школа: по одному варианту на время.', ''], ['6', 'Коротко повтори правила и формулы. Собери ручку, линейку, черновик. Выспись.', '']];
  const tb = tablica(12, 34, [22, 142, 22], 22, rows, { size: 4, levyy: [1], shapka: 10 }); out.push(...tb.chasti);
  for (let i = 0; i < 6; i++) out.push(pole(183, 34 + 10 + i * 22 + 7, 8, 8, '#fff', 0.35));
  const y = tb.niz + 10; out.push(pole(12, y, 186, 276 - y, '#fffdf3', 0.35), levo('Мои предметы и даты', 16, y + 9, 4.6, { zhirno: true, c: OTV }));
  ['Русский язык, часть 1', 'Русский язык, часть 2', 'Математика', 'Третий предмет', 'Четвёртый предмет'].forEach((n, i) => { const q = y + 20 + i * 11; if (q < 272) out.push(levo(n, 16, q, 4), liniya(66, q + 1, 150, q + 1), levo('дата', 154, q, 4), liniya(164, q + 1, 194, q + 1)); });
  return out;
};

const blank = (g) => () => {
  const out = zagolovok(`Мои баллы · ВПР ${g} класс`, 'Записывай результат каждого тренировочного варианта');
  const rows = [['Предмет', 'Максимум', 'Вар. 1', 'Вар. 2', 'Вар. 3', 'Вар. 4', 'Что повторить'], ...PREDMETY[g].map(([k, , , b]) => [IMENA[k], b ? String(b) : '', '', '', '', '', ''])];
  const vys = Math.min(22, 178 / PREDMETY[g].length); const tb = tablica(12, 34, [40, 20, 17, 17, 17, 17, 58], vys, rows, { size: 3.8, levyy: [0], shapka: 10 }); out.push(...tb.chasti);
  const y = tb.niz + 8; out.push(pole(12, y, 186, 276 - y, '#fffdf3', 0.35), levo('Ошибки, которые повторяются:', 16, y + 9, 4.2, { zhirno: true, c: OTV }));
  for (let q = y + 20; q < 272; q += 10) out.push(liniya(16, q, 194, q, 0.2, '#999'));
  return out;
};

const znak = (g) => `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">${g} класс</text>`;
export const NABORY = Object.fromEntries(KLASSY.map((g) => [`vprkl${g}`, nabor(`vpr-${g}-klass`, [
  { id: 'proverka', n: `Проверь себя перед ВПР, ${g} класс`, alt: `16 вопросов по предметам ВПР ${g} класса`, t: '16 вопросов с ответами', listy: listy(proverka(g, 0), proverka(g, 1), otvety(g)) },
  { id: 'predmety', n: `ВПР 2027, ${g} класс: предметы и баллы`, alt: `таблица предметов, баллов и отметок ВПР ${g} класса`, t: 'Предметы, время и шкалы', listy: listy(() => predmety(g)) },
  { id: 'plan', n: `План подготовки к ВПР, ${g} класс`, alt: `план на шесть недель к ВПР ${g} класса`, t: 'План на 6 недель', listy: listy(planL(g)) },
  { id: 'blank', n: `Мои баллы ВПР, ${g} класс`, alt: `бланк для баллов тренировочных вариантов ${g} класса`, t: 'Бланк «Мои баллы»', listy: listy(blank(g)) },
], [0, 1, 2, '#b30062'], ['ВПР 2027', `${g} класс`, znak(g)])]));
