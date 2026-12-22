// К 23 Февраля: поделки (site/shablony/podelki-na-23-fevralya/), танк (tank-iz-bumagi/), открытки (otkrytka-23-fevralya/). Размеры в миллиметрах.
// Фигурки — Gemini 22.12.2026 по нашим описаниям: scripts/risunki/zaschitniki/. Остальное нарисовано кодом.
// Запуск: node scripts/make-23-fevralya.mjs [obzor <png>] (нужен Edge).
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { P, sheet, text, rule } from './lib/listy.mjs';
import { writePdf, writeWebp, writeScene, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { figurki } from './lib/figurki.mjs';
import { otkrytka, oblozhka, risunok } from './lib/otkrytka.mjs';

const f = (v) => Number(v.toFixed(2));
const INK = '#222';
const C = { hk: '#93a35c', hk2: '#a9b873', hk3: '#75854a', t: '#4a4e55', t2: '#7d838c', z: '#f5c83a', z2: '#ffe38a', r: '#d8343f', s: '#2f6fb5', sv: '#d5e8fa', g: '#8fd0f5', w: '#fff' };
const line = (d, w = 0.7, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const fold = (d) => `<path d="${d}" fill="none" stroke="#777" stroke-width=".45" stroke-dasharray="2.4 1.8"/>`;
const fig = (d, c, w = 0.5) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const box = (x, y, w, h, c, r = 0, sw = 0.5) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`;
const krug = (x, y, r, c, sw = 0.5) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`;
const star = (x, y, r, q = 0.42, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2; const k = i % 2 ? r * q : r; return `${f(x + k * Math.cos(a))} ${f(y + k * Math.sin(a))}`; }).join('L') + 'Z';
const at = (x, y, inner, a = 0, k = 1) => `<g transform="translate(${f(x)} ${f(y)})${a ? ` rotate(${a})` : ''}${k === 1 ? '' : ` scale(${k})`}">${inner}</g>`;
const how = (list, y, x = 14, size = 4.6, step = 6.2) => list.map((s, i) => text(s, x, y + i * step, size, 'l')).join('');
const klej = (x, y, a = 0, size = 3) => `<text class="s" x="0" y="0" font-size="${size}" transform="translate(${f(x)} ${f(y)}) rotate(${a})">клей</text>`;
let ids = 0;
const inside = (d, inner) => { const id = `c${++ids}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const rect = (w, h) => `M0 0H${w}V${h}H0Z`;
/** Перенос рисунка грани: u, v — куда идут её оси, o — куда попадает левый верхний угол. */
const mat = (u, v, o, inner) => `<g transform="matrix(${[...u, ...v, ...o].map((n) => Number(n.toFixed(4))).join(' ')})">${inner}</g>`;

/** Готовый вид в углу листа: уменьшен, поэтому линии толще. */
const malen = (x, y, k, inner) => `<g transform="translate(${x} ${y}) scale(${k})">${inner.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${f(Math.max(Number(w), 0.55 / k * 0.55))}"`)}</g>`;

/* ---------- Танк: коробки без дна, грани рисуются один раз — для развёртки и для готового вида ---------- */
const pyatna = (w, h, color, seed) => color ? inside(rect(w, h), Array.from({ length: Math.ceil((w * h) / 420) }, (_, i) => { const [a, b] = [((i * 37 + seed * 13) % 100) / 100, ((i * 61 + seed * 29) % 100) / 100]; return `<path transform="translate(${f(a * w)} ${f(b * h)}) rotate(${(i * 71 + seed * 40) % 180})" d="M-9 0C-8 -6 2 -7 7 -4S11 4 4 5S-10 6 -9 0Z" fill="${sterzhen(color, i % 2 ? C.hk2 : C.hk3)}"/>`; }).join('')) : '';
const TANK = { L: 100, W: 62, H: 27, l: 46, w: 42, h: 19, tx: 20, stvol: 74 };
/** color: true — цветная, false — раскраска, { цвет: замена } — другая окраска. */
const sterzhen = (color, c) => (color ? color[c] ?? c : '#fff');
const ZIMA = { [C.hk]: '#e6ebef', [C.hk2]: '#ffffff', [C.hk3]: '#bcc6cf' };
const PESOK = { [C.hk]: '#d8bc84', [C.hk2]: '#e9d4a8', [C.hk3]: '#b9965c' };
const gran = {
  korpusVerh: (color) => { const { L, W, l, w, tx } = TANK; return `<rect width="${L}" height="${W}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(L, W, color, 1) + `<rect width="${L}" height="${W}" fill="none" stroke="${INK}" stroke-width=".5"/>` + [5, 9, 13].map((x) => line(`M${x} 12V${W - 12}`, 0.5)).join('') + box(76, 12, 14, 12, sterzhen(color, C.hk3), 2) + box(76, W - 24, 14, 12, sterzhen(color, C.hk3), 2) + `<rect x="${tx}" y="${(W - w) / 2}" width="${l}" height="${w}" fill="none" stroke="#555" stroke-width=".4" stroke-dasharray="1.6 1.4"/>`; },
  korpusBok: (color) => {
    const { L, H } = TANK;
    const top = 6;
    return `<rect width="${L}" height="${H}" fill="${sterzhen(color, C.hk)}"/>` + box(0, 0, L, top, sterzhen(color, C.hk3)) + `<rect x="1.6" y="${top + 1.4}" width="${L - 3.2}" height="${H - top - 2}" rx="9.4" fill="${sterzhen(color, C.t)}" stroke="${INK}" stroke-width=".5"/>` + `<rect x="3.9" y="${top + 3.7}" width="${L - 7.8}" height="${H - top - 6.6}" rx="7.2" fill="${sterzhen(color, C.hk2)}" stroke="${INK}" stroke-width=".5"/>` + `<rect x="2.7" y="${top + 2.5}" width="${L - 5.4}" height="${H - top - 4.2}" rx="8.3" fill="none" stroke="${color ? '#c9ccd1' : INK}" stroke-width="1.5" stroke-dasharray=".5 2.4"/>` +
      Array.from({ length: 5 }, (_, i) => krug(13.4 + i * 18.3, top + 10.9, 6.4, sterzhen(color, C.t2)) + krug(13.4 + i * 18.3, top + 10.9, 2.1, sterzhen(color, C.z))).join('') + `<rect width="${L}" height="${H}" fill="none" stroke="${INK}" stroke-width=".5"/>`;
  },
  korpusLob: (color) => { const { W, H } = TANK; return `<rect width="${W}" height="${H}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(W, H, color, 3) + [0, W - 12].map((x) => box(x, 6, 12, H - 6, sterzhen(color, C.t)) + Array.from({ length: 6 }, (_, i) => line(`M${x + 1.5} ${9.4 + i * 3.1}H${x + 10.5}`, 0.8, color ? '#c9ccd1' : INK)).join('')).join('') + box(0, 0, W, 6, sterzhen(color, C.hk3)) + [18, W - 18].map((x) => krug(x, 13, 3.4, sterzhen(color, C.z2))).join('') + line(`M${W / 2 - 6} 21a2.4 2.4 0 1 0 .1 0M${W / 2 + 6} 21a2.4 2.4 0 1 0 .1 0`, 0.7) + `<rect width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width=".5"/>`; },
  korpusKorma: (color) => { const { W, H } = TANK; return `<rect width="${W}" height="${H}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(W, H, color, 5) + [0, W - 12].map((x) => box(x, 6, 12, H - 6, sterzhen(color, C.t)) + Array.from({ length: 6 }, (_, i) => line(`M${x + 1.5} ${9.4 + i * 3.1}H${x + 10.5}`, 0.8, color ? '#c9ccd1' : INK)).join('')).join('') + box(0, 0, W, 6, sterzhen(color, C.hk3)) + box(16, 10, 13, 8, sterzhen(color, C.hk3), 4) + box(W - 29, 10, 13, 8, sterzhen(color, C.hk3), 4) + `<rect width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width=".5"/>`; },
  bashnyaVerh: (color) => { const { l, w } = TANK; return `<rect width="${l}" height="${w}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(l, w, color, 7) + `<rect width="${l}" height="${w}" fill="none" stroke="${INK}" stroke-width=".5"/>` + `<circle cx="17" cy="${w / 2}" r="9" fill="none" stroke="#555" stroke-width=".4" stroke-dasharray="1.6 1.4"/>` + box(33, 8, 7, 5, sterzhen(color, C.hk3), 1); },
  bashnyaBok: (color) => { const { l, h } = TANK; return `<rect width="${l}" height="${h}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(l, h, color, 9) + `<rect width="${l}" height="${h}" fill="none" stroke="${INK}" stroke-width=".5"/>` + fig(star(13, 9.8, 7), sterzhen(color, C.r)) + `<text x="32" y="14" font-size="12" font-weight="700" style="fill:${color ? '#fff' : '#fff'};stroke:${INK};stroke-width:.6;paint-order:stroke">23</text>`; },
  bashnyaLob: (color) => { const { w, h } = TANK; return `<rect width="${w}" height="${h}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(w, h, color, 11) + `<rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width=".5"/>` + `<circle cx="${w / 2}" cy="${h / 2}" r="4.4" fill="none" stroke="#555" stroke-width=".5" stroke-dasharray="1.6 1.2"/>` + box(5, 4, 6, 3.4, sterzhen(color, C.z2), 1); },
  bashnyaKorma: (color) => { const { w, h } = TANK; return `<rect width="${w}" height="${h}" fill="${sterzhen(color, C.hk)}"/>` + pyatna(w, h, color, 13) + `<rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width=".5"/>` + box(9, 4, w - 18, h - 8, sterzhen(color, C.hk3), 2); },
};
/** Развёртка коробки без дна: верх L × W, стенки высотой H; клапаны — у длинных стенок, dno — отгибы внизу, чтобы приклеить башню. */
const korobka = (x, y, L, W, H, [verh, bok, lob, korma], dno = 0) => {
  const k = 8;
  const ushi = [[0, -1], [L, 1]].flatMap(([a, q]) => [[-H, 0, 1], [W, W + H, -1]].map(([b0, b1]) => `M${a} ${b0 + 1}L${a + q * k} ${b0 + 4}V${b1 - 4}L${a} ${b1 - 1}Z`));
  const niz = dno ? [`M2 ${-H}L5 ${-H - dno}H${L - 5}L${L - 2} ${-H}Z`, `M2 ${W + H}L5 ${W + H + dno}H${L - 5}L${L - 2} ${W + H}Z`, `M${-H} 2L${-H - dno} 5V${W - 5}L${-H} ${W - 2}Z`, `M${L + H} 2L${L + H + dno} 5V${W - 5}L${L + H} ${W - 2}Z`] : [];
  return at(x, y, [...ushi, ...niz].map((d) => fig(d, '#fff', 0.5)).join('') +
    ushi.map((_, i) => klej([-k / 2 + 1, -k / 2 + 1, L + k / 2 + 1, L + k / 2 + 1][i], [-H / 2, W + H / 2, -H / 2, W + H / 2][i], -90, 2.8)).join('') +
    (dno ? klej(L / 2, -H - dno / 2 + 1, 0, 2.8) + klej(L / 2, W + H + dno / 2 + 1, 0, 2.8) : '') +
    verh + mat([1, 0], [0, 1], [0, W], bok) + mat([-1, 0], [0, -1], [L, 0], bok) + mat([0, -1], [1, 0], [L, W], lob) + mat([0, 1], [-1, 0], [0, 0], korma) +
    fold(`M0 0H${L}M0 ${W}H${L}M0 0V${W}M${L} 0V${W}` + ushi.map((d) => d.match(/^M([\d.-]+) ([\d.-]+)/)).map(([, a, b], i) => `M${a} ${b}V${i % 2 ? W + H - 1 : -1}`).join('') + (dno ? `M2 ${-H}H${L - 2}M2 ${W + H}H${L - 2}M${-H} 2V${W - 2}M${L + H} 2V${W - 2}` : '')));
};
const stvolShablon = (x, y, color) => {
  const { stvol: d } = TANK;
  // Трубочка вокруг карандаша: 26 мм в обхват и 4 мм под клей; слева лепестки, их приклеивают к башне
  return at(x, y, fig(`M0 0H${d}V30H0Z`, sterzhen(color, C.hk)) + `<rect x="${d - 14}" y="0" width="9" height="26" fill="${sterzhen(color, C.t)}" stroke="${INK}" stroke-width=".4"/><rect x="0" y="26" width="${d}" height="4" fill="#fff" stroke="${INK}" stroke-width=".4"/>` + klej(d / 2, 29.2, 0, 3) + fig(`M0 0H-7V26H0Z`, '#fff') + line('M-7 6.5H0M-7 13H0M-7 19.5H0', 0.5) + fold('M0 0V26'));
};
const EX = [0.866, 0.5];
const EY = [-0.866, 0.5];
const pt = (o, x, y, z) => [o[0] + x * EX[0] + y * EY[0], o[1] + x * EX[1] + y * EY[1] - z];
const izo = (o, L, W, H, [verh, bok, lob]) => mat(EX, [0, 1], pt(o, 0, W, H), bok) + mat([-EY[0], -EY[1]], [0, 1], pt(o, L, W, H), lob) + mat(EX, EY, pt(o, 0, 0, H), verh);
/** Готовый танк, вид спереди и сверху. o — дальний нижний угол корпуса. */
const tankGotov = (color, o = [0, 0], stage = 3) => {
  const { L, W, H, l, w, h, tx, stvol } = TANK;
  const g = Object.fromEntries(Object.entries(gran).map(([k, v]) => [k, v(color)]));
  const b = pt(o, tx, (W - w) / 2, H);
  const [a, z] = [pt(b, l, w / 2, h / 2), pt(b, l + stvol - 6, w / 2, h / 2)];
  const ten = [pt(o, 0, 0, 0), pt(o, L, 0, 0), pt(o, L, W, 0), pt(o, 0, W, 0)].map((q) => q.map(f).join(' ')).join('L');
  const luk = [pt(b, 17, w / 2, h), pt(b, 17, w / 2, h + 1.6)];
  return `<path d="M${ten}Z" fill="#0002" transform="translate(-6 5)"/>` + izo(o, L, W, H, [g.korpusVerh, g.korpusBok, g.korpusLob]) + (stage < 2 ? '' : izo(b, l, w, h, [g.bashnyaVerh, g.bashnyaBok, g.bashnyaLob])) + (stage < 3 ? '' :
    luk.map(([x, y], i) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="11" ry="6.4" fill="${i ? sterzhen(color, C.hk2) : INK}" stroke="${INK}" stroke-width=".5"/>`).join('') + line(`M${luk[1].map(f).join(' ')}m-4 0h8`, 1) +
    line(`M${a.map(f).join(' ')}L${z.map(f).join(' ')}`, 9.4) + line(`M${a.map(f).join(' ')}L${z.map(f).join(' ')}`, 8.4, sterzhen(color, C.hk)) + (() => { const [m, n] = [pt(b, l + stvol - 20, w / 2, h / 2), pt(b, l + stvol - 11, w / 2, h / 2)]; return `<path d="M${m.map(f).join(' ')}L${n.map(f).join(' ')}" stroke="${sterzhen(color, C.t)}" stroke-width="8.4" fill="none"/>`; })() + `<ellipse cx="${f(z[0] + 1)}" cy="${f(z[1] + 0.6)}" rx="2.8" ry="4.6" transform="rotate(8 ${f(z[0])} ${f(z[1])})" fill="${color ? '#2c2f33' : '#fff'}" stroke="${INK}" stroke-width=".5"/>`);
};
/** Обе развёртки рядом: первый шаг на странице. */
const tankDetali = (color) => {
  const { L, W, H, l, w, h } = TANK;
  const g = Object.fromEntries(Object.entries(gran).map(([k, v]) => [k, v(color)]));
  return korobka(0, 0, L, W, H, [g.korpusVerh, g.korpusBok, g.korpusLob, g.korpusKorma]) + korobka(-4, W + H + h + 14, l, w, h, [g.bashnyaVerh, g.bashnyaBok, g.bashnyaLob, g.bashnyaKorma], 6) + stvolShablon(80, W + H + 22, color);
};
const tankList = (color) => {
  const { L, W, H, l, w, h } = TANK;
  const g = Object.fromEntries(Object.entries(gran).map(([k, v]) => [k, v(color)]));
  return sheet(P, korobka(14 + H, 11 + H, L, W, H, [g.korpusVerh, g.korpusBok, g.korpusLob, g.korpusKorma]) +
    text('КОРПУС', 183, 24, 4, 's') + korobka(16 + h, 144 + h, l, w, h, [g.bashnyaVerh, g.bashnyaBok, g.bashnyaLob, g.bashnyaKorma], 6) + text('БАШНЯ', 110, 141, 4, 's') +
    stvolShablon(118, 150, color) + text('СТВОЛ', 158, 147, 4, 's') + krug(126, 198, 9, sterzhen(color, C.hk2)) + line('M121 198h10', 1) + text('ЛЮК', 126, 212.5, 3.6, 's') +
    how(['1. Вырежьте детали. Проведите по пунктиру пустой ручкой,', '   согните рисунком наружу.', '2. Склейте корпус: клапаны спрячьте внутрь.', '3. Склейте башню, приклейте её белыми', '   полосками на корпус.', '4. Ствол скрутите на карандаше. Лепестки', '   отогните, приклейте в кружок на башне.', '5. Сверху приклейте люк.'], 238) +
    malen(158, 232, 0.4, tankGotov(color)));
};

/** Тот же танк в 1,4 раза крупнее на двух листах: корпус 14 см в длину. */
const tankBolshoy = (color) => {
  const { L, W, H, l, w, h } = TANK;
  const g = Object.fromEntries(Object.entries(gran).map(([k, v]) => [k, v(color)]));
  const k = 1.4;
  return [
    sheet(P, `<g transform="translate(${105 + (W / 2) * k} ${137 - (L / 2) * k}) rotate(90) scale(${k})">${korobka(0, 0, L, W, H, [g.korpusVerh, g.korpusBok, g.korpusLob, g.korpusKorma])}</g>` + text('КОРПУС', 105, 268, 5, 's') + text('Сгибайте по пунктиру рисунком наружу. Клапаны спрячьте внутрь.', 105, 276, 4.6, 's')),
    sheet(P, `<g transform="translate(${14 + (h + 6) * k} ${12 + (h + 6) * k}) scale(${k})">${korobka(0, 0, l, w, h, [g.bashnyaVerh, g.bashnyaBok, g.bashnyaLob, g.bashnyaKorma], 6)}</g>` + text('БАШНЯ', 174, 20, 5, 's') + `<g transform="translate(24 158) scale(${k})">${stvolShablon(0, 0, color)}${krug(106, 12, 9, sterzhen(color, C.hk2))}${line('M101 12h10', 1)}</g>` + text('СТВОЛ', 80, 154, 5, 's') + text('ЛЮК', 172, 196, 5, 's') +
      how(['1. Вырежьте детали, согните по пунктиру.', '2. Склейте корпус и башню.', '3. Приклейте башню белыми полосками', '   на корпус, в пунктирную рамку.', '4. Ствол скрутите на толстом фломастере.', '   Лепестки отогните и приклейте к башне.', '5. Сверху приклейте люк.'], 226, 14, 5, 7) + malen(158, 226, 0.4, tankGotov(color))),
  ];
};

/* ---------- Самолёт: фюзеляж с двух сторон, крыло и хвост в прорези ---------- */
const FUZ = 'M4 40L2 7Q2 3 6 3H12Q15 3 17 6L36 27L88 25C94 13 116 13 124 25C146 26 172 30 176 38C172 46 148 51 126 51H56C36 50 16 45 4 40Z';
const SAM = { len: 178, niz: 51, slot: [73, 115, 41], hvost: [9, 31, 33] };
const fuzelyazh = (color) => {
  const c = (v) => sterzhen(color, v);
  return fig(FUZ, c(C.g), 0.6) + inside(FUZ, `<path d="M0 45H180V60H0Z" fill="${c('#5aa9e6')}"/>` + `<path d="M0 0H20L36 27H0Z" fill="${c(C.r)}"/>` + (color ? '' : line('M4 45H160M36 27L16 40', 0.5))) + fig('M92 25C97 16 114 16 119 25Z', c('#eaf6ff')) + line('M106 18.4V25', 0.5) + [44, 54, 64].map((x) => krug(x, 34.5, 2.9, c('#eaf6ff'))).join('') + fig(star(140, 37.5, 6), c(C.r)) + line(FUZ, 0.6) + line(`M${SAM.slot[0]} ${SAM.slot[2]}H${SAM.slot[1]}M${SAM.hvost[0]} ${SAM.hvost[2]}H${SAM.hvost[1]}`, 1.1);
};
const KRYLO = 'M10 0H178Q188 0 188 12V24Q188 36 172 37L104 40H84L16 37Q0 36 0 24V12Q0 0 10 0Z';
const krylo = (color) => fig(KRYLO, sterzhen(color, C.g), 0.6) + inside(KRYLO, [0, 164].map((x) => `<rect x="${x}" y="0" width="24" height="41" fill="${sterzhen(color, C.r)}"/>`).join('')) + line('M24 0.4V37M164 0.4V37', 0.5) + [48, 140].map((x) => fig(star(x, 19, 9), sterzhen(color, C.r))).join('') + line(KRYLO, 0.6) + `<path d="M91 0V40M97 0V40" fill="none" stroke="#777" stroke-width=".35" stroke-dasharray="1.6 1.4"/>`;
const STAB = 'M8 0H68Q76 0 76 8V14Q76 21 66 21H10Q0 21 0 14V8Q0 0 8 0Z';
const stab = (color) => fig(STAB, sterzhen(color, C.g), 0.6) + inside(STAB, [0, 64].map((x) => `<rect x="${x}" y="0" width="12" height="22" fill="${sterzhen(color, C.r)}"/>`).join('')) + line('M12 0.4V21M64 0.4V21', 0.5) + line(STAB, 0.6);
/** list — на листе: с белыми язычками, которыми винт держится на носу. */
const vint = (color, list) => (list ? fig('M-4 -2V-15H4V-2ZM-4 2V15H4V2Z', '#fff') + klej(0, -9, 0, 2.6) + klej(0, 11, 0, 2.6) : '') + fig('M0 -3C8 -7 22 -7 25 0C22 7 8 7 0 3C-8 7 -22 7 -25 0C-22 -7 -8 -7 0 -3Z', sterzhen(color, C.z), 0.6) + krug(0, 0, 3.4, sterzhen(color, C.r)) + (list ? fold('M-4 -4H4M-4 4H4') : '');
const samoletGotov = (color, o = [0, 0]) => {
  // Плоскость фюзеляжа — длина и высота, плоскость крыла — длина и ширина
  const F1 = [o[0], o[1]];
  const wing = (part) => { const u = EY; const v = [-EX[0], -EX[1]]; const p = pt(F1, SAM.slot[1], -94, 51 - SAM.slot[2]); return mat(u, v, p, inside(part ? 'M94 -2H190V44H94Z' : 'M-2 -2H94V44H-2Z', krylo(color))); };
  const tail = (part) => { const p = pt(F1, SAM.hvost[1], -38, 51 - SAM.hvost[2]); return mat(EY, [-EX[0], -EX[1]], p, inside(part ? 'M38 -2H80V24H38Z' : 'M-2 -2H38V24H-2Z', stab(color))); };
  return wing(false) + tail(false) + mat(EX, [0, 1], pt(F1, 0, 0, 51), fuzelyazh(color)) + wing(true) + tail(true) + mat([-EY[0], -EY[1]], [0, 1], pt(F1, 177, 0, 13), vint(color));
};
const samoletList = (color) => sheet(P, at(16, 10, fuzelyazh(color) + `<g transform="translate(0 102) scale(1 -1)">${fuzelyazh(color)}</g>` + `<path d="M58 51H124" stroke="#fff" stroke-width="1"/>` + fold('M56 51H126')) + at(11, 120, krylo(color)) + at(14, 170, stab(color)) + at(128, 182, vint(color, true)) + text('ВИНТ', 160, 183.4, 3.6, 's') + text('КРЫЛО', 105, 166.5, 3.6, 's') + text('ХВОСТ', 52, 196, 3.6, 's') +
  how(['1. Вырежьте детали. Фюзеляж согните по пунктиру', '   рисунком наружу и склейте половинки.', '2. Прорежьте чёрные линии: одну для крыла,', '   другую для хвоста. Это делает взрослый.', '3. Вставьте крыло и хвост до середины.', '4. У винта отогните белые язычки назад', '   и приклейте их к носу с двух сторон.', '5. Проденьте нитку сквозь спинку и подвесьте.'], 214) + malen(131, 219, 0.36, samoletGotov(color)));

/* ---------- Корабль-качалка: круг, сложенный пополам ---------- */
const KR = 76;
const bort = (color) => {
  const c = (v) => sterzhen(color, v);
  const d = `M${-KR} 0A${KR} ${KR} 0 0 0 ${KR} 0Z`;
  return inside(d, `<rect x="${-KR}" y="0" width="${2 * KR}" height="${KR}" fill="${c('#8ea3b8')}"/><rect x="${-KR}" y="42" width="${2 * KR}" height="40" fill="${c(C.r)}"/><rect x="${-KR}" y="39" width="${2 * KR}" height="4" fill="${c('#fff')}"/>`) + line(`M${f(-Math.sqrt(KR * KR - 39 * 39))} 39H${f(Math.sqrt(KR * KR - 39 * 39))}M${f(-Math.sqrt(KR * KR - 43 * 43))} 43H${f(Math.sqrt(KR * KR - 43 * 43))}`, 0.5) + [-44, -26, -8, 10].map((x) => krug(x, 20, 5.2, c('#eaf6ff'), 0.7)).join('') +
    line('M44 9a3 3 0 1 0 .1 0M44 15V32M38 19H50M34 25Q36 33 44 33Q52 33 54 25', 1.4) + line(d, 0.7);
};
const nadstrojka = (color) => {
  const c = (v) => sterzhen(color, v);
  return fig('M-46 14V-20H-30V-38H-9V-54H9V-38H34V-20H50V14Z', c('#c9d6e2'), 0.6) + `<rect x="-46" y="0" width="96" height="14" fill="#fff" stroke="${INK}" stroke-width=".5"/>` + klej(2, 9, 0, 4) + fold('M-46 0H50') + line('M-30 -20H34M-9 -38H9', 0.6) + [-38, -24, -10, 4, 18, 32].map((x) => box(x, -14, 8, 7, c('#eaf6ff'), 1.4)).join('') + [-23, -9, 5, 19].map((x) => box(x, -32, 8, 7, c('#eaf6ff'), 1.4)).join('') + box(-6, -50, 12, 7, c('#eaf6ff'), 1.4) + box(16, -52, 13, 14, c('#5d6f82')) + box(16, -52, 13, 4.4, c(C.r)) + box(-2.5, -84, 5, 30, c('#5d6f82')) +
    (color ? `<path d="M2.5 -84H29V-79H2.5Z" fill="#fff"/><path d="M2.5 -79H29V-74H2.5Z" fill="#2f5fb5"/><path d="M2.5 -74H29V-69H2.5Z" fill="#d8343f"/>` : line('M2.5 -79H29M2.5 -74H29', 0.4)) + line('M2.5 -84H29V-69H2.5Z', 0.6) + krug(-38, -25.6, 5, c(C.r)) + krug(-38, -25.6, 2.2, '#fff');
};
const korablGotov = (color) => nadstrojka(color).replace(/<rect x="-46" y="0"[^>]*>|<text[^>]*>клей<\/text>|<path d="M-46 0H50"[^>]*dasharray[^>]*>/g, '') + `<rect x="-47" y="0" width="98" height="15" fill="${sterzhen(color, '#8ea3b8')}"/>` + bort(color);
const korablList = (color) => sheet(P, at(105, 12 + KR, bort(color) + `<g transform="rotate(180)">${bort(color)}</g><path d="M${-KR + 1} 0H${KR - 1}" stroke="#fff" stroke-width="1"/>` + fold(`M${-KR} 0H${KR}`)) + at(76, 264, nadstrojka(color)) +
  how(['1. Вырежьте круг', '   и надстройку.', '2. Согните круг пополам', '   рисунком наружу.', '3. Приклейте белую полоску', '   внутрь, под сгиб.', '4. Толкните корабль:', '   он качается на волнах.'], 180, 134) + malen(168, 262, 0.3, korablGotov(color)));

/* ---------- Медали ---------- */
const medal = (words, color) => {
  const c = (v) => sterzhen(color, v);
  const long = Math.max(...words.map((s) => s.length), 5);
  const size = Math.min(10, 40 / (0.68 * long));
  return fig('M-19 0H19V26L0 38L-19 26Z', c(C.s), 0.6) + inside('M-19 0H19V26L0 38L-19 26Z', `<rect x="-7" y="0" width="14" height="40" fill="${c('#fff')}"/><rect x="-3" y="0" width="6" height="40" fill="${c(C.r)}"/>`) + (color ? '' : line('M-7 0.3V33M7 0.3V33M-3 0.3V35M3 0.3V35', 0.5)) + line('M-19 0H19V26L0 38L-19 26Z', 0.6) +
    krug(0, 63, 31, c(C.z), 0.7) + krug(0, 63, 26.6, c(C.z2), 0.5) + Array.from({ length: 28 }, (_, i) => { const a = (i * Math.PI) / 14; return `<circle cx="${f(28.8 * Math.cos(a))}" cy="${f(63 + 28.8 * Math.sin(a))}" r=".9" fill="${color ? '#c08a12' : INK}"/>`; }).join('') + fig(star(0, 48.5, 8.4), c(C.r), 0.6) +
    (words.length ? words.map((s, i) => text(s, 0, (words.length > 1 ? 67 : 70) + i * (size + 1.6), size)).join('') : line('M-20 66H20M-17 77H17', 0.4, '#888'));
};
const MED = [['ЛУЧШИЙ', 'ПАПА'], ['ЛУЧШИЙ', 'ДЕДУШКА'], ['САМЫЙ', 'СИЛЬНЫЙ'], ['САМЫЙ', 'СМЕЛЫЙ'], ['ЗОЛОТЫЕ', 'РУКИ'], ['НАШ', 'ЗАЩИТНИК']];
const medali = (color, list = MED) => sheet(P, list.map((w, i) => at(57 + (i % 2) * 96, 6 + Math.floor(i / 2) * 95.5, medal(w, color))).join(''));

/* ---------- Открытки-одежда: рубашка, китель, тельняшка ---------- */
const TELO = 'M8 24L39.5 11H73.5L105 24L136.5 11H170.5L202 24V157H8Z';
const PERED = 'M105 24L136.5 11H170.5L202 24V157H105Z';
const VOROT = 'M-17 0L-29 -13L-13 -29L0 -5L13 -29L29 -13L17 0V9H-17Z';
const vorot = (c, extra = '') => fig(VOROT, c, 0.6) + extra + `<rect x="-17" y="0" width="34" height="9" fill="#fff" stroke="${INK}" stroke-width=".5"/>` + klej(0, 6, 0, 3.6) + fold('M-17 0H17');
const GAL = 'M-7 0H7L5 11L12 84L0 98L-12 84L-5 11Z';
const galstuk = (c, art = '') => fig(GAL, c, 0.6) + inside(GAL, art) + line(GAL, 0.6) + line('M-5 11H5', 0.6);
const spina = text('Сделал(а)', 57, 60, 5, 's') + rule(28, 86, 73) + text('книжкой.рф', 57, 146, 3, 's');
/** Погон: острый конец — к воротнику. */
const pogon = (color) => { const c = (v) => sterzhen(color, v); return fig('M0 0H28L35 7L28 14H0Z', c('#6f7d45'), 0.6) + inside('M0 0H28L35 7L28 14H0Z', `<rect x="0" y="5.6" width="40" height="2.8" fill="${c(C.r)}"/>`) + (color ? '' : line('M0 5.6H33M0 8.4H33', 0.4)) + [6, 14.5, 23].map((x) => fig(star(x, 7, 3.7), c(C.z), 0.4)).join('') + line('M0 0H28L35 7L28 14H0Z', 0.6); };
const ODEZHDA = {
  rubashka: (color) => {
    const c = (v) => sterzhen(color, v);
    const pol = Array.from({ length: 27 }, (_, i) => `<path d="M${11.6 + i * 7.2} 8V160" stroke="${color ? '#9cc7ee' : '#bbb'}" stroke-width="${color ? 1.5 : 0.4}"/>`).join('');
    return inside(TELO, `<rect width="210" height="160" fill="${c(C.sv)}"/>${pol}`) + box(148.5, 11, 10, 146, c('#eaf4fd')) + Array.from({ length: 6 }, (_, i) => krug(153.5, 26 + i * 24, 2.3, c('#fff'))).join('') + inside(PERED, fig('M170 62H194V86L182 92L170 86Z', c('#eaf4fd'), 0.6) + line('M170 68H194', 0.5)) + line(TELO, 0.7) + `<rect x="22" y="48" width="70" height="34" rx="4" fill="#fff" stroke="${INK}" stroke-width=".4"/>` + spina + fold('M105 24V157') +
      at(43, 204, vorot(c(C.sv))) + at(86, 176, galstuk(c(C.r), Array.from({ length: 9 }, (_, i) => `<path d="M-14 ${20 + i * 11}L14 ${8 + i * 11}" stroke="${color ? '#fff' : INK}" stroke-width="${color ? 2.6 : 0.5}"/>`).join(''))) + at(116, 176, galstuk(c(C.s), Array.from({ length: 24 }, (_, i) => `<circle cx="${-8 + (i % 3) * 8 + (Math.floor(i / 3) % 2) * 4}" cy="${18 + Math.floor(i / 3) * 10}" r="1.7" fill="${c('#fff')}" stroke="${INK}" stroke-width="${color ? 0 : 0.4}"/>`).join(''))) + at(43, 240, fig('M0 -4L-24 -12Q-28 0 -24 12L0 4L24 12Q28 0 24 -12Z', c(C.r), 0.6) + box(-5, -5, 10, 10, c('#b3202b'), 2)) + text('или бабочка', 43, 260, 3.8, 's');
  },
  kitel: (color) => {
    const c = (v) => sterzhen(color, v);
    const zv = (x, y, r, k = C.z) => fig(star(x, y, r), c(k), 0.4);
    const nagr = (x, k) => box(x, 50, 7, 8, c([C.r, C.s, '#7cc58a'][k]), 0.6) + krug(x + 3.5, 62.4, 4, c(C.z)) + zv(x + 3.5, 62.4, 2.8, C.r);
    return fig(TELO, c('#8c9a5e'), 0.6) + line('M153.5 40V157', 0.6) + Array.from({ length: 5 }, (_, i) => krug(158, 50 + i * 24, 3, c(C.z)) + zv(158, 50 + i * 24, 2, C.z2)).join('') + [116, 170].map((x) => fig(`M${x} 74H${x + 24}V80L${x + 12} 85L${x} 80Z`, c('#7d8b51')) + line(`M${x} 80V102H${x + 24}V80`, 0.5) + krug(x + 12, 80, 1.6, c(C.z))).join('') + [170, 178.5, 187].map(nagr).join('') + zv(128, 60, 7, C.r) + [114, 168].map((x) => fig(`M${x} 122H${x + 28}V131H${x}Z`, c('#7d8b51'))).join('') + line(TELO, 0.7) + `<rect x="22" y="48" width="70" height="34" rx="4" fill="#fff" stroke="${INK}" stroke-width=".4"/>` + spina + fold('M105 24V157') +
      at(43, 204, vorot(c('#8c9a5e'), zv(-19, -14, 3.6) + zv(19, -14, 3.6))) + at(92, 176, galstuk(c('#59653a'))) + [186, 212].map((y) => at(124, y, pogon(color))).join('') + text('погоны', 142, 238, 3.8, 's');
  },
  telnyashka: (color) => {
    const c = (v) => sterzhen(color, v);
    const pol = Array.from({ length: 17 }, (_, i) => `<rect x="0" y="${14 + i * 9}" width="210" height="4.4" fill="${c(C.s)}" stroke="${color ? 'none' : INK}" stroke-width=".5"/>`).join('');
    const G = 'M-24 0L-40 -8L-6 -66L0 -72L6 -66L40 -8L24 0V9H-24Z';
    const yakor = krug(0, -21, 5, 'none', 2.2) + line('M0 -16V22M-11 -7H11M-20 6Q-16 24 0 24Q16 24 20 6M-24 10L-20 5L-14 9M24 10L20 5L14 9', 3);
    return inside(TELO, `<rect width="210" height="160" fill="#fff"/>${pol}`) + line(TELO, 0.7) + `<rect x="22" y="48" width="70" height="34" rx="4" fill="#fff" stroke="${INK}" stroke-width=".4"/>` + spina + fold('M105 24V157') +
      at(52, 252, fig(G, c(C.s), 0.6) + line('M-34 -9L-3.5 -61.5L0 -66L3.5 -61.5L34 -9M-30 -8.4L-1.8 -57.5L0 -60L1.8 -57.5L30 -8.4', color ? 1 : 0.5, color ? '#fff' : INK) + `<rect x="-24" y="0" width="48" height="9" fill="#fff" stroke="${INK}" stroke-width=".5"/>` + klej(0, 6, 0, 3.6) + fold('M-24 0H24')) + at(134, 214, krug(0, 0, 31, c('#fff'), 0.6) + yakor) + text('якорь на грудь', 134, 252, 3.8, 's');
  },
};
const ODET = {
  rubashka: ['1. Вырежьте всё. Согните открытку по пунктиру рисунком наружу.', '2. Воротник: белую полоску приклейте за верхний край спереди, углы отогните вперёд.', '3. Под воротник приклейте галстук. Поздравление напишите внутри.'],
  kitel: ['1. Вырежьте всё. Согните открытку по пунктиру рисунком наружу.', '2. Воротник: белую полоску приклейте за верхний край спереди, углы отогните вперёд.', '3. Приклейте галстук под воротник, погоны на плечи. Поздравление напишите внутри.'],
  telnyashka: ['1. Вырежьте всё. Согните открытку по пунктиру рисунком наружу.', '2. Воротник: белую полоску приклейте за верхний край спереди, остальное отогните вперёд.', '3. Приклейте якорь на грудь. Поздравление напишите внутри.'],
};
const odezhda = (n, color) => sheet(P, ODEZHDA[n](color) + how(ODET[n], 278, 14, 4, 5.2));
/** Как выглядит готовая: только лицевая сторона с воротником. */
const odezhdaGotova = (n, color) => {
  const all = ODEZHDA[n](color);
  const c = (v) => sterzhen(color, v);
  const id = `o${++ids}`;
  const pered = `<clipPath id="${id}"><path d="${PERED}"/></clipPath><g clip-path="url(#${id})">${all}</g>${line(PERED, 0.8)}`;
  const flip = (inner, w, h) => `<g transform="translate(153.5 11) scale(1 -1)">${inside(`M${-w} 0H${w}V${-h}H${-w}Z`, inner)}</g>`;
  const wing = { rubashka: fig(VOROT, c(C.sv), 0.6), kitel: fig(VOROT, c('#8c9a5e'), 0.6) + fig(star(-19, -14, 3.6), c(C.z), 0.4) + fig(star(19, -14, 3.6), c(C.z), 0.4), telnyashka: fig('M-24 0L-40 -8L-6 -66L0 -72L6 -66L40 -8L24 0V9H-24Z', c(C.s), 0.6) + line('M-34 -9L-3.5 -61.5L0 -66L3.5 -61.5L34 -9M-30 -8.4L-1.8 -57.5L0 -60L1.8 -57.5L30 -8.4', color ? 1 : 0.5, color ? '#fff' : INK) }[n];
  const tie = { rubashka: galstuk(c(C.r), Array.from({ length: 9 }, (_, i) => `<path d="M-14 ${20 + i * 11}L14 ${8 + i * 11}" stroke="${color ? '#fff' : INK}" stroke-width="${color ? 2.6 : 0.5}"/>`).join('')), kitel: galstuk(c('#59653a')), telnyashka: '' }[n];
  return `<g data-pole="-8 2 113 162" transform="translate(-105 0)">${pered}${tie ? at(153.5, 15, tie) : ''}${n === 'kitel' ? at(106, 24.6, pogon(color), -22.4, 0.88) + `<g transform="translate(201 24.6) scale(-1 1) rotate(-22.4) scale(.88)">${pogon(color)}</g>` : ''}${flip(wing, 42, 80)}</g>`;
};

/* ---------- Аппликации для малышей: лист-основа и лист с деталями ---------- */
const OBLAKO = 'M-26 10Q-36 10 -36 1Q-36 -8 -26 -8Q-23 -18 -11 -17Q-3 -26 9 -19Q21 -20 23 -9Q35 -8 34 2Q33 10 24 10Z';
const okr = (r) => `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`;
const pryam = (w, h, r = 0) => `M${-w / 2 + r} ${-h / 2}H${w / 2 - r}${r ? `Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + r}` : ''}V${h / 2 - r}${r ? `Q${w / 2} ${h / 2} ${w / 2 - r} ${h / 2}` : ''}H${-w / 2 + r}${r ? `Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - r}` : ''}V${-h / 2 + r}${r ? `Q${-w / 2} ${-h / 2} ${-w / 2 + r} ${-h / 2}` : ''}Z`;
const zvezdaVnutri = (color) => fig(star(0, 0.6, 8.6), color ? C.z : '#fff', 0.5);
/** Деталь: [номер, контур, цвет, места на основе [x, y], места на листе деталей [x, y], где номер на основе, рисунок поверх]. Клеят по номерам. */
const APPL = {
  tank: { fon: ['#eaf5fd', '#cfe3b4', 208], nebo: [[48, 78]], solnce: [172, 74], det: [
    [1, pryam(156, 42, 20), '#4a4e55', [[105, 194]], [[105, 38]]],
    [2, okr(12.5), '#c3c8cf', [[52, 194], [87.3, 194], [122.7, 194], [158, 194]], [[32, 176], [67, 176], [102, 176], [137, 176]]],
    [3, 'M-80 14L-60 -14H60L80 14Z', C.hk, [[105, 159]], [[105, 84]]],
    [4, 'M-38 17V-4Q-38 -17 -25 -17H25Q38 -17 38 -4V17Z', C.hk2, [[90, 128]], [[58, 128]], [-26, 2]],
    [5, pryam(64, 11, 2), C.hk3, [[160, 126]], [[148, 118]]],
    [6, okr(12), C.r, [[90, 128]], [[176, 145]], undefined, zvezdaVnutri],
  ] },
  samolet: { fon: ['#eaf5fd', '#eaf5fd', 260], nebo: [], solnce: [38, 71], det: [
    [1, 'M-24 24L-30 -26H-8L26 24Z', C.r, [[46, 122]], [[46, 98]], [-8, -4]],
    [2, 'M-76 0Q-76 -22 -44 -22H40Q80 -22 80 3Q80 22 40 22H-44Q-76 22 -76 0Z', C.s, [[100, 152]], [[105, 38]], [58, 2]],
    [3, 'M-34 -14H14L36 40H4Z', C.r, [[98, 166]], [[118, 84]], [8, 20]],
    [4, okr(8.5), '#fff6cf', [[84, 143], [108, 143], [132, 143]], [[28, 186], [56, 186], [84, 186]]],
    [5, 'M0 -32C8 -22 8 -8 3 0C8 8 8 22 0 32C-8 22 -8 8 -3 0C-8 -8 -8 -22 0 -32Z', C.z, [[184, 154]], [[180, 104]]],
    [6, OBLAKO, '#fff', [[150, 86], [62, 226]], [[54, 158], [146, 158]]],
  ] },
  korablik: { fon: ['#eaf5fd', '#bfe0f6', 212], nebo: [[160, 82]], solnce: [38, 74], extra: line('M84 122V72', 1.6), det: [
    [1, 'M-84 -21H84L58 23H-58Z', C.s, [[105, 190]], [[105, 42]], [17.5, 1]],
    [2, pryam(92, 30), '#f3f6f9', [[103, 154]], [[62, 90]]],
    [3, pryam(50, 24), C.z2, [[103, 127]], [[144, 86]]],
    [4, pryam(15, 28), C.r, [[114, 101]], [[184, 88]]],
    [5, okr(8.5), C.z, [[70, 189], [105, 189], [140, 189]], [[34, 132], [62, 132], [90, 132]]],
    [6, 'M0 0L34 10L0 20Z', C.r, [[84, 72]], [[116, 122]], [12, 12]],
    [7, 'M-94 14V-6Q-82 -18 -70 -6Q-58 6 -46 -6Q-34 -18 -22 -6Q-10 6 2 -6Q14 -18 26 -6Q38 6 50 -6Q62 -18 74 -6Q84 4 94 -6V14Z', '#6db3e8', [[105, 222]], [[105, 172]]],
  ] },
  vertolet: { fon: ['#eaf5fd', '#eaf5fd', 260], nebo: [], solnce: [172, 74], extra: line('M84 122V104M64 184L58 204M104 184L110 204', 2.4), det: [
    [1, 'M0 -9L80 -5V5L0 13Z', '#6d9a4a', [[110, 148]], [[18, 98]], [44, 2.6]],
    [2, 'M-50 2Q-48 -34 0 -36Q48 -36 50 0Q50 34 4 36Q-48 36 -50 2Z', '#8abf60', [[84, 154]], [[66, 48]], [-24, 18]],
    [3, 'M0 0H-34Q-32 -24 0 -26Z', '#d5eefc', [[78, 152]], [[160, 56]], [-13, -8]],
    [4, pryam(140, 10, 5), '#7d838c', [[84, 102]], [[105, 128]], [30, 2]],
    [5, okr(11), C.r, [[185, 148]], [[132, 98]]],
    [6, okr(12), C.r, [[108, 162]], [[170, 98]], undefined, zvezdaVnutri],
    [7, pryam(98, 9, 4.5), '#4a4e55', [[84, 208]], [[64, 156]]],
    [8, OBLAKO, '#fff', [[158, 234]], [[160, 166]]],
  ] },
};
const APPL_SLOVA = { tank: 'Танк', samolet: 'Самолёт', korablik: 'Кораблик', vertolet: 'Вертолёт' };
const applFon = ({ fon: [nebo, zemlya, y], nebo: tuchi, solnce, extra = '' }, color, id) => {
  const ram = pryam(190, 208, 8);
  return at(105, 154, inside(ram, `<rect x="-95" y="-104" width="190" height="208" fill="${color ? nebo : '#fff'}"/>` + (y < 258 ? `<path d="M-95 ${y - 154}Q-40 ${y - 162} 0 ${y - 154}T95 ${y - 156}V104H-95Z" fill="${color ? zemlya : '#fff'}" stroke="${color ? 'none' : INK}" stroke-width=".5"/>` : '')) + line(ram, 0.6)) +
    at(...solnce, krug(0, 0, 12, color ? C.z : '#fff') + Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0 -15V-19" stroke="${color ? '#e0a800' : INK}" stroke-width="1.4" stroke-linecap="round"/>`).join('')) + tuchi.map(([x, yy]) => at(x, yy, fig(OBLAKO, '#fff'), 0, 0.9)).join('') + extra;
};
/** gotovo — как выйдет: детали уже на местах. */
const applOsnova = (key, color, gotovo) => {
  const a = APPL[key];
  return applFon(a, color) + a.det.map(([, d, c, na, , , sverhu]) => na.map(([x, y]) => at(x, y, gotovo ? fig(d, sterzhen(color, c), 0.7) + (sverhu?.(color) ?? '') : `<path d="${d}" fill="#fff" fill-opacity=".72" stroke="#777" stroke-width=".5" stroke-dasharray="2 1.6"/>`)).join('')).join('') +
    (gotovo ? '' : a.det.map(([n, , , na, , [dx, dy] = [0, 2]]) => na.map(([x, y]) => text(n, x + dx, y + dy, 5.5, 's')).join('')).join(''));
};
const applList = (key, color) => {
  const a = APPL[key];
  return [
    sheet(P, `<text x="105" y="36" font-size="25" font-weight="700" style="fill:${color ? C.r : '#fff'};stroke:${INK};stroke-width:.8;paint-order:stroke">С 23 ФЕВРАЛЯ!</text>` + applOsnova(key, color) + text('Сделал(а)', 14, 276, 5.4, 'l') + rule(40, 150, 277)),
    sheet(P, a.det.map(([n, d, c, , gde, , sverhu]) => gde.map(([x, y]) => { const v = [...d.matchAll(/([MLQTC])([^MLQTCHVAZ]*)|H(-?[\d.]+)|V(-?[\d.]+)/g)]; const xs = v.flatMap((m) => (m[3] ? [Number(m[3])] : m[1] ? m[2].trim().split(/[ ,]+/).map(Number).filter((_, i) => i % 2 === 0) : [])); const left = d.includes('A') ? Number(d.match(/^M(-?[\d.]+)/)[1]) : Math.min(...xs); return at(x, y, fig(d, sterzhen(color, c), 0.6) + (sverhu?.(color) ?? '') + text(n, left - 4.4, 2, 5, 's')); }).join('')).join('') +
      how([color ? '1. Вырежьте детали.' : '1. Раскрасьте и вырежьте детали.', '2. Разложите их на первом листе по номерам.', '3. Приклейте по порядку: сначала 1, потом 2', '   и дальше.', '4. Подпишите и подарите папе.'], 222, 14, 6.4, 9.4) + `<g transform="translate(142 206) scale(.27)">${applOsnova(key, color, true)}</g>`),
  ];
};

/* ---------- Защитники: фигурки с опорой, пальчиковый театр, плакат, стенгазета ---------- */
const ZASCH = { letchik: 'ЛЁТЧИК', moryak: 'МОРЯК', tankist: 'ТАНКИСТ', pogranichnik: 'ПОГРАНИЧНИК', desantnik: 'ДЕСАНТНИК', vrach: 'ВРАЧ', sobaka: 'ОВЧАРКА', bogatyr: 'БОГАТЫРЬ' };
const { FIG, listy, naStsene } = figurki('zaschitniki', ZASCH, { plate: '#2f5d8c', strip: '#dce8f3', gray: '#4c6478' });
const stoim = (list, color, big = 1, kray) => list.map(([n, x, y]) => naStsene(n, x, y, color, false, big, kray)).join('');
const troe = (a, b, c, color) => `<g data-pole="-84 -120 168 126">${stoim([[a, -54, 0], [c, 52, 0], [b, 0, 0]], color)}</g>`;
const slova = (t, x, y, size, color, c = C.r) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" style="fill:${color ? c : '#fff'};stroke:${INK};stroke-width:${f(size / 32)};paint-order:stroke;stroke-linejoin:round">${t}</text>`;
const zemlya = (x0, x1, y, h, color) => {
  const verh = `M${x0} ${y}Q${(x0 * 3 + x1) / 4} ${y - h * 0.1} ${(x0 + x1) / 2} ${y}T${x1} ${y - 3}`;
  return color ? `<path d="${verh}V${y + h}H${x0}Z" fill="#cfe3b4"/>` : line(verh, 0.6);
};
const plakat = (color) => sheet(P, `<g transform="translate(105 148.5)">${inside(pryam(194, 281, 7), `<rect x="-97" y="-141" width="194" height="282" fill="${color ? '#e3f1fc' : '#fff'}"/>${zemlya(-97, 97, 66, 80, color)}`)}${line(pryam(194, 281, 7), 0.7)}</g>` +
  slova('С 23', 105, 48, 48, color) + slova('ФЕВРАЛЯ!', 105, 88, 38, color) + malen(20, 24, 0.17, samoletGotov(color)) + at(171, 14, medal([], color), 0, 0.36) +
  stoim([['letchik', 34, 196], ['moryak', 83, 196], ['tankist', 132, 196], ['pogranichnik', 178, 196]], color, 0.86, color ? undefined : 'none') + stoim([['desantnik', 40, 281], ['vrach', 88, 281], ['sobaka', 126, 281], ['bogatyr', 172, 281]], color, 0.8, color ? undefined : 'none') + text('книжкой.рф', 105, 286.6, 2.8, 's'), false);
/** Стенгазета 40 × 57 см: рамки под фото и подписи, внизу строй защитников. */
const gazeta = (color) => {
  const ramka = (x, y) => box(x, y, 120, 84, '#fff', 4, 1) + `<rect x="${x}" y="${y}" width="120" height="84" rx="4" fill="none" stroke="${color ? C.s : INK}" stroke-width="${color ? 3 : 1}"/>` + text('фото или рисунок', x + 60, y + 44, 7, 's') + fig(star(x + 4, y + 4, 9), sterzhen(color, C.r), 0.8) + rule(x + 8, x + 112, y + 99);
  return `<rect width="400" height="574" fill="${color ? '#e3f1fc' : '#fff'}"/>` + zemlya(0, 400, 500, 80, color) + slova('С 23', 200, 86, 100, color) + slova('ФЕВРАЛЯ!', 200, 158, 78, color) +
    malen(29, 34, 0.36, samoletGotov(color)) + at(346, 12, medal(['МЫ ВАМИ', 'ГОРДИМСЯ'], color), 0, 0.92) +
    [178, 294].flatMap((y) => [14, 140, 266].map((x) => ramka(x, y))).join('') + slova('СПАСИБО, ЧТО ВЫ РЯДОМ!', 200, 424, 24, color, C.s) +
    stoim([['letchik', 32, 552], ['moryak', 88, 552], ['tankist', 141, 552], ['pogranichnik', 192, 552], ['desantnik', 246, 552], ['vrach', 294, 552], ['sobaka', 330, 556], ['bogatyr', 369, 552]], color, 1.08, color ? undefined : 'none') + text('книжкой.рф', 384, 569, 3.8, 's');
};
const gazetaListy = (color) => {
  const all = gazeta(color);
  return [0, 1].flatMap((r) => [0, 1].map((c) => sheet(P, `<svg x="5" y="5" width="200" height="287" viewBox="${c * 200} ${r * 287} 200 287">${all}</svg>` +
    text(c ? 'отрежьте это поле' : 'сюда клей', 0, 0, 2.8, 's', ` transform="translate(${c ? 3.6 : 207.6} 148) rotate(-90)"`) + text(r ? 'отрежьте это поле' : 'сюда клей', 105, r ? 3.7 : 295.2, 2.8, 's') + text(`лист ${r * 2 + c + 1}`, r === c ? 20 : 190, r ? 295.2 : 3.7, 2.8, 's'), false)));
};
const kakStoyat = (color) => {
  const steps = [...(color ? [] : ['Раскрасьте фигурки.']), 'Приклейте лист на картон или печатайте на плотной бумаге.', 'Вырежьте по пунктиру вместе с полоской внизу.', 'Края полоски согните назад: фигурка встанет.', 'Играйте или подарите папе весь отряд.'];
  return text('КАК СОБРАТЬ', 20, 172, 8, 'b l') + steps.map((s, i) => text(`${i + 1}. ${s}`, 20, 186 + i * 10.4, 6, 'l')).join('') +
    `<g transform="translate(28 244)" fill="none" stroke="#222" stroke-width=".7" stroke-linejoin="round"><path d="M0 12H36" stroke-width="1.6"/><path d="M0 12L-3 0M36 12L39 0"/></g>` + text('полоска сверху', 46, 264, 4, 's');
};
/** Сценка для пальчикового театра: каждому по две строчки. */
export const SCENKA = [
  ['Лётчик', 'Самолёт взлетает ввысь.', 'Тучка, тучка, сторонись!'],
  ['Моряк', 'Ветер, волны и туман.', 'Сторожу я океан.'],
  ['Танкист', 'Мой тяжёлый танк силён,', 'Не боится кочек он.'],
  ['Пограничник', 'На границе я стою,', 'Берегу страну свою.'],
  ['Десантник', 'Парашют раскрылся мой,', 'Я лечу, как шар цветной!'],
  ['Врач', 'Если ранен кто в пути,', 'Я успею всех спасти.'],
  ['Овчарка', 'Гав! Держу я нос по ветру,', 'Чую след за километры.'],
  ['Богатырь', 'Сотни лет назад и я', 'Защищал свои края.'],
  ['Все вместе', 'Папы, дедушки, ура!', 'Вас поздравить нам пора!'],
];
const scenka = (color) => text(`${color ? 'Вырежьте' : 'Раскрасьте, вырежьте'}, оберните полоску вокруг пальца, примерьте и склейте кольцом.`, 105, 168, 4.8, 's') + text('СЦЕНКА «КТО НАС ЗАЩИЩАЕТ»', 105, 184, 8) +
  SCENKA.map(([who, a, b], i) => { const [x, y] = i < 8 ? [i % 2 ? 112 : 20, 197 + Math.floor(i / 2) * 20.5] : [66, 279]; return text(who, x, y, 5, 'b l', ' style="fill:#2f5d8c"') + text(a, x, y + 6, 5.2, 'l') + text(b, x, y + 12, 5.2, 'l'); }).join('');

/* ---------- Большие картинки страниц ---------- */
const scena = () => '<rect width="540" height="360" fill="#e9f2fa"/><rect y="262" width="540" height="98" fill="#dcbc93"/><rect y="262" width="540" height="2.4" fill="#c9a473"/>' + line('M205 0V52M268 0V60', 0.6, '#8a97a3') + `<g transform="translate(212 48) scale(.62)">${samoletGotov(true)}</g>` +
  at(66, 92, odezhdaGotova('rubashka', true), -4, 1) + at(486, 0, line('M0 0V14', 0.6, '#8a97a3') + at(0, 12, medal(['ЛУЧШИЙ', 'ПАПА'], true))) +
  stoim([['letchik', 238, 294], ['moryak', 299, 292], ['pogranichnik', 353, 294], ['desantnik', 407, 292], ['bogatyr', 470, 294], ['sobaka', 196, 312]], true, 1.24) + `<g transform="translate(92 252) scale(.82)">${tankGotov(true)}</g>` + `<g transform="translate(428 318) scale(.44)">${korablGotov(true)}</g>`;
const scenaTank = () => '<rect width="540" height="360" fill="#e9f2fa"/><rect y="196" width="540" height="164" fill="#dcbc93"/><rect y="196" width="540" height="2.4" fill="#c9a473"/>' + `<g transform="translate(150 116) scale(1.05)">${tankGotov(ZIMA)}</g><g transform="translate(396 116) scale(1.05)">${tankGotov(PESOK)}</g><g transform="translate(258 176) scale(1.5)">${tankGotov(true)}</g>`;

const SHAGI = [() => tankDetali(true), () => tankGotov(true, [0, 0], 1), () => tankGotov(true, [0, 0], 2), () => tankGotov(true)];
const SETS = {
  pape: [
    ['otkrytka-rubashka', [odezhda('rubashka', true)], 'Открытка-рубашка', 'Открытка на 23 Февраля: рубашка с галстуком, шаблон', () => odezhdaGotova('rubashka', true)],
    ['otkrytka-rubashka-raskraska', [odezhda('rubashka', false)], 'Рубашка, раскраска', 'Открытка на 23 Февраля: рубашка с галстуком, раскраска', () => odezhdaGotova('rubashka', false)],
    ['otkrytka-kitel', [odezhda('kitel', true)], 'Открытка-китель', 'Открытка на 23 Февраля: военный китель, шаблон', () => odezhdaGotova('kitel', true)],
    ['otkrytka-kitel-raskraska', [odezhda('kitel', false)], 'Китель, раскраска', 'Открытка на 23 Февраля: военный китель, раскраска', () => odezhdaGotova('kitel', false)],
    ['otkrytka-telnyashka', [odezhda('telnyashka', true)], 'Открытка-тельняшка', 'Открытка на 23 Февраля: тельняшка моряка, шаблон', () => odezhdaGotova('telnyashka', true)],
    ['otkrytka-telnyashka-raskraska', [odezhda('telnyashka', false)], 'Тельняшка, раскраска', 'Открытка на 23 Февраля: тельняшка моряка, раскраска', () => odezhdaGotova('telnyashka', false)],
    ['medali', [medali(true)], 'Медали: 6 штук', 'Медали на 23 Февраля папе и дедушке, распечатать'],
    ['medali-raskraska', [medali(false)], 'Медали, раскраска', 'Медали на 23 Февраля, раскраска'],
    ['medali-pustye', [medali(true, [[], [], [], [], [], []])], 'Медали: впиши сам', 'Медали на 23 Февраля без надписи, шаблон'],
  ],
  tank: [
    ['tank-obyomnyy', [tankList(true)], 'Объёмный танк', 'Поделка на 23 Февраля: объёмный танк из бумаги, шаблон', () => tankGotov(true)],
    ['tank-obyomnyy-raskraska', [tankList(false)], 'Танк, раскраска', 'Объёмный танк из бумаги, раскраска', () => tankGotov(false)],
    ['tank-zimniy', [tankList(ZIMA)], 'Зимний танк', 'Белый зимний танк из бумаги, шаблон', () => tankGotov(ZIMA)],
    ['tank-pesochnyy', [tankList(PESOK)], 'Песочный танк', 'Песочный танк из бумаги, шаблон', () => tankGotov(PESOK)],
    ['tank-bolshoy', tankBolshoy(true), 'Большой танк, 2 листа', 'Большой танк из бумаги на двух листах А4', () => tankGotov(true)],
    ['tank-bolshoy-raskraska', tankBolshoy(false), 'Большой танк, раскраска', 'Большой танк из бумаги, раскраска', () => tankGotov(false)],
  ],
  tehnika: [
    ['samolet', [samoletList(true)], 'Самолёт', 'Поделка на 23 Февраля: самолёт из бумаги, шаблон', () => samoletGotov(true)],
    ['samolet-raskraska', [samoletList(false)], 'Самолёт, раскраска', 'Самолёт из бумаги, шаблон-раскраска', () => samoletGotov(false)],
    ['korabl-kachalka', [korablList(true)], 'Корабль-качалка', 'Поделка на 23 Февраля: корабль из бумаги, который качается', () => korablGotov(true)],
    ['korabl-kachalka-raskraska', [korablList(false)], 'Корабль, раскраска', 'Корабль-качалка из бумаги, раскраска', () => korablGotov(false)],
  ],
  zaschitniki: [
    ['figurki-zaschitnikov', listy('stoit', true, [undefined, kakStoyat(true)]), 'Фигурки, 8 штук', 'Поделка на 23 Февраля: фигурки защитников из бумаги', () => troe('letchik', 'moryak', 'pogranichnik', true)],
    ['figurki-zaschitnikov-raskraska', listy('stoit', false, [undefined, kakStoyat(false)]), 'Фигурки, раскраска', 'Фигурки защитников из бумаги, раскраска', () => troe('letchik', 'moryak', 'pogranichnik', false)],
    ['palchikovyy-teatr-zaschitniki', listy('palec', true, [scenka(true)]), 'Пальчиковый театр', 'Пальчиковый театр «Защитники» к 23 Февраля', () => troe('desantnik', 'tankist', 'bogatyr', true)],
    ['palchikovyy-teatr-zaschitniki-raskraska', listy('palec', false, [scenka(false)]), 'Театр, раскраска', 'Пальчиковый театр «Защитники», раскраска', () => troe('desantnik', 'tankist', 'bogatyr', false)],
  ],
  gazeta: [
    ['stengazeta-23-fevralya', gazetaListy(true), 'Стенгазета, 4 листа', 'Стенгазета на 23 Февраля: шаблон из 4 листов А4', () => `<g data-pole="0 0 400 574">${gazeta(true)}</g>`],
    ['stengazeta-23-fevralya-raskraska', gazetaListy(false), 'Стенгазета-раскраска', 'Стенгазета на 23 Февраля: раскраска из 4 листов А4', () => `<g data-pole="0 0 400 574">${gazeta(false)}</g>`],
    ['plakat-23-fevralya', [plakat(true)], 'Плакат на А4', 'Плакат на 23 Февраля, распечатать на А4'],
    ['plakat-23-fevralya-raskraska', [plakat(false)], 'Плакат, раскраска', 'Плакат на 23 Февраля, раскраска'],
  ],
  applikacii: Object.entries(APPL_SLOVA).flatMap(([k, t]) => [true, false].map((color) => [`applikaciya-${k}${color ? '' : '-raskraska'}`, applList(k, color), color ? t : `${t}, раскраска`, `Аппликация на 23 Февраля «${t}»${color ? ', шаблон с деталями' : ', раскраска'}`, () => applOsnova(k, color, true)])),
};

/* ---------- Открытки: лист складывается вчетверо ---------- */
const VO = 'С 23 Февраля!';
const FON = `<clipPath id="fon"><rect x="7" y="7" width="91" height="134.5" rx="5"/></clipPath><g clip-path="url(#fon)"><rect width="105" height="149" fill="#e3f1fc"/>${zemlya(0, 105, 112, 40, true)}</g>`;
const kontur = (n) => { const { w, h, k, d } = FIG[n]; const s = Math.min(101 / (h - 52), 82 / (w - 52)); return `<path transform="translate(${f(52.5 - (w * s) / 2)} ${f(135 - (h - 26) * s)}) scale(${s / k})" d="${d}" fill="#111" fill-rule="evenodd"/>`; };
const geroy = (n) => { const { h, stoit: v } = FIG[n]; const big = 99 / ((h - 52) * v.mm); return naStsene(n, 52.5, 135, true, false, Math.min(big, n === 'bogatyr' ? 0.86 : 9)); };
const GEROI = { letchik: 'Лётчик', moryak: 'Моряк', tankist: 'Танкист', pogranichnik: 'Пограничник', desantnik: 'Десантник', bogatyr: 'Богатырь', sobaka: 'Служебная собака' };
const OTKRYTKI = {
  cvetnye: Object.entries(GEROI).map(([n, name]) => [`otkrytka-23-${n}`, name, otkrytka({ title: VO, art: geroy(n), start: 'Желаю тебе', fon: FON, cvet: C.r, podpis: 'Открытку сделал(а)' })]),
  raskraski: [
    ['otkrytka-23-pape', 'Папе', otkrytka({ title: 'Любимому папе', art: risunok('papa-i-syn', 12, 29, 81, 106.5), start: 'Папа, спасибо тебе за' })],
    ['otkrytka-23-dedushke', 'Дедушке', otkrytka({ title: 'Любимому дедушке', art: risunok('dedushka-i-vnuk', 12, 29, 81, 106.5), start: 'Дедушка, спасибо тебе за' })],
    ...Object.entries(GEROI).map(([n, name]) => [`otkrytka-23-${n}-raskraska`, name, otkrytka({ title: VO, art: kontur(n), start: 'Желаю тебе' })]),
    ...[['tank', 'Танк'], ['korabl-s-moryakami', 'Корабль'], ['samolet', 'Самолёт'], ['vertolet', 'Вертолёт'], ['podvodnaya-lodka', 'Подводная лодка'], ['parashyutist', 'Парашютист']].map(([n, name]) => [`otkrytka-23-${n}-raskraska`, name, otkrytka({ title: VO, art: risunok(n, 12, 29, 81, 106.5), start: 'Желаю тебе' })]),
  ],
};
const altO = (g, name) => (g === 'raskraski' ? `Открытка-раскраска на 23 Февраля: ${name.toLowerCase()}` : `Открытка на 23 Февраля: ${name.toLowerCase()}, цветная`);

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1900, height: 800 } });
  const vse = [...Object.values(SETS).flat(), ...Object.values(OTKRYTKI).flat().map(([id, , s]) => [id, [s]]), ['scena', [`<svg width="210mm" height="297mm" viewBox="0 0 540 360">${scena()}</svg>`]], ['scena-tank', [`<svg width="210mm" height="297mm" viewBox="0 0 540 360">${scenaTank()}</svg>`]]];
  const only = process.argv[4]?.split(',');
  const list = vse.filter(([id]) => !only || only.includes(id));
  const big = only ? 'width="620" height="877"' : 'width="370" height="523"';
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${list.flatMap(([, s]) => s).map((s) => s.replace(/width="210mm" height="297mm"/, big)).join('')}${list.filter((x) => x[4]).map(([, , , , g], i) => `<svg id="g${i}" width="300" height="300" viewBox="-110 -110 220 220" style="background:#fff">${g()}</svg>`).join('')}`);
  await p.evaluate(() => document.querySelectorAll('svg[id^=g]').forEach((s) => { const own = s.querySelector('[data-pole]')?.dataset.pole.split(' ').map(Number); const q = own ? { x: own[0], y: own[1], width: own[2], height: own[3] } : s.getBBox(); const m = 6; const z = Math.max(q.width, q.height) + 2 * m; s.setAttribute('viewBox', `${q.x + q.width / 2 - z / 2} ${q.y + q.height / 2 - z / 2} ${z} ${z}`); }));
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}

/* ---------- Запись ---------- */
const DIRS = { podelki: 'site/shablony/podelki-na-23-fevralya/', tank: 'site/shablony/tank-iz-bumagi/', otkrytki: 'site/shablony/otkrytka-23-fevralya/' };
Object.values(DIRS).forEach((d) => mkdirSync(d, { recursive: true }));
/** Картинка карточки: готовая поделка целиком в квадрате; нет её — верх листа. */
const kartinka = async (p, file, inner) => {
  await p.setContent(`<svg id="s" width="800" height="800">${inner}</svg>`);
  const [x, y, w, h] = await p.evaluate(() => { const s = document.getElementById('s'); const own = s.querySelector('[data-pole]')?.dataset.pole.split(' ').map(Number); const q = s.getBBox(); return own ?? [q.x, q.y, q.width, q.height]; });
  const z = Math.max(w, h) * 1.06;
  await writeWebp(p, file, `<svg width="100" height="100" viewBox="${x + w / 2 - z / 2} ${y + h / 2 - z / 2} ${z} ${z}">${inner}</svg>`);
};
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [group, list] of Object.entries(SETS)) for (const [id, sheets, label, name, gotov] of list) {
  const file = `${group === 'tank' ? DIRS.tank : DIRS.podelki}${id}`;
  (cards[group] ??= []).push([group, id, label, name]);
  if (only && !id.includes(only)) continue;
  jobs.push(async (p) => {
    await writePdf(p, `${file}.pdf`, name, sheets);
    if (gotov) await kartinka(p, `${file}.webp`, gotov());
    else await writeWebp(p, `${file}.webp`, group === 'gazeta' ? sheets[0].replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="-43.5 0 297 297">') : topOf(sheets[0]));
  });
}
for (const [g, list] of Object.entries(OTKRYTKI)) for (const [id, label, s] of list) {
  (cards[g] ??= []).push([g, id, label, altO(g, label)]);
  if (only && !id.includes(only)) continue;
  jobs.push(async (p) => { await writePdf(p, `${DIRS.otkrytki}${id}.pdf`, altO(g, label), [s]); await writeWebp(p, `${DIRS.otkrytki}${id}.webp`, oblozhka(s)); });
}
if (!only || only === 'scena') {
  jobs.push((p) => writeScene(p, `${DIRS.podelki}podelki-na-23-fevralya.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scena()}</svg>`, 1200, 800));
  SHAGI.forEach((s, i) => jobs.push((p) => kartinka(p, `${DIRS.tank}tank-shag-${i + 1}.webp`, s())));
  jobs.push((p) => writeScene(p, `${DIRS.tank}tank-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scenaTank()}</svg>`, 1200, 800));
}
await run(jobs);
const GDE = { tank: 'tank-iz-bumagi', cvetnye: 'otkrytka-23-fevralya', raskraski: 'otkrytka-23-fevralya' };
/** Карточки для страницы здесь: свои файлы рядом, чужие — через соседнюю папку. */
const dlya = (here, list) => list.map(([g, id, label, name]) => { const dir = GDE[g] ?? 'podelki-na-23-fevralya'; return card(`${dir === here ? '' : `../${dir}/`}${id}`, label, name); });
const est = (d) => existsSync(`${d}index.html`);
if (est(DIRS.podelki)) {
  const page = `${DIRS.podelki}index.html`;
  const here = 'podelki-na-23-fevralya';
  fillPics(page, { pape: dlya(here, cards.pape), tehnika: dlya(here, [...cards.tank.slice(0, 3), ...cards.tehnika]), applikacii: dlya(here, cards.applikacii), zaschitniki: dlya(here, cards.zaschitniki), gazeta: dlya(here, cards.gazeta) });
  writeFileSync(page, readFileSync(page, 'utf8').replace(/<!-- scenka -->[\s\S]*?<!-- \/scenka -->/, () => `<!-- scenka -->\n${SCENKA.map(([who, a, b]) => `  <p><b>${who}:</b> ${a}<br>${b}</p>`).join('\n')}\n  <!-- /scenka -->`));
}
if (est(DIRS.tank)) fillPics(`${DIRS.tank}index.html`, { tank: dlya('tank-iz-bumagi', cards.tank), malysham: dlya('tank-iz-bumagi', cards.applikacii.slice(0, 2)) });
if (est(DIRS.otkrytki)) fillPics(`${DIRS.otkrytki}index.html`, { cvetnye: dlya('otkrytka-23-fevralya', cards.cvetnye), raskraski: dlya('otkrytka-23-fevralya', cards.raskraski), odezhda: dlya('otkrytka-23-fevralya', cards.pape.slice(0, 6)) });
