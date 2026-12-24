// Коробочки, которые вырезают и склеивают: кубик, подушечка, пирамидка с лентой, домик и кусочек торта.
import { L, P, sheet, text } from './listy.mjs';
import { korobka, telo } from './telo.mjs';
import { obyom } from './korobochki.mjs';
import { KVADRAT, UZORY } from './korobochki-okraski.mjs';
import { bant, cv, klip, o, serdce, shar, snezhok, zvyozdochka } from './ukrasheniya.mjs';

const C = 'cvet'; const CH = '#2b2f36';
const f = (n) => String(Number(n.toFixed(2)));
const kr = (x, y, r, c, m, lw = 0.6) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(m, c)}" ${o(m === C ? lw : lw || 0.5)}/>`;
const el = (x, y, a, b, c, m, u = 0, lw = 0.6) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${cv(m, c)}" ${o(m === C ? lw : lw || 0.5)}${u ? ` transform="rotate(${f(u)} ${f(x)} ${f(y)})"` : ''}/>`;
const pt = (d, c, m, lw = 0.6) => `<path d="${d}" fill="${cv(m, c)}" ${o(m === C ? lw : lw || 0.5)}/>`;
const ln = (d, w = 1, c = CH) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pr = (x, y, w, h, c, m, lw = 0) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${cv(m, c)}" ${lw ? o(lw) : ''}/>`;
const chern = (x, y, a, b = a) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${CH}"/>`;
const dva = (fn) => [-1, 1].map(fn).join('');
const v = (x, y, inner, k = 1, u = 0) => `<g transform="translate(${f(x)} ${f(y)})${u ? ` rotate(${u})` : ''}${k === 1 ? '' : ` scale(${k})`}">${inner}</g>`;
const nadpis = (t, y, k, c, m) => text(t, 0, y, k, 'b', m === C ? `style="fill:${c}"` : '');
const romashka = (x, y, r, m) => Array.from({ length: 9 }, (_, i) => el(x, y - r * 0.64, r * 0.2, r * 0.38, '#fff', m, 0, 0.5).replace('/>', ` transform="rotate(${i * 40} ${f(x)} ${f(y)})"/>`)).join('') + kr(x, y, r * 0.32, '#ffd23f', m, 0.5);
/** Нумерованные шаги у развёртки: каждый шаг — список строк. */
const poShagam = (zag, shagi, x, y, k = 3.7) => { let yy = y; const out = [text(zag, x, yy, 6.2, 'b l')]; yy += 8; shagi.forEach((s, i) => { out.push(kr(x + 2.4, yy - 1.3, 2.7, '#e0254a', C, 0), text(String(i + 1), x + 2.4, yy, 3.7, 'b', 'style="fill:#fff"')); s.forEach((t) => { out.push(text(t, x + 7, yy, k, 'l')); yy += k * 1.28; }); yy += 1.7; }); return out.join(''); };
/** Готовый вид тела в поле 100 × 100 или в любом другом месте. */
const vpole = (q, x, y, s) => { const k = Math.min(s / q.w, s / q.h); return `<g transform="translate(${f(x + s / 2 - (q.x + q.w / 2) * k)} ${f(y + s / 2 - (q.y + q.h / 2) * k)}) scale(${k.toFixed(4)})">${q.svg}</g>`; };
const podlozhka = (m, c) => `<rect width="100" height="100" fill="${cv(m, c)}"/>`;
const vidTela = (T, art, m, x, y, s, u = {}) => vpole(T.vid(art, { color: m === C, blik: false, tolshina: 1.1, ...u }), x, y, s);

/* ---------- Кубик с крышкой ---------- */
const A = 56;
const KUB = korobka(A, A, A, { raskroj: 'ryad', klapan: 10, posle: 'заправить', naKryshke: true });
const golova = (id) => (m) => v(A / 2, A / 2, KVADRAT[id].verh(m, 65.8, 65.8), 0.85);
const uz = (fn) => (m) => v(A / 2, 0, fn(m, A, A));
const zver = (id, c2) => { const q = KVADRAT[id]; return { name: q.name, fon: q.fon, pered: golova(id), drugie: uz(UZORY.goroh(c2)) }; };
const lentaKub = (m) => pr(A / 2 - 5, -1, 10, A + 2, '#ffd23f', m, 0.6);
const ochki = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const gran = (n, c) => (m) => pr(0, 0, A, A, c, m) + ochki[n].map(([x, y]) => kr(A / 2 + x * 15, A / 2 + y * 15, 5.2, CH, m, 0.6)).join('');
const shapkaKray = (m) => pr(-1, -1, A + 2, 10, '#3f8fd0', m, 0.6) + pr(-1, 40, A + 2, 10, '#e5484d', m, 0.6) + [6, 20, 34, 48].map((x) => pr(x, 40, 5, 10, '#fff', m, 0.5)).join('');
export const KUBIKI = {
  podarok: { name: 'Подарок с бантом', fon: '#e5484d', drugie: (m) => uz(UZORY.goroh('#ff9ca0'))(m) + lentaKub(m), verh: (m) => pr(-1, A / 2 - 5, A + 2, 10, '#ffd23f', m, 0.6) + lentaKub(m) + bant(A / 2, A / 2 + 1, 15, '#ffd23f', m, 0.7) },
  kotik: zver('kotik', '#ffd7a0'),
  panda: { ...zver('panda', '#dfe5ea'), drugie: (m) => pr(-1, 26, A + 2, 17, CH, m, m === C ? 0 : 0.6) },
  lyagushka: zver('lyagushka', '#5fae3a'),
  snegovik: { name: 'Снеговик', fon: '#ffffff', drugie: shapkaKray, verh: (m) => pr(0, 0, A, A, '#3f8fd0', m) + kr(A / 2, A / 2, 15, '#fff', m, 0.8) + snezhok(A / 2, A / 2, 10, '#3f8fd0', m, 0.8), pered: (m) => shapkaKray(m) + dva((s) => chern(28 + s * 11, 19, 3)) + pt('M26 24Q41 25 43 28.500Q36 30 26 29Q23.500 26.500 26 24Z', '#ff9f3b', m, 0.7) + [[-11, 32.5], [-6, 35.3], [0, 36.3], [6, 35.3], [11, 32.5]].map(([x, y]) => chern(28 + x, y, 1.1)).join('') + pt('M34 45L44 43L48 60H36Z', '#e5484d', m, 0.7) },
  igralnyy: { name: 'Игральный кубик', fon: '#ffffff', grani: { pered: gran(1, '#ffd9dd'), zad: gran(6, '#ffe9b8'), levo: gran(2, '#d6ecfb'), pravo: gran(5, '#dcf2d2'), verh: gran(3, '#e9dcfa'), niz: gran(4, '#ffe0c2') } },
  svoy: { name: 'Свой, пустой', fon: '#ffffff', drugie: () => '' },
};
const artKuba = (id, m) => { const q = KUBIKI[id]; return ['pered', 'zad', 'levo', 'pravo', 'verh', 'niz'].map((g) => KUB.na(g, pr(-1, -1, A + 2, A + 2, q.fon, m) + (q.grani?.[g] ?? q[g] ?? q.drugie)(m))).join(''); };
export const vidKuba = (id, m, u) => vidTela(KUB, artKuba(id, m), m, 12, 12, 76, { yaw: 30, pitch: 26, ...u });
export const kartKuba = (id, m) => podlozhka(m, '#fff3dc') + vidKuba(id, m);
export const listKuba = (id, m) => { const r = KUB.ramka; const [x, y] = [148.5 - r.x - r.w / 2, 101 - r.y - r.h / 2]; const art = artKuba(id, m); const pravo = x + KUB.N.pravo.x;
  return sheet(L, `<g transform="translate(${f(x)} ${f(y)})">${KUB.razvertka(art)}</g>` + poShagam(id === 'svoy' ? 'Кубик-коробочка' : KUBIKI[id].name, [['Вырежьте по сплошной линии, согните по пунктиру.'], ['Намажьте клапаны «внутрь»,', 'склейте стенки и дно.'], ['Крышку не клейте:', 'клапаны «заправить» спрячьте внутрь.']], pravo + 16, 22) + vidTela(KUB, art, m, pravo + 40, 149, 46, { yaw: 30, pitch: 26 })); };

/* ---------- Подушечка ---------- */
const [PW, PH, PS] = [82, 150, 16];
const poPole = (fn, shag, m) => { const out = []; for (let j = 0, y = -PH / 2 - 12; y < PH / 2 + 14; y += shag * 0.87, j++) for (let x = -PW / 2 + (j % 2 ? shag / 2 : 0); x < PW / 2 + shag / 2; x += shag) out.push(fn(x, y, out.length, m)); return out.join(''); };
const tablichka = (slova, c, m, k = 12.5) => { const h = 12 + slova.length * k * 1.12; return `<rect x="-36" y="${f(-h / 2)}" width="72" height="${f(h)}" rx="7" fill="#fff" ${o(0.9)}/>` + slova.map((t, i) => nadpis(t, f(-h / 2 + 6 + k * (0.82 + i * 1.12)), k, c, m)).join(''); };
export const PODUSHKI = {
  'dlya-tebya': { name: 'Для тебя', fon: '#ffc4d4', art: (m) => poPole((x, y, i) => serdce(x, y, i % 3 ? 3.4 : 4.8, i % 2 ? '#e8506a' : '#fff', m, 0.5), 20, m), list: ['Для тебя'], c: '#c2185b' },
  'den-rozhdeniya': { name: 'С днём рождения', fon: '#8fd3f0', art: (m) => poPole((x, y, i) => (i % 3 ? kr(x, y, 2.4, ['#ffd23f', '#e5484d', '#fff', '#79c850'][i % 4], m, 0.5) : zvyozdochka(x, y, 4.6, '#ffd23f', m, 0.5)), 17, m), list: ['С днём', 'рождения!'], c: '#1f6fa8' },
  'novyy-god': { name: 'С Новым годом', fon: '#d63b3f', art: (m) => poPole((x, y, i) => (i % 2 ? kr(x, y, 2, '#ffd23f', m, 0.5) : snezhok(x, y, 6, m === C ? '#fff' : CH, m, m === C ? 1.1 : 0.7)), 21, m), list: ['С Новым', 'годом!'], c: '#b3261e' },
  '8-marta': { name: 'К 8 Марта', fon: '#a7dba0', art: (m) => poPole((x, y, i) => romashka(x, y, i % 2 ? 7 : 9, m), 25, m), list: ['С 8 Марта!'], c: '#c2185b' },
  '23-fevralya': { name: 'К 23 Февраля', fon: '#7c9f5c', art: (m) => poPole((x, y, i) => zvyozdochka(x, y, i % 2 ? 4 : 6, i % 2 ? '#e8d9a8' : '#e5484d', m, 0.5), 21, m), list: ['С 23', 'Февраля!'], c: '#b3261e' },
  konfeta: { name: 'Сладкий сюрприз', fon: '#fff6df', art: (m) => Array.from({ length: 12 }, (_, i) => pt(`M${-PW / 2 - 60 + i * 20} ${-PH / 2 - 20}h10L${-PW / 2 - 60 + i * 20 + 110} ${PH / 2 + 20}h-10Z`, i % 2 ? '#ff8fb0' : '#7ecbe8', m, 0.5)).join(''), list: ['Сладкий', 'сюрприз'], c: '#d8315b' },
  svoya: { name: 'Своя, пустая', fon: '#ffffff', art: () => '', list: [] },
};
const panel = (x, naruzhu) => `M${x} 0Q${x + PW / 2} ${-2 * PS * naruzhu} ${x + PW} 0V${PH}Q${x + PW / 2} ${PH + 2 * PS * naruzhu} ${x} ${PH}Z`;
const kraskaPodushki = (id, m, lico) => { const q = PODUSHKI[id]; return `<rect x="${-PW / 2 - 1}" y="${-PH / 2 - PS - 1}" width="${PW + 2}" height="${PH + 2 * PS + 2}" fill="${cv(m, q.fon)}"/>${q.art(m)}${lico && q.list.length ? tablichka(q.list, q.c, m, q.list.length > 1 ? 12 : 13) : ''}`; };
/** Готовая подушечка в поле 100 × 100: перед, видимый край сверху и мягкая тень по бокам. */
export const vidPodushki = (id, m, u = -14, k = 0.52) => { const pered = `M0 0Q${PW / 2} ${2 * PS * 0.8} ${PW} 0V${PH}Q${PW / 2} ${PH - 2 * PS * 0.8} 0 ${PH}Z`; const kray = `M0 0Q${PW / 2} ${-2 * PS * 0.42} ${PW} 0Q${PW / 2} ${2 * PS * 0.8} 0 0Z`; const q = PODUSHKI[id];
  return v(50, 50, `<g transform="translate(${-PW / 2} ${-PH / 2 + 3})"><path d="${kray}" fill="${cv(m, q.fon)}"/>${m === C ? `<path d="${kray}" fill="#1c1636" fill-opacity=".2"/>` : ''}<path d="${kray}" fill="none" ${o(1.7)}/>${klip(pered, v(PW / 2, PH / 2, kraskaPodushki(id, m, true)) + (m === C ? `<path d="M${PW} -9Q${PW - 17} ${PH / 2} ${PW} ${PH + 9}Z" fill="#1c1636" fill-opacity=".16"/><path d="M5 14Q13 ${PH / 2} 5 ${PH - 14}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>` : ''))}<path d="${pered}" fill="none" ${o(1.7)}/></g>`, k, u); };
export const kartPodushki = (id, m) => podlozhka(m, '#eef5fb') + vidPodushki(id, m);
export const listPodushki = (id, m) => { const [x0, y0] = [17, 12 + PS]; const sgiby = [0, PW].map((x) => `M${x} 0Q${x + PW / 2} ${2 * PS} ${x + PW} 0M${x} ${PH}Q${x + PW / 2} ${PH - 2 * PS} ${x + PW} ${PH}`).join(''); const kley = `M${2 * PW} 9L${2 * PW + 12} 15V${PH - 15}L${2 * PW} ${PH - 9}Z`; const linii = `${sgiby}M${PW} 0V${PH}M${2 * PW} 0V${PH}`;
  return sheet(P, `<g transform="translate(${x0} ${y0})"><path d="${kley}" fill="#fff" ${o(0.45)}/>` + text('внутрь', 0, 0, 4, 's', `transform="translate(${2 * PW + 7.4} ${PH / 2}) rotate(-90)"`) + [0, 1].map((i) => klip(panel(i * PW, 1), v(PW * (i + 0.5), PH / 2, kraskaPodushki(id, m, !i)))).join('') + `<path d="${panel(0, 1)}${panel(PW, 1)}" fill="none" ${o(0.55)}/><path d="${linii}" fill="none" stroke="#fff" stroke-width=".8"/><path d="${linii}" fill="none" stroke="#444" stroke-width=".55" stroke-dasharray="2.4 1.8"/></g>`
    + poShagam(id === 'svoya' ? 'Коробочка-подушечка' : `Коробочка «${PODUSHKI[id].name}»`, [['Вырежьте по сплошной линии.'], ['Проведите по пунктирным дугам пустой ручкой, тогда они', 'согнутся ровно.'], ['Сложите пополам и приклейте боковой клапан изнутри.'], ['Чуть сожмите бока и вдавите дуги: сначала внутреннюю,', 'потом верхнюю. Так закрываются оба конца.']], 17, 212, 4) + `<svg x="133" y="205" width="72" height="72" viewBox="0 0 100 100">${vidPodushki(id, m)}</svg>`); };

/* ---------- Пирамидка с лентой ---------- */
const [PB, PT, PL, PR] = [27, 6, 60, 6]; const PV = Math.sqrt(PL ** 2 - (PB - PT) ** 2);
const LEP = `M${-PT} 0L${-PB} ${PL}H${PB}L${PT} 0A${PR} ${PR} 0 0 0 ${-PT} 0Z`;
const girlyanda = (y, w, c, m) => Array.from({ length: 5 }, (_, i) => { const t = (i - 2) / 2; return kr(t * w, y + 5 * (1 - t * t), 2.4, c[i % c.length], m, 0.5); }).join('');
export const PIRAMIDY = {
  yolka: { name: 'Ёлочка', fon: '#4f9f5f', dno: '#8a5a34', lico: (m) => [20, 40].map((y) => ln(`M${-PB} ${y - 3}Q0 ${y + 11} ${PB} ${y - 3}`, 1, m === C ? '#ffd23f' : CH)).join('') + girlyanda(17, 9, ['#e5484d', '#ffd23f', '#7ecbe8'], m) + girlyanda(37, 16, ['#ff9f3b', '#ff8fb0', '#7ecbe8', '#ffd23f'], m) + [-15, 0, 15].map((x, i) => shar(x, 53, 4, ['#e5484d', '#ffd23f', '#9a7be0'][i], m, 0.5)).join(''), lenta: '#e5484d' },
  prazdnik: { name: 'Праздничная', fon: '#fff0c8', dno: '#ffb45c', lico: (m) => Array.from({ length: 24 }, (_, i) => { const y = 5 + ((i * 0.56984 + 0.2) % 1) * 52; const w = PT + ((PB - PT) * y) / PL - 3; const x = (((i * 0.754878) % 1) * 2 - 1) * w; return i % 3 ? kr(x, y, 1.9, ['#e5484d', '#4aa8e8', '#79c850', '#9a7be0'][i % 4], m, 0.4) : zvyozdochka(x, y, 3.4, '#ff9f3b', m, 0.4); }).join(''), lenta: '#4aa8e8' },
  vigvam: { name: 'Вигвам', fon: '#f0dcb4', dno: '#c9a06a', lico: (m, i) => pt('M-40 46L-32 38L-24 46L-16 38L-8 46L0 38L8 46L16 38L24 46L32 38L40 46V52H-40Z', '#e07a4a', m) + pt('M-40 12H40V18H-40Z', '#4a9ab0', m) + (i % 2 ? zvyozdochka(0, 29, 6, '#ffd23f', m, 0.6) : pt(`M-9 ${PL + 1}L0 24L9 ${PL + 1}Z`, '#8a5a34', m, 0.8) + ln(`M0 24V${PL}`, 0.7)), lenta: '#8a5a34' },
  serdechki: { name: 'С сердечками', fon: '#ffd3de', dno: '#e8506a', lico: (m) => [[0, 9, 2.6], [-6, 22, 3], [6, 22, 3], [0, 36, 6.5], [-14, 49, 4], [14, 49, 4], [0, 53, 3]].map(([x, y, r], i) => serdce(x, y, r, i % 3 ? '#e8506a' : '#fff', m, 0.5)).join(''), lenta: '#e8506a' },
  svoya: { name: 'Своя, пустая', fon: '#ffffff', dno: '#ffffff', lico: () => '', lenta: '#ffd23f' },
};
const licoPir = (id, m, i) => { const q = PIRAMIDY[id]; return `<rect x="-40" y="-8" width="80" height="70" fill="${cv(m, q.fon)}"/>${q.lico(m, i)}`; };
export const vidPiramidy = (id, m, { yaw = 28, pitch = 16, s = 76 } = {}) => { const q = PIRAMIDY[id]; const nk = [(PB - PT) / PL, -PV / PL]; const fon = cv(m, q.fon);
  const ushko = (na, a, u) => { const g = (x, z) => na([a[0] + u[0] * x, a[1] + u[1] * x, PV + z]).map(f).join(' '); const t = Array.from({ length: 13 }, (_, i) => { const w = (i * Math.PI) / 12; return g(PT * Math.cos(w), PR * Math.sin(w)); }); return `<path d="M${t.join('L')}Z" fill="${fon}" ${o(0.8)}/>`; };
  return obyom([{ p: [[PB, PB, 0], [PB, -PB, 0], [PT, -PT, PV], [PT, PT, PV]], c: fon, ten: 0.14, art: licoPir(id, m, 1), ot: [PT, 0, PV], u: [0, -1, 0], v: [nk[0], 0, nk[1]] }, { p: [[-PB, PB, 0], [PB, PB, 0], [PT, PT, PV], [-PT, PT, PV]], c: fon, art: licoPir(id, m, 0), ot: [0, PT, PV], u: [1, 0, 0], v: [0, nk[0], nk[1]] }], { m, yaw, pitch, pole: s, uchest: [[0, 0, PV + 16]], sverhu: (na) => { const [x, y] = na([0, 0, PV + 2]); return ushko(na, [0, -PT], [1, 0]) + ushko(na, [PT, 0], [0, 1]) + ushko(na, [0, PT], [1, 0]) + bant(x, y + 1, 11, q.lenta, m, 0.8); } }); };
export const kartPiramidy = (id, m) => podlozhka(m, '#f3eefb') + vidPiramidy(id, m);
export const listPiramidy = (id, m) => { const q = PIRAMIDY[id]; const lepestok = (i, inner) => `<g transform="rotate(${i * 90}) translate(0 ${PB + PL}) rotate(180)">${inner}</g>`; const dno = `M${-PB} ${-PB}H${PB}V${PB}H${-PB}Z`;
  return sheet(P, `<g transform="translate(105 105)"><path d="${dno}" fill="${cv(m, q.dno)}"/>` + [0, 1, 2, 3].map((i) => lepestok(i, `${klip(LEP, licoPir(id, m, i))}<circle cy="-1.200" r="2" fill="#fff" ${o(0.5)}/>`)).join('') + [0, 1, 2, 3].map((i) => lepestok(i, `<path d="${LEP}" fill="none" ${o(0.55)}/>`)).join('') + `<path d="${dno}" fill="none" stroke="#fff" stroke-width=".8"/><path d="${dno}" fill="none" stroke="#444" stroke-width=".55" stroke-dasharray="2.4 1.8"/></g>`
    + poShagam(id === 'svoya' ? 'Пирамидка с лентой' : `Пирамидка «${q.name}»`, [['Вырежьте по сплошной линии.'], ['Проколите дырочки в кружках.'], ['Согните четыре стенки по пунктиру вверх.'], ['Проденьте ленточку через все дырочки, положите', 'подарок и завяжите бант. Клей не нужен.']], 17, 216, 4) + `<svg x="134" y="206" width="66" height="66" viewBox="0 0 100 100">${vidPiramidy(id, m, { s: 90 })}</svg>`); };

/* ---------- Домик ---------- */
const [DW, DD, DH, DK] = [64, 48, 42, 30]; const DS = Math.hypot(DD / 2, DK);
const DOM = (() => { const [x, z, y0, y1] = [DW / 2, DD / 2, 0, DH]; const V = { lvb: [-x, y0, z], pvb: [x, y0, z], lnb: [-x, y1, z], pnb: [x, y1, z], lvd: [-x, y0, -z], pvd: [x, y0, -z], lnd: [-x, y1, -z], pnd: [x, y1, -z], lk: [-x, -DK, 0], pk: [x, -DK, 0] };
  return telo(V, { pered: ['lvb', 'pvb', 'pnb', 'lnb'], zad: ['lvd', 'pvd', 'pnd', 'lnd'], levo: ['lvb', 'lk', 'lvd', 'lnd', 'lnb'], pravo: ['pvb', 'pk', 'pvd', 'pnd', 'pnb'], niz: ['lnb', 'pnb', 'pnd', 'lnd'], skat: ['lvb', 'pvb', 'pk', 'lk'], skat2: ['lvd', 'pvd', 'pk', 'lk'] }, { niz: 'pered', zad: 'niz', levo: 'pered', pravo: 'pered', skat: 'pered', skat2: 'skat' }, { klapan: 9, nabit: 'skat2', posle: 'заправить', naKryshke: true }); })();
const okno = (x, y, w, h, m) => pr(x, y, w, h, '#bfe6f7', m, 0.9) + ln(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, m === C ? 1.5 : 0.7, m === C ? '#fff' : CH) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${o(0.9)}/>`;
const stavni = (x, y, m) => pr(x - 4, y, 4, 13, '#5fa06a', m, 0.7) + pr(x + 11, y, 4, 13, '#5fa06a', m, 0.7) + okno(x, y, 11, 13, m);
const trost = (x, y, m) => ln(`M${x} ${y + 8}V${y - 8}`, 4.4, CH) + ln(`M${x} ${y + 8}V${y - 8}`, 3, '#fff') + [-6, -2, 2, 6].map((d) => ln(`M${x - 1.2} ${y + d + 0.8}L${x + 1.2} ${y + d - 0.8}`, m === C ? 1.5 : 0.6, m === C ? '#e5484d' : CH)).join('');
const volna = (w, y, c, m) => { const n = Math.round(w / 8); const s = (w + 2) / n; return pt(`M-1 -1V${y}${Array.from({ length: n }, () => `a${f(s / 2)} ${f(s / 2)} 0 0 0 ${f(s)} 0`).join('')}V-1Z`, c, m); };
const cherepica = (w, h, c, c2, m) => Array.from({ length: Math.ceil(h / 8) + 1 }, (_, j) => Array.from({ length: Math.ceil(w / 9) + 1 }, (_z, i) => { const x = i * 9 - (j % 2 ? 4.5 : 0); const y = j * 8; return `<path d="M${f(x)} ${y - 4}V${y}a4.500 5 0 0 0 9 0V${y - 4}Z" fill="${cv(m, (i + j) % 3 ? c : c2)}" ${o(0.45)}/>`; }).join('')).reverse().join('');
const brevna = (w, h) => Array.from({ length: Math.ceil(h / 8) }, (_, i) => ln(`M0 ${(i + 1) * 8}H${w}`, 0.7)).join('');
const karamelki = (w, y, m) => Array.from({ length: Math.floor(w / 8) }, (_, i) => kr((w - (Math.floor(w / 8) - 1) * 8) / 2 + i * 8, y, 2.3, ['#e5484d', '#79c850', '#ffd23f', '#4aa8e8'][i % 4], m, 0.5)).join('');
export const DOMIKI = {
  pryanichnyy: { name: 'Пряничный домик', stena: '#c98a4b', krysha: '#a8683a', pered: (m) => volna(DW, 5, '#fff', m) + pt('M24.500 42V24a7.500 7.500 0 0 1 15 0V42Z', '#8a5228', m, 0.8) + kr(36.5, 31, 1.2, '#ffd23f', m, 0.4) + okno(6, 16, 13, 13, m) + okno(45, 16, 13, 13, m) + dva((s) => trost(32 + s * 27.5, 34, m)), bok: (m) => v(0, DK, okno(16.5, 10, 15, 15, m) + karamelki(DD, 35, m)) + serdce(DD / 2, 21, 6, '#fff', m, 0.7), zad: (m) => volna(DW, 5, '#fff', m) + okno(10, 16, 14, 14, m) + okno(40, 16, 14, 14, m) + karamelki(DW, 37, m), skat: (m) => pr(-1, -1, DW + 2, 7, '#fff', m, 0.6) + v(0, DS, `<g transform="scale(1 -1)">${volna(DW, 6, '#fff', m)}</g>`) + [14, 24].map((y, j) => Array.from({ length: j ? 5 : 6 }, (_, i) => { const x = DW / 2 + (i - (j ? 2 : 2.5)) * 11; return (i + j) % 2 ? serdce(x, y, 3.2, '#ff8fb0', m, 0.5) : kr(x, y, 2.8, ['#e5484d', '#79c850', '#4aa8e8'][i % 3], m, 0.5); }).join('')).join('') },
  izbushka: { name: 'Избушка', stena: '#e0b070', krysha: '#d8604a', pered: (m) => brevna(DW, DH) + pr(25, 14, 14, 29, '#8a5a34', m, 0.8) + kr(36, 29, 1.2, '#ffd23f', m, 0.4) + stavni(7, 14, m) + stavni(46, 14, m), bok: (m) => v(0, DK, brevna(DD, DH) + stavni(18.5, 12, m)) + brevna(DD, DK) + kr(DD / 2, 17, 5, '#bfe6f7', m, 0.9) + ln(`M${DD / 2 - 5} 17h10M${DD / 2} 12v10`, 0.7), zad: (m) => brevna(DW, DH) + stavni(12, 14, m) + stavni(41, 14, m), skat: (m) => cherepica(DW, DS, '#d8604a', '#e88468', m) },
  svoy: { name: 'Свой, пустой', stena: '#ffffff', krysha: '#ffffff', pered: () => ln('M25 42V20H39V42', 0.6, '#999') + ln('M7 14H19V27H7ZM45 14H57V27H45Z', 0.6, '#999'), bok: () => '', zad: () => '', skat: () => '' },
};
const artDoma = (id, m) => { const q = DOMIKI[id]; const s = (w, h, c) => pr(-1, -1, w + 2, h + 2, c, m); return DOM.na('pered', s(DW, DH, q.stena) + q.pered(m)) + DOM.na('zad', s(DW, DH, q.stena) + q.zad(m)) + ['levo', 'pravo'].map((g) => DOM.na(g, s(DD, DH + DK, q.stena) + q.bok(m))).join('') + DOM.na('niz', s(DW, DD, id === 'svoy' ? '#ffffff' : '#a9d58a')) + ['skat', 'skat2'].map((g) => DOM.na(g, s(DW, DS, q.krysha) + q.skat(m))).join(''); };
export const vidDoma = (id, m, x = 10, y = 10, s = 80) => vidTela(DOM, artDoma(id, m), m, x, y, s, { yaw: 32, pitch: 22 });
export const kartDoma = (id, m) => podlozhka(m, '#e6f3fb') + vidDoma(id, m);
export const listDoma = (id, m) => { const r = DOM.ramka; const [x, y] = [105 - r.x - r.w / 2, 11 - r.y]; const niz = r.h + 11;
  return sheet(P, `<g transform="translate(${f(x)} ${f(y)})">${DOM.razvertka(artDoma(id, m))}</g>` + poShagam(id === 'svoy' ? 'Домик-коробочка' : DOMIKI[id].name, [['Вырежьте по сплошной линии,', 'согните по пунктиру.'], ['Намажьте клапаны «внутрь» и склейте', 'стенки, дно и передний скат крыши.'], ['Задний скат не клейте: он открывается,', 'клапаны «заправить» прячутся внутрь.']], 17, niz + 11, 3.9) + vidDoma(id, m, 140, niz + 3, 54)); };

/* ---------- Кусочек торта ---------- */
const [TL, TH] = [98, 50]; const TB = 2 * TL * Math.sin(Math.PI / 12); const TT = TL * Math.cos(Math.PI / 12);
const KUS = (() => { const [y0, y1, z0, z1, b] = [-TH / 2, TH / 2, TT / 2, -TT / 2, TB / 2]; const V = { tv: [0, y0, z0], tn: [0, y1, z0], lv: [-b, y0, z1], ln: [-b, y1, z1], pv: [b, y0, z1], pn: [b, y1, z1] };
  return telo(V, { verh: ['tv', 'pv', 'lv'], niz: ['tn', 'pn', 'ln'], zad: ['lv', 'pv', 'pn', 'ln'], pravo: ['tv', 'pv', 'pn', 'tn'], levo: ['tv', 'lv', 'ln', 'tn'] }, { levo: 'zad', pravo: 'zad', verh: 'levo', niz: 'pravo' }, { klapan: 9, nabit: 'verh', posle: 'заправить', naKryshke: true }); })();
const poteki = (w, c, m) => { const n = Math.round(w / 8.4); const s = (w + 2) / n; return pt(`M-1 -1${Array.from({ length: n }, (_, i) => `V${[9, 15, 11, 17, 10][i % 5]}a${f(s / 2)} ${f(s / 2)} 0 0 0 ${f(s)} 0`).join('')}V-1Z`, c, m, 0.7); };
const krem = (x, y, r, c, m) => kr(x, y, r, c, m, 0.6) + ln(`M${f(x - r * 0.55)} ${f(y + r * 0.1)}a${f(r * 0.55)} ${f(r * 0.55)} 0 1 1 ${f(r * 0.75)} ${f(r * 0.4)}`, 0.6, m === C ? '#0004' : CH);
const YAGODY = {
  klubnika: (x, y, m) => pt(`M${x} ${y + 9}C${x - 11} ${y + 1} ${x - 9} ${y - 8} ${x} ${y - 6}C${x + 9} ${y - 8} ${x + 11} ${y + 1} ${x} ${y + 9}Z`, '#e5393f', m, 0.8) + [[-4, -1], [0, 1], [4, -1], [-2, 4], [2, 4]].map(([a, b]) => `<ellipse cx="${f(x + a)}" cy="${f(y + b)}" rx=".600" ry=".900" fill="${m === C ? '#ffe28a' : CH}"/>`).join('') + pt(`M${x - 6} ${y - 7}Q${x - 2} ${y - 4} ${x} ${y - 3}Q${x + 2} ${y - 4} ${x + 6} ${y - 7}Q${x + 2} ${y - 8} ${x} ${y - 11}Q${x - 2} ${y - 8} ${x - 6} ${y - 7}Z`, '#5fae3a', m, 0.6),
  vishnya: (x, y, m) => ln(`M${x} ${y - 5}Q${x + 2} ${y - 12} ${x + 7} ${y - 14}`, 1, m === C ? '#5a7d2a' : CH) + kr(x, y, 6.6, '#c2183a', m, 0.8) + `<path d="M${x - 3.6} ${y - 0.5}a3.800 3.800 0 0 1 2.600 -3" fill="none" stroke="${m === C ? '#fff' : CH}" stroke-width=".900" stroke-linecap="round"/>`,
  chernika: (x, y, m) => [[-4.5, 2.5], [4.5, 2.5], [0, -3.5]].map(([a, b]) => kr(x + a, y + b, 4.6, '#4a5fb0', m, 0.7) + ln(`M${f(x + a - 1.5)} ${f(y + b)}h3M${f(x + a)} ${f(y + b - 1.5)}v3`, 0.6, m === C ? '#25306a' : CH)).join(''),
};
export const TORTY = {
  klubnika: { name: 'С клубникой', glaz: '#ff9db5', bis: '#ffe0a8', krem: '#fff6ea', yagoda: YAGODY.klubnika },
  shokolad: { name: 'Шоколадный с вишней', glaz: '#7a4a2e', bis: '#a86f48', krem: '#ffe9d2', yagoda: YAGODY.vishnya },
  chernika: { name: 'С черникой', glaz: '#a99be8', bis: '#fff0c8', krem: '#ffffff', yagoda: YAGODY.chernika },
};
const bokTorta = (id, m) => { const q = TORTY[id]; return pr(-1, -1, TL + 2, TH + 2, q.bis, m) + [19, 33].map((y) => pr(-1, y, TL + 2, 5, q.krem, m, 0.6)).join('') + (m === C ? Array.from({ length: 16 }, (_, i) => `<circle cx="${f((i * 23.3) % TL)}" cy="${[27, 43, 29, 45][i % 4]}" r="${f(0.7 + (i % 3) * 0.25)}" fill="#0002"/>`).join('') : '') + poteki(TL, q.glaz, m); };
const korkaTorta = (id, m) => { const q = TORTY[id]; const n = 6; return pr(-1, -1, TB + 2, TH + 2, q.krem, m) + poteki(TB, q.glaz, m) + Array.from({ length: n }, (_, i) => krem(((i + 0.5) * TB) / n, TH - 4, 4.3, q.glaz, m)).join('') + q.yagoda(TB / 2, 31, m); };
const verhTorta = (id, m) => { const q = TORTY[id]; return pr(-1, -1, TB + 2, TT + 2, q.glaz, m) + [0.2, 0.5, 0.8].map((k) => krem(TB * k, 9, 6, q.krem, m)).join('') + q.yagoda(TB / 2, 30, m) + [[-6, 46], [5, 50], [-1, 58], [3, 66], [-3, 69], [0, 77]].map(([x, y], i) => `<rect x="${f(TB / 2 + x - 2)}" y="${y - 0.8}" width="4" height="1.600" rx=".800" fill="${cv(m, ['#fff', '#ffd23f', '#7ecbe8'][i % 3])}" ${o(0.4)} transform="rotate(${i * 50} ${f(TB / 2 + x)} ${y})"/>`).join(''); };
const artTorta = (id, m) => KUS.na('levo', bokTorta(id, m)) + KUS.na('pravo', bokTorta(id, m)) + KUS.na('zad', korkaTorta(id, m)) + KUS.na('verh', verhTorta(id, m)) + KUS.na('niz', pr(-1, -1, TB + 2, TT + 2, TORTY[id].bis, m));
export const vidKuska = (id, m, x = 8, y = 8, s = 84) => vidTela(KUS, artTorta(id, m), m, x, y, s, { yaw: -48, pitch: 34 });
export const kartKuska = (id, m) => podlozhka(m, '#fdeef3') + vidKuska(id, m);
export const listKuska = (id, m) => { const r = KUS.ramka; const art = artTorta(id, m); const x = 148.5 - r.x - r.w / 2; const y = 101 - r.y - r.h / 2; const verhSleva = KUS.N.levo.x < KUS.N.pravo.x;
  return sheet(L, `<g transform="translate(${f(x)} ${f(y)})">${KUS.razvertka(art)}</g>` + poShagam('Кусочек торта', [['Вырежьте по сплошной линии, согните по пунктиру.'], ['Намажьте клапаны «внутрь», склейте стенки и дно.'], ['Положите внутрь пожелание или конфету.'], ['Крышку не клейте, заправьте её клапаны внутрь.']], verhSleva ? 168 : 20, 20) + text('На целый торт нужно 12 кусочков.', verhSleva ? 20 : 168, 190, 4.4, 'l') + vidTela(KUS, art, m, verhSleva ? 40 : 200, 146, 36, { yaw: -48, pitch: 34 })); };
/** Целый торт из двенадцати кусочков, один выдвинут. */
export const vidTorta = (m, { pole = 94, vkusy = ['klubnika', 'shokolad'] } = {}) => {
  const [cs, sn] = [(u) => Math.cos((u * Math.PI) / 180), (u) => Math.sin((u * Math.PI) / 180)]; const niz = [0, 0, -1];
  const kuski = Array.from({ length: 12 }, (_, i) => { const a = i * 30 + 15; const vyd = i === 1 ? 46 : 3; return { id: vkusy[i % vkusy.length], a, c: [sn(a) * vyd, cs(a) * vyd], daleko: cs(a) * (60 + vyd) }; }).sort((p, q) => p.daleko - q.daleko);
  return obyom(kuski.flatMap(({ id, a, c }) => {
    const t = (u, r, z) => [c[0] + sn(u) * r, c[1] + cs(u) * r, z]; const [l, p] = [a - 15, a + 15]; const rez = (u) => ({ p: [t(u, 0, 0), t(u, TL, 0), t(u, TL, TH), t(u, 0, TH)], c: '#fff', ten: 0.12, art: bokTorta(id, m), ot: t(u, 0, TH), u: [sn(u), cs(u), 0], v: niz });
    return [...(sn(l) > 0.02 ? [rez(l)] : []), ...(sn(p) < -0.02 ? [rez(p)] : []), ...(cs(a) > 0.02 ? [{ p: [t(l, TL, 0), t(p, TL, 0), t(p, TL, TH), t(l, TL, TH)], c: '#fff', ten: 0.05 + 0.1 * Math.abs(sn(a)), art: korkaTorta(id, m), ot: t(l, TL, TH), u: [cs(a), -sn(a), 0], v: niz }] : []),
      { p: [t(a, 0, TH), t(l, TL, TH), t(p, TL, TH)], c: '#fff', art: verhTorta(id, m), ot: t(l, TL, TH), u: [cs(a), -sn(a), 0], v: [-sn(a), -cs(a), 0] }];
  }), { m, yaw: 0, pitch: 40, pole, lw: 0.55 }); };
export const kartTorta = (m) => podlozhka(m, '#fdeef3') + vidTorta(m);
const POZHELANIYA = ['Здоровья на весь год', 'Весёлых выходных', 'Новых друзей', 'Путешествия, о котором давно мечтается', 'Добрых снов', 'Вкусных завтраков', 'Удачи в важных делах', 'Тёплых вечеров с семьёй', 'Интересных книг', 'Смеха каждый день', 'Исполнения желания', 'Сюрприз: обними каждого гостя'];
const CVETA_P = ['#ffe1e9', '#fff1cc', '#dff1fb', '#e4f4d9'];
export const pozhelaniya = (m, svoi) => sheet(P, Array.from({ length: 12 }, (_, i) => { const [x, y] = [15 + (i % 2) * 90, 14 + Math.floor(i / 2) * 44]; const t = POZHELANIYA[i]; const slova = t.split(' '); const dvaRyada = t.length > 21; const n = Math.ceil(slova.length / 2); const surpriz = t.startsWith('Сюрприз');
  const tekst = svoi ? text('Желаю', x + 45, y + 12, 6, 'b') + [22, 31].map((d) => `<path d="M${x + 13} ${y + d}h64" stroke="#777" stroke-width=".35"/>`).join('') : (surpriz ? '' : text('Желаем', x + 45, y + 12, 5, 's')) + (dvaRyada ? [slova.slice(0, n), slova.slice(n)].map((r, j) => text(r.join(' '), x + 45, y + (surpriz ? 20 : 23.5) + j * 8, 6.2, 'b')).join('') : text(t, x + 45, y + 26, 6.8, 'b'));
  return `<rect x="${x}" y="${y}" width="90" height="44" fill="${cv(m, CVETA_P[(i + Math.floor(i / 2)) % 4])}" stroke="#222" stroke-width=".4"/>` + serdce(x + 9, y + 9, 3.6, '#e8506a', m, 0.5) + serdce(x + 81, y + 35, 3.6, '#e8506a', m, 0.5) + tekst; }).join(''));
export const kartPozhelaniy = (svoi, m = C) => podlozhka(m, '#fdeef3') + [[14, 12, -5], [30, 40, 4], [12, 68, -3]].map(([x, y, u], i) => `<g transform="rotate(${u} ${x + 30} ${y + 12})"><rect x="${x}" y="${y}" width="60" height="24" fill="${CVETA_P[i]}" ${o(0.8)}/>${serdce(x + 6, y + 6, 2.6, '#e8506a', m, 0.5)}${svoi ? text('Желаю', x + 30, y + 9, 5.4, 'b') + `<path d="M${x + 10} ${y + 17}h40" stroke="#777" stroke-width=".6"/>` : text(['Добрых снов', 'Новых друзей', 'Смеха каждый день'][i], x + 30, y + 14.500, i === 2 ? 5.4 : 6.6, 'b')}</g>`).join('');
