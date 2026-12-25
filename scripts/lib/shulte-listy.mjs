// Листы страницы «Таблицы Шульте»: готовые наборы, дневник тренировок, график, пустые сетки и большие картинки.
import { vSvg } from '../../site/js/engine/list.js';
import { tablica } from '../../site/js/engine/shulte.js';
import { listShulte, setka } from '../../site/js/engine/shulte-list.js';
import { P, rule, sheet, text } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, listok, stol } from './stol.mjs';

const risunok = (list) => tekst(vSvg(list));
const list = (chasti) => sheet(P, risunok(chasti), false);
/** Набор листов: listov листов по na таблиц, все разные. */
const nabor = (vid, n, na, listov, zerno, opcii) => () => Array.from({ length: listov }, (_, i) => list(listShulte(Array.from({ length: na }, (_, j) => tablica(vid, n, zerno + (i * na + j) * 101)), opcii, i * na)));

/* ---------- Дневник, график, пустые сетки ---------- */
const SER = '#8a8a8a';
const setkaTabl = (x, y, shiriny, h, strok) => {
  const w = shiriny.reduce((a, b) => a + b, 0);
  let kx = x;
  return `<path d="M${x} ${y}h${w}v${h * strok}h${-w}Z${Array.from({ length: strok - 1 }, (_, i) => `M${x} ${y + (i + 1) * h}h${w}`).join('')}${shiriny.slice(0, -1).map((s) => { kx += s; return `M${kx} ${y}v${h * strok}`; }).join('')}" fill="none" stroke="${SER}" stroke-width=".35"/>`;
};
function dnevnik() {
  const [x, y, h] = [12, 44, 9.5];
  const kol = [26, 16, 16, 16, 16, 16, 20, 20, 20, 20];
  let cx = x;
  const shapka = ['Дата', 'Т1', 'Т2', 'Т3', 'Т4', 'Т5', 'Ошибок', 'ЭР', 'ВР', 'ПУ'].map((t, i) => { const c = cx + kol[i] / 2; cx += kol[i]; return text(t, c, y + 6.4, 4.4); }).join('');
  return sheet(P, `${text('Таблицы Шульте: дневник тренировок', 105, 20, 8.5)}${text('Имя', 12, 34, 4.6, 's l')}${rule(23, 110, 34.6)}${text('Возраст', 118, 34, 4.6, 's l')}${rule(136, 198, 34.6)}
<rect x="${x}" y="${y}" width="186" height="${h}" fill="#fff3c9"/>${setkaTabl(x, y, kol, h, 16)}${shapka}
${text('Т1, Т2, Т3, Т4, Т5: сколько секунд ушло на каждую из пяти разных таблиц 5 × 5.', 12, 208, 4.4, 'l')}
${text('ЭР = (Т1 + Т2 + Т3 + Т4 + Т5) : 5', 12, 221, 5.4, 'b l')}${text('среднее время', 118, 221, 4.8, 'l')}
${text('ВР = Т1 : ЭР', 12, 231, 5.4, 'b l')}${text('меньше 1: включились в работу сразу', 118, 231, 4.8, 'l')}
${text('ПУ = Т4 : ЭР', 12, 241, 5.4, 'b l')}${text('меньше 1: внимание не устало', 118, 241, 4.8, 'l')}
${text('Пример: 50, 46, 44, 45, 45 секунд. ЭР = 230 : 5 = 46. ВР = 50 : 46 = 1,09. ПУ = 45 : 46 = 0,98.', 12, 254, 4.4, 'l')}
${text('Сравнивайте себя с собой: сегодняшнее время с тем, что было неделю назад.', 12, 263, 4.4, 'l')}`);
}
function grafik() {
  const [x, y, w, h] = [24, 40, 172, 200];
  const [dx, dy] = [w / 31, h / 20];
  const setk = `<path d="${Array.from({ length: 32 }, (_, i) => `M${(x + i * dx).toFixed(2)} ${y}v${h}`).join('')}${Array.from({ length: 21 }, (_, i) => `M${x} ${y + i * dy}h${w}`).join('')}" fill="none" stroke="#c9cdd4" stroke-width=".25"/><path d="${Array.from({ length: 11 }, (_, i) => `M${x} ${y + i * 2 * dy}h${w}`).join('')}" fill="none" stroke="#9aa1ab" stroke-width=".35"/><path d="M${x} ${y}v${h}h${w}" fill="none" stroke="#222" stroke-width=".7"/>`;
  const sek = Array.from({ length: 11 }, (_, i) => text(String(100 - i * 10), x - 7, y + i * 2 * dy + 1.6, 4.4)).join('');
  const dni = Array.from({ length: 31 }, (_, i) => text(String(i + 1), (x + (i + 0.5) * dx).toFixed(2), y + h + 5, 3.4)).join('');
  return sheet(P, `${text('Моё время: график на месяц', 105, 20, 8.5)}${text('Ставьте точку: снизу день, слева лучшее время за день в секундах. Потом соедините точки.', 105, 29, 4.4, 's')}${setk}${sek}${dni}${text('секунды', x - 12, y - 4, 4, 's l')}${text('дни', x + w - 6, y + h + 12, 4, 's l')}
${text('Таблица', 24, 266, 4.8, 'l')}${rule(43, 100, 266.6)}${text('Рекорд', 110, 266, 4.8, 'l')}${rule(127, 196, 266.6)}`);
}
const pustye = () => [[5, 'от 1 до 25'], [4, 'от 1 до 16'], [3, 'от 1 до 9']].map(([n, chto]) => sheet(P, `${text(`Своя таблица Шульте ${n} × ${n}`, 105, 19, 9)}${text(`Впишите числа ${chto} вразброс и поменяйтесь листами`, 105, 27, 4.8, 's')}${[0, 1, 2, 3].map((i) => { const [x, y] = [12 + (i % 2) * 96, 40 + Math.floor(i / 2) * 118]; return risunok(setka({ n, kl: [], zerno: 1 }, [x, y, 90], { pusto: true })) + text('Время', x, y + 98, 4, 's l') + rule(x + 13, x + 42, y + 98.6) + text('Ошибок', x + 45, y + 98, 4, 's l') + rule(x + 60.5, x + 90, y + 98.6); }).join('')}`));

/* ---------- Что есть на странице ---------- */
const ryad = (s) => s.replace(/(\d) × (\d)/g, '$1\u00a0×\u00a0$2');
export const LISTY = [
  { id: 'shulte-3x3', r: 'deti', n: 'Таблицы 3 × 3', alt: 'четыре цветные таблицы с числами от 1 до 9', t: '3 × 3, от 1 до 9: 8 таблиц на 2 листах', listy: nabor('chisla', 3, 4, 2, 303, { cvet: true }) },
  { id: 'shulte-3x3-krupno', r: 'deti', n: 'Таблицы 3 × 3 крупно', alt: 'одна большая таблица с числами от 1 до 9', t: '3 × 3 крупно: 3 листа, место для пяти попыток', listy: nabor('chisla', 3, 1, 3, 3303, { cvet: true }) },
  { id: 'shulte-4x4', r: 'deti', n: 'Таблицы 4 × 4', alt: 'четыре таблицы с числами от 1 до 16', t: '4 × 4, от 1 до 16: 8 таблиц на 2 листах', listy: nabor('chisla', 4, 4, 2, 404) },
  { id: 'shulte-cvetnaya', r: 'deti', n: 'Цветные таблицы 5 × 5', alt: 'две таблицы с разноцветными клетками', t: '5 × 5 с цветными клетками: 4 таблицы на 2 листах', listy: nabor('chisla', 5, 2, 2, 5505, { cvet: true }) },
  { id: 'shulte-5x5', r: 'klassika', n: 'Таблицы 5 × 5', alt: 'четыре таблицы с числами от 1 до 25', t: '5 × 5, от 1 до 25: 12 разных таблиц на 3 листах', listy: nabor('chisla', 5, 4, 3, 505) },
  { id: 'shulte-seriya', r: 'klassika', n: 'Серия из пяти таблиц 5 × 5', alt: 'одна большая таблица и место для записи пяти попыток', t: 'Серия для подсчёта: 5 крупных таблиц и дневник, 6 листов', listy: () => [...nabor('chisla', 5, 1, 5, 7575)(), dnevnik()] },
  { id: 'shulte-s-centrom', r: 'klassika', n: 'Таблицы 5 × 5 с отмеченной серединой', alt: 'две таблицы, средняя клетка жёлтая', t: '5 × 5 с жёлтой клеткой в середине: 4 таблицы на 2 листах', listy: nabor('chisla', 5, 2, 2, 5151, { centr: true }) },
  { id: 'shulte-6x6', r: 'slozhnye', n: 'Таблицы 6 × 6', alt: 'две таблицы с числами от 1 до 36', t: '6 × 6, от 1 до 36: 4 таблицы на 2 листах', listy: nabor('chisla', 6, 2, 2, 606) },
  { id: 'shulte-7x7', r: 'slozhnye', n: 'Таблицы 7 × 7', alt: 'две таблицы с числами от 1 до 49', t: '7 × 7, от 1 до 49: 4 таблицы на 2 листах', listy: nabor('chisla', 7, 2, 2, 707) },
  { id: 'shulte-krasno-chernaya', r: 'slozhnye', n: 'Красно-чёрная таблица Горбова', alt: 'таблица 7 × 7 с чёрными и красными числами', t: 'Красно-чёрная 7 × 7: 3 разных листа', listy: nabor('gorbov', 7, 1, 3, 777) },
  { id: 'shulte-raznye', r: 'slozhnye', n: 'Таблицы 5 × 5 с цифрами разного размера', alt: 'числа большие и маленькие, разного цвета, сдвинуты в клетках', t: 'Цифры разного размера и цвета: 4 таблицы на 2 листах', listy: nabor('chisla', 5, 2, 2, 5858, { raznye: true }) },
  { id: 'shulte-bukvy-4x4', r: 'bukvy', n: 'Таблицы с буквами 4 × 4', alt: 'четыре таблицы с буквами от А до О', t: 'Буквы от А до О, 4 × 4: 8 таблиц на 2 листах', listy: nabor('rus', 4, 4, 2, 4144) },
  { id: 'shulte-bukvy', r: 'bukvy', n: 'Таблицы с буквами 5 × 5', alt: 'четыре таблицы с буквами от А до Ч', t: 'Буквы от А до Ч, 5 × 5: 8 таблиц на 2 листах', listy: nabor('rus', 5, 4, 2, 5155) },
  { id: 'shulte-english', r: 'bukvy', n: 'Таблицы с английскими буквами', alt: 'четыре таблицы с буквами от A до Y', t: 'Английские буквы от A до Y: 8 таблиц на 2 листах', listy: nabor('lat', 5, 4, 2, 2655) },
  { id: 'shulte-dnevnik', r: 'blanki', n: 'Дневник тренировок', alt: 'таблица для записи времени и формулы ЭР, ВР, ПУ', t: 'Дневник: время, ошибки и формулы, 15 занятий', listy: () => [dnevnik()] },
  { id: 'shulte-grafik', r: 'blanki', n: 'График на месяц', alt: 'клетчатое поле, снизу дни, слева секунды', t: 'График: как меняется время за месяц', listy: () => [grafik()] },
  { id: 'shulte-pustye', r: 'blanki', n: 'Пустые таблицы', alt: 'четыре пустые сетки, чтобы вписать числа', t: 'Пустые сетки 5 × 5, 4 × 4 и 3 × 3: 3 листа', listy: pustye },
].map((q) => ({ ...q, n: ryad(q.n), t: ryad(q.t) }));

/* ---------- Большие картинки ---------- */
const naStole = (x, y, w, ug, chasti) => listok(x, y, w, (w * 297) / 210, ug, `<g transform="translate(${-w / 2} ${(-w * 297) / 420}) scale(${w / 210})">${risunok(chasti)}</g>`);
/** Секундомер: круг, кнопка, стрелка. */
const sekundomer = (x, y, m) => `<g transform="translate(${x} ${y}) scale(${m})"><ellipse cx="3" cy="5" rx="42" ry="42" fill="#5b4a33" opacity=".22"/><rect x="-6" y="-56" width="12" height="14" rx="2" fill="#5d6673"/><rect x="-10" y="-60" width="20" height="8" rx="3" fill="#d81e45"/><path d="M28 -38L36 -46" stroke="#5d6673" stroke-width="7" stroke-linecap="round"/><circle r="42" fill="#5d6673"/><circle r="35" fill="#fff"/><path d="${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; const r = i % 3 ? 30 : 27; return `M${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}L${(Math.sin(a) * 33).toFixed(1)} ${(-Math.cos(a) * 33).toFixed(1)}`; }).join('')}" stroke="#222" stroke-width="2"/><path d="M0 0L-19 -14" stroke="#d81e45" stroke-width="3" stroke-linecap="round"/><circle r="4" fill="#222"/></g>`;
export const svgGlavnaya = () => stol(`${naStole(430, 196, 190, 6, listShulte([tablica('gorbov', 7, 777)]))}${naStole(108, 200, 178, -7, listShulte([tablica('chisla', 3, 3303)], { cvet: true }))}${naStole(272, 186, 214, 1, listShulte([tablica('chisla', 5, 7575)]))}${sekundomer(474, 62, 0.95)}${karandash(24, 322, -18, '#2462bd')}`);
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/>${risunok(setka(tablica('chisla', 5, 7676), [11, 11, 98], { centr: true }))}</svg>`;
