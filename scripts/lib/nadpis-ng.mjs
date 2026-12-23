// «С Новым годом!»: надписи целиком на листе, буквы для вырезания в снегу и пряничные, растяжки, лента из пяти листов, вытынанка.
// Толстые буквы — site/js/engine/bukvy-kruglye.js (высота заглавной 100), рукописные — шрифты Windows, их разрешено встраивать в документы.
import kruglye from '../../site/js/engine/bukvy-kruglye.js';
import { stolbik } from '../../site/js/engine/nadpis.js';
import { L, P, sheet, text } from './listy.mjs';
import { f, krug, krugT, put, skruglit, vpisat, zvezdaT } from './kontury.mjs';
import { cv, klip, o, snezhok, tenPod, zvyozdochka } from './ukrasheniya.mjs';
import { ADRES, at, det, lin, okrugl, sgib } from './podelki.mjs';
import { elka, FIGURKI, UZOR } from './girlyandy.mjs';
import { NABORY_I } from './igrushki-figury.mjs';
import { vetka } from './nabor-figur.mjs';
import { risovannaya } from './risovannye.mjs';

export const [K, C, B] = ['kontur', 'cvet', 'chb'];
const [KR, ZE, SI, ZH, OR, RO, FI, GO, ZOL, BO] = ['#e5484d', '#4bab78', '#3f86c9', '#ffd23f', '#ff9f3b', '#ff8fb0', '#9a7be0', '#7cc4ee', '#f0b93a', '#c8313a'];
const N = kruglye;
const KOZA = Object.fromEntries(['kozlik', 'golova', 'ovechka', 'kolokolchik'].map((n) => [n, risovannaya('kozy', n)]));
const DED = Object.fromEntries(['ded', 'snegir', 'terem'].map((n) => [n, risovannaya('dedmoroz', n)]));

/* ---------- Снежные шапки ---------- */
const tochki = (d) => { const out = []; let [p, x, y, kom, ch] = [null, 0, 0, '', []]; for (const [t] of d.matchAll(/[MlZ]|-?(?:\d+\.?\d*|\.\d+)/g)) { if (/[MlZ]/.test(t)) { kom = t; ch = []; if (t === 'M') out.push((p = [])); continue; } ch.push(Number(t)); if (ch.length < 2) continue; [x, y] = kom === 'M' ? ch : [x + ch[0], y + ch[1]]; p.push([x, y]); ch = []; } return out; };
const sluchay = (s) => { const v = Math.sin(s * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
/** Снег на всём, что смотрит вверх и открыто небу. s — номер буквы, чтобы сосульки не повторялись. */
const shapki = (d, w, s = 0, vys = 7) => {
  const krugi = tochki(d);
  const verh = (x) => { let y = null; for (const p of krugi) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[0] <= x) !== (b[0] <= x)) { const q = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); if (y === null || q < y) y = q; } }); return y; };
  const kuski = [];
  let [r, pred] = [null, null];
  for (let x = 0.5; x < w; x += 1) { const y = verh(x); if (y !== null && pred !== null && Math.abs(y - pred) <= 1.2) r.push([x, y]); else { if (r) kuski.push(r); r = y === null ? null : [[x, y]]; } pred = y; }
  if (r) kuski.push(r);
  return kuski.filter((q) => q.length >= 12).map((q, j) => {
    const zerno = s * 17 + j * 5;
    const [a, b] = [q[0][0], q.at(-1)[0]];
    const kraj = (x, R) => { const t = Math.min(1, Math.min(x - a, b - x) / R); return Math.sqrt(1 - (1 - t) ** 2); };
    const kapli = [];
    for (let x = a, i = 0; x < b; i++) { const sh = 7 + 5 * sluchay(zerno + i); kapli.push([x, sh, 2 + 10 * sluchay(zerno + i + 40)]); x += sh; }
    const dlina = (x) => { const [p, sh, h] = kapli.find(([p0, s0]) => x >= p0 && x <= p0 + s0) ?? [x, 1, 0]; return h * Math.sin((Math.PI * (x - p)) / sh) ** 0.55; };
    return put([...q.map(([x, y]) => [x, y - (vys + 1.4 * Math.sin(x * 0.19 + zerno)) * kraj(x, 7)]), ...q.map(([x, y]) => [x, y + (3 + (dlina(x) || 0)) * kraj(x, 5)]).reverse()]);
  });
};

/* ---------- Какими бывают толстые буквы. Всё в единицах буквы: высота 100, lw — толщина линии ---------- */
/** Средние линии букв, по ним ложатся лампочки и конфеты; из make-shrifty.mjs. */
const SRED = { С: 'M72 19 C64 6 54 0 42 0 C16 0 0 22 0 50 C0 78 16 100 42 100 C54 100 64 94 72 81', Н: 'M0 0 V100 M66 0 V100 M16 50 H50', О: 'M43 0 C16 0 0 22 0 50 C0 78 16 100 43 100 C70 100 86 78 86 50 C86 22 70 0 43 0', В: 'M0 0 V100 M16 0 H28 C45 0 55 10 55 24 C55 38 45 47 28 47 M16 47 H30 C51 47 63 58 63 73 C63 89 51 100 30 100 H16', Ы: 'M0 0 V100 H26 C45 100 57 89 57 73 C57 57 45 46 26 46 H16 M97 0 V100', М: 'M0 100 V0 L43 62 L86 0 V100', Г: 'M0 100 V0 H54', Д: 'M0 122 V98 H90 V122 M76 82 V0 H28 C28 42 26 66 18 82', '!': 'M4 0 V58 M4 99 h.01', 2: 'M2 28 C2 10 14 0 31 0 C48 0 59 11 59 27 C59 48 35 62 0 100 H61', 0: 'M34 0 C13 0 0 22 0 50 C0 78 13 100 34 100 C55 100 68 78 68 50 C68 22 55 0 34 0', 7: 'M0 0 H60 L21 100' };
const poSredney = (ch, shag, w, cveta, m, lw) => {
  const mesto = `transform="scale(.7874) translate(${ch === '!' ? 9.5 : 13.5} 13.5)" fill="none" stroke-linecap="round" d="${SRED[ch]}"`;
  const e = 1.27;
  return `<path ${mesto} stroke="#222" stroke-width="${f((w + 2 * lw) * e)}" stroke-dasharray="0 ${f(shag * e)}"/>` + cveta.map((c, i) => `<path ${mesto} stroke="${cv(m, c)}" stroke-width="${f(w * e)}" stroke-dasharray="0 ${f(shag * e * cveta.length)}" stroke-dashoffset="${f(-i * shag * e)}"/>`).join('');
};
/** Тонкая линия внутри буквы на расстоянии ot от края. */
const vnutrennyaya = (d, ot, t, c, fon) => klip(d, `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(2 * (ot + t))}"/><path d="${d}" fill="none" stroke="${fon}" stroke-width="${2 * ot}"/>`);
const RYAD4 = [KR, ZE, ZOL, SI];
const telo = (d, c, m) => `<path d="${d}" fill="${cv(m, c)}" fill-rule="evenodd"/>`;
const kraj = (d, lw) => `<path d="${d}" fill="none" ${o(lw)}/>`;
export const STIL = {
  sneg: ([w, d], ch, i, m, lw) => telo(d, RYAD4[i % 4], m) + kraj(d, lw) + shapki(d, w, i).map((s) => det(s, '#fff', m, lw * 0.8)).join(''),
  krasnye: ([w, d], ch, i, m, lw) => telo(d, KR, m) + kraj(d, lw) + shapki(d, w, i).map((s) => det(s, '#fff', m, lw * 0.8)).join(''),
  karamel: ([w, d, , y1, y2], ch, i, m, lw) => telo(d, '#ffffff', m) + klip(d, Array.from({ length: Math.ceil((w + y2 - y1) / 20) + 1 }, (_, j) => { const x = j * 20 - (y2 - y1); return `<path d="M${f(x)} ${y2}L${f(x + y2 - y1)} ${y1}h9.500L${f(x + 9.5)} ${y2}Z" fill="${cv(m, i % 2 ? ZE : KR)}"${m === C ? '' : ` ${o(lw * 0.7)}`}/>`; }).join('')) + kraj(d, lw),
  pryanik: ([, d], ch, i, m, lw) => telo(d, '#c98549', m) + vnutrennyaya(d, 3.2, m === C ? 1.7 : lw * 0.6, m === C ? '#fff' : '#222', cv(m, '#c98549')) + (SRED[ch] ? poSredney(ch, 19, 5.6, [KR, ZH, ZE], m, lw * 0.6) : '') + kraj(d, lw),
  lampochki: ([, d], ch, i, m, lw) => telo(d, BO, m) + vnutrennyaya(d, 1.8, m === C ? 1.3 : lw * 0.5, m === C ? ZOL : '#222', cv(m, BO)) + (SRED[ch] ? poSredney(ch, 13.2, 7.4, ['#ffe680'], m, lw * 0.6) : '') + kraj(d, lw),
  uzor: ([w, d, , y1, y2], ch, i, m, lw) => { const [c, u, c2] = [[KR, 'sneg', '#fff'], [ZE, 'goroh', '#fff'], ['#fff4dc', 'yolki', ZE], [SI, 'zvyozdy', ZH], ['#fff4dc', 'poloski', KR], [ZOL, 'sneg', '#fff']][i % 6]; return telo(d, c, m) + klip(d, at(-3, y1 - 3, UZOR[u](w + 8, y2 - y1 + 8, m, lw * 0.7, c2))) + kraj(d, lw); },
  gladkie: ([, d], ch, i, m, lw) => telo(d, RYAD4[i % 4], m) + kraj(d, lw),
  kontur: ([, d], ch, i, m, lw) => telo(d, '#fff', m) + kraj(d, lw),
  konturSneg: ([w, d], ch, i, m, lw) => { const t = [d, ...shapki(d, w, i)]; return `<g fill="#222" fill-rule="evenodd" stroke="#222" stroke-width="${f(lw * 2 + 1.6)}" stroke-linejoin="round">${t.map((q) => `<path d="${q}"/>`).join('')}</g><g fill="#fff" fill-rule="evenodd" stroke="#fff" stroke-width="1.600" stroke-linejoin="round">${t.map((q) => `<path d="${q}"/>`).join('')}</g>`; },
};
/** Буква в шаре: круг r = 50, шнурок сверху. */
const bukvaShar = ([w, d, , y1, y2], ch, i, m, lw) => { const c = [KR, SI, ZE, ZOL, FI, OR][i % 6]; const k = Math.min(0.6, 62 / Math.max(w, 1)); return det(okrugl(41, -5, 18, 12, 2.4), '#e9c46a', m, lw) + det(krug(50, 56, 50), c, m, lw) + (m === C ? '<path d="M14 44Q17 26 32 18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>' : '') + `<g transform="translate(${f(50 - (w * k) / 2)} ${f(57 - ((y1 + y2) / 2) * k)}) scale(${f(k)})"><path d="${d}" fill="#fff" fill-rule="evenodd" ${o((lw * 0.9) / k)}/></g>`; };
/** Одна буква: x, y — верх строки, k — мм в единице. */
const odna = (stil, ch, n, x, y, k, m, lw) => at(x, y, (typeof stil === 'function' ? stil : STIL[stil])(N[ch], ch, n, m, lw / k), 0, Number(k.toFixed(4)));
/** Ряды слов толстыми буквами в прямоугольнике. */
export const slovami = (ryady, stil, x, y, w, h, m, lw = 0.7) => stolbik(ryady, N, w, h).map((q) => odna(stil, q.ch, q.n, x + q.x, y + q.y, q.k, m, lw)).join('');
/** Одна строка: niz — где стоят буквы, h — высота заглавной; середина в x. */
const shirina = (s, zaz = 9) => [...s].reduce((n, c) => n + (c === ' ' ? 45 : N[c][0] + zaz), -zaz);
export const strokoj = (s, stil, xc, niz, h, m, { lw = 0.7, zaz = 9, dy = () => 0, a = () => 0, n0 = 0 } = {}) => { const k = h / 100; let x = xc - (shirina(s, zaz) * k) / 2; let n = n0; return [...s].map((c) => { if (c === ' ') { x += 45 * k; return ''; } const w = N[c][0] * k; const g = at(x + w / 2, niz - h / 2 + dy(n), odna(stil, c, n, -w / 2, -h / 2, k, m, lw), a(n)); n++; x += w + zaz * k; return g; }).join(''); };

/* ---------- Рукописные ---------- */
const SHRIFT = { zavitki: "font-family:Gabriola;font-weight:400;font-feature-settings:'ss05'", ruka: "font-family:'Segoe Script';font-weight:700", kursiv: 'font-family:Georgia;font-weight:700;font-style:italic' };
/** Где краска у слова: [слева, справа] от середины в долях размера шрифта. Меряет scripts: см. pero-mery. */
const MERY = { zavitki: { 2027: [-0.69, 0.7], 'С Новым': [-1.47, 1.8], 'годом!': [-1.0, 1.0], 'С наступающим': [-2.8, 3.13], Новым: [-1.26, 1.42], 'С Новым годом': [-2.49, 2.82], 'и Рождеством!': [-2.63, 2.43], 'С Новым годом,': [-2.58, 2.58], 'солдат!': [-1.28, 1.25] }, ruka: { 'С Новым': [-2.46, 2.55], 'годом!': [-1.64, 1.7] }, kursiv: { 'С Новым': [-2.41, 2.44], 'годом!': [-1.82, 1.83] } };
/** Слово между x1 и x2, не крупнее size. kayma — белая бумажная кайма вокруг, чтобы вырезать одним куском. */
export const pero = (t, [x1, x2], y, size0, shr, m, c, { kayma = 0, lw = 0.8, ten = '' } = {}) => {
  const [l, r] = MERY[shr][t];
  const size = f(Math.min(size0, (x2 - x1 - 2 * kayma) / (r - l)));
  const x = f((x1 + x2) / 2 - (size * (l + r)) / 2);
  const slovo = shr === 'zavitki' && t[0] === 'г' ? `<tspan style="font-feature-settings:'ss02'">г</tspan>${t.slice(1)}` : t;
  const s = (st) => `<text x="${x}" y="${y}" font-size="${size}" style="${SHRIFT[shr]};${st};stroke-linejoin:round">${slovo}</text>`;
  return (kayma ? s(`fill:#222;stroke:#222;stroke-width:${f(2 * kayma + 0.9)}`) + s(`fill:#fff;stroke:#fff;stroke-width:${2 * kayma}`) : '') + (ten && m === C ? `<g transform="translate(${f(size * 0.014)} ${f(size * 0.018)})">${s(`fill:${ten}`)}</g>` : '') + s(m === C ? `fill:${c}` : `fill:#fff;stroke:#222;stroke-width:${lw * 2};paint-order:stroke`);
};

/* ---------- Украшения листа ---------- */
const PAN = okrugl(8, 8, 281, 194, 9);
const sneg = (list, m, c = '#8fbfe6') => list.map(([x, y, r]) => snezhok(x, y, r, c, m, 0.5)).join('');
const zvezdy = (list, m) => list.map(([x, y, r]) => zvyozdochka(x, y, r, ZH, m, 0.5)).join('');
const fig = (q, x, y, w, h, m, lw = 0.6) => vpisat(q, x, y, w, h, m, lw);
const naNitke = (q, x, y0, y, h, m) => { const k = h / q.h; return `<path d="M${x} ${y0}V${f(y + 2)}" fill="none" ${o(m === C ? 0.5 : 0.4)}/>` + fig(q, x - (q.w * k) / 2, y, q.w * k, h, m); };
/** Еловая гирлянда поверху с шарами на нитках: [x, до какой высоты, рост, номер шара]. */
const verh = (m, shary, y = 14) => shary.map(([x, dy, h, n]) => naNitke(FIGURKI.shary[n % 6], x, y - 4, y + dy, h, m)).join('') + vetka(6, 152, y, m, 1.15) + vetka(145, 291, y, m, 1.15);
/** Заливка: в цвете без обводки, в раскраске линией. */
const zal = (d, c, m, lw = 0.6) => (m === C ? `<path d="${d}" fill="${c}"/>` : det(d, c, m, lw));
const sugrob = (m, y, h = 40) => (m === C ? zal(`M8 ${y}Q80 ${y - 14} 150 ${y - 2}T289 ${y - 6}V${y + h}H8Z`, '#ffffff', m) : lin(`M10 ${y}Q80 ${y - 14} 150 ${y - 2}T287 ${y - 6}`, 0.6));
const nebo = (m, inner) => klip(PAN, `<rect x="8" y="8" width="281" height="194" fill="${cv(m, '#cfe5f7')}"/>` + inner);
const HLOPYA = [[28, 34, 5], [60, 22, 3.4], [102, 28, 4.4], [150, 20, 5], [196, 27, 3.6], [240, 21, 5], [272, 36, 4], [24, 104, 4], [276, 98, 5], [22, 146, 3.4], [274, 144, 3.6]];

/* ---------- Надписи целиком: лист А4 лёжа. NADPISI[имя](m) → рисунок листа ---------- */
const kozaVmesto0 = (x, niz, h, stil, m) => { const k = h / 100; let u = x; return ['2', '0', '2', '7'].map((c, i) => { const w = N[c][0] * k * (c === '0' ? 1.34 : 1); const g = c === '0' ? fig(KOZA.golova, u - 1, niz - h * 1.12, w + 2, h * 1.2, m, 0.7) : odna(stil, c, i, u, niz - h, k, m, 0.7); u += w + 8 * k; return g; }).join(''); };
export const NADPISI = {
  zavitki: { name: 'С завитками', alt: 'красивым шрифтом с завитками', ris: (m) => verh(m, [[34, 10, 26, 0], [70, 4, 19, 1], [225, 5, 20, 2], [262, 12, 27, 3]]) + pero('С Новым', [20, 277], 108, 80, 'zavitki', m, BO, { ten: '#f3c9a0' }) + pero('годом!', [40, 257], 182, 84, 'zavitki', m, BO, { ten: '#f3c9a0' }) + sneg([[36, 150, 8], [24, 186, 6], [262, 146, 8], [272, 184, 6], [50, 178, 4], [250, 174, 4]], m) },
  sneg: { name: 'Буквы в снегу', alt: 'разноцветные буквы в снегу', ris: (m) => nebo(m, sneg(HLOPYA, m, '#fff') + sugrob(m, 180) + elka(30, 170, 20, m, 0.6) + elka(52, 178, 13, m, 0.5) + elka(266, 168, 21, m, 0.6) + elka(244, 178, 12, m, 0.5)) + slovami(['С НОВЫМ', 'ГОДОМ!'], 'sneg', 17, 32, 263, 134, m) },
  karamel: { name: 'Леденцы', alt: 'буквы в полоску, как леденцы', ris: (m) => slovami(['С НОВЫМ', 'ГОДОМ!'], 'karamel', 14, 40, 269, 130, m) + [10, 172].map((y, r) => [0, 3, 4, 5, 2, 1].map((n, i) => fig(NABORY_I.sladosti[(n + r * 3) % 6], 16 + i * 47.4, y, 28, 28, m)).join('')).join('') },
  pryaniki: { name: 'Пряники', alt: 'буквы-пряники с глазурью', ris: (m) => slovami(['С НОВЫМ', 'ГОДОМ!'], 'pryanik', 16, 14, 265, 144, m) + [0, 1, 3, 2, 5, 4, 0].map((n, i) => fig(NABORY_I.pryaniki[n], 14 + i * 39.6, 164 - (i % 2) * 3, 32, 35, m)).join('') },
  lampochki: { name: 'Лампочки', alt: 'буквы с лампочками', ris: (m) => `<path d="M4 14Q50 38 99 18Q148 40 198 18Q247 38 293 14" fill="none" ${o(0.8)}/>` + Array.from({ length: 15 }, (_, i) => { const x = 14 + i * 19.2; const t = ((x - 4) % 97) / 97; return fig(FIGURKI.lampochki[i % 6], x - 6, 15 + 4 * 9.5 * t * (1 - t) - 1, 12, 20, m, 0.5); }).join('') + slovami(['С НОВЫМ', 'ГОДОМ!'], 'lampochki', 16, 46, 265, 150, m) },
  ruka: { name: 'От руки', alt: 'от руки, вырезать одним куском', ris: (m) => sneg([[30, 28, 8], [266, 30, 8], [78, 18, 4.5], [220, 18, 4.5], [26, 182, 6], [272, 178, 7], [52, 160, 4]], m) + pero('С Новым', [14, 283], 92, 52, 'ruka', m, SI, { kayma: 4, ten: '#a9d2f3', lw: 0.7 }) + pero('годом!', [22, 275], 168, 72, 'ruka', m, SI, { kayma: 4, ten: '#a9d2f3', lw: 0.7 }) },
  shary: { name: 'Буквы на шарах', alt: 'буквы на ёлочных шарах', ris: (m) => { const [r1, r2] = ['СНОВЫМ', 'ГОДОМ!'].map((s) => [...s]); const shar = (c, n, x, y, d, y0) => `<path d="M${x} ${y0}V${f(y)}" fill="none" ${o(0.45)}/>` + odna(bukvaShar, c, n, x - d / 2, y, d / 100, m, 0.6); const X = (i) => 32 + i * 43.6; return r2.map((c, i) => shar(c, i + 3, X(i) + 21.8, 122 + [8, 0, 10, 2, 9, 1][i], 40, 14)).join('') + r1.map((c, i) => shar(c, i, X(i), 44 + [0, 12, 3, 13, 4, 10][i], 40, 14)).join('') + vetka(6, 152, 14, m, 1.15) + vetka(145, 291, 14, m, 1.15); } },
  koza: { name: 'С козликом, 2027', alt: 'с козликом, символом 2027 года', ris: (m) => fig(KOZA.kozlik, 10, 26, 92, 170, m, 0.7) + slovami(['С НОВЫМ', 'ГОДОМ!'], 'krasnye', 106, 20, 178, 104, m) + kozaVmesto0(122, 190, 50, 'sneg', m) + sneg([[18, 22, 6], [92, 20, 5], [108, 140, 5]], m) },
  uzory: { name: 'С узорами', alt: 'буквы с новогодними узорами', ris: (m) => verh(m, []) + slovami(['С НОВЫМ', 'ГОДОМ!'], 'uzor', 14, 28, 269, 134, m) + [1, 2, 4, 3, 0, 5].map((n, i) => fig(NABORY_I.zima[n], 16 + i * 47.4, 164, 28, 36, m)).join('') },
  kursiv: { name: 'С большой ёлкой', alt: 'с большой ёлкой и снегирём', ris: (m) => fig(FIGURKI.assorti[1], 12, 16, 98, 178, m, 0.8) + pero('С Новым', [112, 285], 74, 60, 'kursiv', m, '#2f7d55') + pero('годом!', [108, 285], 132, 70, 'kursiv', m, BO) + fig(DED.snegir, 206, 140, 62, 58, m) + zvezdy([[126, 24, 6], [196, 20, 4.5], [268, 30, 6], [134, 168, 7], [176, 186, 5]], m) + sneg([[158, 26, 6], [232, 24, 6], [160, 160, 6], [192, 158, 4]], m) },
};
/** Другие слова рукописным шрифтом: по строкам [слова, y, размер]. */
const FRAZY = {
  2027: ['С Новым 2027 годом!', 'С Новым 2027 годом', [['С Новым', 90, 68], ['2027', 131, 74, '#2f7d55'], ['годом!', 192, 68]]],
  nastupayushchim: ['С наступающим!', 'С наступающим Новым годом', [['С наступающим', 82, 46], ['Новым', 138, 66, '#2f7d55'], ['годом!', 192, 66]]],
  rozhdestvom: ['И с Рождеством', 'С Новым годом и Рождеством', [['С Новым годом', 94, 52], ['и Рождеством!', 146, 52, '#2f7d55']], (m) => fig(DED.terem, 74, 154, 149, 50, m)],
  soldat: ['Солдату', 'С Новым годом, солдат!', [['С Новым годом,', 94, 52], ['солдат!', 172, 86, '#2f7d55']], (m) => zvezdy([[26, 142, 9], [271, 142, 9]], m)],
};
export const FRAZA = Object.fromEntries(Object.entries(FRAZY).map(([id, [name, slova, stroki, eshche]], j) => [id, { name, slova, ris: (m) => verh(m, [[[30, 10, 25, 0], [62, 3, 18, 3], [238, 4, 18, 2], [268, 11, 25, 1]], [[26, 8, 22, 2], [270, 8, 22, 0]], [[34, 12, 26, 3], [68, 4, 18, 0], [230, 4, 18, 1], [264, 12, 26, 2]], [[34, 12, 26, 0], [68, 4, 18, 1], [230, 4, 18, 2], [264, 12, 26, 3]]][j]) + stroki.map(([t, y, size, c = BO]) => pero(t, [16, 281], y, size, 'zavitki', m, c, { ten: c === BO ? '#f3c9a0' : '#cfe3d2', lw: 0.7 })).join('') + (eshche?.(m) ?? '') + sneg({ rozhdestvom: [[34, 180, 8], [264, 182, 8], [58, 166, 4.5], [240, 167, 4.5]], soldat: [[26, 116, 5.5], [272, 119, 5.5], [20, 178, 7], [277, 176, 7]] }[id] ?? [[28, 118, 6], [270, 122, 6], [34, 180, 8], [264, 182, 8]], m) }]));
export const listNadpisi = (ris) => (m) => sheet(L, ris(m));
export const kartNadpisi = (ris, fon = '#eaf3fb') => (m) => `<rect width="100" height="100" fill="${fon}"/><svg x="3" y="16.700" width="94" height="66.500" viewBox="0 0 297 210"><rect width="297" height="210" fill="#fff"/>${ris(m)}</svg>`;

/* ---------- Буквы для вырезания с шапками, пряничные ---------- */
const VSE = [...'СНОВЫМГОДОМ!'];
/** По рядам на листах стоя: [буквы ряда…] каждого листа. */
const RASKL = [['СН', 'ОВ'], ['ЫМ', 'ГО'], ['ДО', 'М!']];
export const bukvyListami = (stil, m) => { let n = 0; return RASKL.map((ryady) => sheet(P, ryady.map((s, r) => { const g = strokoj(s, stil, 105, 128 + r * 138, 95, m, { zaz: s === 'ЫМ' || s === 'ДО' ? 7 : 14, lw: 0.8, n0: n }); n += s.length; return g; }).join(''))); };
export const kartBukv = (stil) => (m) => `<rect width="100" height="100" fill="#eaf3fb"/>${slovami(['С НОВ', 'ЫМ ГО', 'ДОМ!'], stil, 5, 22, 82, 72, m, 0.55)}`;
/** Каждая буква на своём листе: флажок А4 с загибом. */
const FLAG4 = 'M10 10H200V262L105 284L10 262Z';
const cvetFlaga = (i) => [[KR, '#fff'], ['#fff4dc', KR], [ZE, '#fff'], ['#fff4dc', ZE], [SI, '#fff'], ['#fff4dc', SI]][i % 6];
export const flagA4 = (ch, i, m, t = 1) => {
  const [c, b] = cvetFlaga(i);
  const inner = ch === ' ' ? fig(KOZA.golova, 40, 78, 130, 140, m, 0.9) : (() => { const [w, d, , y1, y2] = N[ch]; const k = Math.min(152 / w, 168 / (y2 - y1)); return at(105 - (w * k) / 2, 150 - ((y1 + y2) / 2) * k, `<path d="${d}" fill="${cv(m, b)}" fill-rule="evenodd" ${o(t / k)}/>`, 0, Number(k.toFixed(4))); })();
  return det(FLAG4, c, m, 0.8 * t) + klip('M10 32H200V262L105 284L10 262Z', Array.from({ length: 9 }, (_, j) => snezhok([26, 184, 24, 186, 105, 40, 170, 104, 105][j], [50, 52, 236, 234, 262, 142, 140, 44, 500][j], [8, 8, 9, 9, 6, 0.01, 0.01, 6, 1][j], b === '#fff' ? '#fff' : b, m, 0.5)).join('')) + inner + sgib('M10 32H200') + text('загните назад и вложите верёвку', 105, 24, 5, 's', b === '#fff' && m === C ? ' style="fill:#fff"' : '') + lin(FLAG4, 0.8 * t);
};
export const bolshayaRastyazhka = (m) => [...'С НОВЫМ ГОДОМ!'].map((c, i) => sheet(P, flagA4(c, i, m)));
/** Флажки на верёвке для картинок: рисунок каждого в поле 210 × 297. */
const verevka = (list, x1, x2, y, provis, w, nit = 0.7) => { const yy = (x) => y + provis * 4 * ((x - x1) / (x2 - x1)) * (1 - (x - x1) / (x2 - x1)); const shag = (x2 - x1) / list.length; return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 2 * provis} ${x2} ${y}" fill="none" ${o(nit)}/>` + list.map((inner, i) => { const x = x1 + (i + 0.5) * shag; const a = (Math.atan2(yy(x + 1) - yy(x - 1), 2) * 180) / Math.PI; return at(x, yy(x), `<g transform="scale(${f(w / 210)}) translate(-105 -30)">${klip('M0 30H210V297H0Z', inner)}</g>`, f(a)); }).join(''); };
export const kartRastyazhki = (m) => '<rect width="100" height="100" fill="#eaf3fb"/>' + verevka([...'С НОВ'].map((c, i) => flagA4(c, i, m, 3)), 1, 99, 9, 3, 18.4) + verevka([...'ЫМ ГО'].map((c, i) => flagA4(c, i + 5, m, 3)), 1, 99, 40, 3, 18.4) + verevka([...'ДОМ!'].map((c, i) => flagA4(c, i + 10, m, 3)), 10, 90, 70, 2.6, 18.4);
/** Буквы в шарах: по шесть на листе. */
export const rastyazhkaShary = (m) => ['СНОВЫМ', 'ГОДОМ!'].map((s, r) => sheet(P, [...s].map((c, i) => { const [x, y] = [58 + (i % 2) * 94, 15 + Math.floor(i / 2) * 91.5]; return `<path d="M${x - 5} ${y + 4}V${y - 1}a5 5 0 0 1 10 0v5Z" fill="${cv(m, '#ffd76b')}" ${o(0.55)}/><circle cx="${x}" cy="${y - 1}" r="1.800" fill="#fff" ${o(0.4)}/>` + odna(bukvaShar, c, i + r * 6, x - 37.5, y + 5, 0.75, m, 0.7); }).join('')));
const naNitkeShary = (s, x1, x2, y, provis, d, m, n0) => { const yy = (x) => y + provis * 4 * ((x - x1) / (x2 - x1)) * (1 - (x - x1) / (x2 - x1)); return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 2 * provis} ${x2} ${y}" fill="none" ${o(0.7)}/>` + [...s].map((c, i) => { const x = x1 + ((i + 0.5) * (x2 - x1)) / s.length; return odna(bukvaShar, c, n0 + i, x - d / 2, yy(x) + d * 0.04, d / 100, m, 0.45); }).join(''); };
export const kartSharov = (m) => '<rect width="100" height="100" fill="#eaf3fb"/>' + naNitkeShary('СНОВ', 4, 96, 9, 3, 20, m, 0) + naNitkeShary('ЫМГО', 4, 96, 39, 3, 20, m, 4) + naNitkeShary('ДОМ!', 4, 96, 69, 3, 20, m, 8);
/** Флажки со старинными игрушками. */
const RETRO = [['#fbe3b8', NABORY_I.transport[2]], ['#cfe5d6', NABORY_I.retro[1]], ['#f7d0c4', NABORY_I.transport[1]], ['#cfe0f0', NABORY_I.retro[4]], ['#fbe3b8', NABORY_I.zveryata[0]], ['#f7d0c4', NABORY_I.transport[0]], ['#cfe0f0', NABORY_I.retro[2]], ['#fbe3b8', NABORY_I.zima[0]], ['#cfe5d6', NABORY_I.retro[5]], ['#f7d0c4', NABORY_I.zveryata[1]], ['#cfe5d6', KOZA.kolokolchik], ['#cfe0f0', NABORY_I.zima[3]]];
const FR = 'M0 0H92V84H92L46 92L0 84Z';
const flagRetro = ([c, q], m) => det(FR, c, m, 0.7) + sgib('M0 9H92') + text('загните назад', 46, 6.2, 3.4, 's') + `<path d="M5 14H87V78.500L46 86L5 78.500Z" fill="none" stroke="${m === C ? '#b8503f' : '#222'}" stroke-width="${m === C ? 1.2 : 0.45}"/>` + fig(q, 18, 18, 56, 46, m, 0.5) + `<text x="46" y="74.500" font-size="8.600" font-weight="700" style="fill:${m === C ? '#b8503f' : '#222'}">С Новым годом!</text>` + lin(FR, 0.7);
export const rastyazhkaRetro = (m) => [0, 6].map((n) => sheet(P, RETRO.slice(n, n + 6).map((q, i) => at(10 + (i % 2) * 98, 8 + Math.floor(i / 2) * 95, flagRetro(q, m))).join('')));
const naVerevkeRetro = (list, y, m) => { const yy = (x) => y + 12 * (x / 100) * (1 - x / 100); return `<path d="M-2 ${y}Q50 ${y + 6} 102 ${y}" fill="none" ${o(0.7)}/>` + list.map((q, i) => { const x = 18 + i * 32; return at(x, yy(x), `<g transform="scale(.31) translate(-46 -9)">${klip('M0 9H92V93H0Z', flagRetro(q, m))}</g>`, [3, 0, -3][i]); }).join(''); };
export const kartRetro = (m) => '<rect width="100" height="100" fill="#f4efe2"/>' + naVerevkeRetro([RETRO[0], RETRO[7], RETRO[2]], 7, m) + naVerevkeRetro([RETRO[4], RETRO[1], RETRO[5]], 38, m) + naVerevkeRetro([RETRO[10], RETRO[3], RETRO[8]], 69, m);

/* ---------- Большое из нескольких листов: рисунок W × H режут на листы, поля отрезают ---------- */
/** ris — svg в поле kol·w × ryadov·h мм; лист стоя 200 × 287, лёжа 287 × 200. */
export const naListy = (ris, kol, ryadov, bok = false) => { const [w, h] = bok ? [287, 200] : [200, 287]; const [PW, PH] = [w + 10, h + 10]; return Array.from({ length: kol * ryadov }, (_, i) => { const [c, r] = [i % kol, Math.floor(i / kol)]; const sprava = c < kol - 1; const snizu = r < ryadov - 1; return sheet(bok ? L : P, `<svg x="5" y="5" width="${w}" height="${h}" viewBox="${c * w} ${r * h} ${w} ${h}">${ris}</svg>` + (sprava ? text('сюда клей', 0, 0, 2.8, 's', ` transform="translate(${PW - 2.4} ${PH / 2}) rotate(-90)"`) : '') + (c ? text('отрежьте это поле', 0, 0, 2.8, 's', ` transform="translate(3.600 ${PH / 2}) rotate(-90)"`) : '') + (snizu ? text('сюда клей', PW / 2, PH - 1.8, 2.8, 's') : '') + (r ? text('отрежьте это поле', PW / 2, 3.7, 2.8, 's') : '') + text(`лист ${i + 1}`, r || !c ? PW - 20 : 20, r === ryadov - 1 && !r ? PH - 1.8 : r ? PH - 1.8 : 3.7, 2.8, 's'), false); }); };
/** Лента 143 × 20 см. */
export const lenta = (m) => {
  const les = [[14, 24], [132, 17], [270, 26], [299, 17], [741, 26], [770, 17], [1296, 17], [1424, 22]];
  return `<rect width="1435" height="200" fill="${cv(m, '#cfe5f7')}"/>` + Array.from({ length: 46 }, (_, i) => snezhok(18 + i * 31.2, 12 + ((i * 53) % 34), 3.4 + (i % 3) * 1.5, '#fff', m, 0.6)).join('') +
    zal(`M0 168${Array.from({ length: 8 }, (_, i) => `q90 ${i % 2 ? 14 : -18} 180 ${i % 2 ? 3 : -3}`).join('')}V200H0Z`, '#ffffff', m, 0.7) + les.map(([x, r]) => elka(x, 184 - r * 0.96, r, m, 0.7)).join('') +
    strokoj('С НОВЫМ ГОДОМ!', 'sneg', 717, 168, 99, m, { lw: 1, dy: (n) => [0, -7, 2, -6, 3, -5, 1, -6, 0, -7, 2, -4][n % 12] }) + fig(DED.ded, 28, 44, 96, 148, m, 0.8) + fig(KOZA.kozlik, 1318, 48, 90, 144, m, 0.8) + text('книжкой.рф', 1408, 196, 4, 's');
};
export const kartLenty = (m) => { const kusok = (x0, y) => `<svg x="3" y="${y}" width="94" height="27.300" viewBox="${x0} 0 689 200">${lenta(m)}</svg><path d="M3 ${y}H97V${f(y + 27.3)}H3Z" fill="none" stroke="#8aa0b4" stroke-width=".5"/>`; return '<rect width="100" height="100" fill="#dfeaf3"/>' + kusok(20, 18) + kusok(726, 54); };

/* ---------- Вытынанка: верхнее слово стоит на белой ленте, нижнее держится за неё и за сугроб ---------- */
const SER = '#c9d3dc';
const vyrez = (d) => `<path d="${d}" fill="${SER}" ${o(0.5)}/>`;
/** Буквы строки: где стоит каждая. */
const mesta = (s, niz, h, xc, zaz = 7) => { const k = h / 100; let x = xc - (shirina(s, zaz) * k) / 2; return [...s].flatMap((c) => { if (c === ' ') { x += 45 * k; return []; } const q = { c, x, y: niz - h, k }; x += (N[c][0] + zaz) * k; return [q]; }); };
/** Куски буквы: снаружи и дырки. */
const kuski = (c) => { const p = tochki(N[c][1]); const vnutri = (q, [x, y]) => q.reduce((ok, a, i) => { const b = q[(i + 1) % q.length]; return a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0] ? !ok : ok; }, false); return p.map((q) => [put(q), p.some((r) => r !== q && vnutri(r, q[0]))]); };
export const vytynanka = () => {
  const bukvy = [...mesta('С НОВЫМ', 90, 46, 148.5), ...mesta('ГОДОМ!', 143, 46, 148.5)];
  const T = (q, d, st) => `<path transform="translate(${f(q.x)} ${f(q.y)}) scale(${q.k})" d="${d}" ${st}/>`;
  const [b1, b2] = [bukvy.slice(0, 6), bukvy.slice(6)];
  const [shir, noga] = [(q) => N[q.c][0] * q.k, 27 * 0.7874 * 0.46];
  // Где у буквы верх: у «О» и «С» посередине, у «Н» левая ножка, у «М» правая
  const naBukve = (q, gde) => q.x + (gde === 's' ? shir(q) / 2 : gde === 'l' ? noga / 2 : shir(q) - noga / 2);
  const snezh = [[naBukve(b1[0], 's'), 34, 13], [naBukve(b1[1], 'l'), 29, 14], [naBukve(b1[2], 's'), 25, 16], [naBukve(b1[4], 'l'), 29, 14], [naBukve(b1[5], 'p'), 33, 13]];
  const luchi = snezh.flatMap(([x, y, r]) => [0, 60, 120].map((a) => put(skruglit([[-r, -r * 0.15], [r, -r * 0.15], [r, r * 0.15], [-r, r * 0.15]], r * 0.1).map(([u, v]) => { const g = ((a + 30) * Math.PI) / 180; return [x + u * Math.cos(g) - v * Math.sin(g), y + u * Math.sin(g) + v * Math.cos(g)]; }))).concat(krug(x, y, r * 0.42)));
  // Столбик от снежинки до буквы под ней
  const nogi = snezh.map(([x, y]) => `M${f(x - 2.2)} ${y}H${f(x + 2.2)}V50H${f(x - 2.2)}Z`);
  const bugry = b2.flatMap((q) => (({ Г: [[noga / 2, 9]], О: [[shir(q) / 2, 13]], М: [[noga / 2, 9], [shir(q) - noga / 2, 9]], '!': [[shir(q) / 2, 9]] })[q.c] ?? []).map(([dx, r]) => [q.x + dx, r])).map(([x, r]) => put(skruglit([[x - r - 3, 158], [x - r + 1, 139.5], [x + r - 1, 139.5], [x + r + 3, 158]], 4)));
  const elki = [22, 275].map((x) => { const [y, r] = [118, 26]; return `M${x} ${y - r * 1.2}L${f(x + r * 0.42)} ${f(y - r * 0.3)}H${f(x + r * 0.22)}L${f(x + r * 0.52)} ${f(y + r * 0.62)}H${f(x + 3)}V${y + 40}H${x - 3}V${f(y + r * 0.62)}H${f(x - r * 0.52)}L${f(x - r * 0.22)} ${f(y - r * 0.3)}H${f(x - r * 0.42)}Z`; });
  const lenta1 = 'M10 87Q80 82 148 87T287 86V98Q216 102 148 99.5T10 100Z';
  const niz = 'M10 151Q80 145 148 150T287 148V190Q216 196 148 193T10 191Z';
  const bel = [lenta1, niz, ...bugry, ...elki, ...luchi, ...nogi];
  // Просветы, закрытые со всех сторон: их тоже вырезают
  const seroe = ['M22 92H275V156H22Z', ...bukvy.filter((q, i) => i < 6 && 'НМ'.includes(q.c)).map((q) => { const w = N[q.c][0] * q.k; return q.c === 'Н' ? `M${f(q.x + 6)} ${f(q.y + 25)}H${f(q.x + w - 6)}V93H${f(q.x + 6)}Z` : `M${f(q.x + 6)} ${f(q.y + 16)}L${f(q.x + w / 2)} ${f(q.y + 30)}L${f(q.x + w - 6)} ${f(q.y + 16)}V93H${f(q.x + 6)}Z`; })];
  return `<g fill="#222" stroke="#222" stroke-width="1.100" stroke-linejoin="round">${bel.map((d) => `<path d="${d}"/>`).join('')}${bukvy.map((q) => kuski(q.c).filter((d) => !d[1]).map(([d]) => T(q, d, `stroke-width="${f(1.1 / q.k)}"`)).join('')).join('')}</g>` +
    seroe.map((d) => `<path d="${d}" fill="${SER}"/>`).join('') +
    `<g fill="#222" stroke="#222" stroke-width="1.100" stroke-linejoin="round">${[lenta1, niz, ...bugry, ...elki].map((d) => `<path d="${d}"/>`).join('')}${bukvy.map((q) => kuski(q.c).filter((d) => !d[1]).map(([d]) => T(q, d, `stroke-width="${f(1.1 / q.k)}"`)).join('')).join('')}</g>` +
    `<g fill="#fff">${bel.map((d) => `<path d="${d}"/>`).join('')}${bukvy.map((q) => kuski(q.c).filter((d) => !d[1]).map(([d]) => T(q, d, '')).join('')).join('')}</g>` +
    bukvy.map((q) => kuski(q.c).filter((d) => d[1]).map(([d]) => T(q, d, `fill="${SER}" stroke="#222" stroke-width="${f(0.5 / q.k)}" stroke-linejoin="round"`)).join('')).join('') +
    Array.from({ length: 9 }, (_, i) => [30 + i * 29.6, 169 + (i % 2) * 5]).map(([x, y], i) => (i % 2 ? [0, 60, 120].map((a) => { const r = 9; return `<g transform="translate(${f(x)} ${y}) rotate(${a})">${vyrez(`M${f(r * 0.46)} -1.200H${r}V1.200H${f(r * 0.46)}ZM${f(-r * 0.46)} -1.200H${-r}V1.200H${f(-r * 0.46)}Z`)}</g>`; }).join('') : vyrez(put(skruglit(zvezdaT(x, y, 8, 5, 0.5), 0.8))))).join('') +
    [22, 275].map((x) => [[0, 104, 2.6], [-4, 124, 2.6], [5, 126, 2.6]].map(([dx, y, r]) => vyrez(put(krugT(x + dx, y, r, r, 24)))).join('')).join('');
};
export const listVytynanki = () => sheet(L, vytynanka() + text('Вырежьте серое, потом обрежьте по краю. Надпись держится одним куском: приклейте на стекло мыльной водой или молоком.', 148.5, 206, 3.7, 's'), false);

/* ---------- Большая картинка страницы ---------- */
export const scena = () => { const list = [...'С НОВЫМ ГОДОМ!'].map((c, i) => flagA4(c, i, C)); return '<rect width="540" height="360" fill="#e8f1f8"/><path d="M0 292H540V360H0Z" fill="#dcbc93"/><path d="M0 292H540" stroke="#c9a473" stroke-width="2.4"/>' + verevka(list.slice(0, 7), -6, 546, 10, 13, 62, 1.1) + verevka(list.slice(8), 60, 480, 116, 10, 54, 1.1) + at(20, 214, `<g transform="rotate(-3) scale(.5)"><rect x="3" y="4" width="297" height="210" fill="#24425c" opacity=".18"/><rect width="297" height="210" fill="#fff" ${o(1)}/>${NADPISI.zavitki.ris(C)}</g>`) + at(196, 216, `<g transform="scale(.5)"><rect x="3" y="4" width="297" height="210" fill="#24425c" opacity=".18"/><rect width="297" height="210" fill="#fff" ${o(1)}/>${NADPISI.sneg.ris(C)}</g>`) + at(371, 208, `<g transform="rotate(3) scale(.5)"><rect x="3" y="4" width="297" height="210" fill="#24425c" opacity=".18"/><rect width="297" height="210" fill="#fff" ${o(1)}/>${NADPISI.koza.ris(C)}</g>`); };
