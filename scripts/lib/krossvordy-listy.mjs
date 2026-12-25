// Готовые кроссворды списком, рисунки «Как составить кроссворд в тетради» и большие картинки двух страниц.
import { bukvy, kletki, sKlyuchom, sostavit } from '../../site/js/engine/krossvord.js';
import { H, listy, setkoy, W } from '../../site/js/engine/krossvord-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { TEMY, V_KARTINKAH } from './krossvordy-slova.mjs';
import { R, svgLista, tekst } from './rebusy-listy.mjs';
import { karandash, listok, stol } from './stol.mjs';

/** Все кроссворды: { id, tema, komu, razdel, kartinki, k — раскладка }. */
export const VSE = [...TEMY, ...V_KARTINKAH].map((t) => {
  const k = sostavit(t.slova.map(([slovo, vopros]) => ({ slovo, vopros })));
  if (k.ne.length) throw new Error(`${t.id}: не встали ${k.ne}`);
  return { ...t, k };
});
export const nazvanie = (t) => `Кроссворд «${t.tema}»`;
export const zadanie = (t) => { const l = listy(t.k, { nazvanie: nazvanie(t), R: t.kartinki ? R : null }); if (l.length !== 1) throw new Error(`${t.id}: листов ${l.length}`); return l[0]; };

const [TUSH, KRASN] = ['#222222', '#e0254a'];
const svg = (list, [w, h], [pw, ph], fon = '#fff') => `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${w} ${h}" style="font-family:PT"><rect width="${w}" height="${h}" fill="${fon}"/>${tekst(vSvg(list))}</svg>`;
const lin = (d, stroke, lw) => ({ d, m: [0, 0, 1], stroke, lw });

/* ---------- Шаги: кроссворд в тетради, поле 128 × 96, клетка 8 ---------- */
const VOPROSY = { снеговик: 'Его лепят из трёх комов', метель: 'Снег с сильным ветром', коньки: 'В них катаются по льду', мороз: 'Он щиплет щёки и нос', санки: 'На них съезжают с горки', лёд: 'Замёрзшая вода' };
const SLOVA = Object.entries(VOPROSY).map(([slovo, vopros]) => ({ slovo, vopros }));
/** Раскладка, которая встаёт в тетрадный листок. */
const Z = Array.from({ length: 40 }, (_, i) => sostavit(SLOVA, i)).filter((k) => !k.ne.length && k.w <= 14 && k.h <= 10).sort((a, b) => a.w * a.h - b.w * b.h)[0];
/** Слова в том порядке, в каком их кладут: каждое следующее задевает уже положенные. */
const PORYADOK = [Z.slova.reduce((a, b) => (b.slovo.length > a.slovo.length ? b : a))];
while (PORYADOK.length < Z.slova.length) { const est = kletki({ slova: PORYADOK }); PORYADOK.push(Z.slova.find((s) => !PORYADOK.includes(s) && [...kletki({ slova: [s] }).keys()].some((a) => est.has(a)))); }
const KLETKA = 8;
const kletochki = [lin(Array.from({ length: 15 }, (_, i) => `M${4 + i * 8} 0V96`).join('') + Array.from({ length: 12 }, (_, i) => `M0 ${4 + i * 8}H128`).join(''), '#cfe0ee', 0.35)];
const kv = (x, y, fill) => ({ d: `M${x} ${y}h${KLETKA}v${KLETKA}h-${KLETKA}Z`, m: [0, 0, 1], fill, stroke: TUSH, lw: 0.55 });
/** Слова буквами в клетках; obshchie — подсветить пересечения. */
function bukvami(slova, [x0, y0], { obshchie = false } = {}) {
  const skolko = new Map();
  for (const s of slova) for (const a of kletki({ slova: [s] }).keys()) skolko.set(a, (skolko.get(a) ?? 0) + 1);
  return [...kletki({ slova })].flatMap(([a, c]) => { const [i, j] = a.split(',').map(Number); const [x, y] = [x0 + i * KLETKA, y0 + j * KLETKA]; return [kv(x, y, obshchie && skolko.get(a) > 1 ? '#ffe27a' : '#ffffff'), { t: c, x: x + 4, y: y + 6.1, size: 6, c: TUSH }]; });
}
const NACHALO = [4 + Math.floor((15 - Z.w) / 2) * 8, 4 + Math.floor((11 - Z.h) / 2) * 8];
const primer = (x, y, sdvig) => ['САНКИ', 'МОРОЗ'].flatMap((s, j) => [...s].flatMap((c, i) => [kv(x + i * 8, y + j * 8 * sdvig, '#ffffff'), { t: c, x: x + i * 8 + 4, y: y + j * 8 * sdvig + 6.1, size: 6, c: TUSH }]));
export const SHAGI = [
  { id: 'slova', n: 'Выпишите слова', t: 'Десять-пятнадцать слов по теме: существительные в единственном числе, от трёх до двенадцати букв. Самые длинные поставьте первыми.',
    list: [...[...SLOVA].sort((a, b) => b.slovo.length - a.slovo.length).flatMap(({ slovo }, i) => [{ t: slovo, x: 20, y: 17 + i * 14, size: 9, c: TUSH, sleva: true }, { t: `${bukvy(slovo).length} ${bukvy(slovo).length > 4 ? 'букв' : 'буквы'}`, x: 84, y: 17 + i * 14, size: 6, c: '#8d8a80', sleva: true }]), lin(Array.from({ length: 6 }, (_, i) => `M12 ${20 + i * 14}H116`).join(''), '#cfe0ee', 0.4)] },
  { id: 'pervoe', n: 'Начните с длинного', t: 'Самое длинное слово впишите в середину листа в клетку, по букве в клетке.', list: [...kletochki, ...bukvami(PORYADOK.slice(0, 1), NACHALO)] },
  { id: 'peresecheniya', n: 'Ищите общие буквы', t: 'Следующее слово ставьте поперёк через букву, которая есть в обоих. Пишите карандашом: слова придётся двигать.', list: [...kletochki, ...bukvami(PORYADOK.slice(0, 3), NACHALO, { obshchie: true })] },
  { id: 'sosedi', n: 'Не ставьте слова вплотную', t: 'Между соседними словами нужна пустая клетка. Иначе по вертикали прочитается набор букв.',
    list: [...kletochki, ...primer(12, 28, 1), lin('M24 62L40 78M40 62L24 78', KRASN, 3), ...primer(76, 20, 2), lin('M88 70L94 77L106 60', '#2e9e4f', 3)] },
  { id: 'nomera', n: 'Обведите и пронумеруйте', t: 'Перечертите сетку на чистый лист без букв. Номера ставьте по порядку: слева направо, строка за строкой.', list: [...kletochki, ...setkoy(Z, [NACHALO[0], NACHALO[1], Z.w * 8, Z.h * 8], { bolshe: 8 }).list] },
  { id: 'voprosy', n: 'Напишите вопросы', t: 'Отдельно по горизонтали и по вертикали. Ответы уберите на другой лист или на обратную сторону.',
    list: [false, true].flatMap((v) => [{ zag: v ? 'По вертикали' : 'По горизонтали' }, ...Z.slova.filter((s) => s.vniz === v)]).flatMap((s, i) => (s.zag ? [{ t: s.zag, x: 10, y: 13 + i * 10.6, size: 6.6, c: TUSH, sleva: true, zhirno: true }] : [{ t: `${s.n}.\u00a0 ${s.vopros}`, x: 10, y: 13 + i * 10.6, size: 6.6, c: TUSH, sleva: true }])) },
];
export const svgShaga = ({ list }) => svg(list, [128, 96], [640, 480]);

/* ---------- Большие картинки ---------- */
const naStole = (id, x, y, w, ug) => { const h = (w * 297) / 210; return listok(x, y, w, h, ug, `<g transform="translate(${-w / 2} ${-h / 2})">${svgLista(zadanie(VSE.find((t) => t.id === id)), w, h)}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#8a7a5c" stroke-width=".5"/>`); };
export const svgGlavnaya = () => stol(naStole('drevniy-egipet', 100, 174, 192, -5) + naStole('novyy-god', 440, 176, 192, 5) + naStole('kartinki-lesnye-zhiteli', 270, 170, 206, 0) + karandash(14, 340, -5, '#e0354a') + karandash(404, 342, -4, '#4a86c8'));
export function svgSostavitelya() {
  const stroka = ({ slovo, vopros }, i) => `<text x="-92" y="${-88 + i * 32}" style="text-anchor:start;font-size:15px;font-weight:700;fill:#222">${slovo}</text><text x="-92" y="${-75 + i * 32}" style="text-anchor:start;font-size:11px;font-weight:400;fill:#5f5c52">${vopros}</text><path d="M-92 ${-69 + i * 32}H92" stroke="#cfe0ee"/>`;
  const list = listy(Z, { nazvanie: 'Кроссворд «Зима»' })[0];
  const [w, h] = [226, (226 * H) / W];
  return stol(listok(124, 176, 216, 270, -3, `<text x="0" y="-110" style="font-size:16px;font-weight:700;fill:#c2185b">Слова и вопросы</text>${SLOVA.map(stroka).join('')}`)
    + listok(400, 178, w, h, 3, `<g transform="translate(${-w / 2} ${-h / 2})">${svgLista(list, w, h)}</g>`)
    + '<path d="M240 176H272M262 166L273 176L262 186" fill="none" stroke="#c2185b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' + karandash(60, 338, -4, '#6bb36b'));
}
const KARTA = ['кроссворд', 'слово', 'вопрос', 'буква', 'ответ', 'сетка'].map((slovo) => ({ slovo, vopros: '' }));
/** Квадратная карточка: сетка крупно, с буквами или пустая. */
export function svgKarty(fon, otvety) {
  const k = Array.from({ length: 60 }, (_, i) => sostavit(KARTA, i)).filter((q) => !q.ne.length).sort((a, b) => Math.max(a.w, a.h) - Math.max(b.w, b.h))[0];
  const kl = 90 / Math.max(k.w, k.h);
  return svg(setkoy(k, [5, (100 - kl * k.h) / 2, 90, 90], { bolshe: kl, otvety }).list, [100, 100], [480, 480], fon);
}
/** Кроссворд с ключевым словом, 1200 × 700. */
export function svgKlyucha() {
  const t = TEMY.find((q) => q.id === 'rossiya');
  const k = sKlyuchom('родина', t.slova.map(([slovo, vopros]) => ({ slovo, vopros })), 1);
  const kl = Math.min(110 / k.w, 60 / k.h);
  return svg(setkoy(k, [5, (70 - kl * k.h) / 2, 110, 60], { bolshe: kl, otvety: true }).list, [120, 70], [1200, 700]);
}
