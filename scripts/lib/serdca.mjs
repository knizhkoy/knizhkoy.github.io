// Шаблон сердца: контуры всех размеров, формы, цветные, с надписями, трафареты, пазл, 365 дней. Размеры в миллиметрах.
// Слова — рукописный шрифт Windows из valentinki.mjs, поэтому запускать на Windows.
import { L, P, sheet, text } from './listy.mjs';
import { f, figura, izChetyryoh, krug, povernut, put, vpisat } from './kontury.mjs';
import { bant, cv, klip, o } from './ukrasheniya.mjs';
import { at, det, kak, lin, okrugl, sgib } from './podelki.mjs';
import { UZOR } from './girlyandy.mjs';
import { BO, C, KR, RO, rukoy, ser, SV } from './valentinki.mjs';

export const [K, B] = ['kontur', 'chb'];

/* ---------- Сердце точками, поле 100 × 92 ---------- */
/** Кривые Безье точками: p — [начало, рычаг, рычаг, конец, рычаг, рычаг, конец…]. */
const kub = (p, n = 14) => { const out = [p[0]]; for (let i = 1; i < p.length; i += 3) for (let j = 1; j <= n; j++) { const [t, u] = [j / n, 1 - j / n]; out.push([0, 1].map((k) => u ** 3 * p[i - 1][k] + 3 * u * u * t * p[i][k] + 3 * u * t * t * p[i + 1][k] + t ** 3 * p[i + 2][k])); } return out.slice(0, -1); };
/** Правая половина от выемки до кончика; левая — её отражение. */
const zerkalom = (prav, cx = 50) => { const p = kub(prav); const kon = prav.at(-1); return [...p, kon, ...p.slice(1).reverse().map(([x, y]) => [2 * cx - x, y])]; };
const PRAV = [[50, 16], [54, 6], [63, 0], [73, 0], [87, 0], [100, 10], [100, 27], [100, 48], [80, 68], [50, 92]];
export const ST = zerkalom(PRAV);
const masshtab = (p, kx, ky = kx) => p.map(([x, y]) => [x * kx, y * ky]);
export const sF = (c = KR, sverhu) => figura({ tela: [{ d: put(ST), c, sverhu }] });
const SK = sF();

const FORMY = [
  ['обычное', ST],
  ['пышное', Array.from({ length: 90 }, (_, i) => { const t = (i * 2 * Math.PI) / 90; return [16 * Math.sin(t) ** 3 * 3.1, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 3.1]; })],
  ['вытянутое', masshtab(ST, 0.8, 1.06)],
  ['широкое', masshtab(ST, 1.12, 0.86)],
  ['как на картах', zerkalom([[50, 20], [53, 8], [61, 0], [73, 0], [88, 0], [98, 11], [98, 27], [98, 52], [66, 66], [50, 98]])],
  ['от руки', kub([[52, 20], [57, 8], [67, 0], [79, 1], [93, 2], [102, 13], [101, 29], [99, 56], [78, 78], [60, 97], [42, 84], [2, 60], [1, 29], [0, 11], [13, 0], [28, 1], [40, 2], [49, 10], [52, 20]])],
];

/* ---------- Контуры ---------- */
/** kol × ryadov на листе; lezha — лист на боку. */
export const poSkolko = (figury, kol, ryadov, m, lezha = false, lw = 0.6) => { const [w, h] = [(lezha ? 279 : 192) / kol, (lezha ? 190 : 274) / ryadov]; const g = Math.min(4, w * 0.08); return sheet(lezha ? L : P, Array.from({ length: kol * ryadov }, (_, i) => vpisat(figury[i % figury.length], 9 + (i % kol) * w + g / 2, 8 + Math.floor(i / kol) * h + g / 2, w - g, h - g, m, lw)).join('')); };
export const vesList = (fig, m) => sheet(L, vpisat(fig, 9, 8, 279, 189, m, 0.9));
/** Ряды по ширине сердца в миллиметрах, под каждым подпись. */
const RAZM = [[105, 55], [75, 65], [50, 45, 40], [35, 30, 25, 20]];
export const razmery = () => { let y = 9; return sheet(P, RAZM.map((ryad) => { const vsego = ryad.reduce((a, b) => a + b, 0); const zazor = (192 - vsego) / (ryad.length + 1); let x = 9 + zazor; const vys = Math.max(...ryad) * 0.92; const s = ryad.map((w) => { const g = vpisat(SK, x, y + vys - w * 0.92, w, w * 0.92, K, 0.6) + text(`${String(w / 10).replace('.', ',')} см`, f(x + w / 2), f(y + vys + 4.4), 3.7, 's'); x += w + zazor; return g; }).join(''); y += vys + 8; return s; }).join('')); };
/** Десять контуров один в другом: вырезают по нужному. */
export const matryoshka = () => sheet(L, Array.from({ length: 10 }, (_, i) => { const w = 200 - i * 20; return lin(ser(148.5, 100, w), 0.55) + text(String(w / 10), f(148.5 + w / 2 - 5), f(100 - w * 0.19 + 1.4), 4, 's'); }).join('') + kak(['Цифра — ширина сердца', 'в сантиметрах. Вырежьте', 'по нужной линии.'], 11, 174, 4.4, 6.2));
export const formy = () => sheet(P, FORMY.map(([name, p], i) => { const [x, y] = [9 + (i % 2) * 98, 9 + Math.floor(i / 2) * 92]; return vpisat(figura({ tela: [{ d: put(p), c: KR }] }), x, y, 94, 82, K, 0.7) + text(name, x + 47, y + 87.5, 4, 's'); }).join(''));
/** Половинки: прямая сторона ложится на сгиб сложенного листа. */
const pol = (x, y, w) => { const k = w / 100; return at(x, y, `<path d="M0 ${f(16 * k)}L${zerkalom(PRAV).slice(0, 43).map(([a, b]) => `${f((a - 50) * k)} ${f(b * k)}`).join('L')}" fill="#fff" ${o(0.7)}/>` + sgib(`M0 ${f(16 * k)}V${f(92 * k)}`) + `<text class="s" font-size="${w > 70 ? 4.4 : 3.4}" transform="translate(${w > 70 ? 6 : 4.4} ${f(56 * k)}) rotate(-90)">сгиб</text>` + text(`${w / 10} см`, f(w * 0.24), f(46 * k), w > 70 ? 5 : 3.6, 's')); };
export const polovinki = () => sheet(P, pol(12, 9, 180) + pol(108, 9, 140) + pol(108, 146, 100) + pol(164, 146, 60) + pol(164, 212, 40) + kak(['Сложите бумагу пополам.', 'Пунктир приложите к сгибу,', 'обведите и вырежьте', 'сразу два слоя.', 'Стороны выйдут одинаковые.'], 14, 206, 5.4, 9));
const vDva = (p, x, y, a, k = 0.72) => povernut(p.map(([q, r]) => [x + (q - 50) * k, y + (r - 46) * k]), a, [x, y]);
export const dva = (c1 = KR, c2 = RO) => figura({ tela: [{ d: put(vDva(ST, 42, 42, -14)), c: c1 }, { d: put(vDva(ST, 88, 56, 14)), c: c2 }] });

/* ---------- Цветные ---------- */
const RADUGA = ['#e5484d', '#ff7f3f', '#ffb52e', '#ffe14d', '#9ccf52', '#3f9d6b', '#4fc3c9', '#7cc4ee', '#3f86c9', '#7b62c9', '#c77fd6', '#ff8fb0'];
export const [krasnoe, rozovoe, chyornoe] = [KR, '#ff9db5', '#222'].map((c) => sF(c));
export const raduga = RADUGA.map((c) => sF(c));
export const chyornye = () => sheet(P, vpisat(chyornoe, 32, 10, 146, 134, C, 0) + [[14, 152, 86], [110, 152, 86], [12, 240, 42], [60, 240, 42], [108, 240, 42], [156, 240, 42]].map(([x, y, w]) => vpisat(chyornoe, x, y, w, w * 0.92, C, 0)).join(''));
export const uzornye = [[KR, 'goroh', '#fff'], ['#ffb3c6', 'poloski', '#fff'], ['#7cc4ee', 'zvyozdy', '#ffe14d'], ['#fff4dc', 'serdca', KR], ['#9ccf76', 'kletka', '#fff'], ['#b195ef', 'cvetochki', '#fff']].map(([c, u, c2]) => sF(c, (m, lw) => klip(put(ST), u === 'cvetochki' ? Array.from({ length: 42 }, (_, i) => cvetok((i % 7) * 18 + (Math.floor(i / 7) % 2 ? 9 : 0) - 4, 6 + Math.floor(i / 7) * 16, 6.4, c2, m, lw * 0.8)).join('') : UZOR[u](104, 96, m, lw, c2))));

/** Рисунок в поле [x, y, w, h] как фигура. */
const V = ([x, y, w, h], risunok) => ({ x, y, w, h, risunok: (m, lw) => risunok(m, f(lw)) });
const D = put(ST);
const blik = (m) => (m === C ? '<path d="M13 30Q13 14 28 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>' : '');
const peryo = (s, m, lw) => at(50 + s * 44, 34, `<g transform="scale(${s} 1)">${[['M-6 6Q14 -30 58 -34Q60 -22 48 -14Q58 -12 52 -2Q46 6 38 6Q44 12 34 18Q22 24 10 22Z', '#fff']].map(([d, c]) => det(d, c, m, lw)).join('') + lin('M12 -2Q28 -14 48 -14M14 8Q26 2 38 6', lw)}</g>`);
export const NRAV = [
  ['со стрелой', V([-22, -8, 152, 106], (m, lw) => at(54, 46, det('M-78 -2.200H72V2.200H-78Z', '#c98a4b', m, lw) + det('M70 -9L86 0L70 9L74 0Z', '#c9d2da', m, lw) + [-80, -72, -64].map((x) => det(`M${x} 0L${x - 7} -9H${x + 1}L${x + 8} 0L${x + 1} 9H${x - 7}Z`, '#7cc4ee', m, lw)).join(''), -32) + det(D, KR, m, lw) + blik(m))],
  ['с крыльями', V([-54, 0, 208, 92], (m, lw) => peryo(-1, m, lw) + peryo(1, m, lw) + det(D, '#ff6f8f', m, lw) + blik(m))],
  ['с лентой', V([-12, 0, 124, 92], (m, lw) => det('M-10 50L8 44V66L-10 72L-4 60Z', '#e0a62b', m, lw) + det('M110 50L92 44V66L110 72L104 60Z', '#e0a62b', m, lw) + det(D, KR, m, lw) + blik(m) + det('M0 38Q50 50 100 38V60Q50 72 0 60Z', '#ffd76b', m, lw))],
  ['с бантом', V([0, -14, 100, 106], (m, lw) => det(D, '#ff9db5', m, lw) + blik(m) + bant(50, 12, 21, KR, m, lw))],
  ['с замочком', V([0, 0, 100, 92], (m, lw) => det(D, '#f2c14e', m, lw) + blik(m) + `<path d="M50 34a9 9 0 0 1 5 16.500L59 68H41L45 50.500A9 9 0 0 1 50 34Z" fill="${m === C ? '#7a4b12' : '#fff'}" ${o(lw)}/>`)],
  ['с пластырем', V([0, 0, 100, 92], (m, lw) => det(D, '#ff6f8f', m, lw) + blik(m) + at(56, 44, [-1, 1].map((s) => `<g transform="rotate(${s * 40})">${det(okrugl(-26, -7.5, 52, 15, 7), '#f6d5b0', m, lw) + det('M-8 -7.500H8V7.500H-8Z', '#fff', m, lw * 0.8) + [-20, -15, 15, 20].map((x) => `<circle cx="${x}" cy="0" r="1.100" fill="#222"/>`).join('')}</g>`).join('')))],
].map(([name, fig]) => ({ name, fig }));
/** Шесть настроений: глаза и рот поверх сердца. */
const glaz = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#222"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${f(r * 0.34)}" fill="#fff"/>`;
const shchyoki = (m, lw) => [22, 78].map((x) => `<ellipse cx="${x}" cy="50" rx="7" ry="4.500" fill="${cv(m, '#ff5f86')}" ${m === C ? 'opacity=".6"' : o(lw * 0.7)}/>`).join('');
export const LICA = [
  ['рад', KR, (m, lw) => glaz(35, 38) + glaz(65, 38) + lin('M38 50Q50 64 62 50', lw * 1.6)],
  ['влюблён', '#ff8fb0', (m, lw) => [34, 66].map((x) => det(ser(x, 38, 17), KR, m, lw)).join('') + det('M38 52H62Q60 68 50 68Q40 68 38 52Z', '#8f1f3f', m, lw)],
  ['хитрит', '#ffb52e', (m, lw) => glaz(35, 38) + lin('M58 39Q65 32 72 39', lw * 1.6) + lin('M40 54Q52 62 64 50', lw * 1.6)],
  ['спит', '#9fd0f2', (m, lw) => lin('M28 38Q35 45 42 38M58 38Q65 45 72 38', lw * 1.6) + det(krug(50, 55, 4), '#fff', m, lw) + `<text x="80" y="24" font-size="13" class="b">z</text><text x="89" y="16" font-size="9" class="b">z</text>`],
  ['удивлён', '#b195ef', (m, lw) => [35, 65].map((x) => det(krug(x, 37, 8.5), '#fff', m, lw) + `<circle cx="${x}" cy="38" r="4" fill="#222"/>`).join('') + det(`M44 58a6 7 0 1 1 12 0a6 7 0 1 1 -12 0Z`, '#8f1f3f', m, lw)],
  ['смеётся', '#8fd19e', (m, lw) => lin('M28 40Q35 31 42 40M58 40Q65 31 72 40', lw * 1.6) + det('M34 49H66Q64 70 50 70Q36 70 34 49Z', '#8f1f3f', m, lw) + `<path d="M36 50H64L63 54.500H37Z" fill="#fff"/>`],
].map(([name, c, r]) => ({ name, fig: V([0, 0, 100, 92], (m, lw) => det(D, c, m, lw) + blik(m) + (name === 'влюблён' ? '' : shchyoki(m, lw)) + r(m, lw)) }));
export const shest = (list, m, podpis = true) => sheet(P, list.map(({ name, fig }, i) => { const [x, y] = [9 + (i % 2) * 98, 9 + Math.floor(i / 2) * 92]; return vpisat(fig, x + 1, y + 1, 92, 80, m, 0.75) + (podpis ? text(name, x + 47, y + 87, 4, 's') : ''); }).join(''));
export const kartShest = (list, kto) => (m) => fon(m) + kto.map((n, i) => vpisat(list[n].fig, i % 2 ? 51 : 4, i > 1 ? 52 : 6, 45, 42, m, 0.8)).join('');
export const fon = (m) => `<rect width="100" height="100" fill="${m === C ? '#fdeef2' : '#fff'}"/>`;
/** Картинка карточки: уменьшенный лист, стоячий или лежачий. */
/** tolshche — во сколько раз толще линии: на маленькой карточке тонкий контур листа не виден. */
export const kartLista = (ris, tolshche = 1) => (m) => { const s = ris(m).replace(/stroke-width="([\d.]+)"/g, (q, w) => `stroke-width="${f(w * tolshche)}"`); const l = s.includes('width="297mm"'); return `${fon(m)}<svg x="${l ? 3 : 18}" y="${l ? 17 : 4}" width="${l ? 94 : 64}" height="${l ? 66.5 : 92}" viewBox="0 0 ${l ? '297 210' : '210 297'}">${s.replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg>`; };

/* ---------- С надписью ---------- */
/** n точек по краю сердца шириной w через равные промежутки: [x, y, поворот]. */
export const poKrayu = (n, x, y, w, sdvig = 0) => { const p = ST.map(([a, b]) => [x + ((a - 50) * w) / 100, y + ((b - 46) * w) / 100]); const s = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }); return Array.from({ length: n }, (_, i) => { const t = ((i + sdvig) * s.at(-1)) / n; const j = s.findIndex((v) => v > t) - 1; const [a, b] = [p[j], p[(j + 1) % p.length]]; const q = (t - s[j]) / (s[j + 1] - s[j]); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI]; }); };
export const perimetr = (w) => { const p = masshtab(ST, w / 100); return p.reduce((s, a, i) => s + Math.hypot(p[(i + 1) % p.length][0] - a[0], p[(i + 1) % p.length][1] - a[1]), 0); };
export const cvetok = (x, y, r, c, m, lw, c2 = '#ffd23f') => Array.from({ length: 5 }, (_, i) => { const a = (i * 72 * Math.PI) / 180; return det(krug(x + r * 0.62 * Math.sin(a), y - r * 0.62 * Math.cos(a), r * 0.46), c, m, lw); }).join('') + det(krug(x, y, r * 0.36), c2, m, lw);
const venok = (n, x, y, w, r, m, lw) => poKrayu(n, x, y, w).map(([a, b], i) => (i % 2 ? det(ser(a, b, r * 1.7), KR, m, lw) : cvetok(a, b, r, ['#fff', '#ffb52e', '#b195ef'][(i / 2) % 3], m, lw, i % 6 === 2 ? '#fff' : '#ffd23f'))).join('');
/** Большое сердце с венком и словами. */
export const bolshoeSoSlovom = (stroki, x, y, w, m, c = '#ff9db5') => det(ser(x, y, w), c, m, 0.9) + `<path d="${ser(x, y - w * 0.006, w * 0.78)}" fill="#fff"${m === C ? ' fill-opacity=".8"' : ` ${o(0.5)}`}/>` + venok(26, x, y - w * 0.004, w * 0.885, w * 0.034, m, 0.5) + rukoy(stroki, x, y - w * 0.06, w * 0.6, w * 0.36, w * 0.17, { m, pustye: true, c: BO });
export const soSlovom = (stroki) => (m) => sheet(L, bolshoeSoSlovom(stroki, 148.5, 102, 204, m));
const CV6 = ['#ff9db5', '#ffd08a', '#a9d5f3', '#aeddb8', '#cbb6f3', '#ffb39a'];
const sNadpisyu = ([slova, i], w, m) => det(ser(0, 0, w), CV6[i % 6], m, 0.7) + `<path d="${ser(0, -w * 0.004, w * 0.9)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 1 : 0.4}" stroke-dasharray="3 2.200" stroke-linecap="round"/>` + rukoy(slova, 0, -w * 0.07, w * 0.68, w * 0.44, w * 0.19, { m, pustye: true });
export const SEMYA = [['Маме'], ['Папе'], ['Бабушке'], ['Дедушке'], ['Сестрёнке'], ['Братику']];
export const SLOVA = [['Люблю'], ['Спасибо!'], ['С днём', 'рождения!'], ['Ты чудо!'], ['Обнимаю'], ['От всего', 'сердца']];
export const nadpisi = (list, m) => sheet(P, list.map((s, i) => at(57 + (i % 2) * 96, 53 + Math.floor(i / 2) * 91, sNadpisyu([s, i], 92, m))).join(''));
export const kartNadpisi = (list) => (m) => fon(m) + [[30, 31, 0], [70, 71, 1]].map(([x, y, i]) => at(x, y, sNadpisyu([list[i], i], 54, m))).join('');

/* ---------- Трафареты ---------- */
const TR = (mesta, slova, o1 = L) => sheet(o1, mesta.map(([x, y, w, a = 0]) => at(x, y, `<path d="${ser(0, 0, w)}" fill="#dbe4ec" ${o(0.5)}/>`, a)).join('') + text(slova, o1.w / 2 - 8, o1.h - 8, 4, 's'));
export const trafaretBolshoj = () => TR([[148.5, 98, 178]], 'Вырежьте серое. Лист с окошком и есть трафарет: закрашивайте губкой от края к середине.');
export const trafaretRazmery = () => TR([[62, 60, 96], [160, 46, 66], [228, 42, 48], [146, 114, 44], [204, 104, 36], [256, 98, 28], [40, 152, 40], [94, 152, 32], [136, 164, 24], [172, 160, 20], [204, 156, 16], [232, 152, 12], [262, 150, 22]], 'Вырежьте серое. Мелкие сердечки удобнее резать маникюрными ножницами или ножом, это делает взрослый.');
export const trafaretUzor = () => TR([...poKrayu(22, 148.5, 98, 172).map(([x, y]) => [x, y, 18]), ...poKrayu(12, 148.5, 97, 98).map(([x, y]) => [x, y, 15]), [148.5, 99, 32]], 'Вырежьте серое. На окно подойдёт зубная паста или искусственный снег, на торт какао или сахарная пудра.');

/* ---------- Из четырёх листов, пазлы ---------- */
/** Линия с замочками: a → b, zamki — [доля длины, сторона], r — размер замочка. Горизонталь: 1 — вниз, −1 — вверх; вертикаль: 1 — влево, −1 — вправо. */
const sZamkami = ([ax, ay], [bx, by], zamki, r) => { const dl = Math.hypot(bx - ax, by - ay); const [ux, uy] = [(bx - ax) / dl, (by - ay) / dl]; const t = (u, v) => `${f(ax + ux * u - uy * v)} ${f(ay + uy * u + ux * v)}`; return `M${t(0, 0)}` + zamki.map(([z, s]) => { const [q, w] = [z * dl, r * s]; return `L${t(q - r * 0.55, 0)}C${t(q - r * 0.2, w * 0.1)} ${t(q - r * 0.95, w * 0.75)} ${t(q - r * 0.45, w * 1.1)}C${t(q - r * 0.2, w * 1.3)} ${t(q + r * 0.2, w * 1.3)} ${t(q + r * 0.45, w * 1.1)}C${t(q + r * 0.95, w * 0.75)} ${t(q + r * 0.2, w * 0.1)} ${t(q + r * 0.55, 0)}`; }).join('') + `L${t(dl, 0)}`; };
/** Линии пазла в поле 100 × 92: горизонтали [y, замочки] и вертикали [x, y1, y2, замочки]. */
export const PAZL = {
  6: { gor: [[36, [[0.17, -1], [0.415, 1], [0.585, 1], [0.83, -1]]], [63, [[0.235, -1], [0.5, 1], [0.765, -1]]]], vert: [[50, 14, 36, [[0.5, 1]]], [33, 36, 63, [[0.41, 1]]], [67, 36, 63, [[0.41, -1]]]], r: 6 },
  12: { gor: [[26, [[0.125, 1], [0.375, -1], [0.625, -1], [0.875, 1]]], [47, [[0.15, -1], [0.32, 1], [0.68, 1], [0.85, -1]]], [66, [[0.28, -1], [0.5, 1], [0.72, -1]]]], vert: [[50, 14, 26, []], [25, -2, 26, [[0.55, 1]]], [75, -2, 26, [[0.55, -1]]], [50, 26, 47, [[0.5, 1]]], [25, 26, 47, [[0.5, -1]]], [75, 26, 47, [[0.5, 1]]], [39, 47, 66, [[0.5, -1]]], [61, 47, 66, [[0.5, 1]]]], r: 4.6 },
};
const liniiPazla = (n, lw) => { const { gor, vert, r } = PAZL[n]; const d = gor.map(([y, z]) => sZamkami([0, y], [100, y], z, r)).join('') + vert.map(([x, y1, y2, z]) => sZamkami([x, y1], [x, y2], z, r)).join(''); return `<path d="${d}" fill="none" ${o(lw)}/>`; };
/** Сердце-пазл; в цвете — мягкие пятна, чтобы на деталях хватало места для слов. */
export const pazl = (n) => V([0, 0, 100, 92], (m, lw) => `<path d="${D}" fill="${cv(m, '#ffd6e0')}"/>` + klip(D, (m === C ? [[20, 18, 30, '#ffb3c6'], [82, 20, 28, '#ffe3b8'], [50, 48, 24, '#fff3c0'], [16, 56, 20, '#cfe8fb'], [84, 56, 20, '#d9f0d6'], [50, 82, 24, '#e4d8fb']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('') : '') + liniiPazla(n, f(lw * 0.8))) + lin(D, lw));
export const listPazla = (n) => (m) => sheet(L, vpisat(pazl(n), 9, 8, 279, 184, m, 0.8) + text(n === 6 ? 'Сначала раскрасьте или подпишите, потом наклейте на картон и разрежьте.' : 'Двенадцать деталей: на каждой своё пожелание. Разрежьте и подарите в конверте.', 140, 201, 4.2, 's'));
export const bolshoj4 = (fig, m) => izChetyryoh(fig, m, 1.4, true);

/* ---------- На каждый день ---------- */
/** Ровно n точек внутри сердца шириной w: берём самый крупный шаг, при котором их столько; ряды симметричны. */
const zapolnit = (n, w, x, y, zapas = 0.5) => {
  const p = ST.map(([q, r]) => [((q - 50) * w) / 100, ((r - 46) * w) / 100]);
  /** Точка внутри и не ближе r к краю. */
  const vnutri = (a, b, r) => { let s = false; for (let i = 0; i < p.length; i++) { const [[x1, y1], [x2, y2]] = [p[i], p[(i + 1) % p.length]]; const t = Math.max(0, Math.min(1, ((a - x1) * (x2 - x1) + (b - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2))); if (Math.hypot(a - x1 - (x2 - x1) * t, b - y1 - (y2 - y1) * t) < r) return false; if ((y1 > b) !== (y2 > b) && a < ((x2 - x1) * (b - y1)) / (y2 - y1) + x1) s = !s; } return s; };
  for (let shag = w * Math.sqrt(0.78 / n); shag > 3; shag -= shag / 300) for (const sdv of [0, 0.5]) for (let fz = 0; fz < 1; fz += 0.1) { const t = []; for (let r = -30; r <= 30; r++) for (let c = -30; c <= 30; c++) { const [a, b] = [(c + ((r + 100) % 2 ? 0.5 : 0) + sdv) * shag, (r + fz) * shag * 0.86]; if (Math.abs(a) < w / 2 && Math.abs(b) < w / 2 && vnutri(a, b, shag * zapas)) t.push([a, b]); } if (t.length === n) return { shag, t: t.sort((p, q) => p[1] - q[1] || p[0] - q[0]).map(([a, b]) => [a + x, b + y]) }; }
  throw new Error('не поместилось');
};
export const poDnyam = (n, slova) => { const { shag, t } = zapolnit(n, 200, 148.5, 97); return sheet(L, lin(ser(148.5, 97, 204), 0.9) + t.map(([x, y], i) => `<path d="${ser(x, y, shag * 0.9)}" fill="#fff" ${o(0.35)}/><text class="s" style="fill:#555" x="${f(x)}" y="${f(y + shag * 0.06)}" font-size="${f(Math.min(7, shag * 0.3))}">${i + 1}</text>`).join('') + kak(slova, 11, 180, 4.4, 6.2)); };
/** Кружочки вдоль края и внутри: пластилин, пуговицы, отпечатки пальцев. */
export const kruzhochki = () => { const { shag, t } = zapolnit(60, 192, 105, 128, 0.47); return sheet(P, lin(ser(105, 128, 192), 0.9) + t.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(shag * 0.44)}" fill="#fff" ${o(0.5)}/>`).join('') + text('Укрась сердце', 105, 26, 11) + text('В каждый кружок шарик пластилина, пуговица, наклейка', 105, 240, 5.4) + text('или отпечаток пальчика в краске.', 105, 248, 5.4)); };
export { C, cv, KR, RO, ser, SV };
