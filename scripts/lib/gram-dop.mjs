// Дополнительные листы двух тем английского: часы («Время на английском») и словарик («Фразовые глаголы»).
import { levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { chasy, vremya } from '../../site/js/engine/gram-konstruktor-3.js';
import { SLOVAR } from '../../site/js/engine/frazovye.js';
import { DOP2 } from './gram-dop-2.mjs';
import { DOP3 } from './gram-dop-3.mjs';
import { DOP4 } from './gram-dop-4.mjs';

const vpis = (t, x, y, size, w, o = {}) => T(t, x, y, Math.min(size, (w * size) / shirina(t, size, true)), { zhirno: true, ...o });
const PODPIS = ["o'clock", 'five past', 'ten past', 'quarter past', 'twenty past', 'twenty-five past', 'half past', 'twenty-five to', 'twenty to', 'quarter to', 'ten to', 'five to'];
const podskazka = (chb) => () => {
  const x = 105; const y = 113; const r = 60; const out = [...zagolovok('Время на английском: часы-подсказка', 'Справа past – сколько минут прошло, слева to – сколько осталось'), ...chasy(10, 10, x, y, r, { strelki: false, cvet: !chb })];
  PODPIS.forEach((t, i) => { const g = (i * 30 * Math.PI) / 180; const X = x + Math.sin(g) * (r + 6); const Y = y - Math.cos(g) * (r + 7) + 1.8; const c = chb ? '#222' : i === 0 || i === 6 ? '#222' : i < 6 ? '#2e6b1f' : OTV; const o = { zhirno: true, c }; out.push(i % 6 === 0 ? T(t, x, Y, 5.6, o) : i < 6 ? levo(t, X, Y, 5.4, o) : levo(t, X - shirina(t, 5.4, true), Y, 5.4, o)); });
  out.push(T('past', x + r * 0.33, y + 3, 9, { zhirno: true, c: chb ? '#222' : '#2e6b1f' }), T('to', x - r * 0.33, y + 3, 9, { zhirno: true, c: chb ? '#222' : OTV }));
  const st = [['время', 'с past и to', 'час и минуты'], ...[[7, 0], [7, 10], [7, 15], [7, 30], [7, 40], [7, 45], [7, 55]].map(([h, m]) => { const v = vremya(h, m); return [v.sutki, v.starym, v.cifry]; })];
  out.push(...tablica(12, 197, [30, 80, 76], 9.6, st, { size: 5.2, levyy: [], shapka: 9 }).chasti, T('What time is it? – Который час?', 105, 287, 5, { zhirno: true })); return out;
};
const CHAS1 = [[3, 0], [8, 10], [5, 30], [11, 15], [2, 20], [6, 45], [9, 50], [1, 5], [4, 35], [12, 0], [7, 40], [10, 25]]; const CHAS2 = [[2, 0], [9, 15], [6, 30], [4, 20], [11, 50], [1, 45], [8, 5], [3, 40], [12, 30], [5, 55], [10, 10], [7, 25]];
const setka = (nazv, pod, a, chto) => (o) => () => [...zagolovok(o ? `${nazv}: ответы` : nazv, o ? '' : pod), ...a.flatMap(([h, m], i) => {
  const x = 12 + (i % 3) * 62; const y = 31 + Math.floor(i / 3) * 63; const v = vremya(h, m); const X = x + 31;
  return [pole(x, y, 62, 63, '#fff', 0.3), levo(`${i + 1}`, x + 3, y + 7, 4.6, { zhirno: true, c: '#777' }), ...chasy(h, m, X, y + 27, 22.5, { cvet: false, strelki: chto === 'slova' || o }), ...(chto === 'slova' ? (o ? [vpis(`It's ${v.starym}.`, X, y + 58, 5, 57, { c: OTV })] : [levo("It's", x + 3, y + 59, 5, { zhirno: true }), liniya(x + 13, y + 60, x + 59, y + 60, 0.25, '#777')]) : [vpis(`It's ${v.starym}.`, X, y + 58, 5, 57)])];
})];
const kartochki = () => { const a = CHAS2; const p = [...a.map((q) => ['chasy', q]), ...[3, 7, 0, 10, 5, 1, 9, 11, 2, 8, 4, 6].map((i) => ['slova', a[i]])]; return [...zagolovok('Лото: часы и фразы', 'Разрежь и подбери к каждым часам фразу'), ...p.flatMap(([k, [h, m]], i) => { const x = 12 + (i % 4) * 46.5; const y = 30 + Math.floor(i / 4) * 42; const X = x + 23.25; const v = vremya(h, m); return [pole(x, y, 46.5, 42, k === 'chasy' ? '#fff' : i % 2 ? '#e2eefc' : '#fff3c9', 0.3), ...(k === 'chasy' ? chasy(h, m, X, y + 21, 18.2, { cvet: false }) : [T("It's", X, y + 15, 5.4), ...(v.starym.includes(' to ') || v.starym.includes(' past ') ? [vpis(v.starym.replace(/ (past|to) .*/, ' $1'), X, y + 25, 6, 42), vpis(`${v.starym.replace(/.* (past|to) /, '')}.`, X, y + 34, 6, 42)] : [vpis(`${v.starym}.`, X, y + 26, 6, 42)])])]; })]; };
const chS = setka('Который час? Запиши словами', "Напиши время по-английски: It's …", CHAS1, 'slova'); const chR = setka('Нарисуй стрелки', 'Прочитай фразу и нарисуй часовую и минутную стрелки', CHAS2, 'strelki');

const NA = 37; const listov = Math.ceil(SLOVAR.length / NA);
const slovar = Array.from({ length: listov }, (_, n) => () => [...zagolovok('Фразовые глаголы: словарик', `Глагол, перевод и пример · лист ${n + 1} из ${listov}`), ...tablica(12, 30, [36, 50, 100], 6.7, [['глагол', 'перевод', 'пример'], ...SLOVAR.slice(n * NA, n * NA + NA).map((q) => [q.v, q.ru, q.en])], { size: 4.2, levyy: [0, 1, 2], shapka: 8, cveta: (i, j) => (j ? null : OTV) }).chasti]);
const DLYA = ['get up', 'wake up', 'sit down', 'stand up', 'come in', 'come back', 'go out', 'go on', 'look for', 'look after', 'look at', 'put on', 'take off', 'turn on', 'turn off', 'give back', 'give up', 'pick up', 'write down', 'find out', 'run away', 'clean up', 'grow up', 'fall down'];
const karty = () => { const a = [...new Map([...SLOVAR].reverse().map((q) => [q.v, q])).values()].reverse(); const b = [...DLYA.map((v) => a.find((q) => q.v === v)).filter(Boolean), ...a.filter((q) => !DLYA.includes(q.v))].slice(0, 24); return [...zagolovok('Карточки: фразовые глаголы', 'Разрежь, загни перевод назад и проверь себя'), ...b.flatMap((q, i) => { const x = 12 + (i % 3) * 62; const y = 30 + Math.floor(i / 3) * 32; return [pole(x, y, 62, 32, i % 2 ? '#e2eefc' : '#fff3c9', 0.3), vpis(q.v, x + 31, y + 13.5, 8, 56), { ...liniya(x + 4, y + 18.5, x + 58, y + 18.5, 0.2, '#999') }, vpis(q.ru, x + 31, y + 26.5, 5, 56, { c: OTV })]; })]; };

const L = (tip, t, alt, f) => ({ tip, t, alt, f });
export const DOP = {
  ...DOP2, ...DOP3, ...DOP4,
  'vremya-na-angliyskom': [
    L('chasy', 'часы-подсказка', 'циферблат с past и to, таблица примеров', listy(podskazka(false))),
    L('chasy-chb', 'часы-подсказка чёрно-белая', 'циферблат с past и to без цвета', listy(podskazka(true))),
    L('zapishi', 'запиши время по часам', 'двенадцать циферблатов и ответы', listy(chS(false), chS(true))),
    L('strelki', 'нарисуй стрелки', 'двенадцать фраз, пустые циферблаты и ответы', listy(chR(false), chR(true))),
    L('loto', 'лото с часами', 'двенадцать циферблатов и двенадцать фраз для вырезания', listy(kartochki)),
  ],
  'frazovye-glagoly': [
    L('slovar', 'словарик с переводом', `${SLOVAR.length} глаголов с переводом и примерами`, listy(...slovar)),
    L('kartochki', 'карточки с переводом', '24 карточки: глагол и перевод', listy(karty)),
  ],
};
