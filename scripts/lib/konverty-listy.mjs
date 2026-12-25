// Листы страницы «Конверт из бумаги»: выкройки, конверты для денег, конверты для писем, маленькие, сердечко, без клея, цифры индекса, памятки. Миллиметры.
// m — режим: cvet или chb (раскраска). Слова на конвертах — шрифты Windows (Segoe Print, Gabriola), поэтому запускать на Windows.
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { P, rule, sheet, text } from './listy.mjs';
import { f, listikom } from './kontury.mjs';
import { cv, klip, nozhnicy, o, serdce } from './ukrasheniya.mjs';
import { at, det, kak, klej, lin, okrugl, sgib } from './podelki.mjs';
import { gotovo, kontur } from './poetapno.mjs';
import { ris } from './vse-risunki.mjs';
import { polSerdca, SERDCE } from './konverty.mjs';
import { kartinki } from './skladki.mjs';

const C = 'cvet';
const SHR = {
  ruka: { f: fontkit.create(readFileSync('C:/Windows/Fonts/segoeprb.ttf')), st: "font-family:'Segoe Print';font-weight:700", os: [] },
  zavitki: { f: fontkit.create(readFileSync('C:/Windows/Fonts/Gabriola.ttf')), st: "font-family:Gabriola;font-weight:400;font-feature-settings:'ss05'", os: ['ss05'] },
};
const shirina = (t, shr) => { const q = SHR[shr]; return q.f.layout(t, q.os).advanceWidth / q.f.unitsPerEm; };
/** Слово красивым шрифтом не шире w. Для раскраски буквы пустые, тонкие «завитки» — чёрные. */
export const nazvanie = (t, x, y, size, w, shr, m, c) => { const s = f(Math.min(size, w / shirina(t, shr))); const slovo = (st) => `<text x="${x}" y="${y}" font-size="${s}" style="${SHR[shr].st};stroke-linejoin:round;${st}">${t}</text>`; return shr === 'zavitki' ? slovo(`fill:${m === C ? c : '#222'}`) : m === C ? slovo(`fill:${c}`) : slovo(`fill:#222;stroke:#222;stroke-width:${f(s / 7.5)}`) + slovo(`fill:#fff;stroke:#fff;stroke-width:${f(s / 14)}`); };
/** Рисунок из набора или свой в квадрате: x, y — левый верхний угол. */
const kart = (r, x, y, w, m, zer) => { const v = typeof r === 'function' ? r(m) : (m === C ? gotovo : kontur)(ris(r), w > 40 ? 1.3 : 1.6); return `<g transform="translate(${f(zer ? x + w : x)} ${f(y)}) scale(${f(zer ? -w / 100 : w / 100)} ${f(w / 100)})">${v}</g>`; };

/* ---------- Узоры ---------- */
// Каждая фигурка — [d, толщина линии]. Без толщины закрашиваем, с толщиной ведём линию с круглыми концами: точка и палочка так весят в десять раз меньше круга.
const kr = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const luch = (x, y, r, u) => `${f(x + r * Math.sin(u))} ${f(y - r * Math.cos(u))}`;
const FIGURKI = {
  konfetti: (x, y, n) => { if (n % 3 === 0) return ['tochka', 1.3]; const u = (n * 47 * Math.PI) / 180; return [`M${luch(x, y, 1.3, u)}L${luch(x, y, -1.3, u)}`, 1.4]; },
  goroh: (x, y, n) => ['tochka', n % 2 ? 1.7 : 1.1],
  serdca: (x, y, n) => { const r = n % 2 ? 2.2 : 1.6; return [`M${f(x)} ${f(y + r * 0.95)}C${f(x - r * 1.5)} ${f(y - r * 0.1)} ${f(x - r * 0.8)} ${f(y - r * 1.15)} ${f(x)} ${f(y - r * 0.4)}C${f(x + r * 0.8)} ${f(y - r * 1.15)} ${f(x + r * 1.5)} ${f(y - r * 0.1)} ${f(x)} ${f(y + r * 0.95)}Z`]; },
  zvezdy: (x, y, n) => [`M${Array.from({ length: 10 }, (_, i) => luch(x, y, (n % 2 ? 2.6 : 1.8) * (i % 2 ? 0.48 : 1), (i * Math.PI) / 5)).join('L')}Z`],
  sneg: (x, y, n) => { const r = n % 2 ? 2.8 : 1.9; return [[0, 1, 2].map((i) => { const u = (i * Math.PI) / 3; return `M${luch(x, y, r, u)}L${luch(x, y, -r, u)}` + [1, -1].map((s) => `M${luch(x, y, s * r * 0.92, u - 0.3)}L${luch(x, y, s * r * 0.58, u)}L${luch(x, y, s * r * 0.92, u + 0.3)}`).join(''); }).join(''), 0.5]; },
  // лепесток — одна петля из середины
  cvety: (x, y, n) => { const r = n % 2 ? 4.6 : 3.6; return [`M${f(x)} ${f(y)}${[0, 1, 2, 3, 4].map((i) => { const u = (i * 72 * Math.PI) / 180; return `C${luch(x, y, r, u - 0.72)} ${luch(x, y, r, u + 0.72)} ${f(x)} ${f(y)}`; }).join('')}Z`]; },
};
/** Закрашенный кусок с узором: d — контур, box — его прямоугольник, mimo(x, y) — где узора всё равно не видно. */
const kusok = (d, [x1, y1, x2, y2], q, m, mimo = () => false) => {
  const shag = q.shag ?? 9; const c2 = m === C; const grup = {}; const dobav = (k, s) => { grup[k] = (grup[k] ?? '') + s; }; let n = 0;
  for (let r = 0; r <= Math.ceil((y2 - y1) / shag); r += 1) for (let i = 0; i <= Math.ceil((x2 - x1) / shag); i += 1) {
    n += 1; const [x, y] = [x1 + i * shag + (r % 2 ? shag / 2 : 0), y1 + r * shag]; if (mimo(x, y)) continue;
    const [fig, w] = FIGURKI[q.uz](x, y, n); const c = q.uc[n % q.uc.length];
    if (fig === 'tochka') { if (c2) dobav(`l|${c}|${2 * w}`, `M${f(x)} ${f(y)}h.01`); else dobav('f|#fff|', kr(x, y, w)); } else if (w) dobav(c2 ? `l|${c}|${w}` : `l|#222|${w > 1 ? 0.5 : 0.4}`, fig); else dobav(`f|${c2 ? c : '#fff'}|`, fig);
    if (q.uz === 'cvety') { if (c2) dobav(`z|#ffd23f|${n % 2 ? 1.7 : 1.4}`, `M${f(x)} ${f(y)}h.01`); else dobav('z|#fff|', kr(x, y, 0.7)); }
  }
  const risuj = ([k, s]) => { const [v, c, w] = k.split('|'); return v === 'f' || !w ? `<path d="${s}" fill="${c}"${c2 ? '' : ` ${o(0.28)}`}/>` : `<path d="${s}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  return klip(d, `<path d="${d}" fill="${cv(m, q.fon)}"/>${Object.entries(grup).sort(([p], [q2]) => (p[0] === 'z') - (q2[0] === 'z')).map(risuj).join('')}`);
};
/** Под белой табличкой узор не рисуем. */
const podPanelyu = (w, h, k = 10) => (x, y) => x > k && x < w - k && y > k && y < h - k;
const zaKryshkoy = ({ w, v }) => (x, y) => Math.abs(x - w / 2) > (w / 2) * (1 - y / v) + 7;

/* ---------- Выкройка ---------- */
// Лицо — w × h. Над ним крышечка высотой v, под ним задняя стенка n, по бокам полоски b.
export const R = { dengi: { w: 168, h: 80, v: 35, n: 72, b: 14 }, pismo: { w: 162, h: 114, v: 47, n: 104, b: 18 } };
/** Крышечка остриём вниз; верх — линия сгиба. */
const kryshka = ({ w, v }) => `M0 0H${w}L${w / 2 + 9} ${v - 4}Q${w / 2} ${v + 2} ${w / 2 - 9} ${v - 4}Z`;
/** Задняя стенка, как её видно сзади: низ — линия сгиба. */
const spinka = ({ w, n }) => `M1 0H${w - 1}L${w} ${n}H0Z`;
const krug180 = (x, y, w, h, s) => `<g transform="translate(${f(x + w)} ${f(y + h)}) rotate(180)">${s}</g>`;
/** Линия выреза: x, y — левый верхний угол лица. */
const rez = ({ w, h, v, n, b }, x, y) => `M${x} ${y}L${x + w / 2 - 9} ${y - v + 4}Q${x + w / 2} ${y - v - 2} ${x + w / 2 + 9} ${y - v + 4}L${x + w} ${y}L${x + w} ${y + 3}L${x + w + b} ${y + 12}V${y + h - 12}L${x + w} ${y + h - 3}V${y + h}L${x + w - 1} ${y + h + n}H${x + 1}L${x} ${y + h}V${y + h - 3}L${x - b} ${y + h - 12}V${y + 12}L${x} ${y + 3}Z`;
const sgiby = ({ w, h }, x, y) => sgib(`M${x} ${y}H${x + w}M${x} ${y + h}H${x + w}M${x} ${y}V${y + h}M${x + w} ${y}V${y + h}`);
const vykroyka = (r, x, y, { lico = '', spina = '', verh = '' }) => krug180(x, y - r.v, r.w, r.v, verh) + at(x, y, lico) + krug180(x, y + r.h, r.w, r.n, spina) + `<path d="${rez(r, x, y)}" fill="none" ${o(0.6)}/>` + sgiby(r, x, y) + [[x - r.b / 2 + 1, -90], [x + r.w + r.b / 2 - 1, 90]].map(([a, u]) => klej(a, y + r.h / 2, u, 4)).join('');
/** Готовый конверт в поле 100 × 100: внизу лицо, вверху спинка с закрытой крышечкой (в правом верхнем углу карточки стоит лупа, под ней должно быть неважное). */
const gotovyj = (r, { lico = '', spina = '', verh = '' }, m, fon = '#eef2f6') => {
  const k = Math.min(88 / r.w, 43 / r.h); const x = 50 - (r.w * k) / 2; const kor = `M0 0H${r.w}V${r.h}H0Z`; const ten = (y) => `<rect x="${f(x + 1)}" y="${f(y + 1.2)}" width="${f(r.w * k)}" height="${f(r.h * k)}" fill="#24425c" opacity=".14"/>`;
  const vid = (y, s) => ten(y) + `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * 100) / 100})"><path d="${kor}" fill="#fff"/>${s}<path d="${kor}" fill="none" ${o(0.9)}/></g>`;
  return `<rect width="100" height="100" fill="${m === C ? fon : '#fff'}"/>` + vid(53, lico) + vid(4, `<path d="${kor}" fill="${m === C ? '#e9e4da' : '#f0f0f0'}"/>` + at(0, r.h - r.n, spina + `<path d="${spinka(r)}" fill="none" ${o(0.7)}/>`) + `<path d="${kryshka(r)}" fill="#fff"/>` + verh + `<path d="${kryshka(r)}" fill="none" ${o(0.9)}/>`);
};
const PORYADOK = ['Вырежьте по сплошной линии, согните по пунктиру рисунком наружу.', 'Боковые полоски промажьте клеем и прижмите к ним заднюю стенку.'];

/* ---------- Конверты для денег ---------- */
const kolca = (m) => { const kol = (x, u) => `<g transform="rotate(${u} ${x} 58)"><circle cx="${x}" cy="58" r="21" fill="none" stroke="#222" stroke-width="9.600"/><circle cx="${x}" cy="58" r="21" fill="none" stroke="${cv(m, '#f5c542')}" stroke-width="7"/></g>`; return kol(36, 0) + kol(64, 0) + `<path d="M50.500 42.500A21 21 0 0 1 56 51" fill="none" stroke="#222" stroke-width="9.600"/><path d="M49.700 41.500A21 21 0 0 1 56.500 52.500" fill="none" stroke="${cv(m, '#f5c542')}" stroke-width="7"/>` + det('M64 34L54 24L58 17H70L74 24Z', '#bfe6f7', m, 1.3) + lin('M54 24H74M61 24L64 34L67 24L64 17L61 24', 0.9) + serdce(26, 20, 7, '#ff8fb0', m, 1.3) + serdce(42, 12, 5, '#e0354a', m, 1.3) + serdce(88, 26, 5.5, '#e0354a', m, 1.3); };
/** Венок с пустым кругом для числа. */
const venok = (m) => Array.from({ length: 22 }, (_, i) => { const u = i * (360 / 22); const c = ['#e8b93c', '#f3cf6b'][i % 2]; return `<g transform="rotate(${f(u)} 50 50)"><path d="M50 14Q41 9 40 0Q50 1 50 14Q50 1 60 0Q59 9 50 14Z" fill="${cv(m, c)}" ${o(1)}/></g>`; }).join('') + `<circle cx="50" cy="50" r="35" fill="#fff" ${o(1.3)}/><circle cx="50" cy="50" r="31" fill="none" stroke="${m === C ? '#e8b93c' : '#222'}" stroke-width=".8"/><path d="M34 66H66" stroke="${m === C ? '#c9b58a' : '#777'}" stroke-width=".8"/>`;
/** Танк, флаг и звёзды одного размера смотрятся в ряд. */
export const DENGI = [
  { id: 'den-rozhdeniya', t: ['С днём', 'рождения!'], shr: 'ruka', c: '#e0354a', fon: '#ffd3df', panel: '#fff9fb', uz: 'konfetti', uc: ['#e0354a', '#ffb52e', '#3f8fd6', '#5cb56a', '#9a7be0'], ris: ['rozhdenie:tort', 'rozhdenie:shariki'], name: 'С днём рождения', shag: 8 },
  { id: 'svadba', t: ['С днём', 'свадьбы!'], shr: 'zavitki', c: '#9a6a1c', fon: '#f7ead0', panel: '#fffdf8', uz: 'serdca', uc: ['#e9c46a', '#f2a9bd'], ris: [kolca, '8-marta:roza'], name: 'С днём свадьбы' },
  { id: 'yubiley', t: ['С юбилеем!'], shr: 'zavitki', c: '#8a1f36', fon: '#f1d9c4', panel: '#fffaf3', uz: 'cvety', uc: ['#c9475f', '#fff'], ris: [venok, '8-marta:vaza'], name: 'С юбилеем, впишите число' },
  { id: 's-lyubovyu', t: ['С любовью'], shr: 'zavitki', c: '#c2263f', fon: '#ffc9d3', panel: '#fff7f8', uz: 'serdca', uc: ['#e0354a', '#fff'], ris: ['medved:plyushevyy', '8-marta:ptichka'], name: 'С любовью' },
  { id: '8-marta', t: ['С 8 Марта!'], shr: 'zavitki', c: '#b32a62', fon: '#d9f0d3', panel: '#fbfff9', uz: 'cvety', uc: ['#ff8fb0', '#fff', '#b79be6'], ris: ['8-marta:buket', '8-marta:babochka'], name: 'С 8 Марта' },
  { id: '23-fevralya', t: ['С 23', 'Февраля!'], shr: 'ruka', c: '#2f5f9a', fon: '#cfe0f2', panel: '#f8fbff', uz: 'zvezdy', uc: ['#e0354a', '#fff', '#3f7fc4'], ris: ['23:korabl', '23:medal'], name: 'С 23 Февраля' },
  { id: 'novyy-god', t: ['С Новым', 'годом!'], shr: 'ruka', c: '#c22a3c', fon: '#bfe0f5', panel: '#f7fcff', uz: 'sneg', uc: ['#fff', '#6fb1dd'], ris: ['legkie:yolochka', 'legkie:snegovik'], name: 'С Новым годом' },
  { id: 'malyshu', t: ['С рождением', 'малыша!'], shr: 'ruka', c: '#3f7fc4', fon: '#d6ecfa', panel: '#fbfeff', uz: 'goroh', uc: ['#ffb3c7', '#fff', '#8cc4ea'], ris: ['semya:kolyaska', 'legkie:shar'], name: 'С рождением малыша' },
  { id: 'novosele', t: ['С новосельем!'], shr: 'ruka', c: '#c25a1e', fon: '#ffe0b8', panel: '#fffbf4', uz: 'cvety', uc: ['#ff9f3b', '#fff', '#e0354a'], ris: ['semya:dom', '8-marta:cvetok'], name: 'С новосельем' },
  { id: 'na-mechtu', t: ['На мечту'], shr: 'ruka', c: '#5b45b0', fon: '#d8cff5', panel: '#fbfaff', uz: 'zvezdy', uc: ['#ffd23f', '#fff', '#9a7be0'], ris: ['legkie:raketa', 'legkie:planeta'], name: 'На мечту', vk: 'Пусть сбудется:' },
  { id: 'na-puteshestvie', t: ['На путешествие'], shr: 'ruka', c: '#1f7f8c', fon: '#c5ecec', panel: '#f8ffff', uz: 'goroh', uc: ['#ffd23f', '#fff', '#4aa8b5'], ris: ['legkie:shar', 'zhivotnye:delfin'], name: 'На путешествие' },
  { id: 'na-sladosti', t: ['На сладости'], shr: 'ruka', c: '#c2407a', fon: '#ffe3a8', panel: '#fffdf5', uz: 'konfetti', uc: ['#ff8fb0', '#4aa8e8', '#fff', '#9a7be0'], ris: ['legkie:morozhenoe', 'legkie:ponchik'], name: 'На сладости', shag: 8 },
  { id: 'spasibo', t: ['Спасибо!'], shr: 'ruka', c: '#3f8a4f', fon: '#d3eccb', panel: '#fbfffa', uz: 'cvety', uc: ['#ffb52e', '#fff', '#ff8fb0'], ris: ['8-marta:mimoza', 'zhivotnye:yozhik'], name: 'Спасибо', vk: 'Спасибо за то, что' },
  { id: 'prosto-tak', t: ['Просто', 'так'], shr: 'ruka', c: '#a0561f', fon: '#f3dcc6', panel: '#fffaf5', uz: 'serdca', uc: ['#e0354a', '#fff'], ris: ['rozhdenie:kapibara', 'rozhdenie:podarok'], name: 'Просто так', vk: 'Просто хочу сказать:' },
];
const chasti = (q, r, m) => {
  const { w, h, v, n } = r; const kor = `M0 0H${w}V${h}H0Z`; const pan = okrugl(7, 7, w - 14, h - 14, 6); const [a, b] = q.ris; const [x0, x1] = [70, w - 11]; const cx = (x0 + x1) / 2; const dve = q.t.length > 1;
  const slova = dve ? nazvanie(q.t[0], cx, 30, 17, x1 - x0 - 2, q.shr, m, q.c) + nazvanie(q.t[1], q.shr === 'ruka' ? 97 : 100, 53, 17, 56, q.shr, m, q.c) + kart(b, x1 - 29, 40, 29, m) : nazvanie(q.t[0], cx, 34, q.shr === 'ruka' ? 17 : 21, x1 - x0 - 2, q.shr, m, q.c) + [0, 1].map((i) => kart(b, cx + (i ? 6 : -36), 41, 29, m, i)).join('');
  return {
    lico: kusok(kor, [0, 0, w, h], q, m, podPanelyu(w, h)) + `<path d="${pan}" fill="${cv(m, q.panel)}" stroke="${m === C ? q.c : '#222'}" stroke-width=".6"/>` + kart(a, 11, 11, 58, m) + slova,
    spina: kusok(spinka(r), [0, 0, w, n], q, m) + `<path d="${okrugl(30, n - 30, w - 60, 23, 4)}" fill="#fff" stroke="${m === C ? q.c : '#222'}" stroke-width=".5"/>` + text('Кому', 35, n - 20.500, 4.800, 'l') + rule(50, w - 35, n - 19.700) + text('От кого', 35, n - 11, 4.800, 'l') + rule(54, w - 35, n - 10.200),
    verh: kusok(kryshka(r), [0, 0, w, v], q, m, zaKryshkoy(r)),
  };
};
/** Открытка-вкладыш 158 × 70: место под выкройкой не пропадает. */
const vkladysh = (q, m) => `<path d="${okrugl(0, 0, 158, 70, 4)}" fill="${cv(m, q.panel)}" ${o(0.6)}/><path d="${okrugl(3.5, 3.5, 151, 63, 3)}" fill="none" stroke="${m === C ? q.c : '#222'}" stroke-width=".4"/>` + kart(q.ris[1], 116, 9, 34, m) + text(q.vk ?? 'Моё пожелание:', 10, 15, 5.4, 'b l') + [25, 35, 45].map((y, i) => rule(10, [110, 110, 148][i], y)).join('') + text('Подпись', 10, 58, 4.8, 'l') + rule(30, 90, 59);
export const konvertDengi = (q, m) => { const r = R.dengi; return sheet(P, vykroyka(r, 21, 42, chasti(q, r, m)) + PORYADOK.map((t, i) => text(t, 105, 201 + i * 5.6, 4.3, 's')).join('') + at(26, 212, vkladysh(q, m)) + text('Вкладыш: вырежьте и напишите пожелание.', 105, 288, 4.1, 's')); };
export const kartDengi = (q, m) => gotovyj(R.dengi, chasti(q, R.dengi, m), m, q.fon);

/* ---------- Конверты для писем ---------- */
const punktir = (d, w = 0.8, shag = 1.5) => `<path d="${d}" fill="none" stroke="#5a6b7a" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0 ${shag}"/>`;
/** Клетки индекса: шесть цифр 5 × 10 и две метки над ними. */
const TRAF = 'M0 0H5V10H0ZM0 5H5M5 0L0 5M5 5L0 10';
const indeks = (x, y) => `<path d="M${x} ${y - 5}h8v2.200h-8ZM${x + 46} ${y - 5}h8v2.200h-8Z" fill="#222"/>` + [0, 1, 2, 3, 4, 5].map((i) => at(x + 1.5 + i * 9.2, y, punktir(TRAF, 0.7, 1.25))).join('');
const marka = (x, y, r, m, fon) => { const [w, h] = [28, 34]; const zub = Array.from({ length: 8 }, (_, i) => [[x + 1.75 + i * 3.5, y], [x + 1.75 + i * 3.5, y + h]]).flat().concat(Array.from({ length: 10 }, (_, i) => [[x, y + 1.7 + i * 3.4], [x + w, y + 1.7 + i * 3.4]]).flat()); return `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="#fff" ${o(0.4)}/>` + zub.map(([a, b]) => `<circle cx="${f(a)}" cy="${f(b)}" r="1" fill="#fff" ${o(0.25)}/>`).join('') + `<path d="M${x + 2.5} ${y + 2.5}h${w - 5}v${h - 5}h${-w + 5}Z" fill="${cv(m, fon)}" ${o(0.4)}/>` + kart(r, x + 3.5, y + 6.5, w - 7, m); };
const pole = (t, x, y, x1, x2) => text(t, x, y, 4.6, 'l') + rule(x1, x2, y + 0.9);
/** Чей адрес: от кого — слева вверху, кому — справа внизу. */
const otkogo = (x, y, w = 74) => pole('От кого', x, y, x + 17, x + w) + pole('Откуда', x, y + 8.5, x + 16, x + w) + rule(x, x + w, y + 17.900) + pole('Индекс', x + 26, y + 26.500, x + 43, x + w);
const komu = (x, y, w = 78) => pole('Кому', x, y, x + 13, x + w) + rule(x, x + w, y + 9.900) + pole('Куда', x, y + 18, x + 12, x + w) + rule(x, x + w, y + 27.900) + pole('Индекс', x, y + 36.500, x + 17, x + 44);
const kajma = (w, h, m) => { const n = 46; const v = []; const s = (d, i) => `<path d="${d}" fill="${cv(m, ['#d8364b', '#fff', '#2f66b0', '#fff'][i % 4])}"${m === C ? '' : ` ${o(0.25)}`}/>`; for (let i = -2; i < n; i += 1) { const a = i * 7.2; v.push(s(`M${f(a)} 0h7.200l-5 5h-7.200Z`, i + 4), s(`M${f(a)} ${h - 5}h7.200l-5 5h-7.200Z`, i + 4)); } for (let i = -1; i < 18; i += 1) { const a = i * 7.2; v.push(s(`M0 ${f(a)}v7.200l5 -5v-7.200Z`, i + 5), s(`M${w - 5} ${f(a)}v7.200l5 -5v-7.200Z`, i + 5)); } return klip(`M0 0H${w}V${h}H0ZM5 5V${h - 5}H${w - 5}V5Z`, '') + `<clipPath id="kj${m}"><path clip-rule="evenodd" d="M0 0H${w}V${h}H0ZM5 5V${h - 5}H${w - 5}V5Z"/></clipPath><g clip-path="url(#kj${m})">${v.join('')}</g>`; };
export const PISMA = [
  { id: 'pochtovyy', name: 'Почтовый, с индексом', alt: 'Почтовый конверт: шаблон с адресом и индексом', fon: '#eef4fb', c: '#2f66b0', uz: 'goroh', uc: ['#d8364b', '#2f66b0'], shag: 13, marka: ['8-marta:ptichka', '#dcefff'], pochta: true },
  { id: 'soldatu', name: 'Письмо солдату', alt: 'Конверт для письма солдату: шаблон распечатать', fon: '#dfe9d2', panel: '#fdfff8', c: '#3f6a34', uz: 'zvezdy', uc: ['#d8364b', '#fff'], t: 'Письмо солдату', shr: 'ruka', marka: ['23:zvezda', '#fff1c9'], ris: '23:mishka' },
  { id: 'babushke', name: 'Бабушке и дедушке', alt: 'Конверт для письма бабушке и дедушке: шаблон распечатать', fon: '#fbe3c8', panel: '#fffcf6', c: '#a0561f', uz: 'cvety', uc: ['#ff9f3b', '#fff'], t: 'Бабушке и дедушке', shr: 'ruka', marka: ['legkie:solnyshko', '#dcefff'], ris: 'semya:dom' },
  { id: 'mame', name: 'Маме', alt: 'Конверт для письма маме: шаблон распечатать', fon: '#ffd3df', panel: '#fffafb', c: '#c2263f', uz: 'serdca', uc: ['#e0354a', '#fff'], t: 'Любимой маме', shr: 'zavitki', marka: ['8-marta:tyulpan', '#e6f5df'], ris: '8-marta:vaza' },
  { id: 'drugu', name: 'Лучшему другу', alt: 'Конверт для письма другу: шаблон распечатать', fon: '#cdeaf7', panel: '#f9fdff', c: '#1f6f9c', uz: 'goroh', uc: ['#ffd23f', '#fff', '#4aa8e8'], t: 'Лучшему другу', shr: 'ruka', marka: ['legkie:raketa', '#fff1c9'], ris: 'sobaka:korgi' },
  { id: 'valentinka', name: 'С сердечками', alt: 'Конверт для валентинки с сердечками: шаблон распечатать', fon: '#ffc4cf', panel: '#fff8f9', c: '#c2263f', uz: 'serdca', uc: ['#e0354a', '#fff'], t: 'Тебе', shr: 'zavitki', marka: ['8-marta:roza', '#fff1f4'], ris: 'medved:plyushevyy' },
  { id: 'priglashenie', name: 'Приглашение', alt: 'Конверт для приглашения на праздник: шаблон распечатать', fon: '#e3d8f7', panel: '#fdfbff', c: '#5b45b0', uz: 'konfetti', uc: ['#e0354a', '#ffb52e', '#3f8fd6', '#fff'], shag: 8, t: 'Приглашение', shr: 'ruka', ris: 'rozhdenie:kotik', bez: true },
  { id: 'sekretno', name: 'Совершенно секретно', alt: 'Конверт «Совершенно секретно» для квеста: шаблон распечатать', fon: '#e6cfa6', panel: '#f7ead0', c: '#a3202f', uz: 'goroh', uc: ['#d3b783', '#c9a86c'], t: 'СОВЕРШЕННО СЕКРЕТНО', sekret: true, bez: true },
];
const otpechatok = (x, y, k, m) => at(x, y, [3, 6, 9, 12, 15].map((r) => `<path d="M${-r} ${f(r * 0.5)}V0A${r} ${f(r * 1.2)} 0 0 1 ${r} 0V${f(r * 0.7)}" fill="none" stroke="${m === C ? '#5a3f22' : '#222'}" stroke-width="1.100" stroke-linecap="round"/>`).join(''), -14, k);
const chastiPisma = (q, m) => {
  const r = R.pismo; const { w, h, v, n } = r; const kor = `M0 0H${w}V${h}H0Z`; const pan = `<path d="${okrugl(7, 7, w - 14, h - 14, 6)}" fill="${cv(m, q.panel)}" stroke="${m === C ? q.c : '#222'}" stroke-width=".6"/>`; let lico;
  if (q.pochta) lico = `<path d="${kor}" fill="#fff"/>` + kajma(w, h, m) + otkogo(12, 18) + marka(w - 40, 11, q.marka[0], m, q.marka[1]) + komu(74, 62) + indeks(12, 92);
  else if (q.sekret) lico = `<path d="${kor}" fill="${cv(m, q.fon)}"/>` + pan + `<g transform="rotate(-7 ${w / 2} 42)"><path d="${okrugl(17, 24, 128, 34, 3)}" fill="none" stroke="${m === C ? q.c : '#222'}" stroke-width="1.600"/><path d="${okrugl(19.5, 26.5, 123, 29, 2)}" fill="none" stroke="${m === C ? q.c : '#222'}" stroke-width=".5"/>${['СОВЕРШЕННО', 'СЕКРЕТНО'].map((t, i) => `<text x="81" y="${39 + i * 13}" font-size="12.500" font-weight="700" letter-spacing=".8" style="fill:${m === C ? q.c : '#fff'};stroke:${m === C ? 'none' : '#222'};stroke-width:.5">${t}</text>`).join('')}</g>` + pole('Агенту', 16, 78, 33, 104) + pole('Задание №', 16, 90, 41, 104) + pole('Вскрыть', 16, 102, 35, 104) + otpechatok(130, 92, 1, m);
  else if (q.bez) lico = kusok(kor, [0, 0, w, h], q, m, podPanelyu(w, h)) + pan + nazvanie(q.t, w / 2, 34, 20, w - 34, q.shr, m, q.c) + kart(q.ris, 13, 44, 58, m) + pole('Кому', 78, 60, 91, 148) + rule(78, 148, 71) + pole('От кого', 78, 84, 95, 148);
  else lico = kusok(kor, [0, 0, w, h], q, m, podPanelyu(w, h)) + pan + nazvanie(q.t, 66, 25, q.shr === 'ruka' ? 13 : 18, 96, q.shr, m, q.c) + marka(w - 42, 12, q.marka[0], m, q.marka[1]) + kart(q.ris, 12, 42, 60, m) + pole('От кого', 78, 56, 95, 148) + pole('Кому', 78, 68, 91, 148) + rule(78, 148, 78.400) + pole('Куда', 78, 87.500, 90, 148) + rule(78, 148, 97.900);
  const sr = q.sekret ? { ...q, uz: 'goroh' } : q;
  return { lico, spina: kusok(spinka(r), [0, 0, w, n], sr, m), verh: kusok(kryshka(r), [0, 0, w, v], sr, m, zaKryshkoy(r)) };
};
export const konvertPismo = (q, m) => { const r = R.pismo; return sheet(P, vykroyka(r, 24, 56, chastiPisma(q, m)) + PORYADOK.map((t, i) => text(t, 105, 281 + i * 5, 4.1, 's')).join('')); };
export const kartPismo = (q, m) => gotovyj(R.pismo, chastiPisma(q, m), m, q.fon);

/* ---------- Пустые выкройки ---------- */
const pusto = (r, slova) => ({ lico: text(slova[0], r.w / 2, r.h / 2, 7) + text(slova[1], r.w / 2, r.h / 2 + 9, 4.8, 's'), spina: text('задняя стенка', r.w / 2, r.n / 2, 4.6, 's'), verh: text('крышечка', r.w / 2, 12, 4.6, 's') });
export const PUSTYE = {
  'shablon-konverta': ['pismo', ['Конверт для письма', '16,2 × 11,4 см, почтовый размер C6']],
  'shablon-konverta-dlya-deneg': ['dengi', ['Конверт для денег', '16,8 × 8 см, входит любая купюра']],
};
export const pustoy = (id) => { const [k, t] = PUSTYE[id]; const r = R[k]; const y = k === 'pismo' ? 56 : 50; return sheet(P, vykroyka(r, 105 - r.w / 2, y, pusto(r, t)) + nozhnicy(20, y - 34, 0, 0.32) + kak([...(k === 'pismo' ? [] : ['1. Вырежьте по сплошной линии.', '2. Согните по пунктиру. Боковые полоски заверните внутрь.', '3. Промажьте полоски клеем и прижмите заднюю стенку.', '4. Дайте высохнуть, вложите деньги, закройте крышечку наклейкой.', '', 'Украсьте лицо рисунком, узором или наклейками до того, как склеите.'])], 26, 220, 5.4, 9) + (k === 'pismo' ? PORYADOK.map((s, i) => text(s, 105, 281 + i * 5, 4.1, 's')).join('') : '')); };
export const kartPustoy = (id) => { const [k, t] = PUSTYE[id]; const r = R[k]; const q = 0.36; return `<rect width="100" height="100" fill="#eef2f6"/><g transform="translate(${f(50 - (r.w / 2) * q)} ${k === 'pismo' ? 20 : 24}) scale(${q})"><path d="${rez(r, 0, 0)}" fill="#fff" ${o(1.6)}/>${sgib(`M0 0H${r.w}M0 ${r.h}H${r.w}M0 0V${r.h}M${r.w} 0V${r.h}`).replace('.45', '1.2')}${t[0].split(' для ').map((s, i) => text(i ? `для ${s}` : s, r.w / 2, r.h / 2 - 3 + i * 17, 16)).join('')}</g>`; };

/* ---------- Маленькие, четыре на листе ---------- */
const MAL = { w: 78, h: 54, v: 25, n: 47, b: 9 };
export const MALYE = [
  { t: 'Зубной фее', ris: 'legkie:mesyac', fon: '#d8cff5', panel: '#fbfaff', c: '#5b45b0', uz: 'zvezdy', uc: ['#ffd23f', '#fff'] },
  { t: 'Мой секрет', ris: 'zhivotnye:myshka', fon: '#ffd3df', panel: '#fffafb', c: '#c2263f', uz: 'serdca', uc: ['#e0354a', '#fff'] },
  { t: 'Для тебя', ris: '8-marta:cvetok', fon: '#d3eccb', panel: '#fbfffa', c: '#3f8a4f', uz: 'cvety', uc: ['#ff8fb0', '#fff'] },
  { t: 'Открой меня', ris: 'kot:mordochka', fon: '#ffe3a8', panel: '#fffdf5', c: '#b9601c', uz: 'goroh', uc: ['#ff9f3b', '#fff'] },
];
const chastiMal = (q, m) => { const { w, h, v, n } = MAL; const kor = `M0 0H${w}V${h}H0Z`; if (!q) return {}; return { lico: kusok(kor, [0, 0, w, h], { ...q, shag: 7 }, m, podPanelyu(w, h, 7)) + `<path d="${okrugl(4, 4, w - 8, h - 8, 4)}" fill="${cv(m, q.panel)}" stroke="${m === C ? q.c : '#222'}" stroke-width=".5"/>` + nazvanie(q.t, w / 2, 16, 9.5, w - 14, 'ruka', m, q.c) + kart(q.ris, w / 2 - 14, 19, 28, m), spina: kusok(spinka(MAL), [0, 0, w, n], { ...q, shag: 7 }, m), verh: kusok(kryshka(MAL), [0, 0, w, v], { ...q, shag: 7 }, m, zaKryshkoy(MAL)) }; };
export const malenkie = (m) => sheet(P, [0, 1, 2, 3].map((i) => vykroyka(MAL, 14 + (i % 2) * 104, 33 + Math.floor(i / 2) * 133, m === 'pusto' ? {} : chastiMal(MALYE[i], m))).join('') + text('Готовый конвертик 7,8 × 5,4 сантиметра. Вырежьте, согните по пунктиру, склейте бока.', 105, 283, 4.3, 's'));
export const kartMal = (m) => `<rect width="100" height="100" fill="${m === C ? '#eef2f6' : '#fff'}"/>` + MALYE.map((q, i) => { const k = 0.56; const [x, y] = [3.5 + (i % 2) * 49, 15 + Math.floor(i / 2) * 39]; return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0H${MAL.w}V${MAL.h}H0Z" fill="#fff"/>${chastiMal(q, m).lico}<path d="M0 0H${MAL.w}V${MAL.h}H0Z" fill="none" ${o(1.1)}/></g>`; }).join('');

/* ---------- Сердечко ---------- */
const kSerdca = () => { const p = [...polSerdca(1).slice(1), [0, -SERDCE.ostryo], ...polSerdca(-1).slice(1).reverse()]; return `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`; };
const serdceList = (m) => { const d = kSerdca(); const { bok, niz, verh } = SERDCE; return (m === 'kontur' ? '' : kusok(d, [-96, -118, 96, 50], { fon: '#ffc4cf', uz: 'serdca', uc: ['#e0354a', '#fff'], shag: 10 }, m)) + `<path d="${d}" fill="none" ${o(0.7)}/>` + sgib(`M${-bok} ${f(verh)}V47M${bok} ${f(verh)}V47M-95.500 ${niz}H95.500M${-bok} ${verh}H${bok}`); };
export const serdechkoList = (m) => sheet(P, at(105, 130, serdceList(m)) + [['1', -70, -20], ['1', 70, -20], ['2', -24, 28], ['2', 24, 28], ['3', 0, -88]].map(([t, x, y]) => `<circle cx="${105 + x}" cy="${130 + y}" r="5" fill="#fff" ${o(0.5)}/>` + text(t, 105 + x, 132.2 + y, 6)).join('') + kak(['Вырежьте сердце и положите рисунком вниз, острым концом вверх.', '1. Согните бока к середине.', '2. Согните низ вверх и приклейте его к бокам: это карман.', '3. Вложите записку, опустите уголок и закройте наклейкой.'], 22, 204, 5.4, 9.4) + serdce(105, 262, 11, '#e0354a', m === 'kontur' ? 'chb' : m, 0.6) + text('наклейка', 105, 282, 4.2, 's'));
export const kartSerdce = (m) => `<rect width="100" height="100" fill="${m === C ? '#fff1f4' : '#fff'}"/>` + at(50, 67, serdceList(m), 0, 0.48);

/* ---------- Без клея: весь лист А4 ---------- */
const bk = (m, q) => {
  // сторона листа, которая окажется снаружи: лицо — между линиями 86 и 197, бока по 20
  const [x, y, w, h] = [20, 86, 170, 111]; const lico = q ? `<path d="${okrugl(x + 7, y + 7, w - 14, h - 14, 6)}" fill="${cv(m, q.panel)}" stroke="${m === C ? q.c : '#222'}" stroke-width=".6"/>` : '';
  const pol = pole('От кого', x + 14, y + 22, x + 31, x + 84) + pole('Кому', x + 82, y + 66, x + 95, x + 154) + rule(x + 82, x + 154, y + 78) + pole('Куда', x + 82, y + 90, x + 94, x + 154);
  return (q ? kusok('M5 5H205V292H5Z', [5, 5, 205, 292], q, m, (a, b) => podPanelyu(w, h)(a - x, b - y)) : '') + lico + pol + (q ? kart(q.ris, x + 12, y + 38, 60, m) + marka(x + w - 42, y + 12, q.marka[0], m, q.marka[1]) : `<rect x="${x + w - 40}" y="${y + 12}" width="26" height="32" fill="none" stroke="#999" stroke-width=".4" stroke-dasharray="1.5 1.5"/>` + text('марка', x + w - 27, y + 29, 4.4, 's'));
};
export const bezKleyaList = (m) => { const q = m === 'pusto' ? null : PISMA[4]; const cif = [[105, 246, '1'], [12, 141, '2'], [198, 141, '2'], [36, 30, '3'], [174, 30, '3'], [105, 60, '4']]; return sheet(P, bk(m === 'pusto' ? 'chb' : m, q) + sgib('M5 197H205M20 5V292M190 5V292M20 85L100 5M110 5L190 85M5 86H205') + cif.map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff" ${o(0.45)}/>` + text(t, x, y + 2, 5.6)).join('') + (q ? '' : text('Положите лист этой стороной вниз. Сгибайте по порядку: 1, 2, 3, 4. Клей не нужен.', 105, 224, 4.6, 's')), false); };
export const kartBezKleya = (m) => listikom(bezKleyaList(m));

/* ---------- Цифры индекса ---------- */
const CIFRY = { 0: 'M0 0H5V10H0Z', 1: 'M0 5L5 0V10', 2: 'M0 0H5V5L0 10H5', 3: 'M0 0H5L0 5H5L0 10', 4: 'M0 0V5H5M5 0V10', 5: 'M5 0H0V5H5V10H0', 6: 'M5 0L0 5V10H5V5H0', 7: 'M0 0H5L0 5V10', 8: 'M0 0H5V10H0ZM0 5H5', 9: 'M5 5H0V0H5V5L0 10' };
export const cifra = (n, x, y, k = 1, c = '#1c1c1c') => at(x, y, punktir(TRAF, 0.8 / Math.sqrt(k), 1.25) + (n === null ? '' : `<path d="${CIFRY[n]}" fill="none" stroke="${c}" stroke-width="${f(1.5 / Math.sqrt(k))}" stroke-linejoin="round" stroke-linecap="round"/>`), 0, k);
export const cifryIndeksa = () => sheet(P, text('Как писать цифры индекса', 105, 20, 9.5) + text('Обведите образец, потом пишите сами. Цифры пишут синей или чёрной ручкой.', 105, 28, 4.6, 's')
  + Array.from({ length: 10 }, (_, i) => { const n = (i + 1) % 10; const y = 38 + i * 19.500; return cifra(n, 16, y, 1.35, '#2f5f9a') + Array.from({ length: 9 }, (_, j) => cifra(j < 2 ? n : null, 38 + j * 18, y, 1.35, '#c3ccd6')).join(''); }).join('')
  + text('Мой индекс:', 16, 250, 6, 'b l') + [0, 1, 2, 3, 4, 5].map((i) => cifra(null, 62 + i * 14, 242, 1.35)).join('') + text('Индекс друга:', 16, 274, 6, 'b l') + [0, 1, 2, 3, 4, 5].map((i) => cifra(null, 62 + i * 14, 266, 1.35)).join(''));
export const kartIndeks = () => `<rect width="100" height="100" fill="#eef4fb"/><rect x="5" y="22" width="90" height="56" rx="3" fill="#fff" ${o(0.9)}/><path d="M12 31h11v3h-11ZM77 31h11v3h-11Z" fill="#222"/>` + [1, 2, 3, 4, 5, 6].map((n, i) => cifra(n, 13 + i * 13, 42, 1.75, '#2f5f9a')).join('');

/* ---------- Памятка: одна схема на листе ---------- */
const perenosy = (s, n) => s.split(' ').reduce((r, w) => { if (`${r.at(-1)} ${w}`.trim().length <= n) r[r.length - 1] = `${r.at(-1)} ${w}`.trim(); else r.push(w); return r; }, ['']);
export const pamyatka = (zag, mod, cvet) => { const k = kartinki(mod, { cvet }); const dva = k.length <= 4; const [st, dy] = dva ? [84, 116] : [70, 86]; return sheet(P, text(zag, 105, 19, 10) + k.map(([s, t], i) => { const [x, y] = [(dva ? 15 : 18) + (i % 2) * (dva ? 96 : 94), 27 + Math.floor(i / 2) * dy]; return `<svg x="${x}" y="${y}" width="${st}" height="${st}" viewBox="0 0 100 100">${s}</svg><path d="M${x} ${y}h${st}v${st}h${-st}Z" fill="none" stroke="#222" stroke-width=".4"/><circle cx="${x + 1}" cy="${y + 1}" r="5" fill="#e0254a"/><text class="b" x="${x + 1}" y="${y + 3.200}" font-size="6.400" style="fill:#fff">${i + 1}</text>` + perenosy(t, 42).map((r, j) => text(r, x, f(y + st + 5.500 + j * 4.900), 4.300, 'l')).join(''); }).join('')); };

/* ---------- Большая картинка страницы ---------- */
export const scena = () => {
  const m = C; const lic = (r, s, x, y, k, u) => `<g transform="translate(${x} ${y}) rotate(${u}) scale(${k})"><rect x="2.500" y="3.500" width="${r.w}" height="${r.h}" fill="#3b2a1a" opacity=".2"/><path d="M0 0H${r.w}V${r.h}H0Z" fill="#fff"/>${s}<path d="M0 0H${r.w}V${r.h}H0Z" fill="none" ${o(0.7)}/></g>`;
  const zad = (q, r, ch, x, y, k, u) => lic(r, `<path d="M0 0H${r.w}V${r.h}H0Z" fill="#fff"/>` + at(0, r.h - r.n, ch.spina + `<path d="${spinka(r)}" fill="none" ${o(0.6)}/>`) + ch.verh + `<path d="${kryshka(r)}" fill="none" ${o(0.8)}/>` + serdce(r.w / 2, r.v - 4, 7, '#e0354a', m, 0.6), x, y, k, u);
  const D = (id) => DENGI.find((q) => q.id === id); const W = (id) => PISMA.find((q) => q.id === id); const cd = (id) => chasti(D(id), R.dengi, m); const cp = (id) => chastiPisma(W(id), m);
  const doski = [60, 120, 180, 240, 300].map((y) => `<path d="M0 ${y}H540" stroke="#d9b98c" stroke-width="1.200"/>`).join('');
  return `<rect width="540" height="360" fill="#e9cfa6"/>${doski}` + lic(R.pismo, cp('babushke').lico, 16, 40, 1.05, -7) + lic(R.dengi, cd('den-rozhdeniya').lico, 196, 14, 1.02, 4) + zad(W('mame'), R.pismo, cp('mame'), 372, 40, 0.94, 7) + lic(R.dengi, cd('novyy-god').lico, 14, 206, 1.02, 5) + lic(R.pismo, cp('pochtovyy').lico, 190, 128, 1.08, -3) + zad(D('s-lyubovyu'), R.dengi, cd('s-lyubovyu'), 360, 216, 0.98, -8) + lic(MAL, chastiMal(MALYE[3], m).lico, 210, 276, 1.05, 6) + lic(MAL, chastiMal(MALYE[0], m).lico, 314, 292, 1.02, -5);
};

/* ---------- Образец: как подписать ---------- */
export const obrazec = () => {
  const r = R.pismo; const { lico } = chastiPisma(PISMA[0], C); const ruka = (s, x, y, k = 5) => `<text x="${x}" y="${y}" font-size="${k}" style="${SHR.ruka.st};font-weight:400;fill:#22418f;text-anchor:start">${s}</text>`;
  const pod = [[30, 17.300, 'Ромашкиной Ани'], [29, 25.800, 'ул. Садовая, д. 5, кв. 1,'], [13, 35, 'г. Москва'], [56, 43.700, '101000'], [88, 61.300, 'Ромашкину'], [75, 71, 'Ивану Николаевичу'], [87, 79.300, 'ул. Лесная, д. 8, кв. 3,'], [75, 89, 'г. Тверь'], [92, 97.700, '170000']];
  return `<rect width="540" height="360" fill="#e9cfa6"/>${[60, 120, 180, 240, 300].map((y) => `<path d="M0 ${y}H540" stroke="#d9b98c" stroke-width="1.200"/>`).join('')}<g transform="translate(51 26) scale(2.7)"><rect x="1.500" y="2.200" width="${r.w}" height="${r.h}" fill="#3b2a1a" opacity=".22"/>${lico}${pod.map(([x, y, s]) => ruka(s, x, y, 4.900)).join('')}${[1, 7, 0, 0, 0, 0].map((n, i) => `<path d="${CIFRY[n]}" transform="translate(${f(13.500 + i * 9.200)} 92)" fill="none" stroke="#22418f" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}<path d="M0 0H${r.w}V${r.h}H0Z" fill="none" ${o(0.5)}/></g>`;
};
