// Ёлочные игрушки из бумаги: двусторонние по шесть на листе, большие на уличную ёлку, птичка с крыльями-веером, конфета с сюрпризом, подарочек, сосулька с гранями.
import { P, sheet, text } from './listy.mjs';
import { f, figura, put, skruglit, vpisat, zvezdaT } from './kontury.mjs';
import { cv, klip, nozhnicy, o, serdce, shar, snezhok, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, kak, lin, okrugl, rez, sgib, slovo } from './podelki.mjs';
import { risovannaya } from './risovannye.mjs';
import { vetka } from './nabor-figur.mjs';
import { UZOR } from './girlyandy.mjs';
import { E, G, kolpak, NABORY_I, T } from './igrushki-figury.mjs';

const C = 'cvet';
const [KR, ZE, SI, ZH, OR, RO, GO, BE] = ['#e5484d', '#4bab78', '#3f86c9', '#ffd23f', '#ff9f3b', '#ff8fb0', '#7cc4ee', '#ffffff'];
const ZOLOTO = '#ffd76b';
const R = (dir, list) => list.map((n) => risovannaya(dir, n));
/** Сложный рисунок — внутрь круглого шара: вырезать легко, висит ровно. */
const medalyon = (fig, c, fon) => figura({ tela: [kolpak(50, 0, 19, 15), { d: E(50, 62, 49), c }, { d: E(50, 62, 43.5), c: fon, sverhu: (m, lw) => klip(E(50, 62, 43.5), (m === C ? '<path d="M0 88Q50 80 100 88V120H0Z" fill="#fff"/>' : lin('M0 88Q50 80 100 88', lw)) + vpisat(fig, 14, 27, 72, 66, m, lw)) }] });
export const NABORY = { ...NABORY_I, koza: [...R('kozy', ['golova', 'golova-ovechki', 'golova-ognennaya', 'kozlik']), medalyon(risovannaya('kozy', 'kolokolchik'), SI, '#cfe5fa'), medalyon(risovannaya('kozy', 'ovechka'), KR, '#fff1d2')], ded: [...R('dedmoroz', ['golova-deda', 'golova-snegurochki', 'snegir', 'zayac']), medalyon(risovannaya('dedmoroz', 'ded'), SI, '#fff4dc'), medalyon(risovannaya('dedmoroz', 'snegurochka'), KR, '#cfe5fa')] };

const uhoX = (fig) => fig.uho ?? fig.cx ?? fig.x + fig.w / 2;
const verhY = (fig) => fig.verh ?? fig.y;

/* ---------- Двусторонние: лицо и оборот одним куском ---------- */
/** x — середина, y — сгиб; лицо под сгибом, оборот над ним вверх ногами. */
export const dvoynaya = (fig, x, y, w, h, m, lw = 0.6, uho = 5.5) => {
  const k = Math.min(w / fig.w, h / fig.h);
  const ux = x + (uhoX(fig) - fig.x - fig.w / 2) * k;
  const d = 4 + (verhY(fig) - fig.y) * k + 5;
  const pol = (g) => vpisat(g, x - w / 2, y + 4, w, fig.h * k, m, lw);
  return `<path d="M${f(ux - uho)} ${f(y - d)}H${f(ux + uho)}V${f(y + d)}H${f(ux - uho)}Z" fill="${cv(m, ZOLOTO)}" ${o(lw)}/>${pol(fig)}<g transform="translate(0 ${f(2 * y)}) scale(1 -1)">${pol(fig.oborot ?? fig)}</g>${sgib(`M${f(ux - uho)} ${y}H${f(ux + uho)}`)}`;
};
export const dvoynye = (nabor, m) => sheet(P, NABORY[nabor].map((fig, i) => dvoynaya(fig, 41 + (i % 3) * 64, 72 + Math.floor(i / 3) * 136, 60, 60, m)).join('') + text('Вырежьте каждую одним куском, вместе с ушком. Согните по пунктиру рисунком наружу,', 105, 280, 4.1, 's') + text('вложите в сгиб нитку петелькой и склейте половинки.', 105, 285.4, 4.1, 's'));
/** Игрушка на нитке: y0 — откуда нитка, y — верх, h — рост. */
export const visit = (fig, x, y0, y, h, m) => { const k = h / fig.h; const v = y + (verhY(fig) - fig.y) * k; const r = Math.max(1.5, h * 0.045); return `<path d="M${x} ${y0}V${f(v - r * 1.6)}" ${o(h * 0.012)}/><path d="M${f(x - r)} ${f(v + r)}V${f(v - r)}a${f(r)} ${f(r)} 0 0 1 ${f(2 * r)} 0V${f(v + r)}Z" fill="${cv(m, ZOLOTO)}" ${o(h * 0.012)}/>` + vpisat(fig, x - (uhoX(fig) - fig.x) * k, y, fig.w * k, h, m, h * 0.013); };
const nebo = (m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>`;
/** Карточка: шесть игрушек на двух ветках. */
export const naVetkah = (list, m) => nebo(m) + list.map((fig, i) => { const x = 18 + (i % 3) * 32; const r = Math.floor(i / 3); const h = Math.min(29.5, (28.5 * fig.h) / fig.w); const sdvig = (uhoX(fig) - fig.x - fig.w / 2) * (h / fig.h); return visit(fig, f(x + sdvig), 8 + r * 47, 15.5 + r * 47 + (29.5 - h) / 3 + (i % 3 === 1 ? 2 : 0), h, m); }).join('') + vetka(-4, 104, 10, m, 0.9) + vetka(-4, 104, 57, m, 0.9);

/* ---------- Выкройки: только контур, для фетра и фоамирана ---------- */
export const vykroyki = (nabor) => sheet(P, NABORY[nabor].map((fig, i) => vpisat(fig, 13 + (i % 2) * 96, 10 + Math.floor(i / 2) * 91, 88, 82, 'kontur', 0.8)).join('') + text('Обведите на фетре, фоамиране или картоне дважды: лицо и оборот.', 105, 285, 4.1, 's'));

/* ---------- Большие: лицо и оборот на двух листах ---------- */
export const BOLSHIE = { shar: NABORY.shary[0], snegovik: NABORY.zima[0], domik: NABORY.retro[2], zvezda: NABORY.pryaniki[2], konfeta: NABORY.sladosti[2], kozlik: NABORY.koza[3], 'ded-moroz': NABORY.ded[0] };
const zerk = (s) => `<g transform="translate(210 0) scale(-1 1)">${s}</g>`;
export const bolshaya2 = (fig, m) => {
  const k = Math.min(188 / fig.w, 246 / fig.h);
  const [ux, uy] = [105 + (uhoX(fig) - fig.x - fig.w / 2) * k, 26 + (verhY(fig) - fig.y) * k];
  const risunok = `<path d="M${f(ux - 10)} ${f(uy + 9)}V${f(uy - 7)}a10 10 0 0 1 20 0V${f(uy + 9)}Z" fill="${cv(m, ZOLOTO)}" ${o(0.9)}/><circle cx="${f(ux)}" cy="${f(uy - 7)}" r="3.4" fill="#fff" ${o(0.6)}/>` + vpisat(fig, 11, 26, 188, fig.h * k, m, 1);
  return [risunok, zerk(risunok)].map((s, i) => sheet(P, s + text(i ? 'Оборот' : 'Лицо', 14, 284, 4, 's l') + text('Вырежьте обе, между ними картон. Сверху прозрачный скотч, чтобы не размокла.', 32, 284, 4, 's l')));
};
export const kartBolshoj = (fig, m) => nebo(m) + visit(fig, 50 + (uhoX(fig) - fig.x - fig.w / 2) * Math.min(74 / fig.h, 86 / fig.w), 6, 18 + (74 - Math.min(74, (86 * fig.h) / fig.w)) / 3, Math.min(74, (86 * fig.h) / fig.w), m) + vetka(-4, 104, 10, m, 1.3);

/* ---------- Птичка: крылья-веер из гармошки ---------- */
const PT = { tulovo: G([[6, 30], [9, 16], [22, 8], [36, 13], [47, 25], [66, 28], [92, 30], [95, 40], [78, 56], [54, 64], [30, 60], [13, 46]]), hvost: T([[82, 32], [114, 10], [119, 22], [110, 30], [120, 40], [112, 50], [84, 46]], 5), klyuv: T([[12, 21], [-6, 29], [11, 36]], 2) };
const PTICY = [[GO, SI, '#ffffff'], [KR, '#a32c33', '#ffe1c9']];
const ptica = ([c, c2, bryuho]) => figura({ tela: [{ d: PT.klyuv, c: OR }, { d: PT.hvost, c: c2, sverhu: (m, lw) => lin('M92 32L112 18M94 38L113 38', lw) }, { d: PT.tulovo, c, sverhu: (m, lw) => klip(PT.tulovo, det('M0 52Q30 40 52 52Q74 58 96 40V80H0Z', bryuho, m, lw)) }], detali: (m, lw) => `<circle cx="22" cy="25" r="3.400" fill="#222"/><circle cx="21" cy="24" r="1.100" fill="#fff"/>` + det(E(29, 34, 4, 2.7), '#ff9db5', m, lw * 0.7) });
const SKLADOK = 10;
const krylya = (x, y, w, h, [c, c2, b], m) => { const d = `M0 0H${w}V${h}H0Z`; const sh = h / SKLADOK; return at(x, y, det(d, c, m, 0.6) + [0, w - 13].map((a) => det(`M${a} 0h13V${h}h-13Z`, c2, m, 0.45)).join('') + [16, w - 20].map((a) => det(`M${a} 0h4V${h}h-4Z`, b, m, 0.4)).join('') + Array.from({ length: SKLADOK }, (_, i) => [28, w / 2, w - 28].map((a) => det(`M${f(a - 2.4)} ${f(sh * (i + 0.5))}l2.400 -2.400l2.400 2.400l-2.400 2.400Z`, b, m, 0.35)).join('')).join('') + sgib(Array.from({ length: SKLADOK - 1 }, (_, i) => `M0 ${f(sh * (i + 1))}H${w}`).join('')) + lin(d, 0.7)); };
const SHCHEL = (x, y, k) => rez(`M${f(x + 46 * k)} ${f(y + 40 * k)}h11`);
export const ptichka = (m) => {
  const k = 0.72;
  const polovinki = PTICY.map((q, r) => { const fig = ptica(q); const y = 12 + r * 48; const pol = (x) => vpisat(fig, x, y, 126 * k, 57 * k, m, 0.6); const [x0, y0] = [12 - fig.x * k, y - fig.y * k]; return pol(12) + SHCHEL(x0, y0, k) + `<g transform="translate(210 0) scale(-1 1)">${pol(12)}${SHCHEL(x0, y0, k)}</g>`; }).join('');
  return sheet(P, polovinki + krylya(11, 110, 92, 84, PTICY[0], m) + krylya(107, 110, 92, 84, PTICY[1], m) + kak(['1. Вырежьте половинки птички и склейте, внутрь вложите нитку.', '2. Прорежьте розовую линию насквозь. Это делает взрослый.', '3. Прямоугольник сложите гармошкой по пунктирам.', '4. Проденьте гармошку в прорезь до середины.', '5. Расправьте веером вверх. Верхние края двух вееров', '    склейте между собой над спинкой.', '6. Повесьте: птичка полетит. На листе их две.'], 14, 206, 4.6, 9.4) + `<g transform="translate(150 216) scale(.44)">${pticaGotova(0, m)}</g>`);
};
/** Веер из складок: центр, радиусы, от угла a0 до a1. */
const veer = (cx, cy, rx, ry, a0, a1, n, [c, c2, b], m, lw) => { const t = (r, a) => `${f(cx + rx * r * Math.cos((a * Math.PI) / 180))} ${f(cy + ry * r * Math.sin((a * Math.PI) / 180))}`; const st = (a1 - a0) / n; return Array.from({ length: n }, (_, i) => { const [p, q] = [a0 + i * st, a0 + (i + 1) * st]; const kol = (r1, r2, cc) => `<path d="M${t(r1, p)}L${t(r2, p)}L${t(r2, q)}L${t(r1, q)}Z" fill="${cv(m, cc)}"/>`; return kol(0, 1, c) + kol(0.62, 0.7, b) + kol(0.76, 1, c2) + (m === C && i % 2 ? `<path d="M${cx} ${cy}L${t(1, p)}L${t(1, q)}Z" fill="#24425c" opacity=".16"/>` : '') + lin(`M${cx} ${cy}L${t(1, p)}L${t(1, q)}Z`, lw); }).join(''); };
export function pticaGotova(n, m) { const q = PTICY[n]; return veer(58, 40, 28, 58, 270, 356, 7, q, m, 0.8) + vpisat(ptica(q), -6, 8, 126, 57, m, 1.1) + veer(58, 41, 31, 59, 188, 270, 7, q, m, 0.8) + `<path d="M58 -18V-44" ${o(0.9)}/>`; }

/* ---------- Конфета с сюрпризом: обёртка на втулку ---------- */
const OB = { ng: [KR, BE, ZE], zima: [SI, BE, GO] };
const obertka = (w, h, [c, b, z], m) => { const d = `M0 0H${w}V${h}H0Z`; const [x1, x2] = [48, w - 48]; return det(d, c, m, 0.5) + klip(d, [0, x2].map((x) => at(x, 0, UZOR.poloski(48, h, m, 0.45, b))).join('') + det(`M${x1} 0H${x2}V${h}H${x1}Z`, b, m, 0.5) + klip(`M${x1} 0H${x2}V${h}H${x1}Z`, Array.from({ length: 7 }, (_, r) => Array.from({ length: 5 }, (_, i) => { const [x, y] = [x1 + 10 + i * 19 + (r % 2 ? 9.5 : 0), 12 + r * 21.4]; return (i + r) % 2 ? snezhok(x, y, 7.4, c, m, 0.6) : zvyozdochka(x, y, 6.4, z === ZE ? ZE : ZH, m, 0.5); }).join('')).join('')) + [x1, x2 - 6].map((x) => det(`M${x} 0h6V${h}h-6Z`, z, m, 0.45)).join('')); };
export const konfetaS = (vid, m) => { const [w, h] = [190, 148]; return sheet(P, at(10, 10, obertka(w, h, OB[vid], m) + `<rect y="${h}" width="${w}" height="8" fill="#fff" ${o(0.5)}/>` + text('клей', w / 2, h + 5.4, 3.6, 's') + sgib(`M48 0V${h}M${w - 48} 0V${h}M0 ${h}H${w}`) + `<path d="${Array.from({ length: 23 }, (_, i) => `M0 ${f((i + 1) * 6.4)}H38M${w} ${f((i + 1) * 6.4)}H${w - 38}`).join('')}" stroke="#222" stroke-width=".35" stroke-dasharray="3 1.4"/>` + lin(`M0 0H${w}V${h}H0Z`, 0.7)) +
  kak(['1. Вырежьте обёртку. Края надрежьте бахромой по чёрточкам.', '2. Оберните втулку от туалетной бумаги, белый край приклейте.', '3. Один конец завяжите ленточкой по пунктиру.', '4. Внутрь положите конфету, записку или маленький подарок.', '5. Завяжите второй конец и повесьте на ёлку.', 'Втулки нет? Сверните её из картона: длина 9 см, диаметр 4,5.'], 14, 184, 4.7, 9.2) + [[146, 200, KR, 'СЮРПРИЗ'], [178, 200, ZE, '2027'], [146, 250, SI, 'ТЕБЕ'], [178, 250, OR, 'УРА!']].map(([x, y, c, t]) => at(x, y, det(put(skruglit(zvezdaT(0, 0, 21, 12, 0.84), 2.4)), c, m, 0.6) + `<circle r="14.600" fill="#fff" ${o(0.45)}/>` + text(t, 0, 2, t.length > 5 ? 5 : 7.4)), ).join('').replace(/translate\((146|178) (200|250)\)/g, (s, x, y) => `translate(${x === '146' ? 158 : 187} ${y === '200' ? 242 : 271}) scale(.65)`) + `<g transform="translate(18 236) scale(.94)">${konfetaGotova(vid, m)}</g>`); };
export function konfetaGotova(vid, m) { const [c, b, z] = OB[vid]; const konec = (s) => { const x = s < 0 ? 24 : 76; return Array.from({ length: 7 }, (_, i) => { const a = (-48 + i * 16) * (Math.PI / 180); const [dx, dy] = [s * Math.cos(a) * 21, Math.sin(a) * 21]; const n = 2.9; return det(`M${x} ${f(27 + (i - 3) * 1.1 - 0.7)}L${f(x + dx + Math.sin(a) * s * n)} ${f(27 + dy - Math.cos(a) * n)}L${f(x + dx - Math.sin(a) * s * n)} ${f(27 + dy + Math.cos(a) * n)}L${x} ${f(27 + (i - 3) * 1.1 + 0.7)}Z`, i % 2 ? b : c, m, 0.5); }).join('') + det(E(x, 27, 2.6, 5), z, m, 0.6); }; const telo = 'M26 27Q26 13 34 12H66Q74 13 74 27Q74 41 66 42H34Q26 41 26 27Z'; return konec(-1) + konec(1) + det(telo, b, m, 0.8) + klip(telo, [[36, 20], [50, 27], [64, 20], [36, 35], [64, 35], [50, 13], [50, 41]].map(([x, y], i) => (i % 2 ? zvyozdochka(x, y, 3.8, z === ZE ? ZE : ZH, m, 0.5) : snezhok(x, y, 4.6, c, m, 0.5))).join('') + det('M26 8H31V46H26Z', z, m, 0.5) + det('M69 8H74V46H69Z', z, m, 0.5) + (m === C ? '<path d="M26 34Q50 41 74 34V46H26Z" fill="#24425c" opacity=".12"/>' : '')) + lin(telo, 0.9); }

/* ---------- Подарочек: кубик с лентой ---------- */
const gran = (a, [c, lenta, u, c2], m) => { const d = `M0 0H${a}V${a}H0Z`; const w = a * 0.2; return det(d, c, m, 0.5) + klip(d, `<g transform="scale(${f(a / 60)})">${UZOR[u](60, 60, m, 0.5, c2)}</g>`) + det(`M${f(a / 2 - w / 2)} 0h${f(w)}V${a}h${f(-w)}Z`, lenta, m, 0.5) + det(`M0 ${f(a / 2 - w / 2)}H${a}v${f(w)}H0Z`, lenta, m, 0.5) + lin(d, 0.6); };
const POD = [KR, ZH, 'goroh', BE];
const bantik = (m, k = 1) => `<g transform="scale(${k})">${[-1, 1].map((s) => det(`M0 0C${s * 12} -17 ${s * 32} -15 ${s * 29} 0C${s * 32} 15 ${s * 12} 13 0 0Z`, ZH, m, 0.7) + lin(`M${s * 4} -1Q${s * 14} -5 ${s * 22} -5`, 0.5)).join('')}${det(okrugl(-5.5, -6, 11, 12, 3), OR, m, 0.7)}</g>`;
export const podarochek = (m) => { const a = 42; const [x, y] = [14, 60]; const k = 8; const kl = (x1, y1, x2, y2, nx, ny) => { const [dx, dy] = [(x2 - x1) * 0.14, (y2 - y1) * 0.14]; return `<path d="M${x1} ${y1}L${f(x1 + dx + nx * k)} ${f(y1 + dy + ny * k)}L${f(x2 - dx + nx * k)} ${f(y2 - dy + ny * k)}L${x2} ${y2}Z" fill="#fff" ${o(0.5)}/>`; }; const X = x + a; return sheet(P, kl(x + 4 * a, y, x + 4 * a, y + a, 1, 0) + kl(X, y - a, X, y, -1, 0) + kl(X + a, y - a, X + a, y, 1, 0) + kl(X, y - a, X + a, y - a, 0, -1) + kl(X, y + a, X, y + 2 * a, -1, 0) + kl(X + a, y + a, X + a, y + 2 * a, 1, 0) + kl(X, y + 2 * a, X + a, y + 2 * a, 0, 1) + [0, 1, 2, 3].map((i) => at(x + i * a, y, gran(a, POD, m))).join('') + at(X, y - a, gran(a, POD, m)) + at(X, y + a, gran(a, POD, m)) + sgib([1, 2, 3, 4].map((i) => `M${x + i * a} ${y}V${y + a}`).join('') + `M${X} ${y}H${X + a}M${X} ${y + a}H${X + a}`) + text('клей', x + 4 * a + 4, y + a / 2, 3, 's', ` transform="rotate(90 ${x + 4 * a + 4} ${y + a / 2})"`) + at(58, 196, bantik(m, 1.4)) + text('бантик', 58, 222, 3.6, 's') + kak(['1. Вырежьте кубик вместе с белыми клапанами', '    и бантик.', '2. Согните по всем пунктирам и рёбрам.', '3. Клапаны внутрь, намажьте клеем и соберите.', '4. Перед последней гранью проколите середину', '    и проденьте нитку с узелком внутри.', '5. Бантик приклейте сверху, рядом с ниткой.'], 104, 184, 4.6, 8.6) + `<g transform="translate(26 226) scale(.56)">${podarokGotov(m)}</g>` + text('Внутрь поместится конфета или записка.', 104, 256, 4.2, 's l')); };
export function podarokGotov(m) { const a = 34; const g = gran(a, POD, m); const ten = (op) => (m === C ? `<path d="M0 0H${a}V${a}H0Z" fill="#24425c" opacity="${op}"/>` : ''); return `<path d="M50 -2V30" ${o(0.9)}/><g transform="matrix(.866 .5 0 1 ${f(50 - a * 0.866)} 45)">${g}${ten(0.08)}</g><g transform="matrix(.866 -.5 0 1 50 ${45 + a * 0.5})">${g}${ten(0.2)}</g><g transform="matrix(.866 .5 -.866 .5 50 ${45 - a * 0.5})">${g}</g>` + at(50, 45, bantik(m, 0.5)); }

/* ---------- Сосулька с гранями: две пирамиды по шесть граней ---------- */
const GR = [['#7cc4ee', '#a9dbf6'], ['#ff8fb0', '#ffc1d3']];
const UG = 25;
const vee = (r, a) => [f(r * Math.sin((a * Math.PI) / 180)), f(r * Math.cos((a * Math.PI) / 180))];
const REB = 64;
const HOR = REB * Math.cos((UG / 2) * (Math.PI / 180));
const verh6 = ([c, c2], m, klap) => { const u = Array.from({ length: 7 }, (_, i) => -62.5 + i * UG); const t = u.map((a) => vee(REB, a)); return (klap ? [0, 1, 3, 4, 5].map((i) => { const [p, q] = [t[i], t[i + 1]]; const n = vee(1, u[i] + UG / 2); return `<path d="M${p[0]} ${p[1]}L${f(p[0] + n[0] * 6 + (q[0] - p[0]) * 0.16)} ${f(p[1] + n[1] * 6 + (q[1] - p[1]) * 0.16)}L${f(q[0] + n[0] * 6 - (q[0] - p[0]) * 0.16)} ${f(q[1] + n[1] * 6 - (q[1] - p[1]) * 0.16)}L${q[0]} ${q[1]}Z" fill="#fff" ${o(0.45)}/>`; }).join('') : '') + (() => { const n = vee(1, u[6] + 90); const p = t[6]; return `<path d="M0 0L${f(p[0] * 0.12 + n[0] * 6)} ${f(p[1] * 0.12 + n[1] * 6)}L${f(p[0] * 0.9 + n[0] * 6)} ${f(p[1] * 0.9 + n[1] * 6)}L${p[0]} ${p[1]}Z" fill="#fff" ${o(0.45)}/>`; })() + Array.from({ length: 6 }, (_, i) => { const d = `M0 0L${t[i].join(' ')}L${t[i + 1].join(' ')}Z`; const s = u[i] + UG / 2; return det(d, i % 2 ? c2 : c, m, 0.5) + [[20, 1.5], [33, 2.6], [47, 4]].map(([r, q], j) => { const [x, y] = vee(r, s); return j === 1 ? det(`M${x} ${f(y - q)}l${f(q * 0.75)} ${q}l${f(-q * 0.75)} ${q}l${f(-q * 0.75)} ${-q}Z`, ZH, m, 0.35) : snezhok(x, y, q * 1.4, '#ffffff', m, 0.4); }).join('') + ([54, 58].map((r) => { const [a, b] = [vee(r, u[i]), vee(r, u[i + 1])]; return `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 1 : 0.4}"/>`; }).join('')); }).join('') + sgib(u.slice(1, 6).map((_, i) => `M0 0L${t[i + 1].join(' ')}`).join('')) + lin(`M0 0L${t[0].join(' ')}${t.slice(1).map((p) => `L${p.join(' ')}`).join('')}Z`, 0.7); };
const razvyortka = (q, m) => { const niz = f(2 * HOR); return `${verh6(q, m, true)}<g transform="translate(0 ${niz}) scale(1 -1)">${verh6(q, m, false)}</g>` + sgib(`M${vee(REB, -12.5).join(' ')}L${vee(REB, 12.5).join(' ')}`); };
export const kristall = (m) => sheet(P, at(70, 15, razvyortka(GR[0], m)) + at(70, 153, razvyortka(GR[1], m)) + kak(['Две сосульки.', '1. Вырежьте целиком,', '    с белыми клапанами.', '2. Согните по каждому', '    пунктиру.', '3. Склейте верхнюю', '    пирамидку, в кончик', '    вложите нитку.', '4. Склейте нижнюю.', '5. Белые клапаны', '    посередине заправьте', '    внутрь и прижмите.'], 146, 30, 4.4, 7.4) + `<g transform="translate(146 140) scale(.56)">${kristallGotov(0, m)}</g><g transform="translate(146 206) scale(.56)">${kristallGotov(1, m)}</g>`);
export function kristallGotov(n, m) { const [c, c2] = GR[n]; const x = [-24, -13, 13, 24]; const gr = (i, s) => { const [a, b] = [x[i], x[i + 1]]; const d = `M50 ${50 + s * 42}L${50 + a} 50L${50 + b} 50Z`; const mx = 50 + ((a + b) / 2) * 0.62; return det(d, i % 2 ? c2 : c, m, 0.8) + klip(d, snezhok(f(mx), 50 + s * 13, 3.4, '#fff', m, 0.4) + `<path d="M20 ${50 + s * 4}H80" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 1.2 : 0.4}"/>` + (m === C && i === 2 ? '<path d="M50 0H80V100H50Z" fill="#24425c" opacity=".14"/>' : '')) + lin(d, 0.8); }; return `<path d="M50 -4V9" ${o(0.8)}/>` + [0, 1, 2].flatMap((i) => [gr(i, -1), gr(i, 1)]).join(''); }

/* ---------- Картинки шагов ---------- */
const FONs = '<rect width="100" height="100" fill="#eaf3fb"/>';
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="#2b5f9e" stroke-width="1.900" stroke-linecap="round"/><path d="M-4 -3.600L2 0L-4 3.600Z" fill="#2b5f9e" transform="translate(${x} ${y}) rotate(${a})"/>`;
export const shagiDvoynye = () => { const fig = NABORY.zima[1]; return [
  FONs + `<g transform="translate(0 0)">${dvoynaya(fig, 46, 50, 40, 41, C, 0.7, 4)}</g>` + nozhnicy(80, 82, -58, 0.72),
  FONs + `<g transform="translate(0 8)">${dvoynaya({ ...fig, oborot: { ...fig, risunok: () => '' } }, 46, 34, 44, 44, C, 0.8, 4)}<g transform="translate(46 34) skewX(-18) scale(1 -.5) translate(-46 -34)">${vpisat(fig, 24, 38, 44, 44, C, 0.8)}</g></g>` + strelka('M78 16Q94 34 80 56', 79, 58, 128),
  FONs + `<path d="M46 12Q30 -2 50 -8Q70 -2 54 12" fill="none" ${o(0.9)}/>` + `<g opacity=".95">${vpisat({ ...fig, risunok: (r, lw) => fig.risunok('kontur', lw) }, 20, 14, 60, 72, C, 1)}</g>` + `<path d="${Array.from({ length: 7 }, (_, i) => `M${38 + i * 4} ${44 + (i % 2) * 3}l-5 8`).join('')}" stroke="#7cc4ee" stroke-width="2.600" stroke-linecap="round"/>` + text('клей', 50, 72, 7, 's') + lin('M48 10V30M52 10V30', 0.7),
  FONs + visit(fig, 50, 8, 22, 66, C) + vetka(-4, 104, 12, C, 1.4),
]; };
export const shagiPtichka = () => { const q = PTICY[0]; const fig = ptica(q); const polosy = (a, b) => `<g transform="translate(50 57) rotate(-38)">${[0, 1, 2, 3].map((i) => det(`M${a} ${i * 2.4 - 5}H${b}V${i * 2.4 - 2.6}H${a}Z`, i % 2 ? SI : GO, C, 0.6)).join('')}</g>`; return [
  FONs + vpisat(fig, 8, 8, 62, 34, C, 0.8) + `<path d="M36 28h8" stroke="#d6006f" stroke-width="1.600"/>` + `<g transform="translate(16 48) scale(.62)">${krylya(0, 0, 92, 70, q, C)}</g>` + nozhnicy(84, 78, -70, 0.66),
  FONs + Array.from({ length: 8 }, (_, i) => det(`M12 ${f(30 + i * 5)}L88 ${f(30 + i * 5)}L${i % 2 ? 92 : 84} ${f(35 + i * 5)}L${i % 2 ? 16 : 8} ${f(35 + i * 5)}Z`, i % 2 ? '#5fb0e0' : GO, C, 0.7)).join(''),
  FONs + polosy(0, 40) + vpisat(fig, 8, 30, 84, 48, C, 0.9) + polosy(-36, 0),
  FONs + `<g transform="translate(6 38) scale(.76)">${pticaGotova(0, C)}</g>` + vetka(-4, 104, 9, C, 1.1),
]; };
export const shagiKonfeta = () => [
  FONs + `<g transform="translate(8 12) scale(.44)">${obertka(190, 148, OB.ng, C)}<path d="${Array.from({ length: 22 }, (_, i) => `M0 ${(i + 1) * 6.4}H38M190 ${(i + 1) * 6.4}H152`).join('')}" stroke="#222" stroke-width="1.200"/>${lin('M0 0H190V148H0Z', 1.6)}</g>` + nozhnicy(66, 88, -150, 0.6),
  FONs + det('M22 34H78V66H22Z', '#ffffff', C, 0.9) + klip('M22 34H78V66H22Z', at(22, 34, `<g transform="scale(.5)">${Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, i) => snezhok(10 + i * 20 + (r % 2) * 10, 9 + r * 18, 6, KR, C, 0.6)).join('')).join('')}</g>`)) + det(E(78, 50, 5, 16), '#d8b98a', C, 0.9) + det(E(78, 50, 3.4, 12), '#8a6b45', C, 0.7) + det('M4 34H22V66H4Z', KR, C, 0.8) + lin(Array.from({ length: 6 }, (_, i) => `M4 ${38.6 + i * 4.6}H18`).join(''), 0.8),
  FONs + det('M24 34H76V66H24Z', '#ffffff', C, 0.9) + klip('M24 34H76V66H24Z', at(24, 34, `<g transform="scale(.5)">${Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, i) => snezhok(10 + i * 20 + (r % 2) * 10, 9 + r * 18, 6, KR, C, 0.6)).join('')).join('')}</g>`)) + det(E(76, 50, 5, 16), '#d8b98a', C, 0.9) + det(E(76, 50, 3.4, 12), '#8a6b45', C, 0.7) + [[92, 30, KR], [95, 52, ZE], [90, 72, ZH]].map(([x, y, c]) => det(E(x - 2, y, 4.6), c, C, 0.6)).join('') + strelka('M90 14Q74 8 78 34', 78, 36, 84) + [0, 1, 2, 3, 4].map((i) => det(`M23 ${46 + i * 1.8}L4 ${32 + i * 8}l2 6Z`, i % 2 ? '#ffffff' : KR, C, 0.6)).join('') + det(E(23, 50, 3, 7), ZE, C, 0.7),
  FONs + `<path d="M30 4V38M70 4V38" ${o(0.7)}/><g transform="translate(-6 18) scale(1.12)">${konfetaGotova('ng', C)}</g>` + vetka(-4, 104, 9, C, 1.1),
];

/* ---------- Большая картинка: ветки с игрушками ---------- */
export const lapa = (x1, x2, y, k) => { const yy = (x) => y - 5 * k * Math.sin(((x - x1) / (x2 - x1)) * Math.PI); const ryad = (shag, cveta, dl, sdvig) => Array.from({ length: Math.round((x2 - x1) / (shag * k)) }, (_, i) => { const x = x1 + sdvig + (i + 0.5) * shag * k; const s = i % 2 ? 1 : -1; const l = dl * k * (0.82 + ((i * 37) % 10) / 28); const a = (s * (18 + ((i * 53) % 24)) * Math.PI) / 180; return `<path d="M${f(x)} ${f(yy(x))}l${f(Math.sin(a) * l + 1.2 * k)} ${f(s * Math.cos(a) * l)}" stroke="${cveta[(i * 7) % cveta.length]}" stroke-width="${f(1.25 * k)}" stroke-linecap="round"/>`; }).join(''); return ryad(1.1, ['#2f7d55', '#37895f', '#2a7350'], 8.4, 0) + `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${f(y - 10 * k)} ${x2} ${y}" fill="none" stroke="#8a5a3a" stroke-width="${f(2 * k)}"/>` + ryad(1.5, ['#4bab78', '#5cba88', '#3f9d6b'], 6.6, 2); };
export const scenaIgrushki = () => {
  const r = [[NABORY.retro[1], 56, 64, 92], [NABORY.shary[2], 140, 56, 104], [NABORY.zveryata[2], 222, 76, 80], [NABORY.koza[0], 312, 58, 102], [NABORY.sladosti[0], 396, 70, 88], [NABORY.transport[1], 482, 68, 68]];
  const n = [[NABORY.zima[1], 50, 236, 96], [NABORY.pryaniki[0], 144, 226, 110], [NABORY.futbol[0], 232, 248, 74], [NABORY.zima[0], 408, 230, 112], [NABORY.shary[1], 492, 232, 104]];
  return `<defs><linearGradient id="igs" x2="0" y2="1"><stop stop-color="#dcebf8"/><stop offset="1" stop-color="#f6fafe"/></linearGradient></defs><rect width="540" height="360" fill="url(#igs)"/>` + Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 97) % 540}" cy="${(i * 61) % 360}" r="${1.4 + (i % 3)}" fill="#fff"/>`).join('') +
    r.map(([fig, x, y, h]) => visit(fig, x, 18, y, h, C)).join('') + n.map(([fig, x, y, h]) => visit(fig, x, 192, y, h, C)).join('') + `<g transform="translate(276 250) scale(.84)">${pticaGotova(1, C).replace('V-44', 'V-74')}</g>` + lapa(-10, 550, 36, 3) + lapa(-10, 550, 206, 3);
};
export { serdce, shar, slovo };
