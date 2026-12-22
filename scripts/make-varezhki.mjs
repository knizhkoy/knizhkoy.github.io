// Шаблон варежки: контуры, цветные пары, раскраски, «укрась», «найди пару», «дорисуй узор», открытки, гирлянда, трафарет.
// node scripts/make-varezhki.mjs [часть имени | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f, figura, girlyanda, gladko, izChetyryoh, kartinka, krug, krupno, oblako, put, razmery, setka, skruglit, trafaret, vpisat } from './lib/kontury.mjs';
import { cv, klip, KRAS, lico, na4, ORAN, ROZ, serdce, SIN, snezhok, tenPod, ZHEL, zvyozdochka } from './lib/ukrasheniya.mjs';
import { at, det, lin, sgib } from './lib/podelki.mjs';
import { naoborot, risovannaya } from './lib/risovannye.mjs';
import { B, C, K, list, para, sobrat } from './lib/nabor-figur.mjs';

const DIR = 'site/shablony/shablon-varezhki/';

/* ---------- Сама варежка, поле 100 × 120 ---------- */
const LADON = put(gladko([[25, 96], [24, 74], [19, 66], [9, 57], [4, 47], [8, 38], [17, 38], [24, 46], [28, 49], [27, 33], [33, 15], [46, 6], [62, 6], [75, 16], [81, 35], [81, 60], [77, 96]], 9));
const MANZHET = put(skruglit([[17, 90], [85, 90], [87, 118], [15, 118]], 6));
const MEH = put(oblako(39, 16, 14, 51, 104));
const rezinka = (m, lw) => klip(MANZHET, lin(Array.from({ length: 11 }, (_, i) => `M${20 + i * 6.2} 88V120`).join(''), lw));
const vLadoni = (inner) => klip(LADON, inner);
const zigzag = (y, h, n, c, m, lw) => { const p = Array.from({ length: n * 2 + 1 }, (_, i) => [(i * 100) / (n * 2), i % 2 ? y : y + h]); return det(`M${p.map(([a, b]) => `${f(a)} ${f(b)}`).join('L')}L100 ${f(y + h * 2)}${p.slice().reverse().map(([a, b]) => `L${f(a)} ${f(b + h * 0.62)}`).join('')}Z`, c, m, lw); };
const romby = (y, r, c, m, lw) => Array.from({ length: 7 }, (_, i) => { const x = 5 + i * 15; return det(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, c, m, lw); }).join('');
const lenta = (y, h, c, m, lw) => det(`M-4 ${y}H104V${y + h}H-4Z`, c, m, lw);
const elochka = (x, y, k, m, lw) => at(x, y, det('M-2.500 -2H2.500V6H-2.500Z', '#9b6a42', m, lw) + [[-34, 9], [-25, 12.500], [-15, 16]].map(([a, w]) => det(`M0 ${a}L${w} ${a + 15}H${-w}Z`, '#4bab78', m, lw)).join('') + zvyozdochka(0, -35, 5, ZHEL, m, lw), 0, k);
const snegovichok = (x, y, m, lw) => det(krug(x, y + 14, 13), '#fff', m, lw) + det(krug(x, y - 5, 9.500), '#fff', m, lw) + lico(x, y - 6, 3.2, m, lw * 0.7) + det(`M${x} ${y - 3}L${x + 9} ${y - 1}L${x} ${y}Z`, ORAN, m, lw * 0.8) + det(`M${x - 8} ${y - 12}H${x + 8}V${y - 14.500}H${x + 5.500}V${y - 24}H${x - 5.500}V${y - 14.500}H${x - 8}Z`, SIN, m, lw) + [10, 17].map((d) => `<circle cx="${x}" cy="${y + d}" r="1.300" fill="#222"/>`).join('');
const [KOZA, SNEGIR] = [risovannaya('kozy', 'golova'), risovannaya('dedmoroz', 'snegir')];
/** имя, подпись, «с чем», цвет ладошки, цвет манжета, мех ли, рисунок */
const UZORY = [
  ['snezhinki', 'Со снежинками', 'со снежинками', '#4a90d9', '#ffffff', true, (m, lw) => snezhok(54, 54, 19, '#fff', m, lw) + [[42, 22, 6], [66, 24, 5], [36, 82, 5], [70, 82, 6]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, lw)).join('')],
  ['uzor', 'С зимним узором', 'с зимним узором', '#d8434c', '#fff4dc', false, (m, lw) => lenta(26, 11, '#fff4dc', m, lw) + zigzag(29, 5, 9, '#2f6b4f', m, lw * 0.8) + lenta(44, 24, '#fff4dc', m, lw) + romby(56, 6.500, '#d8434c', m, lw * 0.8) + [12.5, 27.5, 42.5, 57.5, 72.5].map((x) => snezhok(x, 56, 3.6, '#2f6b4f', m, lw * 0.7)).join('') + lenta(75, 9, '#fff4dc', m, lw) + zigzag(77, 4, 9, '#2f6b4f', m, lw * 0.8)],
  ['yolochka', 'С ёлочкой', 'с ёлочкой', '#f6d9a8', '#d8434c', false, (m, lw) => elochka(54, 74, 1.25, m, lw) + [[36, 24, 3], [72, 30, 3], [34, 60, 2.6], [74, 62, 3], [60, 16, 2.6]].map(([x, y, r]) => (m === C ? `<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="#fff"/>` : snezhok(x, y, r, '#fff', m, lw * 0.7))).join('')],
  ['serdechko', 'С сердечком', 'с сердечком', '#ff9dbb', '#ffffff', true, (m, lw) => serdce(54, 52, 17, KRAS, m, lw) + [[40, 22], [66, 22], [38, 82], [54, 84], [70, 82]].map(([x, y]) => serdce(x, y, 4.6, '#fff', m, lw)).join('')],
  ['snegovik', 'Со снеговиком', 'со снеговиком', '#7cc4ee', '#ffffff', true, (m, lw) => lenta(74, 26, '#fff', m, lw) + snegovichok(54, 50, m, lw) + [[36, 26, 4], [73, 28, 4]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, lw)).join('')],
  ['koza', 'С козочкой 2027', 'с козочкой, символом 2027 года', '#5cba88', '#ffffff', true, (m, lw, zerk) => vpisat(KOZA, 30, 30, 48, 42, m, lw) + [[44, 20, 4], [64, 18, 4]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, lw)).join('') + nadpis(`<text x="53" y="86" font-size="12" style="font-weight:700;fill:#fff;stroke:#222;stroke-width:${m === C ? 0.01 : 0.6}">2027</text>`, zerk)],
  ['snegir', 'Со снегирём', 'со снегирём', '#eaf3fb', '#d8434c', false, (m, lw) => lin('M22 78Q50 66 84 74', lw * 3.2) + (m === C ? '<path d="M22 78Q50 66 84 74" fill="none" stroke="#8a5a3a" stroke-width="2.600" stroke-linecap="round"/>' : '') + vpisat(SNEGIR, 30, 34, 48, 38, m, lw) + [[34, 72], [38, 75.500], [70, 74]].map(([x, y]) => det(krug(x, y + 3, 2.6), KRAS, m, lw * 0.8)).join('')],
  ['polosatye', 'Полосатые', 'в полоску', '#ffd76b', '#4a90d9', false, (m, lw) => [[14, '#ff9f3b'], [34, '#e5484d'], [54, '#9a7be0'], [74, '#4aa8e8']].map(([y, c]) => lenta(y, 10, c, m, lw)).join('')],
  ['goroshek', 'В горошек', 'в горошек', '#9a7be0', '#ffd23f', false, (m, lw) => Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 5); return det(krug(28 + (i % 5) * 13 + (r % 2 ? 6 : 0), 16 + r * 14, 3.6), '#fff', m, lw * 0.8); }).join('')],
];
/** Надпись на зеркальной варежке переворачиваем обратно, иначе её не прочесть. */
const nadpis = (inner, zerk) => (zerk ? `<g transform="translate(106 0) scale(-1 1)">${inner}</g>` : inner);
const varezhka = (c, manzhet, meh, uzor) => {
  const fig = (zerk) => figura({ tela: [{ d: LADON, c, sverhu: uzor && ((m, lw) => vLadoni(uzor(m, lw, zerk))) }, meh ? { d: MEH, c: manzhet } : { d: MANZHET, c: manzhet, sverhu: rezinka }] });
  return { ...fig(false), pravaya: naoborot(fig(true)) };
};
/** Вторая варежка пары. */
const vtoraya = (fig) => fig.pravaya;
const GEROI = UZORY.map(([id, name, kogo, c, manzhet, meh, uzor]) => ({ id, name, kogo, fig: varezhka(c, manzhet, meh, uzor) }));
const g = (id) => GEROI.find((q) => q.id === id).fig;
/** Для открытки манжет всегда прямой: по нему сгибают. */
const OTKR = (id) => { const [, , , c, manzhet, , uzor] = UZORY.find((q) => q[0] === id); return varezhka(c, manzhet, false, uzor); };
const PUSTAYA = varezhka('#ffffff', '#ffffff', false);
const PUSTAYA_MEH = varezhka('#ffffff', '#ffffff', true);

/* ---------- Листы ---------- */
/** Пара крупно и ещё две пары поменьше. */
const paroj = (fig, m) => sheet(P, vpisat(fig, 9, 10, 94, 142, m, 0.9) + vpisat(vtoraya(fig), 107, 10, 94, 142, m, 0.9) + [0, 1, 2, 3].map((i) => vpisat(i % 2 ? vtoraya(fig) : fig, 9 + i * 48.6, 168, 46, 100, m, 0.6)).join(''));
const kartPara = (fig, m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>${at(29, 52, vpisat(fig, -24, -34, 48, 68, m, 0.8), -8)}${at(71, 52, vpisat(vtoraya(fig), -24, -34, 48, 68, m, 0.8), 8)}`;
const ukrasit = (m) => sheet(P, vpisat(PUSTAYA_MEH, 9, 8, 94, 132, m, 0.9) + vpisat(vtoraya(PUSTAYA_MEH), 107, 8, 94, 132, m, 0.9) + `<path d="M8 150H202" stroke="#999" stroke-width=".4" stroke-dasharray="3 2"/>` +
  [[24, 168], [52, 168]].map(([x, y]) => snezhok(x, y, 12, '#4a90d9', m, 0.8)).join('') + [[80, 168], [104, 168]].map(([x, y]) => serdce(x, y, 10, KRAS, m, 0.6)).join('') + [[130, 168], [154, 168], [178, 168]].map(([x, y]) => zvyozdochka(x, y, 11, ZHEL, m, 0.6)).join('') + [[26, 222], [58, 222]].map(([x, y]) => elochka(x, y, 0.95, m, 0.6)).join('') + [[90, 198, SIN], [110, 198, ORAN], [130, 198, ROZ], [150, 198, ZHEL], [170, 198, KRAS], [190, 198, '#9a7be0']].map(([x, y, c]) => det(krug(x, y, 7.5), c, m, 0.6)).join('') +
  [['#d8434c', 0], ['#4bab78', 1], ['#4a90d9', 2]].map(([c, i]) => det(`M84 ${214 + i * 15}H200V${224 + i * 15}H84Z`, c, m, 0.6) + Array.from({ length: 9 }, (_, j) => { const [x, y] = [90 + j * 13, 219 + i * 15]; return i === 1 ? snezhok(x, y, 3.4, '#fff', m, 0.6) : i ? det(krug(x, y, 2.8), '#fff', m, 0.5) : det(`M${x} ${y - 4}L${x + 4} ${y}L${x} ${y + 4}L${x - 4} ${y}Z`, '#fff', m, 0.5); }).join('')).join('') + [[26, 252], [56, 252]].map(([x, y]) => at(x, y - 2, snegovichok(0, 0, m, 0.6), 0, 0.7)).join('') +
  text('Раскрасьте, вырежьте украшения и приклейте на варежки. Обе должны быть одинаковыми.', 105, 276, 4.6));
const naydi = (m) => { const v = ['snezhinki', 'uzor', 'yolochka', 'serdechko', 'polosatye', 'goroshek']; const por = [0, 3, 1, 4, 2, 5, 3, 0, 5, 1, 4, 2]; const bylo = new Set(); return sheet(P, text('НАЙДИ ПАРУ', 105, 18, 11) + por.map((n, i) => { const [x, y] = [9 + (i % 3) * 64, 25 + Math.floor(i / 3) * 61]; const fig = g(v[n]); const r = bylo.has(n) ? vtoraya(fig) : fig; bylo.add(n); return `<rect x="${x}" y="${y}" width="64" height="61" fill="none" stroke="#999" stroke-width=".4" stroke-dasharray="2.500 2"/>` + vpisat(r, x + 5, y + 4, 54, 53, m, 0.6); }).join('') + text('Соедини варежки в пары линиями. Или разрежь лист на карточки и играй: шесть пар.', 105, 278, 4.6)); };
const dorisuj = (m) => sheet(P, text('ДОРИСУЙ ВТОРУЮ ВАРЕЖКУ', 105, 17, 9) + ['serdechko', 'polosatye', 'goroshek'].map((id, i) => { const y = 23 + i * 85; const fig = g(id); return vpisat(fig, 18, y, 82, 80, m, 0.8) + vpisat(vtoraya(varezhka('#ffffff', '#ffffff', id === 'serdechko')), 110, y, 82, 80, m, 0.8); }).join('') + text('Варежки в паре одинаковые, только смотрят в разные стороны.', 105, 283, 4.4));
/** Открытка: варежка и её «спинка» с общим манжетом, сгиб по нему. На листе две штуки. */
const otkrytka = (fig, m, slova) => {
  const k = 1.12;
  const [h, sgibY] = [fig.h * k, 141];
  const odna = (q, x) => { // x — левый край ладошки на листе
    const w = fig.w * k;
    const [a, b] = q === fig ? [(21 - fig.x) * k, (81 - fig.x) * k] : [w - (81 - fig.x) * k, w - (21 - fig.x) * k];
    return `<g transform="translate(0 ${2 * sgibY}) scale(1 -1)">${vpisat(q === fig ? varezhka(fig.tela[0].c, fig.tela[1].c, false) : vtoraya(varezhka(fig.tela[0].c, fig.tela[1].c, false)), x, sgibY - h, w, h, m, 0.8)}</g>` + vpisat(q, x, sgibY - h, w, h, m, 0.8) + `<rect x="${f(x + a)}" y="${sgibY - 1.4}" width="${f(b - a)}" height="2.8" fill="${cv(m, fig.tela[1].c)}"/>` + sgib(`M${f(x + a)} ${sgibY}H${f(x + b)}`);
  };
  return sheet(P, odna(fig, 10) + odna(vtoraya(fig), 200 - fig.w * k) + slova.map((s, n) => text(s, 105, 281 + n * 6, 4.4)).join(''));
};
const SLOVA = (komu) => ['Вырежьте, на сгибе не режьте. Согните по манжету', `и напишите ${komu} внутри. На листе две открытки.`];
const kartOtkr = (fig, m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>${m === C ? tenPod(52, 92, 30, 3.5) : ''}${at(58, 46, vpisat(PUSTAYA, -34, -42, 68, 84, 'kontur', 0.8), 7)}${at(44, 52, vpisat(fig, -34, -42, 68, 84, m, 0.9), -4)}`;
const SOLDATU = varezhka('#6f9a5f', '#e9dfc6', false, (m, lw, zerk) => zvyozdochka(54, 38, 15, KRAS, m, lw) + nadpis(['ТЕПЛА', 'ТЕБЕ,', 'СОЛДАТ!'].map((t, i) => `<text x="53" y="${64 + i * 10}" font-size="${i === 2 ? 9.4 : 10}" style="font-weight:700;fill:#fff;stroke:#222;stroke-width:${m === C ? 0.01 : 0.5}">${t}</text>`).join(''), zerk));

export const SPISOK = [
  ['kontury', 'varezhka-para-kontur', ...list(paroj, PUSTAYA, K), 'Пара варежек', 'Шаблон варежки для вырезания: пара, большая и маленькие'],
  ['kontury', 'varezhka-s-mehom-kontur', ...list(paroj, PUSTAYA_MEH, K), 'С меховым краем', 'Шаблон варежки с мехом для вырезания: пара, большая и маленькие'],
  ['kontury', 'varezhka-bolshaya-kontur', () => [krupno(PUSTAYA, K)], () => kartinka(PUSTAYA, K), 'Одна на весь лист', 'Шаблон варежки для вырезания: одна на весь лист А4'],
  ['kontury', 'varezhka-razmery', ...list(razmery, PUSTAYA, [[110, 80], [70, 60, 50], [40, 40, 30, 30]], K), 'От 3 до 11 см', 'Шаблон варежки в разных размерах: от 3 до 11 сантиметров'],
  ['kontury', 'varezhka-6-na-liste', ...list(setka, [PUSTAYA, vtoraya(PUSTAYA)], 2, 3, K), 'Шесть на листе', 'Шесть одинаковых варежек на листе: шаблон'],
  ['kontury', 'varezhka-12-na-liste', ...list(setka, [PUSTAYA, vtoraya(PUSTAYA)], 3, 4, K), 'Двенадцать на листе', 'Двенадцать варежек на листе: шаблон'],
  ...GEROI.flatMap(({ id, name, kogo, fig }) => para('cvetnye', `varezhka-${id}`, (m) => paroj(fig, m), name, `Варежки ${kogo}: шаблон, цветные`.replace(', цветные', ''), (m) => kartPara(fig, m))),
  ...para('igry', 'varezhka-ukrasit', ukrasit, 'Укрась варежки', 'Укрась варежки: аппликация, украшения вырезать и приклеить'),
  ...para('igry', 'varezhka-najdi-paru', naydi, 'Найди пару', 'Найди пару: варежки, игра для детского сада'),
  ...para('igry', 'varezhka-dorisuy', dorisuj, 'Дорисуй узор', 'Дорисуй вторую варежку: узор по образцу'),
  ...para('otkrytki', 'varezhka-otkrytka', (m) => otkrytka(OTKR('snezhinki'), m, SLOVA('поздравление')), 'Открытка-варежка', 'Открытка-варежка на Новый год: вырезать и сложить', (m) => kartOtkr(OTKR('snezhinki'), m)),
  ...para('otkrytki', 'varezhka-otkrytka-koza', (m) => otkrytka(OTKR('koza'), m, SLOVA('поздравление')), 'Открытка с козочкой', 'Открытка-варежка с козочкой, символом 2027 года: вырезать и сложить', (m) => kartOtkr(OTKR('koza'), m)),
  ...para('otkrytki', 'varezhka-soldatu', (m) => otkrytka(SOLDATU, m, SLOVA('солдату')), 'Варежка солдату', 'Варежка для солдата, открытка с тёплыми словами: вырезать и сложить', (m) => kartOtkr(SOLDATU, m)),
  ...para('okno', 'varezhka-girlyanda', (m) => girlyanda(['snezhinki', 'uzor', 'yolochka', 'serdechko', 'snegovik', 'koza'].map(g), m), 'Гирлянда из варежек', 'Гирлянда из варежек: вырезать и повесить на нитку'),
  ['okno', 'varezhka-trafaret', ...list(trafaret, [PUSTAYA, vtoraya(PUSTAYA)], [[22, 14, 166, 172], [22, 200, 76, 74], [112, 200, 76, 74]]), 'Трафарет на окно', 'Трафарет варежки на окно'],
  ...[C, B].map((m) => [m === C ? 'okno' : 'raskraska', `varezhka-bolshaya${m === C ? '' : '-raskraska'}`, () => izChetyryoh(g('uzor'), m), () => na4(g('uzor'), m), `Большая, 4 листа${m === C ? '' : ', раскраска'}`, `Большая варежка из четырёх листов А4${m === C ? '' : ', раскраска'}`]),
];

const SCENA = () => `<defs><linearGradient id="nb" x2="0" y2="1"><stop stop-color="#5a9bd8"/><stop offset="1" stop-color="#cfe7f8"/></linearGradient></defs><rect width="540" height="360" fill="url(#nb)"/>${Array.from({ length: 80 }, (_, i) => { const v = (n) => { const q = Math.sin((i + n) * 12.9898) * 43758.5453; return q - Math.floor(q); }; return `<circle cx="${Math.round(v(1) * 540)}" cy="${Math.round(v(77) * 360)}" r="${(1 + v(300) * 2.2).toFixed(1)}" fill="#fff" opacity=".85"/>`; }).join('')}
  <path d="M-10 44Q270 92 550 40" fill="none" stroke="#fff" stroke-width="3"/>${[['snezhinki', 62, 62, -6], ['uzor', 166, 74, 3], ['koza', 270, 76, -3], ['serdechko', 374, 70, 4], ['yolochka', 476, 58, -5]].map(([id, x, y, a]) => at(x, y, `<g style="filter:drop-shadow(1px 3px 3px #0004)">${vpisat(g(id), -52, 2, 104, 122, C, 1.1)}</g>${det('M-4 -8H4V12H-4Z', '#e8bd80', C, 0.8)}`, a)).join('')}
  ${[['snegovik', 96, 268, -10, false], ['snegir', 222, 272, 7, true], ['polosatye', 334, 272, -7, false], ['goroshek', 452, 268, 9, true]].map(([id, x, y, a, o2]) => at(x, y, `<g style="filter:drop-shadow(1px 3px 3px #0004)">${vpisat(o2 ? vtoraya(g(id)) : g(id), -62, -74, 124, 148, C, 1.2)}</g>`, a)).join('')}`;

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}shablon-varezhki.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
