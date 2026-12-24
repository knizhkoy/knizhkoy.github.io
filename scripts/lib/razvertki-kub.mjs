// Страница «Развёртка куба»: шаблоны разных размеров, все 11 развёрток, игральный кубик и задания с ответами.
import { B, C, L, P, kartFigury, listFigury, telo, TSVET } from './razvertki-listy.mjs';
import { sheet, text } from './listy.mjs';
import { listikom } from './kontury.mjs';
import { izKletok, KUB11, listy, nalozhilis, naprotiv, nomerRazvertki, podpis, povernut, shestaya, shestyorki, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { karandash } from './stol.mjs';

export const DIR = 'site/shablony/razvertka-kuba/';
const f = (v) => Number(v.toFixed(2));
const ROZ = '#e5007d';
const CH = '#222222';
const TC = ['#ffd95a', '#ffb877', '#93d3f2', '#a9dca1', '#ffa3b4', '#c9b8f4'];

/* ---------- Рисунки на гранях: одинаковы со всех четырёх сторон, поэтому поворот грани ничего не подсказывает ---------- */
const mnog = (n, r, a = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(a + (2 * Math.PI * i) / n), r * Math.sin(a + (2 * Math.PI * i) / n)]);
const krest = (r, w) => [[-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w]];
const pov45 = (l) => l.map(([x, y]) => [(x - y) * Math.SQRT1_2, (x + y) * Math.SQRT1_2]);
const ZNAKI = [
  [[mnog(28, 0.56), CH]],
  [[mnog(28, 0.62), CH], [mnog(28, 0.4), '#ffffff']],
  [[krest(0.66, 0.17), CH]],
  [[pov45(krest(0.74, 0.16)), CH]],
  [[mnog(4, 0.86, Math.PI / 4), CH], [mnog(4, 0.56, Math.PI / 4), '#ffffff']],
  [[Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * i) / 4; const r = i % 2 ? 0.26 : 0.78; return [r * Math.cos(a), r * Math.sin(a)]; }), CH]],
];
const OCHKI = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const ochki = (n) => OCHKI[n].map(([x, y]) => [mnog(20, 0.17).map(([a, b]) => [a + x * 0.52, b + y * 0.52]), n === 1 ? '#e0254a' : CH]);
/** Рисунки разложить по клеткам: chto[i] — что стоит на клетке i, a — сторона клетки. */
const poKletkam = (kletki, chto, a) => Object.fromEntries(kletki.map(([x, y], i) => [i, chto[i].map(([p, fill]) => ({ p: p.map(([u, v]) => [(x + 0.5 + u / 2) * a, (y + 0.5 + v / 2) * a]), fill }))]));

/* ---------- Плоские клеточные фигуры для заданий ---------- */
const razmah = (k) => [0, 1].map((i) => Math.max(...k.map((c) => c[i])) + 1);
const norma = (k) => { const m = [0, 1].map((i) => Math.min(...k.map((c) => c[i]))); return k.map((c) => c.map((v, i) => v - m[i])); };
/** Клетки со стороной s посередине прямоугольника; fill(i), inner(i) — заливка и то, что нарисовано в клетке. */
function kletki(k0, x, y, w, h, s, { fill = () => '#fff', inner = () => '', lw = 0.5 } = {}) {
  const k = norma(k0);
  const [a, b] = razmah(k);
  const [ox, oy] = [x + (w - a * s) / 2, y + (h - b * s) / 2];
  return k.map(([u, v], i) => `<g transform="translate(${f(ox + u * s)} ${f(oy + v * s)})"><rect width="${s}" height="${s}" fill="${fill(i)}" stroke="#222" stroke-width="${lw}"/>${inner(i)}</g>`).join('');
}
const znakSvg = (z, s) => z.map(([p, fill]) => `<path d="M${p.map(([u, v]) => `${f((0.5 + u / 2) * s)} ${f((0.5 + v / 2) * s)}`).join('L')}Z" fill="${fill}"/>`).join('');
const kub3d = (k, chto, x, y, s, yaw, cvet = '#ffffff') => telo({ G: izKletok(k, 30) }, x, y, s, s, { yaw, pitch: 26, cvet, risunki: poKletkam(k, chto, 30) });
/** Всегда одна и та же случайность: листы не меняются от сборки к сборке. */
const sluchay = (z) => () => { z = (z * 1103515245 + 12345) % 2147483648; return z / 2147483648; };
const smeshat = (l, r) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/** Все одиннадцать на одном листе. */
export const odinnadcat = (m) => sheet(P, text('Все 11 развёрток куба', 105, 17, 8) + KUB11.map((k, i) => {
  const [x, y] = [10 + (i % 3) * 64, 25 + Math.floor(i / 3) * 63];
  return kletki(k, x, y + 5, 62, 52, 12, { fill: () => (m === C ? TC[Math.floor(i / 2)] : '#fff') }) + text(`№ ${i + 1}`, x + 31, y + 5, 4.4);
}).join('') + telo(sobrat('kub', {}), 146, 222, 44, 40, { cvet: m === C ? TSVET.kub : '#ffffff' }) + text('Вырежьте любую', 168, 269, 3.8, '') + text('и сложите: выйдет куб', 168, 274, 3.8, ''));

/* ---------- Задание «Сложится ли куб?» ---------- */
const VSE35 = shestyorki();
const dlinnyh = (k) => Math.max(...razmah(norma(k)));
const est2x2 = (k) => k.some(([x, y]) => [[1, 0], [0, 1], [1, 1]].every(([a, b]) => k.some((c) => c[0] === x + a && c[1] === y + b)));
const NET = VSE35.filter((k) => nalozhilis(k).length);
const LEGKO = NET.filter((k) => est2x2(k) || dlinnyh(k) > 4);
const HITRO = NET.filter((k) => !est2x2(k) && dlinnyh(k) <= 4);
const nabor = (da, net, z) => { const r = sluchay(z); return smeshat([...da.map((n) => KUB11[n - 1]), ...smeshat(net, r).slice(0, 12 - da.length)], r).map((k) => norma(povernut(k, Math.floor(r() * 4), r() > 0.5))).map((k) => (razmah(k)[0] < razmah(k)[1] ? norma(povernut(k, 1)) : k)); };
export const ZADANIYA = [nabor([1, 3, 6, 7, 10], LEGKO, 11), nabor([2, 5, 8, 9, 11], HITRO, 29)];
export const slozhitsya = (n, otvet) => sheet(P, text(n ? 'Сложится ли куб? Посложнее' : 'Сложится ли куб?', 105, 17, 7.6) + text(otvet ? 'Ответы: зелёные складываются, у серых грани лягут друг на друга' : 'Поставьте «да» под теми, из которых выйдет куб', 105, 25.5, 4.4, '') + ZADANIYA[n].map((k, i) => {
  const [x, y] = [9 + (i % 3) * 65, 31 + Math.floor(i / 3) * 61];
  const da = !nalozhilis(k).length;
  const dvoe = nalozhilis(k);
  return `<rect x="${x}" y="${y}" width="62" height="58" rx="2" fill="#fff" stroke="#bbb" stroke-width=".4"/>${text(String(i + 1), x + 5, y + 7, 4.4)}${kletki(k, x + 1, y + 5, 60, 42, dlinnyh(k) > 5 ? 9.4 : 10, { fill: (j) => (!otvet ? '#fff' : da ? '#bfe6b3' : dvoe.includes(j) ? '#c9c9c9' : '#fff') })}${otvet ? text(da ? `да, № ${nomerRazvertki(k)}` : 'нет', x + 31, y + 54, 4.6, 'b') : `<path d="M${x + 21} ${y + 54.5}h20" stroke="#888" stroke-width=".35"/>`}`;
}).join(''));

/* ---------- Противоположные грани ---------- */
const PROTIV = [[1, 0], [3, 0], [5, 1], [7, 0], [10, 0], [11, 0]].map(([n, z], i) => ({ k: norma(povernut(KUB11[n - 1], 0, z)), c: smeshat([1, 2, 3, 4, 5, 6], sluchay(41 + i * 7)) }));
export const protivopolozhnye = (otvet) => sheet(P, text('Какие грани окажутся напротив?', 105, 17, 7.4) + text(otvet ? 'Ответы: одинаковым цветом закрашены грани, которые смотрят в разные стороны' : 'Представьте, что развёртку сложили в куб, и впишите пары', 105, 25.5, 4.3, '') + PROTIV.map(({ k, c }, i) => {
  const [x, y] = [9 + (i % 2) * 98, 32 + Math.floor(i / 2) * 82];
  const pr = naprotiv(k);
  const pary = k.map((_, j) => j).filter((j) => c[j] < c[pr[j]]).sort((a, b) => c[a] - c[b]);
  return `<rect x="${x}" y="${y}" width="94" height="78" rx="2" fill="#fff" stroke="#bbb" stroke-width=".4"/>${kletki(k, x + 2, y + 3, 90, 52, 15, { fill: (j) => (otvet ? ['#ffe07a', '#b9e3f7', '#ffc2cd'][pary.findIndex((q) => q === j || q === pr[j])] : '#fff'), inner: (j) => text(String(c[j]), 7.5, 10.6, 8.4) })}${pary.map((q, j) => text(otvet ? `${c[q]} и ${c[pr[q]]}` : `${c[q]} и`, x + (otvet ? 17 : 13) + j * 30, y + 69, 5.4, otvet ? 'b' : '') + (otvet ? '' : `<rect x="${x + 18.5 + j * 30}" y="${y + 62.5}" width="9" height="9" rx="1" fill="#fff" stroke="#222" stroke-width=".4"/>`)).join('')}`;
}).join(''));

/* ---------- Какой кубик получится ---------- */
const BUKVY = ['А', 'Б', 'В'];
/** Три кубика: верный и два обманных. Вид спереди, справа и сверху — грани 1-й клетки и её соседей. */
function zadacha(k, z) {
  const r = sluchay(z);
  const c = smeshat([0, 1, 2, 3, 4, 5], r);
  const znaki = c.map((i) => ZNAKI[i]);
  const pr = naprotiv(k);
  const yaw = -32;
  // Какие клетки видны: у куба, сложенного вокруг первой клетки, ищем верх и правую грань по перебору
  const vidno = (chto) => kub3d(k, chto, 0, 0, 40, yaw);
  const nol = k.map(() => []);
  const metka = k.map((_, i) => i).filter((i) => vidno(nol.map((q, j) => (j === i ? ZNAKI[0] : q))) !== vidno(nol));
  const menyat = (a, b) => znaki.map((q, i) => (i === a ? znaki[b] : i === b ? znaki[a] : q));
  const [p, q, s] = smeshat(metka, r);
  const varianty = smeshat([{ chto: znaki, da: true }, { chto: menyat(p, q) }, { chto: znaki.map((w, i) => (i === s ? znaki[pr[p]] : w)) }], r);
  return { k, znaki, varianty, yaw };
}
const KAKOY = [[1, 3, 7, 10], [4, 8, 9, 11]].map((l, n) => l.map((no, i) => zadacha(KUB11[no - 1], 101 + n * 50 + i * 13)));
export const kakoy = (n, otvet) => sheet(P, text(n ? 'Какой кубик получится? Посложнее' : 'Какой кубик получится?', 105, 17, 7.6) + text(otvet ? 'Ответы' : 'Сложите развёртку в уме и обведите верный кубик', 105, 25.5, 4.4, '') + KAKOY[n].map(({ k, znaki, varianty, yaw }, i) => {
  const y = 31 + i * 62;
  return `<rect x="9" y="${y}" width="192" height="59" rx="2" fill="#fff" stroke="#bbb" stroke-width=".4"/>${kletki(k, 11, y + 2, 66, 55, k.some(([x]) => x > 3) ? 12.6 : 14, { inner: (j) => znakSvg(znaki[j], k.some(([x]) => x > 3) ? 12.6 : 14) })}${varianty.map(({ chto, da }, j) => {
    const x = 82 + j * 39.5;
    return `${otvet && da ? `<rect x="${x - 1}" y="${y + 4}" width="39" height="51" rx="3" fill="#dff3d0" stroke="#4f9a3f" stroke-width=".8"/>` : ''}${kub3d(k, chto, x, y + 6, 37, yaw)}${text(BUKVY[j], x + 18.5, y + 52.5, 5.6)}`;
  }).join('')}`;
}).join(''));

/* ---------- Дорисуй шестую клетку ---------- */
/** Все пятиклетки, из которых выходит коробка без крышки: их восемь. */
const PYAT = (() => {
  const vid = (k) => Array.from({ length: 8 }, (_, i) => norma(povernut(k, i % 4, i > 3)).map(String).sort().join(' ')).sort()[0];
  const ryadom = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
  const cela = (k) => { const l = [k[0]]; for (const c of l) l.push(...k.filter((q) => ryadom(c, q) && !l.includes(q))); return l.length === k.length; };
  const vse = new Map(KUB11.flatMap((k) => k.map((_, i) => k.filter((_, j) => j !== i))).filter(cela).map((k) => [vid(k), norma(k)]));
  return [...vse.values()].map((k) => (razmah(k)[0] < razmah(k)[1] ? norma(povernut(k, 1)) : k));
})();
export const dorisuy = (otvet) => sheet(P, text('Дорисуй клетку, чтобы вышел куб', 105, 17, 7.4) + text(otvet ? 'Ответы: подходит любая из розовых клеток' : 'Не хватает одного квадрата. Верных мест всегда несколько', 105, 25.5, 4.4, '') + PYAT.map((k, i) => {
  const [x, y, s] = [10 + (i % 2) * 97.6, 32 + Math.floor(i / 2) * 60, 8.4];
  const [a, b] = razmah(k);
  const [ox, oy] = [x + Math.floor((11 - a) / 2) * s, y + Math.floor((6 - b + 1) / 2) * s];
  const setka = Array.from({ length: 12 }, (_, u) => `M${f(x + u * s)} ${y}v${f(6 * s)}`).join('') + Array.from({ length: 7 }, (_, v) => `M${f(x)} ${f(y + v * s)}h${f(11 * s)}`).join('');
  const kv = ([u, v], c, d = '') => `<rect x="${f(ox + u * s)}" y="${f(oy + v * s)}" width="${s}" height="${s}" fill="${c}" stroke="#222" stroke-width=".6"${d}/>`;
  return `<path d="${setka}" stroke="#b9d3e6" stroke-width=".3"/>${k.map((c) => kv(c, '#ffe07a')).join('')}${otvet ? shestaya(k).map((c) => kv(c, '#ffb3d5', ' stroke-dasharray="1.4 1.1"')).join('') : ''}`;
}).join(''));

/* ---------- Игральный кубик ---------- */
const summa7 = (k) => { const pr = naprotiv(k); const c = []; [1, 2, 3].forEach((n) => { const i = k.findIndex((_, j) => c[j] === undefined); c[i] = n; c[pr[i]] = 7 - n; }); return c; };
const KOST = summa7(KUB11[0]);
const kostRis = (a) => poKletkam(KUB11[0], KOST.map(ochki), a);
export const kubikIgralnyy = (a) => { const net = sobrat('kub', { a }); const [l] = listy(net.chert, { sRazmerami: false, risunki: Object.values(kostRis(net.r.a)).flat(), podpis: `Игральный кубик, ребро ${a / 10} см: напротив 1 стоит 6, напротив 2 стоит 5, напротив 3 стоит 4` }); return sheet({ w: l.W, h: l.H }, svgLista(l), false); };
const kartKosti = () => `<rect width="100" height="100" fill="#fdeef0"/><ellipse cx="53" cy="88" rx="36" ry="6" fill="#0000001c"/>${telo({ G: izKletok(KUB11[0], 30) }, 10, 8, 80, 82, { cvet: '#ffffff', risunki: kostRis(30) })}`;

/* ---------- Как начертить по клеточкам ---------- */
export function shagi() {
  const s = 5;
  const setka = `<rect width="100" height="100" fill="#fff"/><path d="${Array.from({ length: 21 }, (_, i) => `M${i * s} 0V100M0 ${i * s}H100`).join('')}" stroke="#b9d3e6" stroke-width=".4"/>`;
  const kv = (x, y, c = '#ffe07a') => `<rect x="${x}" y="${y}" width="20" height="20" fill="${c}" stroke="#222" stroke-width="1"/>`;
  const ryad = [10, 30, 50, 70].map((x) => kv(x, 40)).join('');
  const kl = (d) => `<path d="${d}" fill="#fff" stroke="#222" stroke-width=".9" stroke-linejoin="round"/>`;
  const pod = (x) => kl(`M${x} 40l3 -6h14l3 6Z`) + kl(`M${x} 60l3 6h14l3 -6Z`);
  const punktir = '<path d="M30 40V60M50 40V60M70 40V60M30 40H50M30 60H50" stroke="#fff" stroke-width="1.2"/><path d="M30 40V60M50 40V60M70 40V60M30 40H50M30 60H50" stroke="#222" stroke-width=".9" stroke-dasharray="3 2"/>';
  return [
    setka + kv(10, 40) + `<path d="M10 66h20M10 64v4M30 64v4" stroke="${ROZ}" stroke-width="1" fill="none"/>${text('4 клетки', 20, 76, 7)}`,
    setka + ryad,
    setka + ryad + kv(30, 20, '#ffc2cd') + kv(30, 60, '#ffc2cd'),
    setka + pod(10) + pod(50) + pod(70) + kl('M10 40l-6 3v14l6 3Z') + ryad + kv(30, 20) + kv(30, 60) + punktir,
  ];
}

const razmery = [30, 40, 50, 60];
const slovo = (m) => (m === C ? '' : ', контур');
const zad = (id, sdelat, imya, alt) => ['zadaniya', id, () => [sdelat(false), sdelat(true)], () => listikom(sdelat(false)), imya, `${alt}, на втором листе ответы`];
export const SPISOK = [
  ...razmery.flatMap((a) => [C, B].map((m) => ['shablony', `razvertka-kuba-${a / 10}-cm${m === C ? '' : '-kontur'}`, () => listFigury('kub', { a }, m), () => kartFigury('kub', { a }, m) + text(`${a / 10} см`, 17, 82, 10), `Куб ${a / 10} см${slovo(m)}`, `Развёртка куба ${a / 10} × ${a / 10} см с клапанами для склеивания${slovo(m)}`])),
  ['shablony', 'razvertka-kuba-10-cm', () => listFigury('kub', { a: 100 }, B), () => kartFigury('kub', { a: 100 }, B) + text('10 см', 17, 82, 10), 'Большой куб 10 см, склеить из листов', 'Развёртка большого куба 10 см на нескольких листах А4'],
  ['kost', 'igralnyy-kubik-5-cm', () => [kubikIgralnyy(50)], kartKosti, 'Игральный кубик 5 см', 'Развёртка игрального кубика с точками, ребро 5 см'],
  ['kost', 'igralnyy-kubik-3-cm', () => [kubikIgralnyy(30)], kartKosti, 'Игральный кубик 3 см', 'Развёртка игрального кубика с точками, ребро 3 см'],
  ...[C, B].map((m) => ['odinnadcat', `11-razvertok-kuba${m === C ? '' : '-kontur'}`, () => [odinnadcat(m)], () => listikom(odinnadcat(m)), `Все 11 развёрток${slovo(m)}`, `Все одиннадцать развёрток куба на одном листе${m === C ? '' : ', чёрно-белые'}`]),
  zad('slozhitsya-li-kub-1', (o) => slozhitsya(0, o), 'Сложится ли куб?', 'Задание: какие фигуры из шести квадратов сложатся в куб'),
  zad('slozhitsya-li-kub-2', (o) => slozhitsya(1, o), 'Сложится ли куб? Посложнее', 'Задание посложнее: какие фигуры из шести квадратов сложатся в куб'),
  zad('kakoy-kubik-poluchitsya-1', (o) => kakoy(0, o), 'Какой кубик получится?', 'Задание: какой кубик можно собрать из развёртки со значками'),
  zad('kakoy-kubik-poluchitsya-2', (o) => kakoy(1, o), 'Какой кубик получится? Посложнее', 'Задание посложнее: какой кубик можно собрать из развёртки со значками'),
  zad('protivopolozhnye-grani-kuba', protivopolozhnye, 'Какие грани напротив?', 'Задание: найдите противоположные грани на развёртке куба'),
  zad('dorisuy-kletku', dorisuy, 'Дорисуй шестую клетку', 'Задание: дорисуйте квадрат, чтобы получилась развёртка куба'),
];
export const SHAGI = [['kak-nachertit', shagi]];

/** Картинка вверху: все развёртки вокруг кубов. */
export const SCENA = ['razvertka-kuba', () => {
  const fig = (o, x, y, s, yaw) => `<ellipse cx="${x + s / 2 + 5}" cy="${y + s - 5}" rx="${s * 0.44}" ry="${s * 0.09}" fill="#00000022"/>${telo(o.net ?? sobrat('kub', {}), x, y, s, s, { yaw, pitch: 24, ...o })}`;
  const kost = { net: { G: izKletok(KUB11[0], 30) }, cvet: '#ffffff', risunki: kostRis(30) };
  const kl = (n, x, y, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><g transform="translate(2.5 3)" opacity=".13">${kletki(KUB11[n - 1], -45, -30, 90, 60, 17, { fill: () => '#000', lw: 0 })}</g>${kletki(KUB11[n - 1], -45, -30, 90, 60, 17, { fill: () => c, lw: 1 })}</g>`;
  return `<rect width="540" height="360" fill="#dcebf4"/>${[70, 142, 214, 286].map((y) => `<path d="M0 ${y}H540" stroke="#cddfeb" stroke-width="1.500"/>`).join('')}
${kl(1, 62, 58, -6, TC[0])}${kl(10, 182, 50, 5, TC[4])}${kl(8, 300, 56, -4, TC[2])}${kl(11, 440, 54, 6, TC[3])}${kl(5, 66, 300, 5, TC[5])}${kl(3, 470, 304, -7, TC[1])}
${fig({ cvet: TC[0] }, 112, 116, 152, -34)}${fig({ cvet: TC[2] }, 392, 116, 112, -52)}${fig(kost, 262, 176, 136, -30)}${fig({ cvet: TC[4], t: 0.66 }, 8, 152, 88, -26)}${karandash(168, 332, -3, '#e0354a')}`;
}];
export { L, podpis };
