// Листы страницы «Русский алфавит»: плакаты, лента, карточки, задания с ответами и 33 картинки «Найди всё на букву».
import { readFileSync } from 'node:fs';
import { ALFAVIT, LATINICA, labirint, naBukvu, nomer, peremeshat, poAlfavitu, sluchay, vNomera } from '../../site/js/engine/alfavit.js';
import { narisovat, vSvg } from '../../site/js/engine/rebus.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { R, RVSE } from './alfavit-ris.mjs';
import { L, P, rule, sheet, text } from './listy.mjs';
import { karandash, listok, stol } from './stol.mjs';
import { SCENY } from './alfavit-stihi.mjs';

export const f1 = (v) => Number(v.toFixed(2));
export const cvetom = (c) => ` style="fill:${c}"`;
/** Гласные красные, согласные синие, знаки серые: [буква, подложка, рамка]. */
const VID = { g: ['#d81e45', '#fdecef', '#f0a9b7'], s: ['#2462bd', '#eaf1fc', '#a9c3ea'], z: ['#5d6673', '#eff1f4', '#bcc3cd'] };
const BELO = ['#222', '#fff', '#777'];
const kraski = (q, cvetno) => (cvetno ? VID[q.vid] : BELO);
/** Самый крупный размер, при котором строка входит в ширину. */
export const vmesti = (t, size, w) => f1(Math.min(size, w / shirina(t, 1, true)));
/** Общий размер для всех пар «Аа»: самые широкие тоже входят, и строка ровная. */
const rovno = (size, w) => Math.min(...ALFAVIT.map((q) => vmesti(q.b + q.m, size, w)));
const ris = (slovo, x, y, w, h, cvetno = true, lw = 0.35) => vSvg(narisovat([{ k: slovo, a: 0, b: 0 }], RVSE, [x, y, w, h], { bolshe: Math.max(w, h), cvetno, lw }));
/** Слово, в котором нужная буква жирная и цветная. */
const slovoS = (slovo, q, x, y, size, c) => { const i = slovo.indexOf(q.m); return `<text x="${x}" y="${y}" font-size="${size}">${slovo.slice(0, i)}<tspan font-weight="700" style="fill:${c}">${q.m}</tspan>${slovo.slice(i + 1)}</text>`; };
export const pole = (x, y, w, h, [, fon, ramka], r = 2.5, lw = 0.5) => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="${r}" fill="${fon}" stroke="${ramka}" stroke-width="${lw}"/>`;
const vStroki = (t, n) => t.split(' ').reduce((a, s) => { const p = a.at(-1); if (p && `${p} ${s}`.length <= n) a[a.length - 1] = `${p} ${s}`; else a.push(s); return a; }, []);
export const abzac = (t, x, y, size, n, cls = 'l', shag = 1.35, extra = '') => vStroki(t, n).map((s, i) => text(s, x, f1(y + i * size * shag), size, cls, extra)).join('');
export const zagolovok = (t, podpis = '', w = 210, size = 10) => text(t, w / 2, 22, vmesti(t, size, w - 24)) + (podpis ? text(podpis, w / 2, 30.5, f1(Math.min(4.8, (w - 24) / shirina(podpis, 1, false))), 's') : '');
export const zvezda = (x, y, r, c = '#ffd34d', k = '#c99700') => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${f1(x + q * Math.cos(a))} ${f1(y + q * Math.sin(a))}`; }).join('')}Z" fill="${c}" stroke="${k}" stroke-width=".5" stroke-linejoin="round"/>`;
const bukvy = (ot, do_) => ALFAVIT.slice(nomer(ot) - 1, nomer(do_));

/* ---------- Плакаты ---------- */
/** Сетка 6 × 6: первые 33 клетки — буквы, в трёх последних подсказка. */
const setka = (kletka) => ALFAVIT.map((q, i) => kletka(q, f1(10 + (i % 6) * 31.900), f1(28 + Math.floor(i / 6) * 42.200))).join('');
const [KW, KH] = [30.5, 41];
const legenda = (cvetno) => {
  const [x, y] = [105.7, 239];
  const stroka = (v, t, yy) => (cvetno ? `<rect x="${x + 3}" y="${yy - 5}" width="6" height="6" rx="1.500" fill="${VID[v][0]}"/>` : '') + text(t, x + (cvetno ? 12 : 3), yy, 5, 'l');
  return `<g>${text('33 буквы', x + 3, y + 8, 8, 'b l')}${stroka('g', '10 гласных', y + 18.5)}${stroka('s', '21 согласная', y + 27)}${stroka('z', '2 знака: Ъ и Ь', y + 35.500)}</g>`;
};
export const plakatKartinki = (cvetno) => sheet(P, `${text('Русский алфавит', 105, 21, 13)}${setka((q, x, y) => {
  const k = kraski(q, cvetno); const s = q.slova[0];
  return pole(x, y, KW, KH, k) + text(q.b + q.m, f1(x + KW / 2), y + 11.500, 12.500, 'b', cvetom(k[0])) + ris(s, x + 5, y + 14, KW - 10, 19.500, cvetno, 0.3) + slovoS(s, q, f1(x + KW / 2), y + 38.300, vmesti(s, 4.600, KW - 3), k[0]);
})}${legenda(cvetno)}`);
export const plakatNazvaniya = (cvetno) => sheet(P, `${text('Буквы, названия и номера', 105, 21, 12)}${setka((q, x, y) => {
  const k = kraski(q, cvetno);
  return pole(x, y, KW, KH, k) + text(q.n, x + 4.500, y + 5.500, 4, '', cvetom('#777')) + text(q.b + q.m, f1(x + KW / 2), y + 21, rovno(18, KW - 6), 'b', cvetom(k[0])) + text(q.imya, f1(x + KW / 2), y + 29, vmesti(q.imya, 6, KW - 3), 'b') + text(q.zvuki, f1(x + KW / 2), y + 36.500, vmesti(q.zvuki, 4.200, KW - 3), '', cvetom('#666'));
})}${legenda(cvetno)}`);
/** Только буквы, без картинок и цвета: самая экономная распечатка. */
export const prostoy = () => sheet(P, `${text('Алфавит', 105, 22, 12)}${setka((q, x, y) => text(q.b + q.m, f1(x + KW / 2), y + 26, rovno(21, KW - 3)) + text(q.n, f1(x + KW / 2), y + 35, 4.500, 's'))}`);
/** Лента на стену: три листа по две полосы, на полосе шесть клеток. */
export function lenta(cvetno) {
  const [w, h] = [45, 92];
  const list = ['nachalo', ...ALFAVIT, 'itog', 'konec'];
  const kletka = (q, x, y) => {
    const c = x + w / 2;
    if (q === 'nachalo') return pole(x, y, w, h, ['', cvetno ? '#fff6d6' : '#fff', cvetno ? '#e3c565' : '#777'], 0) + text('Алфавит', c, y + 40, 9.500) + text('от А до Я', c, y + 51, 6, '') + zvezda(c, y + 70, 8, cvetno ? '#ffd34d' : '#fff', cvetno ? '#c99700' : '#777') + zvezda(c, y + 18, 5, cvetno ? '#ffd34d' : '#fff', cvetno ? '#c99700' : '#777');
    if (q === 'itog') return pole(x, y, w, h, ['', '#fff', cvetno ? '#d5d9e0' : '#777'], 0) + text('33 буквы', c, y + 22, 8) + [['g', '10 гласных'], ['s', '21 согласная'], ['z', '2 знака']].map(([v, t], i) => text(t, c, y + 40 + i * 14, 6, 'b', cvetom(cvetno ? VID[v][0] : '#222'))).join('');
    if (q === 'konec') return pole(x, y, w, h, ['', cvetno ? '#fff6d6' : '#fff', cvetno ? '#e3c565' : '#777'], 0) + zvezda(c, y + 36, 14, cvetno ? '#ffd34d' : '#fff', cvetno ? '#c99700' : '#777') + text('Молодец!', c, y + 68, 8);
    const k = kraski(q, cvetno); const s = q.slova[0];
    return pole(x, y, w, h, k, 0) + text(q.b + q.m, c, y + 29, rovno(27, w - 5), 'b', cvetom(k[0])) + ris(s, x + 5, y + 37, w - 10, 38, cvetno, 0.45) + slovoS(s, q, c, y + 85.500, vmesti(s, 7, w - 5), k[0]);
  };
  return [0, 1, 2].map((n) => sheet(L, list.slice(n * 12, n * 12 + 12).map((q, i) => kletka(q, 13.5 + (i % 6) * w, 9 + Math.floor(i / 6) * (h + 6))).join('')));
}
/** Школьная «лента букв»: гласные парами, согласные звонкие над глухими. */
export function lentaBukv(cvetno) {
  const w = 22; const c = (v) => (cvetno ? VID[v] : BELO);
  const kub = (b, x, y, k) => pole(x, y, w, 25, k, 2.5) + text(b, x + w / 2, y + 18.5, 19, 'b', cvetom(k[0]));
  const ryad = (s, x, y, k) => [...s].map((b, i) => kub(b, x + i * (w + 1.5), y, k)).join('');
  const X = 25; const m = ['#1c7a4a', '#e8f6ee', '#9fd3b6'];
  return sheet(L, `${text('Лента букв: гласные и согласные', 148.500, 21, 10)}${text('Гласные', X, 34, 6.5, 'b l', cvetom(c('g')[0]))}${ryad('АОУЫЭ', X, 38, c('g'))}${ryad('ЯЁЮИЕ', X, 66, c('g'))}${text('согласный перед ними твёрдый', X + 122, 53, 4.6, 'l', cvetom('#555'))}${text('согласный перед ними мягкий', X + 122, 81, 4.6, 'l', cvetom('#555'))}${text('Согласные', X, 103, 6.5, 'b l', cvetom(c('s')[0]))}${ryad('ЛМНРЙ', X, 107, c('s'))}${ryad('БВГДЖЗ', X + 5 * 23.500 + 6, 107, c('s'))}${ryad('ПФКТШС', X + 5 * 23.500 + 6, 135, c('s'))}${ryad('ХЦЧЩ', X, 135, c('s'))}${text('звонкие без пары', X + 40, 103, 4.4, 'l', cvetom('#555'))}${text('парные: звонкие сверху, глухие под ними', X + 123.500, 103, 4.4, 'l', cvetom('#555'))}${text('глухие без пары', X, 166, 4.4, 'l', cvetom('#555'))}${ryad('ЬЪ', X, 171, c('z'))}${text('знаки, звука у них нет', X + 50, 186, 4.6, 'l', cvetom('#555'))}${text('Всегда твёрдые: Ж, Ш, Ц', X + 123.500, 180, 5.2, 'b l', cvetom(cvetno ? VID.s[0] : '#222'))}${text('Всегда мягкие: Й, Ч, Щ', X + 123.500, 189, 5.2, 'b l', cvetom(cvetno ? m[0] : '#222'))}`);
}

/* ---------- Карточки ---------- */
export function kartochki(cvetno) {
  const [w, h] = [93, 88];
  const mesta = [0, 1, 2].flatMap((r) => [0, 1].map((k) => [10 + k * (w + 4), 11 + r * (h + 3)]));
  const itogi = [['g', 'Гласные', '10 букв, их можно петь'], ['s', 'Согласные', '21 буква'], ['z', 'Знаки', '2 буквы без звука']];
  const kart = (q, x, y) => { const k = kraski(q, cvetno); const s = q.slova[0]; return pole(x, y, w, h, [0, '#fff', cvetno ? k[2] : '#777'], 4, 0.7) + pole(x + 3, y + 3, w - 6, 60, [0, cvetno ? k[1] : '#fff', cvetno ? k[1] : '#fff'], 3, 0.1) + text(q.b, x + 23, y + 34, 34, 'b', cvetom(k[0])) + text(q.m, x + 23, y + 57, 23, 'b', cvetom(k[0])) + ris(s, x + 41, y + 7, 46, 52, cvetno, 0.5) + slovoS(s, q, x + w / 2, y + 75, vmesti(s, 11, w - 10), k[0]) + text(`${q.n}-я буква, называется «${q.imya}»`, x + w / 2, y + 83, 4.4, '', cvetom('#666')); };
  const itog = ([v, t, podp], x, y) => { const k = cvetno ? VID[v] : BELO; const b = ALFAVIT.filter((q) => q.vid === v).map((q) => q.b); const n = v === 's' ? 7 : 5; return pole(x, y, w, h, [0, k[1], cvetno ? k[2] : '#777'], 4, 0.7) + text(t, x + w / 2, y + 16, 11, 'b', cvetom(k[0])) + text(podp, x + w / 2, y + 25, 5, '', cvetom('#555')) + b.map((c, i) => text(c, f1(x + w / 2 + ((i % n) - (Math.min(n, b.length) - 1) / 2) * 12), y + 43 + Math.floor(i / n) * 15, 13, 'b', cvetom(k[0]))).join('') + (v === 'z' ? ['Ъ разделяет: подъезд', 'Ь смягчает: конь', 'Ь разделяет: пьёт'].map((s, i) => text(s, x + w / 2, y + 57 + i * 9, 5.6, '')).join('') : ''); };
  const vse = [...ALFAVIT.map((q) => [kart, q]), ...itogi.map((q) => [itog, q])];
  return Array.from({ length: 6 }, (_, n) => sheet(P, vse.slice(n * 6, n * 6 + 6).map(([f, q], i) => f(q, ...mesta[i])).join('')));
}
/** Пары для игры: на одном листе большие буквы, на другом маленькие. */
export const pary = () => ['b', 'm'].map((v) => sheet(P, `${text(v === 'b' ? 'Большие буквы' : 'Маленькие буквы', 105, 15, 6)}${Array.from({ length: 35 }, (_, i) => { const [x, y] = [12.5 + (i % 5) * 37, 19 + Math.floor(i / 5) * 37.5]; const q = ALFAVIT[i]; return `<rect x="${x}" y="${y}" width="37" height="37.500" class="cut"/>${q ? text(q[v], x + 18.5, y + 27, 26, 'b', cvetom(VID[q.vid][0])) : zvezda(x + 18.5, y + 19, 10)}`; }).join('')}`));
/** Домино: справа большая буква, слева маленькая предыдущая; цепочка замыкается в кольцо. */
export const domino = () => sheet(P, `${text('Алфавитное домино', 105, 14, 6.5)}${ALFAVIT.map((q, i) => { const sled = ALFAVIT[(i + 1) % 33]; const [x, y] = [12 + (i % 3) * 62, 18 + Math.floor(i / 3) * 24]; return `<rect x="${x}" y="${y}" width="62" height="24" class="cut"/><rect x="${x + 2}" y="${y + 2}" width="58" height="20" rx="3" fill="#fff" stroke="#222" stroke-width=".5"/><path d="M${x + 31} ${y + 4}V${y + 20}" stroke="#222" stroke-width=".5"/>${text(q.m, x + 16.5, y + 16.5, 15, 'b', cvetom(VID[q.vid][0]))}${text(sled.b, x + 45.5, y + 17.5, 16, 'b', cvetom(VID[sled.vid][0]))}`; }).join('')}`);
export function zakladki() {
  const cveta = [['#e5007d', '#fde7f2'], ['#2462bd', '#eaf1fc'], ['#1c8a50', '#e8f6ee'], ['#d9730d', '#fdf0e2']];
  return sheet(P, cveta.map(([c, fon], k) => { const x = 11 + k * 47; return `<rect x="${x}" y="12" width="47" height="270" class="cut"/><rect x="${x + 1.5}" y="13.500" width="44" height="267" rx="4" fill="#fff" stroke="${c}" stroke-width=".8"/><rect x="${x + 1.5}" y="13.500" width="44" height="17" rx="4" fill="${fon}"/>${text('Алфавит', x + 23.5, 25, 7.500, 'b', cvetom(c))}${ALFAVIT.map((q, i) => { const [kx, ky] = [x + 4 + (i < 17 ? 0 : 20.500), 43.500 + (i % 17) * 14]; return text(q.n, kx + 2, ky, 3.6, 's') + text(q.b + q.m, kx + 11.5, ky, 8.3, 'b', cvetom(VID[q.vid][0])); }).join('')}`; }).join(''));
}
export const naPartu = () => sheet(L, Array.from({ length: 5 }, (_, k) => { const y = 10 + k * 37.500; return `<rect x="10" y="${y}" width="277" height="37.500" class="cut"/>${ALFAVIT.map((q, i) => { const [r, n] = [i < 17 ? 0 : 1, i < 17 ? i : i - 17]; const [x, yy] = [f1(14 + n * 16.300 + r * 8), y + 13 + r * 17.500]; return text(q.b + q.m, f1(x + 4.6), yy, 8.6, 'b', cvetom(VID[q.vid][0])) + text(q.n, f1(x + 4.6), yy + 4.2, 3, 's'); }).join('')}`; }).join(''), false);

/* ---------- Задания ---------- */
export const kvadrat = (x, y, w, h = w) => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="2" fill="#fff" stroke="#8b96b8" stroke-width=".5" stroke-dasharray="1.800 1.500"/>`;
export const otvetom = (t, x, y, size) => text(t, x, y, size, 'b', cvetom('#d81e45'));
export function propuski() {
  const list = (zag, podp, v, net, zerno) => {
    const r = sluchay(zerno); const pusto = new Set();
    // соседние пропуски разрешены только на третьем листе: там букв остаётся меньше половины
    while (pusto.size < net) { const i = 1 + Math.floor(r() * 32); if (net > 15 || (!pusto.has(i - 1) && !pusto.has(i + 1))) pusto.add(i); }
    return sheet(P, `${zagolovok(zag, podp)}${ALFAVIT.map((q, i) => { const [x, y] = [12 + (i % 6) * 31.500, 40 + Math.floor(i / 6) * 40]; return pusto.has(i) ? kvadrat(x, y, 28, 34) : `<rect x="${x}" y="${y}" width="28" height="34" rx="2" fill="#f1f4fc"/>${text(q[v], x + 14, y + 25, 24)}`; }).join('')}`);
  };
  return [list('Каких букв не хватает?', 'Впиши пропущенные большие буквы', 'b', 9, 41), list('Каких букв не хватает?', 'Впиши пропущенные маленькие буквы', 'm', 13, 77), list('Собери алфавит', 'Букв осталось мало: впиши остальные', 'b', 20, 5)];
}
const TROYKI = ['Г', 'Ё', 'К', 'Н', 'С', 'Ф', 'Ч', 'Щ', 'Ы'];
const DVOYKI = ['Д', 'З', 'Й', 'М', 'П', 'Т', 'Х', 'Ъ', 'Э'];
export function sosedi(otvet = false) {
  const kubik = (b, x, y, skryto) => (skryto ? kvadrat(x, y, 16, 20) + (otvet ? otvetom(b, x + 8, y + 15, 14) : '') : `<rect x="${x}" y="${y}" width="16" height="20" rx="2" fill="#eaf1fc"/>${text(b, x + 8, y + 15, 14)}`);
  const troyka = (b, i, y0, kto) => { const [x, y] = [14 + (i % 3) * 64, y0 + Math.floor(i / 3) * 27]; const n = nomer(b); return [-1, 0, 1].map((d) => kubik(ALFAVIT[n - 1 + d].b, x + (d + 1) * 18, y, kto(d))).join(''); };
  return sheet(P, `${zagolovok(otvet ? 'Кто сосед? Ответы' : 'Кто сосед?')}${text('Впиши букву, которая стоит до, и букву, которая стоит после', 105, 38, 5.4)}${TROYKI.map((b, i) => troyka(b, i, 44, (d) => d !== 0)).join('')}${text('А кто живёт между ними?', 105, 138, 5.4)}${DVOYKI.map((b, i) => troyka(b, i, 144, (d) => d === 0)).join('')}${text('Обгони алфавит: впиши буквы наоборот, от последней к первой', 105, 240, 5.4)}${['Я', '', '', 'Ы', '', '', 'Ш', '', ''].map((b, i) => kubik(ALFAVIT[32 - i].b, 16 + i * 20, 246, !b)).join('')}`);
}
export const SLOVA_PO_BUKVE = [
  ['по первой букве', 'Смотри на первую букву слова', ['зонт арбуз рыба дом мяч кот юла флаг', 'шапка белка осень вода лиса сова ёлка тигр']],
  ['по второй букве', 'Первая буква одинаковая, смотри на вторую', ['кукла карта клюква кошка крот кит книга кефир', 'сумка сова снег салат слон сирень север стол']],
  ['по третьей букве', 'Две буквы одинаковые, смотри на третью', ['мальчик март машина мама масло матрос магазин маяк', 'пояс повар погода поезд полка помидор почта порог']],
].map(([a, b, c]) => [a, b, c.map((s) => s.split(' '))]);
export function rasstav([, podskazka, nabory], otvet = false) {
  return sheet(P, `${zagolovok(`Расставь слова по алфавиту${otvet ? ': ответы' : ''}`, podskazka, 210, 9.5)}${nabory.map((slova, n) => { const y0 = 42 + n * 121; const gotovo = poAlfavitu(slova); return `<rect x="14" y="${y0}" width="70" height="111" rx="5" fill="#fff6d6"/>${slova.map((s, i) => text(s, 49, y0 + 13 + i * 12.7, 8, '')).join('')}${slova.map((_, i) => text(`${i + 1}.`, 94, y0 + 13 + i * 12.7, 6.5, 'b l') + rule(103, 196, y0 + 14.5 + i * 12.7) + (otvet ? text(gotovo[i], 106, y0 + 13 + i * 12.7, 8, 'l', cvetom('#d81e45')) : '')).join('')}`; }).join('')}`);
}
/** Поезда: в каждом шесть соседних букв, две рядом поменялись местами. */
export const POEZDA = [['А', 3], ['Ж', 2], ['Л', 4], ['Т', 1], ['Ъ', 3]];
export function poezd(otvet = false) {
  const kolesa = (x, y) => `<circle cx="${x + 5.5}" cy="${y + 23}" r="3" fill="#fff" stroke="#222" stroke-width=".7"/><circle cx="${x + 17.500}" cy="${y + 23}" r="3" fill="#fff" stroke="#222" stroke-width=".7"/>`;
  const parovoz = (x, y, c) => `<path d="M${x} ${y + 20}V${y + 1}H${x + 11}V${y + 8}H${x + 22}Q${x + 26} ${y + 8} ${x + 26} ${y + 14}V${y + 20}Z" fill="${c}" stroke="#222" stroke-width=".7" stroke-linejoin="round"/><path d="M${x + 17} ${y + 8}V${y + 2}H${x + 22}V${y + 8}" fill="${c}" stroke="#222" stroke-width=".7"/><rect x="${x + 2.5}" y="${y + 4}" width="6" height="6" fill="#fff" stroke="#222" stroke-width=".6"/><circle cx="${x + 19}" cy="${y - 2}" r="2.200" fill="#fff" stroke="#999" stroke-width=".5"/><circle cx="${x + 15}" cy="${y - 5}" r="3" fill="#fff" stroke="#999" stroke-width=".5"/>${kolesa(x + 1.5, y)}`;
  return sheet(P, `${zagolovok(otvet ? 'Почини поезд: ответы' : 'Почини поезд', 'В каждом поезде два вагона поменялись местами. Обведи их и впиши буквы по порядку')}${POEZDA.map(([b, k], n) => {
    const y = 48 + n * 47; const verno = ALFAVIT.slice(nomer(b) - 1, nomer(b) + 5).map((q) => q.b); const put = [...verno]; [put[k], put[k + 1]] = [put[k + 1], put[k]];
    const c = ['#f6c9d3', '#c9dcf7', '#cdebd8', '#ffe39a', '#e2d3f5'][n];
    return `<path d="M12 ${y + 26.500}H198" stroke="#999" stroke-width=".7"/>${put.map((s, i) => { const x = 12 + i * 26.300; return `<path d="M${x + 23} ${y + 17}h3.300" stroke="#222" stroke-width="1"/><rect x="${x}" y="${y}" width="23" height="20" rx="2" fill="${otvet && (i === k || i === k + 1) ? '#ffd200' : '#fff'}" stroke="#222" stroke-width=".7"/>${text(s, x + 11.5, y + 15.500, 15)}${kolesa(x, y)}`; }).join('')}${parovoz(170, y, c)}${verno.map((s, i) => rule(14 + i * 26.300, 33 + i * 26.300, y + 38) + (otvet ? otvetom(s, 23.5 + i * 26.300, y + 37, 8) : '')).join('')}`;
  }).join('')}`);
}
/** Лифт: А на первом этаже, Я на тридцать третьем. */
export const LIFT = [['Д', 3], ['М', 2], ['Х', -2], ['К', -4], ['С', 5], ['Э', -3], ['Б', 6], ['Ю', -5]];
export const DETEKTIV = [['Стоит сразу после Л', 'М'], ['Стоит сразу перед Н', 'М'], ['Живёт между Ч и Щ', 'Ш'], ['Вторая буква с конца', 'Ю'], ['Седьмая по счёту, с двумя точками', 'Ё'], ['Стоит между двумя знаками', 'Ы']];
export function lift(otvet = false) {
  const h = 7.500;
  const etazhi = ALFAVIT.map((q, i) => { const y = f1(283 - (i + 1) * h); return `<rect x="14" y="${y}" width="40" height="${h}" fill="${i % 2 ? '#fff' : '#eaf1fc'}" stroke="#7f8fae" stroke-width=".35"/>${text(q.n, 20, f1(y + 5.200), 4, 's')}${text(q.b, 33, f1(y + 6), 6.600)}<rect x="44" y="${f1(y + 1.5)}" width="6" height="4.500" fill="#ffe39a" stroke="#7f8fae" stroke-width=".3"/>`; }).join('');
  const slovom = (n) => `${Math.abs(n)} ${[2, 3, 4].includes(Math.abs(n)) ? 'этажа' : 'этажей'}`;
  return sheet(P, `${text(otvet ? 'Алфавитный лифт: ответы' : 'Алфавитный лифт', 128, 24, otvet ? 9 : 11)}${abzac('В этом доме 33 этажа, на каждом живёт буква. Вверх значит дальше по алфавиту.', 66, 34, 5, 46)}<path d="M12 35.500L34 20L56 35.500Z" fill="#f6c9d3" stroke="#7f8fae" stroke-width=".5"/>${etazhi}${LIFT.map(([b, n], i) => { const y = 58 + i * 13.500; return text(`${b}: ${n > 0 ? 'поднимись' : 'спустись'} на ${slovom(n)}`, 66, y, 6, 'l') + kvadrat(176, y - 8, 14, 11) + (otvet ? otvetom(ALFAVIT[nomer(b) - 1 + n].b, 183, y + 0.5, 9) : ''); }).join('')}${text('Буквенный детектив', 128, 180, 9)}${text('Угадай, о какой букве речь', 128, 188, 5, 's')}${DETEKTIV.map(([t, b], i) => { const y = 203 + i * 13; return text(t, 66, y, 5.6, 'l') + kvadrat(176, y - 8, 14, 11) + (otvet ? otvetom(b, 183, y + 0.5, 9) : ''); }).join('')}`);
}
export const SHIFR = ['кот', 'рыба', 'мяч', 'слон', 'торт', 'лиса', 'гриб', 'дом'];
export function shifr(otvet = false) {
  const vraznoy = [4, 6, 0, 3, 7, 1, 5, 2]; const y = (i) => 95 + i * 23.5;
  const klyuch = ALFAVIT.map((q, i) => { const [x, yy] = [13.5 + (i % 11) * 16.700, 37 + Math.floor(i / 11) * 15]; return `<rect x="${f1(x)}" y="${yy}" width="16" height="14" rx="1.500" fill="#eaf1fc"/>${text(q.b, f1(x + 8), yy + 7.500, 7)}${text(q.n, f1(x + 8), yy + 12.500, 4)}`; }).join('');
  return sheet(P, `${zagolovok(otvet ? 'Слово по номерам: ответы' : 'Слово по номерам', 'Замени числа буквами, впиши слово и соедини с картинкой')}${klyuch}${SHIFR.map((s, i) => text(vNomera(s), 14, y(i) + 2, 8, 'b l') + rule(64, 118, y(i) + 3.5) + (otvet ? otvetom(s, 91, y(i) + 2, 9) : '') + `<circle cx="126" cy="${y(i)}" r="1.200" fill="#222"/>`).join('')}${vraznoy.map((k, i) => `<circle cx="160" cy="${y(i)}" r="1.200" fill="#222"/>${ris(SHIFR[k], 168, y(i) - 10, 24, 20)}`).join('')}${otvet ? SHIFR.map((_, k) => `<path d="M126 ${y(k)}L160 ${y(vraznoy.indexOf(k))}" stroke="#d81e45" stroke-width="1"/>`).join('') : ''}`);
}
export const shifrPisma = () => sheet(P, `${zagolovok('Письмо номерами', 'Напиши другу записку: под каждой буквой её номер')}${ALFAVIT.map((q, i) => { const [x, yy] = [13.5 + (i % 11) * 16.700, 37 + Math.floor(i / 11) * 15]; return `<rect x="${f1(x)}" y="${yy}" width="16" height="14" rx="1.500" fill="#eaf1fc"/>${text(q.b, f1(x + 8), yy + 7.500, 7)}${text(q.n, f1(x + 8), yy + 12.500, 4)}`; }).join('')}${Array.from({ length: 7 }, (_, r) => Array.from({ length: 13 }, (_, k) => { const [x, y] = [14 + k * 14, 92 + r * 27]; return `<rect x="${x}" y="${y}" width="14" height="11" fill="#fff" stroke="#8b96b8" stroke-width=".35"/><rect x="${x}" y="${y + 11}" width="14" height="9" fill="#f6f8fd" stroke="#8b96b8" stroke-width=".35"/>`; }).join('')).join('')}`);
export function raskrasVidy() {
  const vrazbros = peremeshat(ALFAVIT, sluchay(19));
  return sheet(P, `${zagolovok('Раскрась буквы', 'Гласные красным, согласные синим, знаки жёлтым')}${vrazbros.map((q, i) => text(q.b, f1(26 + (i % 6) * 31.600), 66 + Math.floor(i / 6) * 37, 34, 'hollow')).join('')}${['Гласных', 'Согласных', 'Знаков'].map((t, i) => text(`${t}:`, 16 + i * 62, 281, 6.5, 'b l') + rule(47 + i * 62 + (i === 1 ? 5 : 0), 68 + i * 62, 282)).join('')}`, false).replace('</svg>', `${text('книжкой.рф', 190, 290.500, 3, 's')}</svg>`);
}
export function soediniPary() {
  return [0, 11, 22].map((s, n) => { const chast = ALFAVIT.slice(s, s + 11); const pravo = peremeshat(chast, sluchay(n + 8)); const y = (i) => 48 + i * 22.5; return sheet(P, `${zagolovok('Соедини большую и маленькую')}${chast.map((q, i) => text(q.b, 42, y(i) + 6, 20, 'b', cvetom(VID[q.vid][0])) + `<circle cx="66" cy="${y(i)}" r="1.400" fill="#222"/>`).join('')}${pravo.map((q, i) => `<circle cx="144" cy="${y(i)}" r="1.400" fill="#222"/>${text(q.m, 168, y(i) + 6, 20, 'b', cvetom(VID[q.vid][0]))}`).join('')}`); });
}
const LAB = labirint(8, 10, 12);
export function labirintBukv(otvet = false) {
  const k = 22.5; const [x0, y0] = [15, 42]; const c = (i) => [f1(x0 + ((i % 8) + 0.5) * k), f1(y0 + (Math.floor(i / 8) + 0.5) * k)];
  return sheet(P, `${zagolovok(otvet ? 'Пройди от А до Я: ответ' : 'Пройди от А до Я', 'Шагай на соседнюю клетку, буквы идут по алфавиту. По диагонали нельзя')}${otvet ? `<path d="M${LAB.put.map((i) => c(i).join(' ')).join('L')}" fill="none" stroke="#ffd200" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${LAB.pole.map((b, i) => { const [x, y] = c(i); const kray = !otvet && (i === LAB.put[0] || i === LAB.put.at(-1)); return `<rect x="${f1(x - k / 2)}" y="${f1(y - k / 2)}" width="${k}" height="${k}" fill="${kray ? '#ffd200' : 'none'}" stroke="#8b96b8" stroke-width=".5"/>${text(b, x, y + 5, 14)}`; }).join('')}`);
}
/** Ходилка змейкой: 33 клетки, старт и финиш. */
export function hodilka() {
  const [w, h] = [31, 34]; const mesto = (i) => { const r = Math.floor(i / 6); const k = i % 6; return [12 + (r % 2 ? 5 - k : k) * w, 32 + r * (h + 3)]; };
  const kletki = ALFAVIT.map((q, i) => { const [x, y] = mesto(i + 1); const fon = q.vid === 'g' ? '#ffe39a' : q.vid === 'z' ? '#dfe3e9' : '#eaf1fc'; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fon}" stroke="#fff" stroke-width="1.200"/>${text(q.b + q.m, x + w / 2, y + 21, vmesti(q.b + q.m, 16, w - 5), 'b', cvetom(VID[q.vid][0]))}${text(q.vid === 'g' ? 'ещё ход' : q.vid === 'z' ? 'пропусти ход' : '', x + w / 2, y + 29.500, 3.600, '')}`; }).join('');
  const [fx, fy] = mesto(35); const [px, py] = mesto(34);
  const perehod = [0, 1, 2, 3, 4].map((r) => { const [x, y] = mesto(r * 6 + 5); return `<path d="M${x + w / 2 - 5} ${y + h - 0.5}h10l-5 5Z" fill="#e5007d"/>`; }).join('');
  return sheet(P, `${text('Ходилка «От А до Я»', 105, 22, 10)}${kletki}<rect x="12" y="32" width="${w}" height="${h}" fill="#1c8a50"/>${text('Старт', 12 + w / 2, 52, 9, 'b', cvetom('#fff'))}<rect x="${Math.min(fx, px)}" y="${fy}" width="${2 * w}" height="${h}" fill="#e5007d"/>${text('Финиш', Math.min(fx, px) + w, fy + 21, 11, 'b', cvetom('#fff'))}${perehod}${abzac('Нужны кубик и фишки. Бросайте по очереди и ходите. Попал на букву: назови слово на неё, иначе шаг назад. Жёлтая клетка с гласной даёт ещё один ход, на Ъ и Ь ход пропускают. К буквам Ъ, Ы, Ь подойдёт слово, где они внутри.', 14, 262, 4.700, 82)}`);
}

/* ---------- «Найди всё на букву» ---------- */
const scena = (f) => readFileSync(new URL(`../risunki/raskraski/azbuka-${f}.svg`, import.meta.url), 'utf8').replace(/<svg[^>]*>|<\/svg>/g, '');
export const zagolovokSceny = (q) => (naBukvu(q) ? `Найди всё на букву «${q.b}»` : `Найди слова с буквой «${q.m}» внутри`);
export function listSceny(q) {
  const { fayl, slova, stih } = SCENY[q.b];
  const h = 226; const w = f1((h * 2496) / 3420); const x = f1((210 - w) / 2); const n = Math.ceil(slova.length / 2);
  const kol = f1(186 / n);
  return sheet(P, `${text(zagolovokSceny(q), 105, 18, 8.5)}${stih.map((s, i) => text(s, 105, 25.5 + i * 6.3, 5, '')).join('')}<svg x="${x}" y="36" width="${w}" height="${h}" viewBox="0 0 2496 3420">${scena(fayl)}</svg>${slova.map((s, i) => { const [k, r] = [i % n, Math.floor(i / n)]; const xx = f1(12 + k * kol); const yy = 272 + r * 9; return `<rect x="${xx}" y="${yy - 4}" width="4.600" height="4.600" rx=".8" fill="#fff" stroke="#222" stroke-width=".5"/>${text(s, f1(xx + 6.300), yy, vmesti(s, 5, kol - 8), 'l')}`; }).join('')}`);
}
export const faylSceny = (q) => `scena-${LATINICA[q.b]}`;

/* ---------- Всё вместе ---------- */
const [bukva1, bukva2, bukva3] = SLOVA_PO_BUKVE;
/** id, название листа, подпись карточки, раздел, листы; raskraska — второй вариант рядом, slovo — его подпись. */
export const LISTY = [
  { id: 'alfavit-s-kartinkami', n: 'Русский алфавит с картинками', t: 'С картинками', r: 'plakat', alt: '33 буквы с рисунками, гласные красные, согласные синие', listy: () => [plakatKartinki(true)], raskraska: () => [plakatKartinki(false)], slovo: 'Раскраска' },
  { id: 'alfavit-s-nazvaniyami', n: 'Алфавит с названиями и номерами букв', t: 'С названиями и номерами', r: 'plakat', alt: 'у каждой буквы номер, название и звуки', listy: () => [plakatNazvaniya(true)], raskraska: () => [plakatNazvaniya(false)], slovo: 'Чёрно-белый' },
  { id: 'alfavit-prostoy', n: 'Алфавит, только буквы', t: 'Только буквы', r: 'plakat', alt: 'большие и маленькие буквы по порядку, чёрным', listy: () => [prostoy()] },
  { id: 'lenta-na-stenu', n: 'Лента с алфавитом на стену', t: 'Лента на стену, 3 листа', r: 'plakat', alt: 'полосы с буквами и рисунками для склейки', listy: () => lenta(true), raskraska: () => lenta(false), slovo: 'Раскраска' },
  { id: 'lenta-bukv', n: 'Лента букв для первого класса', t: 'Лента букв: звонкие, глухие', r: 'plakat', alt: 'гласные парами, звонкие согласные над глухими', listy: () => [lentaBukv(true)], raskraska: () => [lentaBukv(false)], slovo: 'Чёрно-белая' },
  { id: 'kartochki-s-bukvami', n: 'Карточки с буквами', t: '33 карточки, по 6 на листе', r: 'kartochki', alt: 'большая и маленькая буква, рисунок и слово', listy: () => kartochki(true), raskraska: () => kartochki(false), slovo: 'Раскраска' },
  { id: 'bolshie-i-malenkie', n: 'Большие и маленькие буквы для игры', t: 'Найди пару: Аа', r: 'kartochki', alt: 'на одном листе большие буквы, на другом маленькие', listy: pary },
  { id: 'domino-alfavit', n: 'Алфавитное домино', t: 'Домино из 33 косточек', r: 'kartochki', alt: 'маленькая буква и следующая большая', listy: () => [domino()] },
  { id: 'zakladka-alfavit', n: 'Закладки с алфавитом', t: 'Четыре закладки', r: 'kartochki', alt: 'буквы по порядку с номерами', listy: () => [zakladki()] },
  { id: 'polosa-na-partu', n: 'Полоски с алфавитом на парту', t: 'Полоска на парту, 5 штук', r: 'kartochki', alt: 'весь алфавит в две строки', listy: () => [naPartu()] },
  { id: 'propushchennye-bukvy', n: 'Каких букв не хватает', t: 'Каких букв не хватает?', r: 'zadaniya', alt: 'алфавит с пустыми клетками, три листа', listy: propuski },
  { id: 'sosedi', n: 'Кто сосед в алфавите', t: 'Кто сосед?', r: 'zadaniya', alt: 'вписать буквы до, после и между', listy: () => [sosedi(), sosedi(true)] },
  { id: 'soedini-bolshuyu-i-malenkuyu', n: 'Соедини большую и маленькую букву', t: 'Соедини Аа, Бб, Вв', r: 'zadaniya', alt: 'слева большие буквы, справа маленькие вразброс', listy: soediniPary },
  { id: 'labirint-ot-a-do-ya', n: 'Лабиринт от А до Я', t: 'Лабиринт от А до Я', r: 'zadaniya', alt: 'сетка букв, дорога идёт по алфавиту', listy: () => [labirintBukv(), labirintBukv(true)] },
  { id: 'raskras-glasnye', n: 'Раскрась гласные и согласные', t: 'Раскрась гласные и согласные', r: 'zadaniya', alt: 'контурные буквы вразброс', listy: () => [raskrasVidy()] },
  { id: 'pochini-poezd', n: 'Почини поезд', t: 'Почини поезд', r: 'zadaniya', alt: 'пять поездов с буквами на вагонах', listy: () => [poezd(), poezd(true)] },
  { id: 'po-pervoy-bukve', n: 'Расставь слова по алфавиту, первая буква', t: 'По первой букве', r: 'shkola', alt: 'два столбика слов и строки для записи', listy: () => [rasstav(bukva1), rasstav(bukva1, true)] },
  { id: 'po-vtoroy-bukve', n: 'Расставь слова по алфавиту, вторая буква', t: 'По второй букве', r: 'shkola', alt: 'слова на К и на С, строки для записи', listy: () => [rasstav(bukva2), rasstav(bukva2, true)] },
  { id: 'po-tretey-bukve', n: 'Расставь слова по алфавиту, третья буква', t: 'По третьей букве', r: 'shkola', alt: 'слова на МА и на ПО, строки для записи', listy: () => [rasstav(bukva3), rasstav(bukva3, true)] },
  { id: 'alfavitnyy-lift', n: 'Алфавитный лифт и буквенный детектив', t: 'Лифт и детектив', r: 'shkola', alt: 'дом в 33 этажа, на каждом буква', listy: () => [lift(), lift(true)] },
  { id: 'slovo-po-nomeram', n: 'Слово по номерам букв', t: 'Слово по номерам', r: 'shkola', alt: 'числа вместо букв и картинки', listy: () => [shifr(), shifr(true), shifrPisma()] },
  { id: 'hodilka-ot-a-do-ya', n: 'Ходилка от А до Я', t: 'Ходилка от А до Я', r: 'shkola', alt: 'поле из 33 клеток, старт и финиш', listy: () => [hodilka()] },
  ...ALFAVIT.map((q) => ({ id: faylSceny(q), n: zagolovokSceny(q), t: `${q.b}: ${SCENY[q.b].slova.slice(0, 3).join(', ')}`, r: 'sceny', alt: SCENY[q.b].slova.slice(0, 5).join(', '), listy: () => [listSceny(q)] })),
];

/* ---------- Картинки страницы ---------- */
const vnutri = (s) => s.replace(/<svg[^>]*>/, '').replace(/<\/svg>$/, '');
export const naStole = (s, x, y, h, ug, [w0, h0] = [210, 297]) => { const k = h / h0; return listok(x, y, w0 * k, h, ug, `<g transform="translate(${f1((-w0 * k) / 2)} ${f1(-h / 2)}) scale(${f1(k * 1000) / 1000})">${vnutri(s)}</g>`); };
export const svgGlavnaya = () => stol(`${naStole(listSceny(ALFAVIT[0]), 432, 176, 268, 5)}${naStole(kartochki(true)[2], 318, 206, 236, -5)}${naStole(plakatKartinki(true), 146, 178, 322, -3)}${karandash(236, 334, -6, '#e2574c', 88)}${karandash(392, 330, 7, '#3b7dc4', 74)}`);
export function svgKarty() {
  const kubik = (q, x, y, ug, s) => `<g transform="translate(${x} ${y}) rotate(${ug})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="5" fill="${VID[q.vid][1]}" stroke="${VID[q.vid][0]}" stroke-width="1.600"/><text x="0" y="${f1(s * 0.29)}" font-size="${f1(s * 0.82)}" font-weight="700" style="fill:${VID[q.vid][0]}">${q.b}</text></g>`;
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffe39a"/>${kubik(ALFAVIT[0], 34, 40, -8, 42)}${kubik(ALFAVIT[1], 84, 34, 7, 40)}${kubik(ALFAVIT[2], 60, 84, -3, 44)}${ris('арбуз', 4, 76, 30, 34, true, 0.6)}${ris('белка', 87, 68, 29, 40, true, 0.6)}</svg>`;
}
/** Все слова, которым нужна картинка на экране. */
export const KARTINKI = R;
