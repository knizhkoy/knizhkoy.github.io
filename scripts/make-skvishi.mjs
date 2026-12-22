// Сквиши из бумаги: site/shablony/skvishi-iz-bumagi/, batter-skvish/, novogodnie-skvishi/. Размеры в миллиметрах.
// Объёмные считает scripts/lib/telo.mjs, узоры и мордочки — scripts/lib/skvish-risunki.mjs. Плоские — рисунки Gemini 22.12.2026: scripts/risunki/skvishi/.
// Запуск: node scripts/make-skvishi.mjs [часть имени | obzor <png> [часть имени,…]] (нужен Edge).
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, writeScene, run, card, fillPics } from './lib/pechat.mjs';
import { korobka, klin, sharik, piramida, karandash } from './lib/telo.mjs';
import { INK, f, p, kr, el, box, at, rnd, star, melochi, pyatno, fon, rossyp, polosy, poteki, glaz, schechki, RTY, lico, nakladki } from './lib/skvish-risunki.mjs';

const cvet = (c) => c;
const belo = () => '#fff';
const kontur = (z) => z === belo;
/** Надпись: в цвете сплошная с обводкой k, в раскраске — полые буквы. */
const nad = (t, x, y, size, z, c, k, extra = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-weight="700" style="fill:${z(c)};stroke:${kontur(z) ? INK : k ?? 'none'};stroke-width:${kontur(z) ? 0.95 : f(size / 9)};stroke-linejoin:round;paint-order:stroke"${extra}>${t}</text>`;
/** Текст с переносами: ширина строки width мм. */
const stroki = (list, x, y, width, size = 4.4, step = 6) => {
  const max = width / (size * 0.51);
  let n = 0;
  return list.map((s, i) => {
    const out = [];
    let cur = `${i + 1}. `;
    for (const w of s.split(' ')) { if ((cur + w).length > max) { out.push(cur); cur = '\u2003'; } cur += `${w} `; }
    out.push(cur);
    return out.map((l) => text(l.trimEnd(), x, f(y + step * n++), size, 'l')).join('') + ((n += 0.18), '');
  }).join('');
};
const KAK = (color, dop) => [
  `${color ? 'Оклейте' : 'Раскрасьте и оклейте'} рисунок широким прозрачным скотчем. Вырежьте${dop ? ' все детали' : ''} по сплошной линии.`,
  'Согните по пунктиру рисунком наружу.',
  'Заклейте швы скотчем, белые клапаны спрячьте внутрь. Последнюю сторону оставьте открытой.',
  'Набейте ватой, синтепоном или кусочками губки, не туго.',
  `${dop ? `Заклейте последний шов, оставьте щёлочку для воздуха. ${dop}` : 'Заклейте последний шов. Оставьте щёлочку для воздуха: сквиш помнётся и снова расправится.'}`,
];

/** Готовый вид, вписанный в прямоугольник. */
const vpisat = (t, art, color, [x, y, w, h], { dop = [], vid = {} } = {}) => {
  const v0 = t.vid('', { dop, ...vid });
  const k = Math.min(w / (v0.w + 6), h / (v0.h + 6));
  const v = t.vid(art, { color, dop, tolshina: f(Math.max(0.8, 0.42 / k)), ...vid });
  return `<g transform="translate(${f(x + w / 2 - (v.x + v.w / 2) * k)} ${f(y + h / 2 - (v.y + v.h / 2) * k)}) scale(${f(k)})">${v.svg}</g>`;
};
/** Готовый вид для карточки: рамку считаем сами, браузер учёл бы и обрезанное. */
const gotovyy = (t, art, color, { dop = [], vid = {} } = {}) => { const v = t.vid(art, { color, dop, tolshina: 0.9, ...vid }); return `<g data-pole="${[v.x - 4, v.y - 1, v.w + 5, v.h + 5].map(f).join(' ')}">${v.svg}</g>`; };
/** Развёртка на листе: поворачивается, если так входит; возвращает рисунок и занятую рамку. */
const naListe = (t, art, y0 = 9, x0) => {
  const r = t.ramka;
  const pov = r.w > 194;
  const [w, h] = pov ? [r.h, r.w] : [r.w, r.h];
  if (w > 196 || h > 281) throw new Error(`развёртка ${w.toFixed(0)}×${h.toFixed(0)} не лезет на лист`);
  const x = x0 ?? (210 - w) / 2;
  return { svg: `<g transform="translate(${f(pov ? x + r.y + r.h : x - r.x)} ${f(y0 - (pov ? r.x : r.y))})${pov ? ' rotate(90)' : ''}">${t.razvertka(art)}</g>`, x, y: y0, w, h };
};
/** Ушко и другая накладка с белым язычком: язычок отгибают назад и приклеивают сверху. */
const yazychok = (w, h = 7) => `<path d="M${-w / 2} 0L${-w / 2 + 1.4} ${h}H${w / 2 - 1.4}L${w / 2} 0Z" fill="#fff" stroke="${INK}" stroke-width=".45" stroke-linejoin="round"/><path d="M${-w / 2 + 0.4} 0H${w / 2 - 0.4}" stroke="#444" stroke-width=".5" stroke-dasharray="1.8 1.4" fill="none"/>${w < 8 ? '' : `<text class="s" x="0" y="${f(h * 0.68)}" font-size="2.8">клей</text>`}`;

/* ---------- Баттер: брусок 100 × 40 × 40 ---------- */
const BAT = korobka(100, 40, 40, { raskroj: 'stolb' });
const tabl = (z, c, bg = '#fff', w = 66) => box(50 - w / 2, 9.5, w, 21, z(bg), 6, 0.5) + `<rect x="${52 - w / 2}" y="11.5" width="${w - 4}" height="17" rx="4.4" fill="none" stroke="${kontur(z) ? INK : c}" stroke-width="${kontur(z) ? 0.35 : 0.9}"/>` + nad('BUTTER', 50, 24.9, 14, z, c);
/** Одинаковая надпись спереди и сзади. */
const dva = (t, inner) => t.na('pered', inner) + t.na('zad', inner);
const vse4 = (t, inner) => ['pered', 'zad', 'verh', 'niz'].map((id) => t.na(id, inner)).join('');
const R = BAT.ramka;
const UZORY = {
  klassicheskiy: ['Классический', (z, t) => fon(R, z('#ffe48c')) + vse4(t, `<path d="M0 0H100V7H0Z" fill="${z('#ffd75e')}"/>` + p('M0 7H100', 'none', 0.4, kontur(z) ? INK : '#e0a92e') + Array.from({ length: 7 }, (_, i) => p(`M${12.5 * (i + 1)} 7V${i % 2 ? 12 : 10}`, 'none', 0.6, kontur(z) ? INK : '#c98a1b')).join('')) + dva(t, nad('BUTTER', 50, 30, 20, z, '#c8452f', '#fff6cf')) + ['verh', 'niz'].map((id) => t.na(id, nad('мягкое', 50, 28, 14, z, '#d99a2b', '#fff6cf'))).join('') + ['levo', 'pravo'].map((id) => t.na(id, at(20, 20, melochi.romashka(z), 0, 2))).join('')],
  klubnichnyy: ['Клубничный', (z, t) => fon(R, z('#ffc9d6')) + rossyp(R, 21, () => at(0, 0, melochi.klubnika(z), 0, 1.15), 11) + dva(t, tabl(z, '#e8415a'))],
  shokoladnyy: ['Шоколадный', (z, t) => fon(R, z('#d9a066')) + ['pered', 'zad'].map((id) => t.na(id, poteki(100, 13, 9, z('#5b3320'), id.length * 7))).join('') + t.na('verh', `<rect width="100" height="40" fill="${z('#5b3320')}"/>` + rossyp({ x: 0, y: 0, w: 100, h: 40 }, 11, (g, i) => melochi.konfetti(z, ['#fff', '#ffb3c8', '#ffe07a', '#9fd8f5'][i % 4]), 5, 180)) + ['levo', 'pravo'].map((id) => t.na(id, poteki(40, 13, 4, z('#5b3320'), 9))).join('') + dva(t, nad('BUTTER', 50, 33, 14, z, '#5b3320', '#ffe9cf'))],
  matcha: ['Матча', (z, t) => fon(R, z('#fff3dc')) + ['pered', 'zad'].map((id) => t.na(id, poteki(100, 13, 9, z('#9cc46b'), id.length * 5))).join('') + t.na('verh', `<rect width="100" height="40" fill="${z('#9cc46b')}"/>` + rossyp({ x: 0, y: 0, w: 100, h: 40 }, 17, () => at(0, 0, melochi.serdce(z, '#d6ebb0'), 0, 0.7), 5)) + ['levo', 'pravo'].map((id) => t.na(id, poteki(40, 13, 4, z('#9cc46b'), 3))).join('') + dva(t, nad('МАТЧА', 50, 33, 14, z, '#5f8a36', '#fff'))],
  leopard: ['Леопардовый', (z, t) => fon(R, z('#f3cf94')) + rossyp(R, 10.5, (g) => at(0, 0, melochi.leopard(z), g() * 360, 1.05), 23) + dva(t, tabl(z, '#8a4f22'))],
  korovka: ['Коровка', (z, t) => fon(R, '#fff') + rossyp(R, 19, (g) => pyatno(g), 31, 180) + dva(t, tabl(z, '#ff7f9f', '#fff'))],
  vishnya: ['Вишенки', (z, t) => fon(R, z('#fff0f3')) + rossyp(R, 21, () => at(0, 0, melochi.vishnya(z), 0, 1.15), 17) + dva(t, tabl(z, '#d92f4b'))],
  serdechki: ['Сердечки', (z, t) => fon(R, z('#ffd9e3')) + rossyp(R, 15, (g, i) => at(0, 0, melochi.serdce(z, ['#ff7f9f', '#fff', '#ff5478'][i % 3]), 0, 0.9 + (i % 2) * 0.35), 13, 60) + dva(t, tabl(z, '#ff5478'))],
  raduga: ['Радужный', (z, t) => fon(R, z('#fff')) + ['#ffb3ba', '#ffdfa8', '#fff6ad', '#bdf0c4', '#b5dcff', '#dcc6ff'].map((c, i) => `<g transform="translate(${i * 11 * 1.414} 0)">${polosy({ x: R.x - 100, y: R.y - 60, w: R.w + 200, h: R.h + 120 }, 66, 11, z(c), 45, kontur(z) ? 0.5 : 0)}</g>`).join('') + dva(t, tabl(z, '#8d6bd1'))],
  kosmos: ['Космос', (z, t) => fon(R, z('#2f3370')) + rossyp(R, 23, (g, i) => at(0, 0, [melochi.planeta(z), melochi.luna(z), at(0, 0, melochi.zvezda(z), 0, 0.9), melochi.planeta(z, '#8fd0f5')][i % 4], 0, 1.1), 19) + (kontur(z) ? '' : rossyp(R, 9, () => kr(0, 0, 0.45, '#fff', 0), 41)) + dva(t, tabl(z, '#4a4fa8', '#fff'))],
  romashki: ['Ромашки', (z, t) => fon(R, z('#bfe3f7')) + rossyp(R, 18, () => at(0, 0, melochi.romashka(z), 0, 1.15), 29) + dva(t, tabl(z, '#3f8fc4'))],
  bantiki: ['Бантики', (z, t) => fon(R, z('#ffeef4')) + rossyp(R, 22, (g, i) => at(0, 0, melochi.bantik(z, i % 2 ? '#ff8fb3' : '#ffb7d0'), 0, 1.05), 37, 24) + dva(t, tabl(z, '#ff6f9f'))],
  kotiki: ['Котики', (z, t) => fon(R, z('#cfe8d5')) + rossyp(R, 20, (g, i) => at(0, 0, melochi.kotik(z, ['#fff', '#ffcf9e', '#c9ccd6'][i % 3]), 0, 1.2), 43, 26) + dva(t, tabl(z, '#4f9a68'))],
  lapki: ['Лапки', (z, t) => fon(R, z('#ffe9cf')) + rossyp(R, 16, (g, i) => at(0, 0, melochi.lapka(z, i % 2 ? '#b0774a' : '#d99a63'), 0, 1), 47, 70) + dva(t, tabl(z, '#a5652f'))],
  arbuz: ['Арбузный', (z, t) => fon(R, z('#ff7a7f')) + rossyp(R, 13, () => at(0, 0, melochi.semechko(), 0, 0.9), 53, 60) + ['levo', 'pravo'].map((id) => t.na(id, `<rect width="40" height="40" fill="${z('#5fb25a')}"/>` + [5, 15, 25, 35].map((x) => p(`M${x} 0Q${x - 4} 6 ${x} 12T${x} 24T${x} 40`, 'none', kontur(z) ? 0.5 : 3.4, kontur(z) ? INK : '#3c8a42')).join(''))).join('') + t.na('niz', `<rect width="100" height="40" fill="${z('#5fb25a')}"/>` + Array.from({ length: 10 }, (_, i) => p(`M${5 + i * 10} 0Q${1 + i * 10} 6 ${5 + i * 10} 12T${5 + i * 10} 24T${5 + i * 10} 40`, 'none', kontur(z) ? 0.5 : 3.4, kontur(z) ? INK : '#3c8a42')).join('')) + dva(t, `<rect y="33" width="100" height="7" fill="${z('#5fb25a')}"/><rect y="29.6" width="100" height="3.4" fill="${z('#f3ffdf')}"/>` + p('M0 33H100M0 29.6H100', 'none', 0.4) + nad('BUTTER', 50, 23, 16, z, '#fff', '#c23a44'))],
  syrnyy: ['Сырный', (z, t) => fon(R, z('#ffd95a')) + rossyp(R, 17, (g, i) => at(0, 0, melochi.dyrka(z), 0, 0.55 + g() * 0.8), 59, 20) + dva(t, tabl(z, '#d98a12'))],
  limonnyy: ['Лимонный', (z, t) => fon(R, z('#e6f6c8')) + rossyp(R, 19, () => at(0, 0, melochi.limon(z), 0, 1.15), 61) + dva(t, tabl(z, '#c79a00'))],
  kletka: ['В клетку', (z, t) => fon(R, '#fff') + `<g transform="translate(${R.x} ${R.y})">${Array.from({ length: Math.ceil(R.w / 10) }, (_, i) => `<rect x="${i * 10}" width="5" height="${R.h}" fill="#ff8fb0" fill-opacity=".45"/>`).join('')}${Array.from({ length: Math.ceil(R.h / 10) }, (_, i) => `<rect y="${i * 10}" width="${R.w}" height="5" fill="#ff8fb0" fill-opacity=".45"/>`).join('')}</g>` + dva(t, tabl(z, '#ff5f8c'))],
  mramornyy: ['Мраморный', (z, t) => fon(R, '#fbfafc') + (() => { const g = rnd(71); return Array.from({ length: 30 }, () => { let [x, y] = [R.x + g() * R.w, R.y + g() * R.h]; let d = `M${f(x)} ${f(y)}`; for (let k = 0; k < 6; k++) { const [a, b] = [x + 8 + g() * 16, y + (g() - 0.42) * 22]; d += `Q${f((x + a) / 2 + (g() - 0.5) * 9)} ${f((y + b) / 2 + (g() - 0.5) * 9)} ${f(a)} ${f(b)}`; [x, y] = [a, b]; } return `<path d="${d}" fill="none" stroke="#b9b6c6" stroke-opacity=".5" stroke-width="${f(1.4 + g() * 2.4)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8f8aa3" stroke-width=".45"/>`; }).join(''); })() + dva(t, tabl(z, '#8f8aa3'))],
  chyornyy: ['Чёрный', (z, t) => fon(R, '#26262b') + ['verh', 'niz'].map((id) => t.na(id, rossyp({ x: 0, y: 0, w: 100, h: 40 }, 20, () => p(star(0, 0, 3.4, 0.5), '#ffd84f', 0), 7))).join('') + dva(t, nad('BUTTER', 50, 27.4, 20, z, '#fff')) + ['levo', 'pravo'].map((id) => t.na(id, at(20, 21, p('M0 4.4C-7.8 -.8 -4.4 -6 0 -2.2C4.4 -6 7.8 -.8 0 4.4Z', '#fff', 0), 0, 1.9))).join('')],
  milyy: ['С мордочкой', (z, t) => fon(R, z('#ffe48c')) + dva(t, at(50, 17, lico(z, { d: 13, r: 3.8, rot: 'ulybka', ry: 4 }))) + ['levo', 'pravo'].map((id) => t.na(id, at(20, 20, melochi.serdce(z), 0, 1.5))).join('') + t.na('verh', nad('BUTTER', 50, 26, 17, z, '#d98a12', '#fff6cf')) + t.na('niz', nad('BUTTER', 50, 26, 17, z, '#d98a12', '#fff6cf'))],
  belyy: ['Белый', () => fon(R, '#fff')],
  imya: ['Впиши имя', (z, t) => fon(R, z('#cdeaf8')) + rossyp(R, 18, (g, i) => at(0, 0, melochi.zvezda(z, i % 2 ? '#ffd84f' : '#fff'), 0, 0.9), 67) + dva(t, box(14, 9, 72, 22, '#fff', 6) + p('M20 25H80', 'none', 0.4, '#999'))],
  // Новогодние
  karamelnyy: ['Карамельный', (z, t) => fon(R, '#fff') + polosy(R, 17, 8.5, z('#e8415a'), 45, kontur(z) ? 0.5 : 0) + dva(t, tabl(z, '#d92f4b'))],
  snezhnyy: ['Снежинки', (z, t) => fon(R, z('#79bfe8')) + rossyp(R, 18, (g, i) => at(0, 0, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 0.85 + (i % 3) * 0.25), 73) + dva(t, tabl(z, '#3f8fc4'))],
  pryanichnyy: ['Пряничный', (z, t) => fon(R, z('#d89a5b')) + ['pered', 'zad', 'verh', 'niz', 'levo', 'pravo'].map((id) => { const { w, h } = t.G[id]; const n = Math.round(w / 8); return t.na(id, p(`M0 4${Array.from({ length: n }, () => `q${f(w / n / 2)} 5 ${f(w / n)} 0`).join('')}M0 ${h - 4}${Array.from({ length: n }, () => `q${f(w / n / 2)} -5 ${f(w / n)} 0`).join('')}`, 'none', kontur(z) ? 0.5 : 1.7, kontur(z) ? INK : '#fff')); }).join('') + ['verh', 'niz'].map((id) => t.na(id, [18, 50, 82].map((x) => at(x, 20, melochi.pryanik(z), 0, 1.7)).join(''))).join('') + ['levo', 'pravo'].map((id) => t.na(id, at(20, 20, melochi.serdce(z, '#e8415a'), 0, 1.7))).join('') + dva(t, nad('BUTTER', 50, 26.4, 18, z, '#fff', '#a5652f'))],
  yolochnyy: ['Ёлочки', (z, t) => fon(R, z('#d7efdc')) + rossyp(R, 21, (g, i) => at(0, 0, i % 3 === 1 ? melochi.zvezda(z) : melochi.elochka(z), 0, i % 3 === 1 ? 0.8 : 1.2), 79, 16) + dva(t, tabl(z, '#2f8a4c'))],
  'novogodniy-olen': ['Оленёнок', (z, t) => fon(R, z('#c08a5a')) + dva(t, el(50, 25, 17, 11, z('#f0d3b0')) + at(50, 14, glaz(-15, 0, 3.8) + glaz(15, 0, 3.8) + schechki(0, 9, 24, z)) + el(50, 20, 6, 4.6, z('#e8415a'), 0.6) + (kontur(z) ? '' : el(48.4, 18.6, 1.6, 1, '#fff', 0)) + at(50, 27.6, RTY.w(z))) + t.na('verh', nad('BUTTER', 50, 26, 17, z, '#fff', '#8a5a34')) + ['levo', 'pravo'].map((id) => t.na(id, at(20, 20, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 1.9))).join('') + t.na('niz', [16, 39, 61, 84].map((x) => el(x, 20, 6, 8, z('#8a5a34'))).join(''))],
};
const batter = (id, color) => {
  const z = color ? cvet : belo;
  const t = BAT;
  const art = UZORY[id][1](z, t);
  const n = naListe(t, art);
  return { sheets: [sheet(P, n.svg + stroki(KAK(color), 12, 192, 112) + vpisat(t, art, color, [128, 184, 74, 62]) + text('10 × 4 × 4 см', 165, 256, 4, 's'))], gotov: () => gotovyy(t, art, color) };
};

/* ---------- Кубики-зверята 5 × 5 × 5 см ---------- */
const KUB = korobka(50, 50, 50);
const KUGOL = { x: 0, y: 0, w: 50, h: 50 };
const plat = (c) => `<rect width="50" height="50" fill="${c}"/>`;
const nos = (z, c = '#ff8fa6', y = 2.6) => p(`M-2 ${y - 1.2}H2Q2.4 ${y - 1.2} 1.8 ${y - 0.4}L0 ${y + 1.2}L-1.8 ${y - 0.4}Q-2.4 ${y - 1.2} -2 ${y - 1.2}Z`, z(c), 0.5);
const lapy = (z, c, xs = [15, 35], rx = 6.4) => xs.map((x) => el(x, 50, rx, 5.6, z(c)) + p(`M${x - 2} 50V47.4M${x + 2} 50V47.4`, 'none', 0.5)).join('');
const podushki = (z, c = '#ffb3c1') => [[13, 14], [37, 14], [13, 37], [37, 37]].map(([x, y]) => at(x, y, melochi.lapka(z, c), 0, 1.35)).join('');
const HVOST = {
  kot: (z, c) => p('M25 50C25 40 38 41 37 32C36 25 28 26 29 32', 'none', 6.4) + p('M25 50C25 40 38 41 37 32C36 25 28 26 29 32', 'none', 5.2, z(c)),
  krug: (z, c = '#fff') => at(25, 36, p(Array.from({ length: 11 }, (_, i) => { const a = (i * 2 * Math.PI) / 11; return `${i ? 'A3.1 3.1 0 0 1 ' : 'M'}${f(8 * Math.cos(a))} ${f(8 * Math.sin(a))}`; }).join('') + 'A3.1 3.1 0 0 1 8 0Z', z(c), 0.6)),
  svin: (z) => p('M25 36C31 36 32 28 26 28C21 28 21 34 26 34C33 34 36 27 32 23', 'none', 1.5, kontur(z) ? INK : '#e8788f'),
  korova: (z) => p('M25 8C27 18 22 24 25 33', 'none', 1.6) + p('M25 32C20 36 21 42 25 45C29 42 30 36 25 32Z', z('#5b4636')),
  korgi: (z) => p('M25 46C10 38 9 24 17 22Q23 21 25 27Q27 21 33 22C41 24 40 38 25 46Z', z('#fff')) + at(25, 18, p('M-5 6Q-6 -6 0 -9Q6 -6 5 6Q0 9 -5 6Z', z('#f0a050'))),
  lisa: (z, c) => p('M22 50C8 44 6 24 20 12C38 18 42 38 28 50Z', z(c)) + p('M13.4 24.4Q15 16 20 12C26 14 30 18 32 22Q26 21 23 26Q18 21 13.4 24.4Z', z('#fff')),
  ptica: (z, c) => p('M17 40Q15 30 19 28Q21 30 22 33Q23 25 25 24Q27 25 28 33Q29 30 31 28Q35 30 33 40Q25 45 17 40Z', z(c)),
  malyy: (z, c) => p('M20 34Q19 24 25 21Q31 24 30 34Q25 38 20 34Z', z(c)),
};
/** c — шёрстка; c2 — светлое; mord — что на мордочке кроме глаз; ushi: [накладка, x от середины, глубина]. */
const ZVERI = {
  kotik: { name: 'Котик', c: '#ffc98f', c2: '#fff3e0',
    pered: (z) => p('M25 0V7M19 0V5M31 0V5', 'none', kontur(z) ? 0.7 : 2.2, kontur(z) ? INK : '#e8944a') + el(25, 31, 9, 6.4, z('#fff3e0'), kontur(z) ? 0.4 : 0) + at(25, 24, lico(z, { rot: 'w', ry: 7 }) + nos(z, '#ff8fa6', 5.6)) + p('M4 27L11 28.4M4 33L11 32.4M46 27L39 28.4M46 33L39 32.4', 'none', 0.5) + lapy(z, '#fff3e0'),
    bok: (z) => p('M0 12H9M0 20H12M0 28H9', 'none', kontur(z) ? 0.7 : 2.4, kontur(z) ? INK : '#e8944a') + lapy(z, '#fff3e0', [10, 40]), zad: (z) => HVOST.kot(z, '#e8944a') + p('M10 6H18M8 14H15M42 6H34M44 14H36', 'none', kontur(z) ? 0.7 : 2.4, kontur(z) ? INK : '#e8944a'), verh: (z) => p('M25 50V34M19 50V38M31 50V38', 'none', kontur(z) ? 0.7 : 2.2, kontur(z) ? INK : '#e8944a'), niz: podushki,
    ushi: { kind: 'kot', c: '#ffc98f', c2: '#ffb3c1', x: 15, glub: 12, w: 17, h: 19 } },
  mishka: { name: 'Мишка', c: '#c98f5c', c2: '#f3dcc0',
    pered: (z) => el(25, 31.4, 10.4, 7.8, z('#f3dcc0')) + at(25, 23, lico(z, { d: 10, rot: 'ulybka', ry: 9.4, sch: 6 }) + el(0, 5, 3.2, 2.3, INK, 0)) + lapy(z, '#f3dcc0'),
    bok: (z) => lapy(z, '#f3dcc0', [10, 40]), zad: (z) => HVOST.krug(z, '#b0774a'), verh: () => '', niz: (z) => podushki(z, '#f3dcc0'),
    ushi: { kind: 'krug', c: '#c98f5c', c2: '#f3dcc0', x: 16, glub: 14, w: 13, h: 16 } },
  zayka: { name: 'Зайка', c: '#fdfbff', c2: '#ffd6e0',
    pered: (z) => at(25, 23, lico(z, { rot: 'w', ry: 7.2 }) + nos(z, '#ff8fa6', 5.8) + box(-1.7, 9.6, 3.4, 2.8, '#fff', 0.6, 0.5)) + p('M4 28L11 29M4 34L11 33M46 28L39 29M46 34L39 33', 'none', 0.5) + lapy(z, '#ffe3ea'),
    bok: (z) => lapy(z, '#ffe3ea', [10, 40]) + at(25, 20, melochi.serdce(z, '#ffc1d0'), 0, 1.3), zad: (z) => HVOST.krug(z, '#ffe3ea'), verh: () => '', niz: podushki,
    ushi: { kind: 'zayac', c: '#fdfbff', c2: '#ffb3c8', x: 11, glub: 18, w: 12, h: 35 } },
  panda: { name: 'Панда', c: '#ffffff', c2: '#ffffff',
    pered: (z) => el(15.4, 23, 6.4, 7.6, kontur(z) ? '#fff' : '#33313a', 0.5, 24) + el(34.6, 23, 6.4, 7.6, kontur(z) ? '#fff' : '#33313a', 0.5, -24) + kr(16, 23, 3.9, '#fff', 0.4) + kr(34, 23, 3.9, '#fff', 0.4) + at(25, 23, glaz(-9, 0.4, 2.7) + glaz(9, 0.4, 2.7) + schechki(0, 8.4, 14, z) + el(0, 5.6, 2.8, 2, INK, 0) + at(0, 8.4, RTY.w(z))) + lapy(z, '#33313a').replace(/stroke="#222" stroke-width="0.5" stroke-linejoin/g, `stroke="${kontur(z) ? INK : '#fff'}" stroke-width="0.5" stroke-linejoin`),
    bok: (z) => lapy(z, '#33313a', [10, 40]).replace(/<path[^>]*>/g, '') + p('M0 16Q25 24 50 16V30Q25 38 0 30Z', z('#33313a')), zad: (z) => p('M0 16Q25 24 50 16V30Q25 38 0 30Z', z('#33313a')) + HVOST.krug(z, '#fff'), verh: () => '', niz: (z) => podushki(z, '#8f8b9c'),
    ushi: { kind: 'krug', c: '#33313a', c2: '#5a5766', x: 16, glub: 14, w: 13, h: 16 } },
  korgi: { name: 'Корги', c: '#f3a656', c2: '#ffffff',
    pered: (z) => p('M25 0Q21.4 0 21.4 6V16Q21 21 14 25Q6 30 9 40Q13 50 25 50Q37 50 41 40Q44 30 36 25Q29 21 28.6 16V6Q28.6 0 25 0Z', z('#fff'), kontur(z) ? 0.5 : 0) + at(25, 22, lico(z, { d: 11, rot: 'yazyk', ry: 9.6, sch: 5 }) + el(0, 6, 3.2, 2.4, INK, 0)) + lapy(z, '#fff'),
    bok: (z) => p('M0 34Q12 26 25 34T50 34V50H0Z', z('#fff'), kontur(z) ? 0.5 : 0) + lapy(z, '#fff', [10, 40]), zad: (z) => HVOST.korgi(z), verh: (z) => p('M21.4 50Q21 40 25 32Q29 40 28.6 50Z', z('#fff'), kontur(z) ? 0.5 : 0), niz: (z) => plat(z('#fff')) + podushki(z),
    ushi: { kind: 'korgi', c: '#f3a656', c2: '#ffd9c2', x: 14, glub: 12, w: 17, h: 27 } },
  lisa: { name: 'Лисичка', c: '#f58a3c', c2: '#ffffff',
    pered: (z) => p('M0 24Q12 21 25 34Q38 21 50 24V38Q38 50 25 46Q12 50 0 38Z', z('#fff'), kontur(z) ? 0.5 : 0) + at(25, 22, lico(z, { d: 10.5, rot: 'w', ry: 13.6, sch: 5.6 }) + el(0, 11.6, 3, 2.2, INK, 0)) + lapy(z, '#4a332b').replace(/<path[^>]*>/g, ''),
    bok: (z) => lapy(z, '#4a332b', [10, 40]).replace(/<path[^>]*>/g, ''), zad: (z) => HVOST.lisa(z, '#e87624'), verh: () => '', niz: podushki,
    ushi: { kind: 'lisa', c: '#f58a3c', c2: '#fff0e0', x: 14.6, glub: 12, w: 18, h: 24 } },
  kapibara: { name: 'Капибара', c: '#b98657', c2: '#d3a679',
    pered: (z) => p('M8 34Q8 23 25 23T42 34Q42 45 25 45T8 34Z', z('#a87345')) + at(25, 17, glaz(-14, 0, 2.8) + glaz(14, 0, 2.8) + [-14, 14].map((x) => p(`M${x - 3.4} -1.2A3.4 3.4 0 0 1 ${x + 3.4} -1.2Z`, z('#b98657'), 0.6)).join('') + schechki(0, 7, 18.6, z)) + el(20, 29, 1.6, 2.2, INK, 0, 20) + el(30, 29, 1.6, 2.2, INK, 0, -20) + p('M25 32.4V35.6M18.6 35.4Q21.6 39.4 25 35.6Q28.4 39.4 31.4 35.4', 'none', 0.9) + lapy(z, '#8f5f38'),
    bok: (z) => p('M6 12Q9 10 12 12M20 18Q23 16 26 18M34 11Q37 9 40 11M10 27Q13 25 16 27M32 28Q35 26 38 28', 'none', 0.6) + lapy(z, '#8f5f38', [10, 40]), zad: (z) => p('M9 12Q12 10 15 12M34 14Q37 12 40 14M12 30Q15 28 18 30M32 32Q35 30 38 32', 'none', 0.6) + HVOST.malyy(z, '#a87345'), verh: () => '', niz: (z) => podushki(z, '#d3a679'),
    ushi: { kind: 'krug', c: '#a87345', c2: '#d3a679', x: 18, glub: 14, w: 9, h: 10, k: 0.62 }, eshche: { kind: 'mandarin', x: 0, glub: 25, w: 9, h: 21 } },
  lyagushka: { name: 'Лягушка', c: '#93cf6c', c2: '#dff3c8',
    pered: (z) => p('M6 36Q25 26 44 36V50H6Z', z('#dff3c8'), kontur(z) ? 0.5 : 0) + p('M10 18Q25 32 40 18', 'none', 1) + at(25, 17, schechki(0, 7.6, 18, z)) + lapy(z, '#6fae4a'),
    bok: (z) => [[12, 14, 4], [32, 10, 3], [26, 26, 4.4], [41, 24, 2.6]].map(([x, y, r]) => el(x, y, r, r * 0.8, z('#6fae4a'))).join('') + lapy(z, '#6fae4a', [10, 40]), zad: (z) => [[12, 14, 4], [32, 10, 3], [26, 28, 5], [41, 24, 2.6], [12, 34, 3]].map(([x, y, r]) => el(x, y, r, r * 0.8, z('#6fae4a'))).join(''), verh: (z) => [[14, 14, 4], [35, 20, 3.4]].map(([x, y, r]) => el(x, y, r, r * 0.8, z('#6fae4a'))).join(''), niz: (z) => podushki(z, '#dff3c8'),
    ushi: { kind: 'glaza', c: '#93cf6c', c2: '#fff', x: 13, glub: 6, w: 17, h: 18 } },
  porosyonok: { name: 'Поросёнок', c: '#ffb9c6', c2: '#ff9db0',
    pered: (z) => at(25, 20, lico(z, { d: 11, rot: 'ulybka', ry: 14.4, sch: 5 })) + el(25, 28, 7.6, 5.4, z('#ff9db0')) + el(22.4, 28, 1.3, 2, INK, 0) + el(27.6, 28, 1.3, 2, INK, 0) + lapy(z, '#ff9db0').replace(/<path[^>]*>/g, '') ,
    bok: (z) => lapy(z, '#ff9db0', [10, 40]).replace(/<path[^>]*>/g, ''), zad: (z) => HVOST.svin(z), verh: () => '', niz: (z) => [[13, 14], [37, 14], [13, 37], [37, 37]].map(([x, y]) => el(x, y, 6, 5, z('#ff9db0')) + p(`M${x} ${y - 5}V${y + 1}`, 'none', 0.6)).join(''),
    ushi: { kind: 'svin', c: '#ffb9c6', c2: '#ff9db0', x: 15.6, glub: 10, w: 16, h: 18 } },
  cyplyonok: { name: 'Цыплёнок', c: '#ffdf5e', c2: '#ffc53a',
    pered: (z) => at(25, 21, lico(z, { d: 11, rot: 'ulybka', ry: 60, sch: 5 })) + p('M20 27Q25 22 30 27Q25 34 20 27Z', z('#ff9a3b')) + p('M20 27Q25 29.4 30 27', 'none', 0.5) + [15, 35].map((x) => p(`M${x} 44V48M${x} 47L${x - 4} 50M${x} 47L${x + 4} 50M${x} 47V50`, 'none', 1.5, kontur(z) ? INK : '#ff9a3b')).join(''),
    bok: (z) => p('M10 18Q28 12 40 22Q38 30 30 30Q32 35 24 35Q24 39 17 37Q9 32 10 18Z', z('#ffc53a')), zad: (z) => HVOST.ptica(z, '#ffc53a'), verh: () => '', niz: (z) => [15, 35].map((x) => p(`M${x} 34V20M${x} 22L${x - 6} 13M${x} 22L${x + 6} 13M${x} 22V11`, 'none', 2, kontur(z) ? INK : '#ff9a3b')).join(''),
    ushi: { kind: 'hohol', c: '#ffc53a', x: 0, glub: 22, w: 10, h: 16, odno: true } },
  korovka: { name: 'Коровка', c: '#ffffff', c2: '#ffc1cd',
    pered: (z) => p('M0 0H20Q20 14 10 18Q3 20 0 16Z', kontur(z) ? '#fff' : '#33313a', kontur(z) ? 0.5 : 0) + at(25, 20, lico(z, { d: 11.6, rot: 'ulybka', ry: 60, sch: 5.6 })) + el(25, 35, 13, 8.4, z('#ffc1cd')) + el(20.4, 32.6, 1.5, 2, INK, 0) + el(29.6, 32.6, 1.5, 2, INK, 0) + p('M21 38Q25 41.4 29 38', 'none', 0.8) + (kontur(z) ? '' : kr(12.6, 18.7, 0, '#fff', 0)),
    bok: (z) => p('M14 6Q26 0 34 8T32 24Q22 30 14 22T14 6Z', kontur(z) ? '#fff' : '#33313a', kontur(z) ? 0.5 : 0) + p('M0 34Q10 32 10 41T0 48Z', kontur(z) ? '#fff' : '#33313a', kontur(z) ? 0.5 : 0) + [10, 40].map((x) => p(`M${x - 6} 50V45Q${x} 41 ${x + 6} 45V50Z`, z('#8a7a70'))).join(''), zad: (z) => p('M0 0H16Q18 12 8 14T0 10ZM50 26Q38 24 38 34T50 42Z', kontur(z) ? '#fff' : '#33313a', kontur(z) ? 0.5 : 0) + HVOST.korova(z), verh: (z) => p('M0 50H20Q18 34 8 33T0 38ZM34 10Q44 6 46 16T36 24T34 10Z', kontur(z) ? '#fff' : '#33313a', kontur(z) ? 0.5 : 0), niz: (z) => [[13, 14], [37, 14], [13, 37], [37, 37]].map(([x, y]) => el(x, y, 6, 5, z('#8a7a70')) + p(`M${x} ${y - 5}V${y + 1}`, 'none', 0.6)).join(''),
    ushi: { kind: 'rog', c: '#f3e2c0', x: 15, glub: 14, w: 8.6, h: 22 } },
  pingvin: { name: 'Пингвин', c: '#46587d', c2: '#ffffff',
    pered: (z) => p('M25 13C20 4 5 6 5 21C5 28 8 30 8 36V50H42V36C42 30 45 28 45 21C45 6 30 4 25 13Z', z('#fff')) + at(25, 21, lico(z, { d: 10, rot: 'ulybka', ry: 60 })) + p('M20.6 26.6Q25 22.6 29.4 26.6Q25 32.4 20.6 26.6Z', z('#ff9a3b')) + [16, 34].map((x) => el(x, 50, 6.6, 4.6, z('#ff9a3b')) + p(`M${x - 2} 50V47.4M${x + 2} 50V47.4`, 'none', 0.5)).join(''),
    bok: (z) => p('M16 14Q30 10 34 24Q36 38 28 42Q16 36 16 14Z', z('#33425f')), zad: (z) => p('M18 50Q19 40 25 36Q31 40 32 50Z', z('#33425f')), verh: () => '', niz: (z) => [14, 36].map((x) => p(`M${x} 36Q${x - 10} 34 ${x - 7} 18Q${x - 4} 15 ${x - 2.4} 18Q${x} 14 ${x + 2.4} 18Q${x + 4} 15 ${x + 7} 18Q${x + 10} 34 ${x} 36Z`, z('#ff9a3b'))).join(''),
    ushi: { kind: 'bant', c: '#ff7f9f', c2: '#ffb7d0', x: 0, glub: 20, w: 9, h: 18, odno: true } },
  edinorog: { name: 'Единорог', c: '#ffffff', c2: '#ffe3ee',
    pered: (z) => p('M13 0Q14 9 21 11Q19 4 25 0ZM25 0Q26 10 34 12Q38 6 37 0Z', z('#ffb7d0')) + p('M25 0Q22 5 26 9Q30 6 31 0Z', z('#cdb4f5')) + at(25, 25, [-10, 10].map((x) => p(`M${x - 4} 0Q${x} 4 ${x + 4} 0M${x - 4} 0L${x - 6} 1.6M${x - 2} 1.6L${x - 3.2} 3.8M${x + 2} 1.6L${x + 3.2} 3.8M${x + 4} 0L${x + 6} 1.6`, 'none', 0.9)).join('') + schechki(0, 7, 14, z) + at(0, 7, RTY.ulybka())) + lapy(z, '#ffd6e8').replace(/<path[^>]*>/g, ''),
    bok: (z) => at(25, 20, melochi.zvezda(z, '#ffd86b'), 0, 1.4) + lapy(z, '#ffd6e8', [10, 40]).replace(/<path[^>]*>/g, ''), zad: (z) => p('M25 10C12 14 14 26 20 32Q12 38 18 47Q24 42 25 36Q26 42 32 47Q38 38 30 32C36 26 38 14 25 10Z', z('#b5dcff')) + p('M25 10C19 18 20 26 25 36C30 26 31 18 25 10Z', z('#ffb7d0')), verh: (z) => p('M13 50Q12 30 17 18T14 0H25Q27 14 24 24T25 50Z', z('#ffb7d0')) + p('M25 50Q23 34 28 22T26 0H36Q38 16 34 28T37 50Z', z('#cdb4f5')), niz: (z) => [[13, 14], [37, 14], [13, 37], [37, 37]].map(([x, y]) => el(x, y, 6, 6, z('#ffd6e8'))).join(''),
    ushi: { kind: 'kot', c: '#ffffff', c2: '#ffd6e8', x: 17, glub: 14, w: 17, h: 19, k: 0.8 }, eshche: { kind: 'edinorog', x: 0, glub: 6, w: 9, h: 25 } },
  // Новогодние
  kozochka: { name: 'Козочка', c: '#fffaf0', c2: '#e8d6bd',
    pered: (z) => p('M15 0Q14 8 20 9Q22 13 25 9Q28 13 30 9Q36 8 35 0Z', z('#f0dfc6')) + at(25, 22, lico(z, { d: 11, rot: 'w', ry: 9.4, sch: 5 }) + nos(z, '#e8909c', 7.4)) + p('M20 36Q19 44 25 48Q31 44 30 36Q25 39.6 20 36Z', z('#f0dfc6')) + [10, 40].map((x) => p(`M${x - 5} 50V46Q${x} 42.6 ${x + 5} 46V50Z`, z('#9c7a56'))).join(''),
    bok: (z) => [[10, 10], [24, 15], [38, 9], [15, 26], [32, 28]].map(([x, y]) => p(`M${x - 4} ${y}Q${x - 2} ${y + 3.4} ${x} ${y}T${x + 4} ${y}`, 'none', 0.8, kontur(z) ? INK : '#cbb592')).join('') + [10, 40].map((x) => p(`M${x - 6} 50V45Q${x} 41 ${x + 6} 45V50Z`, z('#9c7a56'))).join(''), zad: (z) => [[10, 10], [40, 12], [12, 36], [38, 34]].map(([x, y]) => p(`M${x - 4} ${y}Q${x - 2} ${y + 3.4} ${x} ${y}T${x + 4} ${y}`, 'none', 0.8, kontur(z) ? INK : '#cbb592')).join('') + HVOST.malyy(z, '#f0dfc6'), verh: (z) => p('M15 50Q12 40 18 36Q25 30 32 36Q38 40 35 50Z', z('#f0dfc6')), niz: (z) => [[13, 14], [37, 14], [13, 37], [37, 37]].map(([x, y]) => el(x, y, 6, 5, z('#9c7a56')) + p(`M${x} ${y - 5}V${y + 1}`, 'none', 0.6)).join(''),
    ushi: { kind: 'rog', c: '#c9a06a', x: 10, glub: 18, w: 8.6, h: 22 }, eshche: { kind: 'bant', c: '#e8415a', c2: '#ff8f9f', x: 0, glub: 8, w: 9, h: 18, k: 0.6 } },
  snegovik: { name: 'Снеговик', c: '#ffffff', c2: '#ffffff',
    pered: (z) => at(25, 16, glaz(-9, 0, 2.9) + glaz(9, 0, 2.9) + schechki(0, 6, 14, z)) + p('M24 20Q36 20 38 23.4Q30 26 24 25Q21.6 22.4 24 20Z', z('#ff9a3b')) + [[15, 27], [19.4, 30], [25, 31], [30.6, 30], [35, 27]].map(([x, y]) => kr(x, y, 1, INK, 0)).join('') + p('M0 36Q25 41 50 36V43Q25 48 0 43Z', z('#e8415a')) + p('M32 40L30 50H40L38 39Z', z('#d92f4b')) + p('M34 42V48M37 42V48', 'none', 0.5),
    bok: (z) => p('M0 36Q25 41 50 36V43Q25 48 0 43Z', z('#e8415a')) + at(25, 18, melochi.snezhinka(z, kontur(z) ? INK : '#9fd0ee'), 0, 1.6), zad: (z) => p('M0 36Q25 41 50 36V43Q25 48 0 43Z', z('#e8415a')) + at(25, 18, melochi.snezhinka(z, kontur(z) ? INK : '#9fd0ee'), 0, 1.6), verh: () => '', niz: (z) => at(25, 25, melochi.snezhinka(z, kontur(z) ? INK : '#9fd0ee'), 0, 3),
    ushi: { kind: 'cilindr', c: '#3f4a5c', c2: '#e8415a', x: 0, glub: 25, w: 24, h: 26, odno: true } },
  olenyonok: { name: 'Оленёнок', c: '#c08a5a', c2: '#f0d3b0',
    pered: (z) => el(25, 33, 12, 8.8, z('#f0d3b0')) + at(25, 20, lico(z, { d: 11.6, rot: 'ulybka', ry: 16, sch: 5 })) + el(25, 29, 4.6, 3.6, z('#e8415a'), 0.6) + (kontur(z) ? '' : el(23.6, 27.8, 1.3, 0.9, '#fff', 0)) + [[7, 8], [12, 5], [43, 8], [38, 5]].map(([x, y]) => kr(x, y, 1.3, z('#f0d3b0'), kontur(z) ? 0.4 : 0)).join('') + [10, 40].map((x) => p(`M${x - 5} 50V46Q${x} 42.6 ${x + 5} 46V50Z`, z('#6b4226'))).join(''),
    bok: (z) => [[10, 10], [20, 16], [31, 9], [41, 17], [14, 25], [34, 26]].map(([x, y]) => kr(x, y, 1.8, z('#f0d3b0'), kontur(z) ? 0.4 : 0)).join('') + [10, 40].map((x) => p(`M${x - 6} 50V45Q${x} 41 ${x + 6} 45V50Z`, z('#6b4226'))).join(''), zad: (z) => [[10, 10], [40, 10], [10, 38], [40, 38]].map(([x, y]) => kr(x, y, 1.8, z('#f0d3b0'), kontur(z) ? 0.4 : 0)).join('') + HVOST.malyy(z, '#f0d3b0'), verh: () => '', niz: (z) => [[13, 14], [37, 14], [13, 37], [37, 37]].map(([x, y]) => el(x, y, 6, 5, z('#6b4226')) + p(`M${x} ${y - 5}V${y + 1}`, 'none', 0.6, kontur(z) ? INK : '#fff')).join(''),
    ushi: { kind: 'panty', x: 14, glub: 16, w: 5.4, h: 27 } },
  'ded-moroz': { name: 'Дед Мороз', c: '#e8415a', c2: '#ffffff',
    pered: (z) => `<rect y="11" width="50" height="39" fill="${z('#ffdcc4')}"/>` + p('M-1 4Q3 1 7 4T15 4T23 4T31 4T39 4T47 4T55 4V13Q51 16 47 13T39 13T31 13T23 13T15 13T7 13T-1 13Z', z('#fff')) + at(25, 22, glaz(-9, 0, 2.9) + glaz(9, 0, 2.9) + schechki(0, 5.6, 14.4, z)) + p('M0 27Q6 31 12 30Q18 34 25 31Q32 34 38 30Q44 31 50 27V50H0Z', z('#fff')) + p('M25 31Q17 27 10 32Q15 38 25 34Q35 38 40 32Q33 27 25 31Z', z('#fff')) + el(25, 28.4, 3.6, 2.7, z('#ff9d8f')) + p('M22 38.4Q25 41 28 38.4', 'none', 0.8) + p('M8 40Q10 45 14 44M36 44Q40 45 42 40M20 45Q25 49 30 45', 'none', 0.5),
    bok: (z) => p('M-1 4Q3 1 7 4T15 4T23 4T31 4T39 4T47 4T55 4V13Q51 16 47 13T39 13T31 13T23 13T15 13T7 13T-1 13Z', z('#fff')) + at(25, 30, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 1.8), zad: (z) => p('M-1 4Q3 1 7 4T15 4T23 4T31 4T39 4T47 4T55 4V13Q51 16 47 13T39 13T31 13T23 13T15 13T7 13T-1 13Z', z('#fff')) + at(25, 30, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 1.8), verh: (z) => at(25, 25, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 1.9), niz: (z) => [15, 35].map((x) => p(`M${x - 7} 14Q${x} 8 ${x + 7} 14V34Q${x} 40 ${x - 7} 34Z`, z('#3f3a44'))).join(''),
    ushi: { kind: 'pompon', c: '#ffffff', x: 0, glub: 25, w: 10, h: 18, odno: true } },
  podarok: { name: 'Подарок', c: '#6fc3a6', c2: '#ffd84f',
    pered: (z) => LENTA(z), bok: (z) => LENTA(z), zad: (z) => LENTA(z), verh: (z) => LENTA(z, true), niz: (z) => LENTA(z, true),
    ushi: { kind: 'bant', c: '#ffd84f', c2: '#fff0b0', x: 0, glub: 25, w: 9, h: 18, odno: true } },
};
const LENTA = (z, krest) => [[9, 9], [41, 9], [9, 41], [41, 41], [9, 25], [41, 25]].map(([x, y]) => at(x, y, melochi.zvezda(z, '#d8f5ea'), 0, 0.72)).join('') + (krest ? box(-1, 20, 52, 10, z('#ffd84f')) : '') + box(20, -1, 10, 52, z('#ffd84f')) + (krest ? `<rect x="20.3" y="20.3" width="9.4" height="9.4" fill="${z('#ffd84f')}"/>` : '');
nakladki.cilindr = (z, c, c2) => box(-13, -20, 26, 17, z(c), 1.4, 0.7) + box(-13, -8, 26, 5, z(c2), 0, 0.5) + box(-19, -3.4, 38, 3.6, z(c), 1.4, 0.7);

/** Накладки для готового вида и для листа. */
const nakl = (o, z, znak = 1) => { const s = nakladki[o.kind](z, o.c, o.c2); return at(0, 0, s, 0, [znak * (o.k ?? 1), o.k ?? 1]); };
const kubik = (id, color) => {
  const z = color ? cvet : belo;
  const q = ZVERI[id];
  const t = KUB;
  const art = fon(t.ramka, z(q.c)) + t.na('pered', q.pered(z)) + t.na('levo', q.bok(z, -1)) + t.na('pravo', q.bok(z, 1)) + t.na('zad', q.zad(z)) + t.na('verh', q.verh(z)) + t.na('niz', q.niz(z));
  const u = q.ushi;
  const chto = [...(u.odno ? [[u, 1, u.x]] : [[u, 1, -u.x], [u, -1, u.x]]), ...(q.eshche ? [[q.eshche, 1, q.eshche.x]] : [])];
  // Сначала то, что дальше от зрителя
  const dop = [...chto].sort((a, b) => b[0].glub - a[0].glub).map(([o, znak, x]) => ({ id: 'pered', glub: o.glub, svg: at(25 + x, 0, nakl(o, z, znak)), ramka: [25 + x - (o.w * (o.k ?? 1)) / 2, -o.h * (o.k ?? 1), 25 + x + (o.w * (o.k ?? 1)) / 2, 0] }));
  const n = naListe(t, art);
  // Накладки — справа внизу от развёртки, парами
  let y = 122;
  const detali = (u.odno ? [[u]] : [[u, u]]).concat(q.eshche ? [[q.eshche]] : []).map((ryad) => {
    const h = ryad[0].h * (ryad[0].k ?? 1);
    y += h + 2;
    const s = ryad.map((o, i) => { const w = o.w * (o.k ?? 1); return at(171 + (ryad.length > 1 ? (i ? 14.5 : -14.5) : 0), y, yazychok(w) + nakl(o, z, i ? -1 : 1)); }).join('');
    y += 13;
    return s;
  }).join('');
  const chasti = { kot: 'Ушки', krug: 'Ушки', zayac: 'Ушки', korgi: 'Ушки', lisa: 'Ушки', svin: 'Ушки', glaza: 'Глазки', rog: 'Рожки', panty: 'Рожки', hohol: 'Хохолок', bant: 'Бантик', cilindr: 'Шляпу', pompon: 'Помпон' }[u.kind];
  const eshche = q.eshche ? { mandarin: ' и мандарин', edinorog: ' и рог', bant: ' и бантик' }[q.eshche.kind] : '';
  return { sheets: [sheet(P, n.svg + detali + vpisat(t, art, color, [8, 122, 60, 92], { dop }) + stroki(KAK(color, `${chasti}${eshche} приклейте сверху за белый язычок.`), 14, 229, 184))], gotov: () => gotovyy(t, art, color, { dop }) };
};

/* ---------- Еда, гаджеты и новогодние фигуры ---------- */
const plo = (g, c) => `<rect width="${f(g.w)}" height="${f(g.h)}" fill="${c}"/>`;
const TOST = korobka(64, 58, 22, { raskroj: 'ryad' });
const SOK = korobka(44, 68, 30, { raskroj: 'ryad' });
const KLIN = klin(54, 76, 30);
const LOMTIK = klin(58, 84, 18);
const VIDKLIN = { yaw: 18, pitch: 44 };
const PLITKA = korobka(62, 92, 16, { raskroj: 'ryad' });
const ROLL = korobka(74, 34, 38, { raskroj: 'stolb' });
const TEL = korobka(62, 122, 13, { raskroj: 'ryad' });
const KAR = karandash(28, 112, 32);
const SHAR = sharik(6, [[15, 0], [33, 17], [33, 39], [15, 56]].map(([r, y]) => [r, y - 28]));
const YOLKA = piramida(4, 56, 112);
/** kray(высота) — что у бокового края возле корочки: справа у правой грани, слева у левой. */
const klinArt = (t, { verh, korka, bok, kray }) => t.na('verh', verh) + t.na('niz', korka(t.G.niz)) + t.na('zad', korka(t.G.zad)) + t.na('levo', bok(t.G.levo) + (kray ? kray(t.G.levo.h) : '')) + t.na('pravo', bok(t.G.pravo) + (kray ? at(t.G.pravo.w, 0, kray(t.G.pravo.h), 0, [-1, 1]) : ''));
/** Верх клина — треугольник остриём вниз: рожица ближе к корочке. */
const KW = KLIN.G.verh.w;
const LW = LOMTIK.G.verh.w;
const licoKlin = (z, o = {}) => at(KW / 2, 17, lico(z, { d: 9, rot: 'ulybka', ry: 3.6, ...o }));
const FIGURY = {
  tost: { name: 'Тост', gruppa: 'eda', t: TOST, art: (z, t) => { const { w, h } = t.G.pered; const lom = `M8 4Q2 4 2 11Q2 16 6 18V${h - 6}Q6 ${h - 3} 9 ${h - 3}H${w - 9}Q${w - 6} ${h - 3} ${w - 6} ${h - 6}V18Q${w - 2} 16 ${w - 2} 11Q${w - 2} 4 ${w - 8} 4Z`; const storona = p(lom, z('#ffe9bd')); return fon(t.ramka, z('#d9964b')) + t.na('pered', storona + p('M20 8Q24 4 34 6Q44 3 46 12Q49 18 42 19Q36 20 32 18Q22 21 19 16Q16 12 20 8Z', z('#ffd84f')) + at(w / 2, 32, lico(z, { d: 11, r: 3.8, rot: 'ulybka', ry: 4 }))) + t.na('zad', storona + at(w / 2, h / 2 + 4, melochi.serdce(z, '#d9964b'), 0, 2.4)); } },
  sok: { name: 'Клубничный сок', gruppa: 'eda', t: SOK, art: (z, t) => fon(t.ramka, z('#ffb3c3')) + ['pered', 'zad', 'levo', 'pravo'].map((id) => t.na(id, `<rect y="0" width="60" height="13" fill="${z('#e8415a')}"/>` + p('M0 13H60', 'none', 0.4) + `<rect y="58" width="60" height="10" fill="${z('#e8415a')}"/>` + p('M0 58H60', 'none', 0.4))).join('') + ['pered', 'zad'].map((id) => t.na(id, nad('СОК', 22, 10.4, 10, z, '#fff') + at(22, 37, melochi.klubnika(z).replace('M0 1.8v.7', ''), 0, 3.3) + at(22, 36, glaz(-7, 0, 2.6) + glaz(7, 0, 2.6) + p('M-2.4 1.6Q0 4.4 2.4 1.6', 'none', 0.8) + (kontur(z) ? '' : schechki(0, 3.8, 10, cvet, 0.7))))).join('') + ['levo', 'pravo'].map((id) => t.na(id, [[9, 22], [21, 30], [9, 40], [21, 50]].map(([x, y]) => at(x, y, melochi.klubnika(z), 0, 0.8)).join(''))).join('') + t.na('verh', plo(t.G.verh, z('#fff')) + kr(12, 15, 3, z('#d9d9e0'))) + t.na('niz', plo(t.G.niz, z('#fff'))),
    naklad: { kind: 'trubochka', c: '#e8415a', x: -10, glub: 15, w: 9, h: 30 }, chto: 'Трубочку' },
  moloko: { name: 'Молоко', gruppa: 'eda', t: SOK, art: (z, t) => fon(t.ramka, '#fff') + ['pered', 'zad', 'levo', 'pravo'].map((id) => t.na(id, `<rect y="0" width="60" height="13" fill="${z('#6fb7ee')}"/>` + p('M0 13H60', 'none', 0.4) + p('M0 56Q6 51 12 56T24 56T36 56T48 56T60 56V68H0Z', z('#6fb7ee')))).join('') + ['pered', 'zad'].map((id) => t.na(id, nad('МОЛОКО', 22, 9.6, 8.4, z, '#fff') + at(22, 28, lico(z, { d: 8.4, r: 3, rot: 'w', ry: 3.4 })) + at(22, 45, pyatno(rnd(3), z('#33313a')).replace('/>', kontur(z) ? ` stroke="${INK}" stroke-width=".6"/>` : '/>'), 0, 0.8))).join('') + ['levo', 'pravo'].map((id) => t.na(id, [[9, 23, 5], [21, 34, 9], [10, 46, 12]].map(([x, y, s]) => at(x, y, pyatno(rnd(s), z('#33313a')).replace('/>', kontur(z) ? ` stroke="${INK}" stroke-width=".6"/>` : '/>'), 0, 0.8)).join(''))).join('') + t.na('verh', plo(t.G.verh, z('#d5ebfb')) + kr(12, 15, 3, z('#9fd0ee'))) + t.na('niz', plo(t.G.niz, z('#d5ebfb'))),
    naklad: { kind: 'trubochka', c: '#6fb7ee', x: -10, glub: 15, w: 9, h: 30 }, chto: 'Трубочку' },
  arbuz: { name: 'Арбуз', gruppa: 'eda', t: KLIN, art: (z, t) => { const zel = (g) => plo(g, z('#5fb25a')) + Array.from({ length: Math.ceil(g.w / 9) }, (_, i) => p(`M${4 + i * 9} 0Q${i * 9} 8 ${4 + i * 9} 16T${4 + i * 9} 32T${4 + i * 9} 80`, 'none', kontur(z) ? 0.5 : 3, kontur(z) ? INK : '#3c8a42')).join(''); const myakot = (g, n) => plo(g, z('#ff7a7f')) + rossyp({ x: 0, y: 0, w: g.w, h: g.h }, 12, () => at(0, 0, melochi.semechko(), 0, 0.9), n, 40); return klinArt(t, { verh: plo(t.G.verh, z('#ff7a7f')) + [[KW / 2, 36], [KW / 2 - 5, 46], [KW / 2 + 5, 46], [KW / 2, 56], [7, 9], [KW - 7, 9]].map(([x, y]) => at(x, y, melochi.semechko(), 0, 0.9)).join('') + `<rect width="60" height="3.4" fill="${z('#f3ffdf')}"/>` + p('M0 3.4H60', 'none', 0.4) + licoKlin(z), korka: zel, bok: (g) => myakot(g, 7), kray: (h) => `<rect width="7.4" height="${h}" fill="${z('#f3ffdf')}"/><rect width="4" height="${h}" fill="${z('#5fb25a')}"/>` + p(`M4 0V${h}M7.4 0V${h}`, 'none', 0.4) }); }, vid: VIDKLIN },
  syr: { name: 'Сыр', gruppa: 'eda', t: KLIN, art: (z, t) => { const s = (g, n) => plo(g, z('#ffd95a')) + rossyp({ x: 0, y: 0, w: g.w, h: g.h }, 17, (r) => at(0, 0, melochi.dyrka(z), 0, 0.5 + r() * 0.9), n, 20); return klinArt(t, { verh: plo(t.G.verh, z('#ffe27f')) + [[9, 8, 0.8], [KW - 9, 7, 0.6], [KW / 2 + 3, 46, 0.8], [KW / 2 - 4, 37, 0.6], [KW / 2, 57, 0.5]].map(([x, y, k]) => at(x, y, melochi.dyrka(z), 0, k)).join('') + licoKlin(z, { rot: 'w' }), korka: (g) => plo(g, z('#ffc23d')), bok: (g) => s(g, Math.round(g.w) + 4), kray: (h) => `<rect width="4" height="${h}" fill="${z('#ffb02e')}"/>` + p(`M4 0V${h}`, 'none', 0.4) }); }, vid: VIDKLIN },
  tort: { name: 'Тортик', gruppa: 'eda', t: KLIN, art: (z, t) => { const bok = (g) => plo(g, z('#ffe3b0')) + `<rect y="13" width="${g.w}" height="4.4" fill="${z('#ff9db5')}"/><rect y="24" width="${g.w}" height="7" fill="${z('#d9a066')}"/>` + p(`M0 13H${g.w}M0 17.4H${g.w}M0 24H${g.w}`, 'none', 0.4) + poteki(g.w, 7, Math.round(g.w / 9), z('#ff9db5'), 7); const krem = (g) => plo(g, z('#ff9db5')) + rossyp({ x: 0, y: 0, w: g.w, h: g.h }, 11, (r, i) => melochi.konfetti(z, ['#fff', '#ffe07a', '#9fd8f5', '#c8a4f0'][i % 4]), 9, 180); return klinArt(t, { verh: plo(t.G.verh, z('#ff9db5')) + [[8, 6], [KW / 2 - 4, 40], [KW / 2 + 5, 36], [KW / 2, 50], [KW / 2 + 1, 60], [KW - 8, 6]].map(([x, y], i) => at(x, y, melochi.konfetti(z, ['#fff', '#ffe07a', '#9fd8f5', '#c8a4f0'][i % 4]), i * 50)).join('') + licoKlin(z), korka: krem, bok, kray: (h) => `<rect width="4.4" height="${h}" fill="${z('#ff9db5')}"/>` + p(`M4.4 7V${h}`, 'none', 0.4) }); }, vid: VIDKLIN,
    naklad: { kind: 'yagoda', c: '#e8415a', x: 0, glub: -14, w: 9, h: 15, gran: 'zadom' }, chto: 'Ягодку' },
  picca: { name: 'Пицца', gruppa: 'eda', t: LOMTIK, art: (z, t) => { const kolb = (x, y, r = 5) => at(x, y, kr(0, 0, r, z('#e2574c')) + [[-1.6, -1.4], [1.8, 0.4], [-0.4, 2.2]].map(([a, b]) => kr(a, b, 0.6, z('#b53a35'), kontur(z) ? 0.3 : 0)).join('')); return klinArt(t, { verh: plo(t.G.verh, z('#ffd95a')) + p('M-2 -2H64V6Q58 10 52 6.6T42 7T32 6.4T22 7T12 6.6T-2 6Z', z('#dfa35e')) + kolb(8.4, 15, 4) + kolb(LW - 9.4, 15.6, 4.2) + kolb(LW / 2 + 2, 48, 5) + kolb(LW / 2 - 1.4, 64, 3) + at(LW / 2 - 8, 40, p('M0 0Q3 -4 7 -2Q5 2 0 0Z', z('#6dbb5c'))) + at(LW / 2, 22, lico(z, { d: 9, r: 3.2, rot: 'smeh', ry: 3.2, sch: 4.4 })), korka: (g) => plo(g, z('#dfa35e')) + rossyp({ x: 0, y: 0, w: g.w, h: g.h }, 13, () => el(0, 0, 1.6, 1, kontur(z) ? '#fff' : '#c98842', kontur(z) ? 0.4 : 0), 5), bok: (g) => plo(g, z('#efbd7d')) + poteki(g.w, 8, Math.round(g.w / 9), z('#ffd95a'), 3), kray: (h) => `<rect width="7" height="${h}" fill="${z('#dfa35e')}"/>` + p(`M7 0V${h}`, 'none', 0.4) }); }, vid: VIDKLIN },
  shokoladka: { name: 'Шоколадка', gruppa: 'eda', t: PLITKA, art: (z, t) => { const dolka = (x, y) => box(x + 1.4, y + 1.4, 17.6, 17.6, z('#7a4a2c'), 2) + box(x + 4, y + 4, 12.4, 12.4, z('#8c5835'), 1.4, 0.4); const pl = (w, y0, n) => Array.from({ length: n }, (_, j) => [0, 1, 2].map((i) => dolka(0.8 + i * 20.2, y0 + j * 20.2)).join('')).join(''); const obert = p('M-1 46L6 41L13 47L20 41L27 47L34 41L41 47L48 41L55 47L63 41V93H-1Z', z('#c8a4f0')); return fon(t.ramka, z('#6b3f25')) + t.na('pered', pl(62, 1.4, 3) + obert + at(31, 58, lico(z, { d: 11, r: 3.6, rot: 'w', ry: 3.8 })) + nad('ШОКОЛАД', 31, 83, 10.6, z, '#fff', '#7d57b8')) + t.na('zad', pl(62, 1.4, 3) + obert + at(31, 62, melochi.serdce(z, '#fff'), 0, 2.2) + nad('ШОКОЛАД', 31, 83, 10.6, z, '#fff', '#7d57b8')) + ['levo', 'pravo'].map((id) => t.na(id, `<rect y="44" width="16" height="50" fill="${z('#c8a4f0')}"/>` + p('M0 44H16', 'none', 0.5))).join('') + t.na('niz', plo(t.G.niz, z('#c8a4f0'))); } },
  sushi: { name: 'Суши', gruppa: 'eda', t: ROLL, art: (z, t) => { const { h } = t.G.pered; const ris = (w, hh, n) => rossyp({ x: 0, y: 0, w, h: hh }, 7, () => el(0, 0, 1.5, 0.9, 'none', 0.35, 0, kontur(z) ? '#999' : '#cfcabf'), n, 170); const nori = (y0, y1) => box(30, y0, 14, y1 - y0, z('#2f4a3c'), 0, 0.5); const los = (hh, y) => `<rect y="0" width="80" height="${hh}" fill="${z('#ff9a6b')}"/>` + Array.from({ length: 7 }, (_, i) => p(`M${i * 12 - 4} -1Q${i * 12 + 6} ${hh / 2} ${i * 12 + 2} ${hh + 1}`, 'none', kontur(z) ? 0.5 : 1.6, kontur(z) ? INK : '#ffd9c4')).join(''); return fon(t.ramka, z('#fffdf6')) + ['pered', 'zad'].map((id) => t.na(id, ris(74, 34, 5) + los(11) + p('M0 11H74', 'none', 0.5) + nori(-1, 35) + (id === 'pered' ? at(15, 21, glaz(-5, 0, 2.4) + glaz(5, 0, 2.4) + p('M-2 2Q0 4 2 2', 'none', 0.8) + schechki(0, 4, 9, z, 0.7)) + at(59, 21, glaz(-5, 0, 2.4) + glaz(5, 0, 2.4) + p('M-2 2Q0 4 2 2', 'none', 0.8) + schechki(0, 4, 9, z, 0.7)) : ''))).join('') + t.na('verh', los(38) + nori(-1, 39)) + t.na('niz', ris(74, 38, 9) + nori(-1, 39)) + ['levo', 'pravo'].map((id) => t.na(id, ris(38, 34, 13) + `<rect width="38" height="11" fill="${z('#ff9a6b')}"/>` + p('M0 11H38', 'none', 0.5))).join(''); } },
  // Гаджеты
  telefon: { name: 'Телефон', gruppa: 'gadzhety', t: TEL, art: (z, t) => { const ik = (x, y, c, s) => box(x, y, 11, 11, z(c), 2.8, 0.5) + at(x + 5.5, y + 5.5, s); const znak = [melochi.serdce(z, '#fff'), melochi.zvezda(z), melochi.cvetok(z, '#fff'), melochi.lapka(z, '#fff'), melochi.luna(z), melochi.kotik(z)]; return fon(t.ramka, z('#c8a4f0')) + t.na('pered', box(2.6, 2.6, 56.8, 116.8, z('#dff1ff'), 6, 0.6) + box(23, 5.6, 16, 4.6, kontur(z) ? '#fff' : '#33313a', 2.3) + nad('12:00', 31, 27, 13, z, '#4a4fa8') + ['#ff8fb0', '#7ecbf0', '#ffc65c', '#8ed08a', '#8d7be0', '#ffb27a'].map((c, i) => ik(8.6 + (i % 3) * 17, 34 + Math.floor(i / 3) * 16, c, at(0, 0, znak[i], 0, 0.78))).join('') + at(31, 82, lico(z, { d: 11, r: 3.8, rot: 'smeh', ry: 3.6 })) + box(8, 100, 46, 14, z('#ffffff'), 5) + [16, 26, 36, 46].map((x, i) => kr(x, 107, 4, z(['#8ed08a', '#ff8fb0', '#7ecbf0', '#ffc65c'][i]))).join('')) + t.na('zad', box(36, 5, 21, 29, z('#b48be6'), 6) + kr(46.5, 13, 5.4, z('#4a4658')) + kr(46.5, 13, 2.2, z('#8fb8e8')) + kr(46.5, 26, 5.4, z('#4a4658')) + kr(46.5, 26, 2.2, z('#8fb8e8')) + at(31, 66, melochi.kotik(z), 0, 2.4) + p(star(12, 96, 3.6, 0.5), z('#ffd84f')) + p(star(50, 104, 3, 0.5), z('#ffd84f')) + p(star(12, 44, 3, 0.5), z('#ffd84f'))) + t.na('pravo', box(4, 26, 5, 12, z('#a97fe0'), 2)) + t.na('levo', box(4, 24, 5, 9, z('#a97fe0'), 2) + box(4, 37, 5, 9, z('#a97fe0'), 2)) + t.na('niz', box(24, 4, 14, 5, kontur(z) ? '#fff' : '#33313a', 2.5) + [10, 14, 18, 44, 48, 52].map((x) => kr(x, 6.5, 1, INK, 0)).join('')); } },
  karandash: { name: 'Карандаш', gruppa: 'gadzhety', t: KAR, art: (z, t) => { const nos = (g, id) => t.na(`nos-${id}`, plo(t.G[`nos-${id}`], z('#ffe3bd'))); return fon(t.ramka, z('#ffd24a')) + ['pered', 'zad', 'verh', 'niz'].map((id) => { const { w, h } = t.G[id]; return t.na(id, w > h ? KORPUS(z, id) : KORPUS(z, id)); }).join('') + ['pered', 'verh', 'zad', 'niz'].map((id) => nos(0, id)).join('') + GRIFEL(t, z) + t.na('torec', plo(t.G.torec, z('#ff9db5')) + at(14, 14, melochi.serdce(z, '#fff'), 0, 1.6)); }, vid: { yaw: -20, pitch: 22 } },
  // Новогодние
  yolka: { name: 'Ёлка-пирамидка', gruppa: 'ng', t: YOLKA, art: (z, t) => fon(t.ramka, z('#4fa866')) + ['g0', 'g1', 'g2', 'g3'].map((id, i) => t.na(id, YARUSY(z, t.G[id], i))).join('') + t.na('niz', plo(t.G.niz, z('#a06a3c')) + at(28, 28, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 3)), vid: { yaw: 20, pitch: 10 },
    naklad: { kind: 'zvezda', x: 0, w: 9, h: 21, tochka: true }, chto: 'Звезду' },
  shar: { name: 'Ёлочный шар', gruppa: 'ng', t: SHAR, art: (z, t) => SHAR_ART(z, t, '#e8415a', '#ffd84f', (id, g, i) => (id.startsWith('l2') ? (i === 0 ? at(g.w / 2, g.h / 2 - 1, lico(z, { d: 7.4, r: 2.8, rot: 'ulybka', ry: 3, sch: 4 })) : at(g.w / 2, g.h / 2, melochi.snezhinka(z, kontur(z) ? INK : '#fff'), 0, 1.25)) : '')), vid: { yaw: 0, pitch: 12 },
    naklad: { kind: 'petlya', x: 0, w: 9, h: 13, tochka: true, y: -28 }, chto: 'Петельку' },
  mandarin: { name: 'Мандарин', gruppa: 'ng', t: SHAR, art: (z, t) => SHAR_ART(z, t, '#ff9f3b', '#ff9f3b', (id, g, i) => (id.startsWith('l2') && i === 0 ? at(g.w / 2, g.h / 2 - 1, lico(z, { d: 7.4, r: 2.8, rot: 'w', ry: 3, sch: 4 })) : kontur(z) ? '' : rossyp({ x: 0, y: 0, w: g.w, h: g.h }, 7, () => kr(0, 0, 0.5, '#d97a1c', 0), i + 3))), vid: { yaw: 0, pitch: 12 },
    naklad: { kind: 'listik', x: 0, w: 9, h: 15, tochka: true, y: -28 }, chto: 'Листик' },
};
/** Корпус карандаша: полоска вдоль, рожица на передней грани. */
const KORPUS = (z, id) => `<rect y="8" width="112" height="12" fill="${z('#ffc02e')}"/>` + p('M0 8H112M0 20H112', 'none', 0.4, kontur(z) ? INK : '#d99a1c') + (id === 'pered' ? at(62, 13, lico(z, { d: 10, r: 3, rot: 'ulybka', ry: 3.4 })) : id === 'niz' ? '' : nad('РИСУЙ!', 62, 18, 11, z, '#e8602e', '#fff6cf')) + `<rect width="12" height="28" fill="${z('#c9ccd6')}"/>` + p('M4 0V28M8 0V28M12 0V28', 'none', 0.5) ;
const GRIFEL = (t, z) => ['pered', 'verh', 'zad', 'niz'].map((id) => { const [x, y] = t.M[`nos-${id}`][t.G[`nos-${id}`].imena.indexOf('t')]; return kr(x, y, 11, z('#e8602e')); }).join('');
/** Ярусы ёлки на треугольной грани остриём вверх. */
const YARUSY = (z, g, i) => { const sh = [z('#4fa866'), z('#5fb878')]; return Array.from({ length: 5 }, (_, k) => { const y = g.h - k * (g.h / 5); const n = 6; return p(`M-2 ${f(y - g.h / 5)}V${f(y - 5)}${Array.from({ length: n }, (_, j) => `Q${f(((j + 0.5) * (g.w + 4)) / n - 2)} ${f(y + 1)} ${f(((j + 1) * (g.w + 4)) / n - 2)} ${f(y - 5)}`).join('')}V${f(y - g.h / 5)}Z`, sh[k % 2], 0.5); }).reverse().join('') + [[0.5, 0.92, '#e8415a'], [0.27, 0.9, '#ffd84f'], [0.75, 0.89, '#6fb7ee'], [0.44, 0.51, '#ffd84f'], [0.57, 0.49, '#6fb7ee'], [0.5, 0.33, '#ff9fd0'], ...(i ? [[0.4, 0.71, '#6fb7ee'], [0.62, 0.7, '#ff9fd0']] : [])].map(([x, y, c]) => kr(x * g.w, y * g.h, 2.3, z(c))).join('') + (i === 0 ? at(g.w / 2, g.h * 0.675, lico(z, { d: 8, r: 3, rot: 'ulybka', ry: 3.2, sch: 4 })) : ''); };
const SHAR_ART = (z, t, c, c2, det) => fon(t.ramka, z(c)) + Object.entries(t.G).map(([id, g]) => { const i = Number(id.split('-')[1] ?? 0); return id === 'verh' || id === 'niz' ? t.na(id, plo(g, z(c2))) : t.na(id, det(id, g, i)); }).join('');
nakladki.petlya = (z) => box(-2.6, -4, 5.2, 4, z('#ffd84f'), 0, 0.6) + kr(0, -7.6, 5.4, z('#ffd84f'), 0.6) + kr(0, -7.6, 2.4, '#fff', 0.6);
nakladki.yagoda = (z, c) => at(0, -6, melochi.klubnika(z), 0, 1.25);

/** Накладка в точке над фигурой: рисуется прямо на экране, без наклона. */
const figura = (id, color) => {
  const z = color ? cvet : belo;
  const q = FIGURY[id];
  const t = q.t;
  const art = q.art(z, t);
  const o = q.naklad;
  const vid = q.vid ?? {};
  const { w } = t.G.pered ?? { w: 0 };
  const dop = !o || o.tochka || o.gran ? [] : [{ id: 'pered', glub: o.glub, svg: at(w / 2 + o.x, 0, nakl(o, z)), ramka: [w / 2 + o.x - o.w / 2, -o.h, w / 2 + o.x + o.w / 2, 0] }];
  if (o?.tochka) dop.push({ tochka: [0, o.y ?? -t.vys / 2, 0], svg: nakl(o, z), ramka: [-11, -o.h, 11, 0] });
  if (o?.gran) dop.push({ tochka: [0, -t.vys / 2, -30], svg: nakl(o, z), ramka: [-6, -o.h, 6, 0] });
  const n = naListe(t, art);
  const svobodno = 288 - (n.y + n.h + 7);
  const uzko = svobodno < 62;
  const y = n.y + n.h + (uzko ? 7 : 11);
  const det = o ? at(uzko ? 187 : 118, uzko ? 24 + o.h : y + o.h + 2, yazychok(o.w) + nakl(o, z)) : '';
  const shir = uzko ? 184 : o ? 92 : 108;
  return { sheets: [sheet(P, n.svg + det + (uzko ? '' : vpisat(t, art, color, [o ? 134 : 126, y - 6, o ? 66 : 74, Math.min(84, svobodno - 12)], { dop, vid })) + stroki(KAK(color, o ? `${q.chto} приклейте сверху за белый язычок.` : ''), 12, y + 1, shir, uzko ? 4.1 : 4.4, uzko ? 5.4 : 6) + (uzko ? vpisat(t, art, color, [8, 150, 52, 60], { dop, vid }) : ''))], gotov: () => gotovyy(t, art, color, { dop, vid }) };
};

/* ---------- Плоские: две половинки ---------- */
const PDIR = 'scripts/risunki/skvishi/';
const PLOSKIE = { ponchik: 'Пончик', morozhenoe: 'Мороженое', klubnika: 'Клубника', avokado: 'Авокадо', kotik: 'Котик-булочка', kapibara: 'Капибара', korgi: 'Корги-булочка', pelmen: 'Пельмень', keks: 'Кексик', 'babl-ti': 'Бабл-ти', kartoshka: 'Картошка фри', burger: 'Бургер', picca: 'Пицца', sushi: 'Суши с лососем', snegovik: 'Снеговик', pryanik: 'Пряничный человечек', yolochka: 'Ёлочка', varezhka: 'Варежка' };
const PNG_NG = ['snegovik', 'pryanik', 'yolochka', 'varezhka'];
const estPl = (id) => existsSync(`${PDIR}${id}.json`);
let clip = 0;
/** Половинка: середина в нуле. zerk — задняя, отражённая. */
const polovinka = (id, color, zerk, k = 1) => {
  const q = (polovinka.kesh[id] ??= { ...JSON.parse(readFileSync(`${PDIR}${id}.json`, 'utf8')), jpg: `data:image/jpeg;base64,${readFileSync(`${PDIR}${id}.jpg`).toString('base64')}` });
  const c = `p${++clip}`;
  const s = q.mm * k;
  const cut = `<path transform="scale(${1 / q.k})" d="${q.cut}"`;
  return `<g transform="scale(${zerk ? -s : s} ${s}) translate(${-q.w / 2} ${-q.h / 2})">${cut} fill="#fff" stroke="${INK}" stroke-width="${f((0.5 * q.k) / s)}"/>` + (color ? `<clipPath id="${c}">${cut}/></clipPath><image href="${q.jpg}" width="${q.w}" height="${q.h}" clip-path="url(#${c})"/>${cut} fill="none" stroke="${INK}" stroke-width="${f((0.5 * q.k) / s)}"/>` : `<path transform="scale(${1 / q.k})" d="${q.d}" fill="#111" fill-rule="evenodd"/>`) + '</g>';
};
polovinka.kesh = {};
const ploskiy = (id, color) => {
  const pered = polovinka(id, color, false);
  const zad = polovinka(id, color, true);
  const { ryadom, h, w, mm, pad } = polovinka.kesh[id];
  const [ww, hh] = [(w - 2 * pad) * mm + 9, (h - 2 * pad) * mm + 9];
  const mesta = ryadom ? [[55, 10 + hh / 2], [155, 10 + hh / 2]] : [[105, 9 + hh / 2], [105, 13 + hh * 1.5]];
  const y = ryadom ? 24 + hh : 25 + hh * 2;
  const kak = [`${color ? 'Оклейте' : 'Раскрасьте и оклейте'} рисунок широким прозрачным скотчем. Вырежьте обе половинки.`, 'Сложите их рисунком наружу и склейте скотчем по краю. Сбоку оставьте отверстие в три пальца.', 'Набейте ватой, синтепоном или кусочками губки, не туго. Заклейте отверстие, оставьте щёлочку для воздуха.'];
  return { sheets: [sheet(P, at(...mesta[0], pered) + at(...mesta[1], zad) + stroki(kak, 14, y, 182, 4.4, 5.8))], gotov: () => PUHLYY(id, color) };
};
/** Готовый плоский сквиш: пухлый, с бликом. */
const PUHLYY = (id, color) => { const s = polovinka(id, color, false); const { w, h, mm, pad } = polovinka.kesh[id]; const [ww, hh] = [(w - 2 * pad) * mm + 9, (h - 2 * pad) * mm + 9]; return `<g data-pole="${[-ww / 2 - 4, -hh / 2 - 2, ww + 8, hh + 8].map(f).join(' ')}">${color ? `<ellipse cx="0" cy="${f(hh / 2 + 0.6)}" rx="${f(ww * 0.34)}" ry="3.4" fill="#0002"/>` : ''}${s}</g>`; };

/* ---------- Как сделать: картинки по шагам и большие картинки страниц ---------- */
const VATA = 'M-13 6Q-20 6 -20 0Q-20 -6 -13 -6Q-12 -13 -5 -12Q0 -17 6 -12Q13 -13 13 -6Q20 -6 20 1Q19 7 13 6Q9 10 4 7Q-1 11 -5 7Q-10 10 -13 6Z';
const vata = (x, y, k = 1, a = 0) => at(x, y, p(VATA, '#fff', 0.9 / k) + p('M-9 -2Q-6 -6 -2 -3M3 -6Q8 -7 8 -2M-3 4Q1 1 5 3', 'none', 0.6 / k, '#b9b6c6'), a, k);
const nozhnicy = (x, y, a, k = 1) => at(x, y, p('M-2 -6L30 -1.4Q32 0 30 .6L-2 4Z', '#d5dbe3', 0.8) + p('M-2 6L30 1.4Q32 0 30 -.6L-2 -4Z', '#eef2f6', 0.8) + [-1, 1].map((s) => `<ellipse cx="-12" cy="${s * 9}" rx="9" ry="6.4" transform="rotate(${s * -24} -12 ${s * 9})" fill="none" stroke="${INK}" stroke-width="4.6"/><ellipse cx="-12" cy="${s * 9}" rx="9" ry="6.4" transform="rotate(${s * -24} -12 ${s * 9})" fill="none" stroke="#e8415a" stroke-width="3"/>`).join('') + kr(4, 0, 1.7, '#8f98a5', 0.6), a, k);
const skotch = (x, y, k = 1) => at(x, y, kr(0, 0, 21, '#e9d9a6', 0.9) + kr(0, 0, 17, '#f5ebc8', 0.5) + kr(0, 0, 11.5, '#fff', 0.9) + kr(0, 0, 14, 'none', 2, '#c9a35f'), 0, k);
const lenta = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0); const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI; return at(x0, y0, `<path d="M0 ${-w / 2}H${l}l-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2V${w / 2}H0Z" fill="#cfe6f5" fill-opacity=".55" stroke="#6d8fa6" stroke-width=".7" stroke-linejoin="round"/>` + p(`M3 ${-w * 0.28}H${l * 0.5}`, 'none', 0.9, '#fff'), a); };
const pole = (x, y, w, h, inner) => `<g data-pole="${x} ${y} ${w} ${h}">${inner}</g>`;
/** Шаги на примере баттера: art — рисунок на развёртке. */
const SHAGI = (id) => {
  const t = BAT;
  const art = UZORY[id][1](cvet, t);
  const list = `<rect x="-105" y="-125" width="210" height="250" fill="#fff" stroke="${INK}" stroke-width="1.1"/>` + at(-R.x - R.w / 2, -R.y - 112, t.razvertka(art, { podpisi: false }));
  const odna = (v, dop = '') => pole(...[v.x - 8, v.y - 8, v.w + 16, v.h + 16].map(f), v.svg + dop);
  const s4 = t.skladka(art, () => 0.55, { yaw: 24, pitch: 30, tolshina: 0.9 });
  const s5 = t.skladka(art, (g) => (g === 'pravo' ? 0.32 : 1), { yaw: 38, pitch: 26, tolshina: 0.9, klapany: false });
  const v = t.vid(art, { tolshina: 0.9 });
  return [
    pole(-122, -132, 244, 264, list),
    pole(-122, -132, 244, 264, list + [-78, -30, 18].map((y) => lenta(-112, y, 112, y, 48)).join('') + lenta(-112, 66, 60, 66, 48) + skotch(76, 66, 1.35)),
    pole(R.x - 14, R.y - 14, R.w + 34, R.h + 44, t.razvertka(art, { podpisi: false }) + nozhnicy(R.x + R.w * 0.86, R.y + R.h * 0.94, 214, 1.5)),
    odna(s4),
    pole(...[s5.x - 6, s5.y - 26, s5.w + 34, s5.h + 34].map(f), s5.svg + vata(s5.x + s5.w - 18, s5.y + 22, 1.1, -8) + vata(s5.x + s5.w + 4, s5.y - 6, 0.8, 14) + vata(s5.x + s5.w - 26, s5.y - 8, 0.6)),
    pole(...[v.x - 12, v.y - 24, v.w + 24, v.h + 34].map(f), v.svg + p(`M${f(v.x + v.w * 0.36)} ${f(v.y - 10)}q4 -7 0 -12M${f(v.x + v.w * 0.5)} ${f(v.y - 8)}v-13M${f(v.x + v.w * 0.64)} ${f(v.y - 4)}q-4 -7 0 -12`, 'none', 1.6, '#e8415a')),
  ];
};
/** Схема с размерами: чистая развёртка баттера, чтобы начертить самому. */
const SHEMA = () => {
  const t = BAT;
  const [a, b] = [t.M.pered[0], t.M.pravo[0]];
  const str = (x0, y0, x1, y1, s, dx = 0, dy = 0) => { const v = x0 === x1; return p(v ? `M${x0} ${y0}V${y1}M${x0 - 2} ${y0}h4M${x0 - 2} ${y1}h4` : `M${x0} ${y0}H${x1}M${x0} ${y0 - 2}v4M${x1} ${y0 - 2}v4`, 'none', 0.8, '#b30062') + `<text x="${(x0 + x1) / 2 + dx}" y="${(y0 + y1) / 2 + dy}" font-size="8" font-weight="700" style="fill:#b30062">${s}</text>`; };
  const gr = (id, s) => { const m = t.M[id]; return text(s, m.reduce((q, r) => q + r[0], 0) / 4, m.reduce((q, r) => q + r[1], 0) / 4 + 2.4, 6.6, 's'); };
  const [x0, y0] = [Math.min(...t.M.pered.map((q) => q[0])), Math.min(...t.M.pered.map((q) => q[1]))];
  return pole(R.x - 26, R.y - 14, R.w + 72, R.h + 32, t.razvertka(fon(R, '#fff7d6'), { podpisi: false }) + gr('pered', 'перед') + gr('verh', 'верх') + gr('zad', 'зад') + gr('niz', 'низ') + gr('levo', 'бок') + gr('pravo', 'бок') +
    str(x0, y0 + 40 + 52, x0 + 100, y0 + 92, '10 см', 0, -2.4) + [[-80, 122], [-40, 122], [0, 156], [40, -10]].map(([d, x]) => str(x0 + x, y0 + d, x0 + x, y0 + d + 40, '4 см', x < 0 ? -13 : 13, 2.8)).join('') + str(x0 + 100, y0 + 40 + 16, x0 + 140, y0 + 56, '4 см', 0, 9) + text('клапаны 9 мм', x0 - 22, y0 - 26, 6.4, 's') + p(`M${x0 - 14} ${y0 - 23}L${x0 - 18} ${y0 - 6}M${x0 - 16} ${y0 - 32}L${x0 - 5} ${y0 - 56}`, 'none', 0.5, '#888'));
};
/** Готовая фигурка на столе: нижний край в y. */
const stavim = (kto, x, y, k = 1, o = {}) => {
  const [t, art, dop, vid] = kto;
  const v = t.vid(art, { dop, tolshina: f(0.9 / Math.min(1, k)), ...vid, ...o });
  return `<g transform="translate(${f(x - (v.x + v.w / 2) * k)} ${f(y - (v.y + v.h) * k)}) scale(${k})">${v.svg}</g>`;
};
const ktoBat = (id) => [BAT, UZORY[id][1](cvet, BAT)];
const ktoKub = (id) => { const q = ZVERI[id]; const u = q.ushi; const chto = [...(u.odno ? [[u, 1, u.x]] : [[u, 1, -u.x], [u, -1, u.x]]), ...(q.eshche ? [[q.eshche, 1, q.eshche.x]] : [])]; const z = cvet; return [KUB, fon(KUB.ramka, z(q.c)) + KUB.na('pered', q.pered(z)) + KUB.na('levo', q.bok(z, -1)) + KUB.na('pravo', q.bok(z, 1)) + KUB.na('zad', q.zad(z)) + KUB.na('verh', q.verh(z)) + KUB.na('niz', q.niz(z)), [...chto].sort((a, b) => b[0].glub - a[0].glub).map(([o, znak, x]) => ({ id: 'pered', glub: o.glub, svg: at(25 + x, 0, nakl(o, z, znak)) }))]; };
const ktoFig = (id) => { const q = FIGURY[id]; const o = q.naklad; const { w } = q.t.G.pered ?? { w: 0 }; return [q.t, q.art(cvet, q.t), !o ? [] : o.tochka ? [{ tochka: [0, o.y ?? -q.t.vys / 2, 0], svg: nakl(o, cvet) }] : o.gran ? [{ tochka: [0, -q.t.vys / 2, -30], svg: nakl(o, cvet) }] : [{ id: 'pered', glub: o.glub, svg: at(w / 2 + o.x, 0, nakl(o, cvet)) }], q.vid]; };
const stol = (stena, st, kray, y = 214) => `<rect width="540" height="360" fill="${stena}"/><rect y="${y}" width="540" height="${360 - y}" fill="${st}"/><rect y="${y}" width="540" height="2.4" fill="${kray}"/>`;
const ploskiyNaStole = (id, x, y, k, a = 0) => (estPl(id) ? at(x, y, polovinka(id, true, false, k), a) : '');
const SCENY = {
  skvishi: () => stol('#fdeef3', '#f3d3b0', '#e0b98f', 176) + ploskiyNaStole('ponchik', 66, 84, 0.9, -8) + ploskiyNaStole('burger', 172, 74, 0.88, 4) + ploskiyNaStole('babl-ti', 372, 78, 0.94, -5) + ploskiyNaStole('picca', 474, 86, 1, 6) +
    stavim(ktoFig('telefon'), 274, 176, 0.98) + stavim(ktoFig('tost'), 78, 254, 1.05) + stavim(ktoKub('zayka'), 178, 246, 1.05) + stavim(ktoKub('korgi'), 372, 246, 1.08) + stavim(ktoFig('sok'), 466, 254, 1.05) + stavim(ktoBat('klubnichnyy'), 274, 262, 1.02) +
    stavim(ktoKub('kapibara'), 60, 346, 1.12) + stavim(ktoBat('klassicheskiy'), 178, 350, 1.12) + stavim(ktoFig('syr'), 296, 348, 1.02) + stavim(ktoKub('kotik'), 388, 346, 1.14) + stavim(ktoFig('sushi'), 484, 346, 1.02),
  batter: () => stol('#fff4d6', '#e8c9a0', '#d3ab78', 84) + stavim(ktoBat('leopard'), 96, 116, 1.32) + stavim(ktoBat('kosmos'), 270, 116, 1.32) + stavim(ktoBat('matcha'), 444, 116, 1.32) + stavim(ktoBat('klubnichnyy'), 94, 230, 1.46) + stavim(ktoBat('klassicheskiy'), 270, 232, 1.5) + stavim(ktoBat('shokoladnyy'), 446, 230, 1.46) + stavim(ktoBat('korovka'), 92, 350, 1.56) + stavim(ktoBat('milyy'), 270, 352, 1.6) + stavim(ktoBat('raduga'), 448, 350, 1.56),
  ng: () => stol('#dcecf8', '#f3e4d3', '#dcc3a6', 190) + Array.from({ length: 26 }, (_, i) => at((i * 83) % 540, 10 + ((i * 47) % 160), melochi.snezhinka(cvet, '#fff'), i * 20, 0.7 + (i % 3) * 0.4)).join('') + stavim(ktoFig('yolka'), 74, 206, 1.36) + stavim(ktoFig('yolka'), 466, 206, 1.36, { yaw: -22 }) + stavim(ktoKub('olenyonok'), 190, 214, 1.24) + stavim(ktoKub('kozochka'), 352, 214, 1.24) + ploskiyNaStole('varezhka', 270, 70, 0.8, 6) +
    stavim(ktoFig('shar'), 272, 236, 1.02) + stavim(ktoKub('snegovik'), 62, 342, 1.24) + stavim(ktoBat('karamelnyy'), 176, 346, 1.1) + stavim(ktoKub('ded-moroz'), 286, 346, 1.2) + stavim(ktoBat('novogodniy-olen'), 392, 346, 1.06) + stavim(ktoKub('podarok'), 486, 344, 1.14),
};

/* ---------- Запись ---------- */
const NG_BAT = ['karamelnyy', 'snezhnyy', 'pryanichnyy', 'yolochnyy', 'novogodniy-olen'];
const NG_KUB = ['kozochka', 'snegovik', 'olenyonok', 'ded-moroz', 'podarok'];
const BEZ_RASKRASKI = ['leopard', 'korovka', 'kletka', 'mramornyy', 'chyornyy', 'belyy', 'syrnyy', 'matcha'];
const DIRS = { skvishi: 'site/shablony/skvishi-iz-bumagi/', batter: 'site/shablony/batter-skvish/', ng: 'site/shablony/novogodnie-skvishi/' };
const nizh = (s) => s[0].toLowerCase() + s.slice(1);
/** [папка, раздел, имя, как сделать, подпись, описание] */
const SPISOK = [
  ...Object.entries(UZORY).flatMap(([id, [name]]) => [true, false].filter((c) => c || !BEZ_RASKRASKI.includes(id)).map((c) => [NG_BAT.includes(id) ? 'ng' : 'batter', c ? 'batter' : 'batter-raskraska', `batter-${id}${c ? '' : '-raskraska'}`, () => batter(id, c), c ? name : `${name}, раскраска`, `Баттер сквиш из бумаги: ${nizh(name)}${c ? ', шаблон' : ', раскраска'}`])),
  ...Object.entries(FIGURY).flatMap(([id, { name, gruppa }]) => [true, false].map((c) => [gruppa === 'ng' ? 'ng' : 'skvishi', c ? gruppa : `${gruppa}-raskraska`, `skvish-${id}${c ? '' : '-raskraska'}`, () => figura(id, c), c ? name : `${name}, раскраска`, `Сквиш из бумаги: ${nizh(name)}${c ? ', шаблон' : ', раскраска'}`])),
  ...Object.entries(PLOSKIE).filter(([id]) => estPl(id)).flatMap(([id, name]) => [true, false].map((c) => [PNG_NG.includes(id) ? 'ng' : 'skvishi', c ? 'ploskie' : 'ploskie-raskraska', `skvish-${id}-dve-polovinki${c ? '' : '-raskraska'}`, () => ploskiy(id, c), c ? name : `${name}, раскраска`, `Сквиш из бумаги: ${nizh(name)}, две половинки${c ? '' : ', раскраска'}`])),
  ...Object.entries(ZVERI).flatMap(([id, { name }]) => [true, false].map((c) => [NG_KUB.includes(id) ? 'ng' : 'skvishi', c ? 'kubiki' : 'kubiki-raskraska', `skvish-kubik-${id}${c ? '' : '-raskraska'}`, () => kubik(id, c), c ? name : `${name}, раскраска`, `Сквиш из бумаги: кубик «${name}»${c ? ', шаблон' : ', раскраска'}`])),
];

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 800 } });
  const only = process.argv[4]?.split(',');
  const list = SPISOK.filter(([, , id]) => !only || only.some((o) => (o.endsWith('$') ? id === o.slice(0, -1) : id.includes(o)))).map((x) => [x[2], x[3]()]);
  for (const k of (process.argv[4] ?? '').split(',')) {
    if (SCENY[k]) list.push([k, { sheets: [], gotov: () => pole(0, 0, 540, 360, SCENY[k]()) }]);
    if (k === 'shema') list.push(['shagshema', { sheets: [], gotov: SHEMA }]);
    if (k === 'shagi') SHAGI('klassicheskiy').forEach((s, i) => list.push([`shag${i}`, { sheets: [], gotov: () => s }]));
  }
  const big = process.argv[5] === 'vid' ? null : process.argv[5] === 'krupno' ? 'width="620" height="877"' : 'width="370" height="523"';
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${big ? list.flatMap(([, s]) => s.sheets).map((s) => s.replace(/width="210mm" height="297mm"/, big)).join('') : list.map(([id, s]) => `<svg class="g" width="${id in SCENY ? 1200 : id.startsWith('shag') ? 460 : 230}" height="${id in SCENY ? 800 : id.startsWith('shag') ? 460 : 230}" style="background:#fff"><g>${s.gotov()}</g></svg>`).join('')}`);
  await pg.evaluate(() => document.querySelectorAll('.g').forEach((s) => { const [x, y, w, h] = s.querySelector('[data-pole]').dataset.pole.split(' ').map(Number); const k = Math.max(w, h) * 1.06; s.setAttribute('viewBox', `${x + w / 2 - k / 2} ${y + h / 2 - k / 2} ${k} ${k}`); }));
  await pg.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}

Object.values(DIRS).forEach((d) => mkdirSync(d, { recursive: true }));
/** Картинка карточки: готовая поделка в квадрате по своей рамке. */
const kartinka = (pg, file, inner) => {
  const [x, y, w, h] = inner.match(/data-pole="([^"]+)"/)[1].split(' ').map(Number);
  const z = Math.max(w, h) * 1.04;
  return writeWebp(pg, file, `<svg width="100" height="100" viewBox="${f(x + w / 2 - z / 2)} ${f(y + h / 2 - z / 2)} ${f(z)} ${f(z)}">${inner}</svg>`);
};
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [dir, group, id, sdelat, label, alt] of SPISOK) {
  (cards[`${dir}:${group}`] ??= []).push([dir, id, label, alt]);
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { const { sheets, gotov } = sdelat(); await writePdf(pg, `${DIRS[dir]}${id}.pdf`, alt, sheets); await kartinka(pg, `${DIRS[dir]}${id}.webp`, gotov()); });
}
if (!only || only === 'scena') {
  for (const [k, dir, file] of [['skvishi', 'skvishi', 'skvishi-iz-bumagi'], ['batter', 'batter', 'batter-skvish'], ['ng', 'ng', 'novogodnie-skvishi']]) jobs.push((pg) => writeScene(pg, `${DIRS[dir]}${file}.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENY[k]()}</svg>`, 1200, 800));
  [['klassicheskiy', 'batter'], ['klubnichnyy', 'skvishi'], ['karamelnyy', 'ng']].forEach(([id, dir]) => SHAGI(id).forEach((s, i) => jobs.push((pg) => kartinka(pg, `${DIRS[dir]}skvish-shag-${i + 1}.webp`, s))));
  const [x, y, w, h] = SHEMA().match(/data-pole="([^"]+)"/)[1].split(' ').map(Number);
  jobs.push((pg) => writeScene(pg, `${DIRS.batter}batter-shema.webp`, `<svg width="1000" height="${Math.round((1000 * h) / w)}" viewBox="${x} ${y} ${w} ${h}" style="background:#fff">${SHEMA()}</svg>`, 1000, Math.round((1000 * h) / w)));
}
await run(jobs);
/** Карточки для страницы здесь: свои файлы рядом, чужие — через соседнюю папку. */
const PAPKA = { skvishi: 'skvishi-iz-bumagi', batter: 'batter-skvish', ng: 'novogodnie-skvishi' };
const dlya = (here, ...list) => list.flat().filter(Boolean).map(([dir, id, label, alt]) => card(`${dir === here ? '' : `../${PAPKA[dir]}/`}${id}`, label, alt));
const vyb = (key, ids) => ids.map((id) => cards[key].find((c) => c[1] === id) ?? (() => { throw new Error(`нет карточки ${id}`); })());
const est = (dir) => existsSync(`${DIRS[dir]}index.html`);
const BELYE = ['batter-belyy', 'batter-imya', 'batter-chyornyy'];
if (est('skvishi')) fillPics(`${DIRS.skvishi}index.html`, {
  ploskie: dlya('skvishi', cards['skvishi:ploskie']),
  kubiki: dlya('skvishi', cards['skvishi:kubiki']),
  eda: dlya('skvishi', cards['skvishi:eda']),
  gadzhety: dlya('skvishi', cards['skvishi:gadzhety']),
  batter: dlya('skvishi', vyb('batter:batter', ['batter-klassicheskiy', 'batter-klubnichnyy', 'batter-shokoladnyy', 'batter-leopard', 'batter-milyy', 'batter-korovka'])),
  ng: dlya('skvishi', vyb('ng:ng', ['skvish-yolka', 'skvish-shar']), vyb('ng:kubiki', ['skvish-kubik-snegovik', 'skvish-kubik-kozochka', 'skvish-kubik-olenyonok']), vyb('ng:batter', ['batter-karamelnyy'])),
  raskraska: dlya('skvishi', cards['skvishi:ploskie-raskraska'], cards['skvishi:kubiki-raskraska'], cards['skvishi:eda-raskraska'], cards['skvishi:gadzhety-raskraska']),
});
if (est('batter')) fillPics(`${DIRS.batter}index.html`, {
  batter: dlya('batter', cards['batter:batter'].filter((c) => !BELYE.includes(c[1]))),
  belye: dlya('batter', vyb('batter:batter', BELYE)),
  raskraska: dlya('batter', cards['batter:batter-raskraska']),
  ng: dlya('batter', cards['ng:batter']),
});
if (est('ng')) fillPics(`${DIRS.ng}index.html`, {
  figury: dlya('ng', cards['ng:ng'], cards['ng:kubiki']),
  ploskie: dlya('ng', cards['ng:ploskie'] ?? []),
  batter: dlya('ng', cards['ng:batter']),
  raskraska: dlya('ng', cards['ng:kubiki-raskraska'], cards['ng:ng-raskraska'], cards['ng:ploskie-raskraska'] ?? [], cards['ng:batter-raskraska']),
});
console.log('листов по папкам', Object.fromEntries(Object.keys(DIRS).map((d) => [d, SPISOK.filter((x) => x[0] === d).length])));
