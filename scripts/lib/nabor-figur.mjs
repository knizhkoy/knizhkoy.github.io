// Один герой — много листов: крупно, по нескольку, гирлянда, из четырёх листов, на ёлку. Общее для козы, Деда Мороза и следующих героев.
// Карточка — [раздел, имя файла, листы(), картинка(), подпись, описание].
import { P, sheet, text } from './listy.mjs';
import { izChetyryoh, kartinka, krupno, listikom, vpisat } from './kontury.mjs';
import { na4 } from './ukrasheniya.mjs';
import { naklejka, naoborot, sUshkom } from './risovannye.mjs';

export const [K, C, B] = ['kontur', 'cvet', 'chb'];
const HVOST = { [K]: ['-kontur', ', контур', ': контур'], [C]: ['', '', ''], [B]: ['-raskraska', ', раскраска', ', раскраска'] };

/** Одна большая и две поменьше; высокому герою отдаём весь лист. */
export const bolshaya = (fig, m) => (fig.h > fig.w * 1.2 ? krupno(fig, m) : sheet(P, vpisat(fig, 11, 9, 188, 176, m, 0.9) + [11, 107].map((x) => vpisat(fig, x, 193, 92, 87, m, 0.7)).join('')));
/** Лист и его уменьшенная картинка: ...list(setka, figury, 2, 3, K). */
export const list = (sdelat, ...a) => [() => [sdelat(...a)], () => listikom(sdelat(...a))];
/** Цветной лист и раскраска; без своей картинки на карточке стоит сам лист. */
export const para = (razdel, id, sdelat, name, alt, kart) => [C, B].map((m) => { const listy = () => { const l = sdelat(m); return Array.isArray(l) ? l : [l]; }; return [m === C ? razdel : 'raskraska', `${id}${HVOST[m][0]}`, listy, () => (kart ? kart(m) : listikom(listy()[0])), `${name}${HVOST[m][1]}`, `${alt}${HVOST[m][2]}`]; });
/** Контур, цвет и раскраска каждого героя: { id, name, kogo, fig, bezKontura }. */
export const kontury = (geroi) => geroi.filter((q) => !q.bezKontura).map(({ id, name, kogo, fig }) => ['kontury', `${id}-kontur`, () => [bolshaya(fig, K)], () => kartinka(fig, K), name, `Шаблон ${kogo} для вырезания: контур`]);
export const cvetnye = (geroi) => geroi.flatMap(({ id, name, kogo, fig }) => [C, B].map((m) => [m === C ? 'cvetnye' : 'raskraska', `${id}${HVOST[m][0]}`, () => [bolshaya(fig, m)], () => kartinka(fig, m), `${name}${HVOST[m][1]}`, `Шаблон ${kogo} для вырезания: ${m === C ? 'цветной' : 'раскраска'}`]));
/** Из четырёх листов; bok — листы лёжа, для широких героев. */
export const bolshoj = (id, fig, m, slova, alt, bok) => ['bolshie', `${id}${HVOST[m][0]}`, () => izChetyryoh(fig, m, 1.4, bok), () => na4(fig, m, bok), `${slova}${HVOST[m][1]}, 4 листа`, `${alt} из четырёх листов А4${HVOST[m][2]}`];
export const girlyanda = (figury, m) => sheet(P, figury.map((fig, i) => sUshkom(fig, 10 + (i % 2) * 98, 9 + Math.floor(i / 2) * 92, 92, 88, m)).join(''));
/** Три игрушки на ёлку: лицо и оборот, ушко для нитки. */
export const naYolku = (figury, m) => sheet(P, figury.map((fig, r) => sUshkom(fig, 11, 9 + r * 91, 90, 86, m) + sUshkom(naoborot(fig), 109, 9 + r * 91, 90, 86, m)).join('') + text('Вырежьте обе половинки и склейте. Проколите дырочку в ушке и проденьте нитку.', 12, 286, 4.1, 'l'));
/** Еловая ветка от x1 до x2. */
export const vetka = (x1, x2, y, m, k = 1) => { const n = Math.round((x2 - x1) / (3.6 * k)); const yy = (x) => y - 5 * k * Math.sin(((x - x1) / (x2 - x1)) * Math.PI); const f = (v) => Number(v.toFixed(2)); return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${f(y - 10 * k)} ${x2} ${y}" fill="none" stroke="${m === C ? '#8a5a3a' : '#222'}" stroke-width="${2.4 * k}"/>` + Array.from({ length: n }, (_, i) => { const x = x1 + ((i + 0.5) * (x2 - x1)) / n; return `<path d="M${f(x)} ${f(yy(x))}l${(i % 2 ? 4 : -2) * k} ${(i % 2 ? 7 : -7) * k}" stroke="${m === C ? (i % 3 ? '#3f9d6b' : '#57b384') : '#222'}" stroke-width="${(m === C ? 1.7 : 0.8) * k}" stroke-linecap="round"/>`; }).join(''); };
/** Игрушка на нитке: x — где нитка, y0 — откуда, y — верх героя, h — его рост. */
export const visit = (fig, x, y0, y, h, m) => { const k = h / fig.h; return `<path d="M${x} ${y0}V${Number((y + (fig.verh - fig.y) * k).toFixed(2))}" stroke="${m === C ? '#c9a24a' : '#222'}" stroke-width=".7"/>${naklejka(fig, x + (fig.x + fig.w / 2 - fig.cx) * k, y + h, h, m, 1.2)}`; };
/** Картинка карточки «на ёлку»: три игрушки под веткой, [x, y, рост] у каждой. */
export const podVetkoj = (figury, mesta, m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>${figury.map((fig, i) => visit(fig, mesta[i][0], 8, mesta[i][1], mesta[i][2], m)).join('')}${vetka(-4, 104, 11, m)}`;
/** Карточки по разделам и работы для run(). */
export const sobrat = (spisok, only, card, pisat) => { const cards = {}; const jobs = []; for (const [razdel, id, listy, kart, label, alt] of spisok) { (cards[razdel] ??= []).push(card(id, label, alt)); if (!only || id.includes(only)) jobs.push((pg) => pisat(pg, id, alt, listy, kart)); } return { cards, jobs }; };
