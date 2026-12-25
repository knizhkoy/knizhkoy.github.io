// Листы страницы «Английский алфавит»: плакаты, лента, карточки, задания с ответами и 26 картинок «Find all the A words». Помощники общие с русским алфавитом.
import { readFileSync } from 'node:fs';
import { labirint, peremeshat, sluchay } from '../../site/js/engine/alfavit.js';
import { ABC } from '../../site/js/engine/angliyskiy.js';
import { narisovat, vSvg } from '../../site/js/engine/rebus.js';
import { R, RVSE_EN } from './angliyskiy-ris.mjs';
import { SCENY } from './angliyskiy-sceny.mjs';
import { abzac, cvetom, f1, kvadrat, naStole, otvetom, pole, vmesti, zagolovok, zvezda } from './alfavit-listy.mjs';
import { L, P, rule, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';

/** Гласные красные, согласные синие: [буква, подложка, рамка]. */
const VID = { g: ['#d81e45', '#fdecef', '#f0a9b7'], s: ['#2462bd', '#eaf1fc', '#a9c3ea'] };
const BELO = ['#222', '#fff', '#777'];
const kraski = (q, cvetno) => (cvetno ? VID[q.vid] : BELO);
const cv = (q) => cvetom(VID[q.vid][0]);
const rovno = (size, w) => Math.min(...ABC.map((q) => vmesti(q.b + q.m, size, w)));
const ris = (ru, x, y, w, h, cvetno = true, lw = 0.35) => vSvg(narisovat([{ k: ru, a: 0, b: 0 }], RVSE_EN, [x, y, w, h], { bolshe: Math.max(w, h), cvetno, lw }));
const nomer = (b) => ABC.findIndex((q) => q.b === b);

/* ---------- Плакаты ---------- */
const [KW, KH] = [36.6, 41];
const setka = (kletka) => ABC.map((q, i) => kletka(q, f1(10.5 + (i % 5) * 38.100), f1(28 + Math.floor(i / 5) * 42.200))).join('');
const legenda = (cvetno, stroki) => { const x = 49; return `<g>${text('26 letters', x + 4, 249, 9, 'b l')}${[['g', '5 гласных: A, E, I, O, U'], ['s', '21 согласная. Y бывает и гласной: happy']].map(([v, t], i) => (cvetno ? `<rect x="${x + 4}" y="${255.5 + i * 9}" width="6" height="6" rx="1.500" fill="${VID[v][0]}"/>` : '') + text(t, x + (cvetno ? 14 : 4), 260.5 + i * 9, 5, 'l')).join('')}${stroki ? text(stroki, x + 4, 278, 4.4, 's l') : ''}</g>`; };
export const plakatKartinki = (cvetno) => sheet(P, `${text('English alphabet', 105, 21, 13)}${setka((q, x, y) => { const k = kraski(q, cvetno); const s = q.slova[0]; return pole(x, y, KW, KH, k) + text(q.b + q.m, f1(x + KW / 2), y + 11.500, 12.500, 'b', cvetom(k[0])) + ris(s.ru, x + 6, y + 14, KW - 12, 18.500, cvetno, 0.3) + text(s.en, f1(x + KW / 2), y + 37.800, vmesti(s.en, 5.4, KW - 4), 'b'); })}${legenda(cvetno)}`);
export const plakatNazvaniya = (cvetno) => sheet(P, `${text('Английский алфавит: как читаются буквы', 105, 21, 9.5)}${setka((q, x, y) => { const k = kraski(q, cvetno); return pole(x, y, KW, KH, k) + text(q.n, x + 4.500, y + 5.500, 4, '', cvetom('#777')) + text(q.b + q.m, f1(x + KW / 2), y + 19, rovno(18, KW - 8), 'b', cvetom(k[0])) + text(`[${q.imya}]`, f1(x + KW / 2), y + 28, 6.2, '') + text(q.rus, f1(x + KW / 2), y + 37, 6.6, 'b'); })}${legenda(cvetno, 'Русская подсказка примерная, точнее транскрипция')}`);
export const prostoy = () => sheet(P, `${text('ABC', 105, 22, 13)}${setka((q, x, y) => text(q.b + q.m, f1(x + KW / 2), y + 26, rovno(23, KW - 3)) + text(q.n, f1(x + KW / 2), y + 35, 4.500, 's'))}`);
/** Буквы и звуки: две колонки по 13 строк. */
export function zvuki(cvetno = true) {
  const st = (q, i) => { const [x, y] = [11 + Math.floor(i / 13) * 95.500, 38 + (i % 13) * 18.700]; const k = kraski(q, cvetno); const s = q.slova[0]; return pole(x, y, 92.500, 17.200, k, 2.5, 0.4) + text(q.b + q.m, x + 11.500, y + 12.200, 11.5, 'b', cvetom(k[0])) + text(`[${q.imya}]`, x + 34, y + 7.800, vmesti(`[${q.imya}]`, 5, 23), '') + text(q.rus, x + 34, y + 14, 4.6, 'b') + text(q.zvuki.replace(/\//g, (m, j, t) => ((t.slice(0, j).match(/\//g) ?? []).length % 2 ? ']' : '[')), x + 56, y + 11, vmesti(q.zvuki, 5, 18), 'b') + text(s.en, x + 80, y + 8, vmesti(s.en, 5, 22), 'b') + text(s.ru, x + 80, y + 14, vmesti(s.ru, 4, 22), 's'); };
  return sheet(P, `${text('Буквы и звуки', 105, 21, 11)}${['буква', 'название', 'звуки', 'пример'].map((t, k) => [0, 95.5].map((dx) => text(t, [22.5, 45, 67, 91][k] + dx, 34, 4, 's')).join('')).join('')}${ABC.map(st).join('')}`);
}
export function lenta(cvetno) {
  const [w, h] = [54, 92];
  const zhelt = ['', cvetno ? '#fff6d6' : '#fff', cvetno ? '#e3c565' : '#777'];
  const zv = (x, y, r) => zvezda(x, y, r, cvetno ? '#ffd34d' : '#fff', cvetno ? '#c99700' : '#777');
  const list = ['nachalo', ...ABC, 'itog', 'imya', 'konec'];
  const kletka = (q, x, y) => {
    const c = x + w / 2;
    if (q === 'nachalo') return pole(x, y, w, h, zhelt, 0) + text('English', c, y + 38, 12) + text('alphabet', c, y + 50, 12) + zv(c, y + 72, 9) + zv(c, y + 18, 6);
    if (q === 'itog') return pole(x, y, w, h, ['', '#fff', cvetno ? '#d5d9e0' : '#777'], 0) + text('26 letters', c, y + 26, 9) + text('5 vowels', c, y + 48, 8, 'b', cvetom(cvetno ? VID.g[0] : '#222')) + text('21 consonants', c, y + 66, vmesti('21 consonants', 8, w - 6), 'b', cvetom(cvetno ? VID.s[0] : '#222'));
    if (q === 'imya') return pole(x, y, w, h, ['', '#fff', cvetno ? '#d5d9e0' : '#777'], 0) + text('My name is', c, y + 30, 8) + rule(x + 7, x + w - 7, y + 52) + rule(x + 7, x + w - 7, y + 68);
    if (q === 'konec') return pole(x, y, w, h, zhelt, 0) + zv(c, y + 36, 15) + text('Well done!', c, y + 70, 9);
    const k = kraski(q, cvetno); const s = q.slova[0];
    return pole(x, y, w, h, k, 0) + text(q.b + q.m, c, y + 29, rovno(30, w - 7), 'b', cvetom(k[0])) + ris(s.ru, x + 7, y + 37, w - 14, 38, cvetno, 0.45) + text(s.en, c, y + 86, vmesti(s.en, 9, w - 6), 'b');
  };
  return [0, 1, 2].map((n) => sheet(L, list.slice(n * 10, n * 10 + 10).map((q, i) => kletka(q, 13.5 + (i % 5) * w, 9 + Math.floor(i / 5) * (h + 6))).join('')));
}

/* ---------- Карточки ---------- */
export function kartochki(cvetno) {
  const [w, h] = [93, 88];
  const mesta = [0, 1, 2].flatMap((r) => [0, 1].map((k) => [10 + k * (w + 4), 11 + r * (h + 3)]));
  const ramka = (x, y, k) => pole(x, y, w, h, [0, '#fff', cvetno ? k[2] : '#777'], 4, 0.7);
  const kart = (q, x, y) => { const k = kraski(q, cvetno); const s = q.slova[0]; return ramka(x, y, k) + pole(x + 3, y + 3, w - 6, 56, [0, cvetno ? k[1] : '#fff', cvetno ? k[1] : '#fff'], 3, 0.1) + text(q.b, x + 23, y + 32, 34, 'b', cvetom(k[0])) + text(q.m, x + 23, y + 53, 23, 'b', cvetom(k[0])) + ris(s.ru, x + 41, y + 6, 46, 50, cvetno, 0.5) + text(s.en, x + w / 2, y + 70, vmesti(s.en, 11, w - 10)) + text(`[${s.tr}]   ${s.ru}`, x + w / 2, y + 77, 5, '') + text(`буква [${q.imya}], ${q.rus}`, x + w / 2, y + 84, 4.4, '', cvetom('#666')); };
  const pamyatka = ([t, stroki], x, y) => ramka(x, y, ['', '', '#e3c565']) + pole(x + 3, y + 3, w - 6, 15, [0, cvetno ? '#fff6d6' : '#fff', cvetno ? '#fff6d6' : '#fff'], 3, 0.1) + text(t, x + w / 2, y + 13.500, vmesti(t, 7.5, w - 12)) + stroki.map((s, i) => text(s, x + 7, y + 30 + i * (stroki.length > 5 ? 9.3 : 11), 5.4, 'l')).join('');
  const PAMYATKI = [
    ['Похожи на русские', ['B  не «в», а [b], медведь bear', 'C  не «с», а [k] или [s]', 'H  не «н», а выдох [h]', 'P  не «р», а [p], свинка pig', 'X  не «х», а [ks], лиса fox', 'Y  не «у», а [j], как «й»']],
    ['Не путай названия', ['E  «и»,  I  «ай»', 'A  «эй»,  R  «а-а»', 'G  «джи»,  J  «джей»', 'K  «кей»,  Q  «кью»', 'C  «си»,  S  «эс»', 'Y  «уай»,  U  «ю»']],
    ['Зеркальные b d p q', ['b  палочка вверх, круг справа', 'd  круг слева, палочка вверх', 'p  палочка вниз, круг справа', 'q  круг слева, палочка вниз', 'Слово bed похоже на кровать:', 'b и d стоят по краям, как спинки']],
    ['Гласные', ['A E I O U', 'A  apple [æ] и acorn [eɪ]', 'E  egg [e] и eagle [iː]', 'I  igloo [ɪ] и iron [aɪ]', 'O  orange [ɒ] и ocean [əʊ]', 'U  umbrella [ʌ] и unicorn [juː]']],
  ];
  const vse = [...ABC.map((q) => [kart, q]), ...PAMYATKI.map((q) => [pamyatka, q])];
  return Array.from({ length: 5 }, (_, n) => sheet(P, vse.slice(n * 6, n * 6 + 6).map(([f, q], i) => f(q, ...mesta[i])).join('')));
}
export const pary = () => ['b', 'm'].map((v) => sheet(P, `${text(v === 'b' ? 'Capital letters' : 'Small letters', 105, 15, 6)}${Array.from({ length: 30 }, (_, i) => { const [x, y] = [12.5 + (i % 5) * 37, 20 + Math.floor(i / 5) * 43]; const q = ABC[i]; return `<rect x="${x}" y="${y}" width="37" height="43" class="cut"/>${q ? text(q[v], x + 18.5, y + 30, 28, 'b', cv(q)) : zvezda(x + 18.5, y + 21.5, 10)}`; }).join('')}`));
export const domino = () => sheet(P, `${text('ABC domino', 105, 15, 7)}${ABC.map((q, i) => { const sled = ABC[(i + 1) % 26]; const [x, y] = [12 + (i % 3) * 62, 20 + Math.floor(i / 3) * 28]; return `<rect x="${x}" y="${y}" width="62" height="28" class="cut"/><rect x="${x + 2}" y="${y + 2}" width="58" height="24" rx="3" fill="#fff" stroke="#222" stroke-width=".5"/><path d="M${x + 31} ${y + 5}V${y + 23}" stroke="#222" stroke-width=".5"/>${text(q.m, x + 16.5, y + 18.5, 17, 'b', cv(q))}${text(sled.b, x + 45.5, y + 20, 18, 'b', cv(sled))}`; }).join('')}`);
export function zakladki() {
  const cveta = [['#e5007d', '#fde7f2'], ['#2462bd', '#eaf1fc'], ['#1c8a50', '#e8f6ee'], ['#d9730d', '#fdf0e2']];
  return sheet(P, cveta.map(([c, fon], k) => { const x = 11 + k * 47; return `<rect x="${x}" y="12" width="47" height="270" class="cut"/><rect x="${x + 1.5}" y="13.500" width="44" height="267" rx="4" fill="#fff" stroke="${c}" stroke-width=".8"/><rect x="${x + 1.5}" y="13.500" width="44" height="17" rx="4" fill="${fon}"/>${text('ABC', x + 23.5, 25.5, 9, 'b', cvetom(c))}${ABC.map((q, i) => { const [kx, ky] = [x + 12.500 + Math.floor(i / 13) * 21.500, 42 + (i % 13) * 18.300]; return text(q.b + q.m, kx, ky, 9.5, 'b', cv(q)) + text(q.rus, kx, ky + 6, vmesti(q.rus, 4.6, 19), '', cvetom('#555')); }).join('')}`; }).join(''));
}
export const naPartu = () => sheet(L, Array.from({ length: 5 }, (_, k) => { const y = 10 + k * 37.500; return `<rect x="10" y="${y}" width="277" height="37.500" class="cut"/>${ABC.map((q, i) => { const [x, yy] = [f1(20 + (i % 13) * 21.300), y + 12 + Math.floor(i / 13) * 17.500]; return text(q.b + q.m, x, yy, 10, 'b', cv(q)) + text(`[${q.imya}] ${q.rus}`, x, yy + 4.600, vmesti(`[${q.imya}] ${q.rus}`, 3.6, 20), '', cvetom('#666')); }).join('')}`; }).join(''), false);

/* ---------- Задания ---------- */
export function propuski() {
  const list = (zag, podp, v, net, zerno) => {
    const r = sluchay(zerno); const pusto = new Set();
    while (pusto.size < net) { const i = 1 + Math.floor(r() * 25); if (net > 12 || (!pusto.has(i - 1) && !pusto.has(i + 1))) pusto.add(i); }
    return sheet(P, `${zagolovok(zag, podp)}${ABC.map((q, i) => { const [x, y] = [14 + (i % 5) * 37, 42 + Math.floor(i / 5) * 40]; return pusto.has(i) ? kvadrat(x, y, 34, 35) : `<rect x="${x}" y="${y}" width="34" height="35" rx="2" fill="#f1f4fc"/>${text(q[v], x + 17, y + 26, 25)}`; }).join('')}`);
  };
  return [list('Missing letters', 'Впиши пропущенные большие буквы', 'b', 7, 41), list('Missing letters', 'Впиши пропущенные маленькие буквы', 'm', 10, 77), list('Build the ABC', 'Букв осталось мало: впиши остальные', 'b', 16, 5)];
}
const TROYKI = ['C', 'F', 'I', 'L', 'O', 'R', 'U', 'X', 'H'];
const DVOYKI = ['B', 'E', 'J', 'M', 'P', 'S', 'V', 'W', 'Y'];
export function sosedi(otvet = false) {
  const kubik = (b, x, y, skryto) => (skryto ? kvadrat(x, y, 16, 20) + (otvet ? otvetom(b, x + 8, y + 15, 14) : '') : `<rect x="${x}" y="${y}" width="16" height="20" rx="2" fill="#eaf1fc"/>${text(b, x + 8, y + 15, 14)}`);
  const troyka = (b, i, y0, kto) => { const [x, y] = [14 + (i % 3) * 64, y0 + Math.floor(i / 3) * 27]; return [-1, 0, 1].map((d) => kubik(ABC[nomer(b) + d].b, x + (d + 1) * 18, y, kto(d))).join(''); };
  return sheet(P, `${zagolovok(otvet ? 'Before and after: ответы' : 'Before and after')}${text('Впиши букву, которая стоит до, и букву, которая стоит после', 105, 38, 5.4)}${TROYKI.map((b, i) => troyka(b, i, 44, (d) => d !== 0)).join('')}${text('А какая между ними?', 105, 138, 5.4)}${DVOYKI.map((b, i) => troyka(b, i, 144, (d) => d === 0)).join('')}${text('Впиши буквы наоборот, от последней к первой', 105, 240, 5.4)}${Array.from({ length: 9 }, (_, i) => kubik(ABC[25 - i].b, 16 + i * 20, 246, i % 3)).join('')}`);
}
export function soediniPary() {
  return [0, 13].map((s, n) => { const chast = ABC.slice(s, s + 13); const pravo = peremeshat(chast, sluchay(n + 8)); const y = (i) => 46 + i * 19; return sheet(P, `${zagolovok('Match the letters', 'Соедини большую букву с маленькой')}${chast.map((q, i) => text(q.b, 42, y(i) + 6, 18, 'b', cv(q)) + `<circle cx="66" cy="${y(i)}" r="1.400" fill="#222"/>`).join('')}${pravo.map((q, i) => `<circle cx="144" cy="${y(i)}" r="1.400" fill="#222"/>${text(q.m, 168, y(i) + 6, 18, 'b', cv(q))}`).join('')}`); });
}
/** Буква и её название: самые каверзные. */
export const NAZVANIYA = ['A', 'E', 'I', 'G', 'J', 'H', 'R', 'W', 'Y', 'Q'];
export function soediniNazvaniya(otvet = false) {
  const levo = NAZVANIYA.map((b) => ABC[nomer(b)]); const pravo = peremeshat(levo, sluchay(31)); const y = (i) => 50 + i * 23.5;
  return sheet(P, `${zagolovok(`Как зовут букву?${otvet ? ' Ответы' : ''}`, 'Соедини букву с её английским названием')}${levo.map((q, i) => text(q.b + q.m, 42, y(i) + 6, 17, 'b', cv(q)) + `<circle cx="66" cy="${y(i)}" r="1.400" fill="#222"/>`).join('')}${pravo.map((q, i) => `<circle cx="132" cy="${y(i)}" r="1.400" fill="#222"/>${text(`«${q.rus}»`, 140, y(i) + 1, 9, 'b l')}${text(`[${q.imya}]`, 140, y(i) + 8.500, 6, 'l', cvetom('#666'))}`).join('')}${otvet ? levo.map((q, i) => `<path d="M66 ${y(i)}L132 ${y(pravo.indexOf(q))}" stroke="#d81e45" stroke-width="1"/>`).join('') : ''}`);
}
const LAB = labirint(7, 9, 4, ABC.map((q) => q.b));
export function labirintBukv(otvet = false) {
  const k = 25; const [x0, y0] = [17.5, 42]; const c = (i) => [f1(x0 + ((i % 7) + 0.5) * k), f1(y0 + (Math.floor(i / 7) + 0.5) * k)];
  return sheet(P, `${zagolovok(otvet ? 'From A to Z: ответ' : 'From A to Z', 'Пройди от A до Z по порядку. На соседнюю клетку, по диагонали нельзя')}${otvet ? `<path d="M${LAB.put.map((i) => c(i).join(' ')).join('L')}" fill="none" stroke="#ffd200" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${LAB.pole.map((b, i) => { const [x, y] = c(i); const kray = !otvet && (i === LAB.put[0] || i === LAB.put.at(-1)); return `<rect x="${f1(x - k / 2)}" y="${f1(y - k / 2)}" width="${k}" height="${k}" fill="${kray ? '#ffd200' : 'none'}" stroke="#8b96b8" stroke-width=".5"/>${text(b, x, y + 5.5, 15)}`; }).join('')}`);
}
export const raskrasVidy = () => sheet(P, `${zagolovok('Colour the letters', 'Гласные A, E, I, O, U красным, остальные синим')}${peremeshat(ABC, sluchay(19)).map((q, i) => text(q.b, f1(30 + (i % 5) * 37.500), 70 + Math.floor(i / 5) * 40, 38, 'hollow')).join('')}`);
/** Есть только в английском, только в русском и общие на вид. */
export const ANGL_TOLKO = [...'DFGIJLNQRSUVWZ'];
export const RUS_TOLKO = [...'БГДЖЗИЙЛПФЦЧШЩЪЫЬЭЮЯ'];
export function chuzhie(otvet = false) {
  const nabor = peremeshat([...ANGL_TOLKO.map((b) => [b, true]), ...RUS_TOLKO.map((b) => [b, false]), ['Б', false]], sluchay(7));
  return sheet(P, `${zagolovok(`Английские или русские?${otvet ? ' Ответы' : ''}`, 'Обведи английские буквы, их здесь 14')}${nabor.map(([b, eng], i) => { const [x, y] = [25 + (i % 5) * 40, 58 + Math.floor(i / 5) * 30]; return (otvet && eng ? `<circle cx="${x}" cy="${y - 6.5}" r="13" fill="none" stroke="#d81e45" stroke-width="1.200"/>` : '') + text(b, x, y, 19); }).join('')}${text('На вид одинаковые: A B C E H K M O P T X Y', 105, 276, 5.6)}`);
}
export function zerkalnye(otvet = false) {
  const r = sluchay(23); const vse = Array.from({ length: 54 }, () => 'bdpq'[Math.floor(r() * 4)]); const C = { b: '#d81e45', d: '#2462bd', p: '#1c8a50', q: '#d9730d' };
  return sheet(P, `${zagolovok(`b, d, p или q?${otvet ? ' Ответы' : ''}`, 'Обведи каждую букву своим цветом, потом посчитай')}${[...'bdpq'].map((b, i) => `<rect x="${17 + i * 46}" y="38" width="38" height="22" rx="4" fill="#f1f4fc"/><circle cx="${27 + i * 46}" cy="49" r="5" fill="${C[b]}"/>${text(b, 43 + i * 46, 54, 18)}`).join('')}${vse.map((b, i) => text(b, 25 + (i % 9) * 20, 87 + Math.floor(i / 9) * 29, 22, 'b', otvet ? cvetom(C[b]) : '')).join('')}${[...'bdpq'].map((b, i) => text(`${b} =`, 18 + i * 46, 268, 9, 'b l') + rule(34 + i * 46, 54 + i * 46, 269) + (otvet ? otvetom(vse.filter((q) => q === b).length, 44 + i * 46, 268, 9) : '')).join('')}`);
}
export const PO_PORYADKU = [['dog sun ball tree fish milk apple hat', 'Смотри на первую букву'], ['bus bed boy big bread ball', 'Все на b: смотри на вторую букву']].map(([s, t]) => [s.split(' '), t]);
export function poPoryadku(otvet = false) {
  return sheet(P, `${zagolovok(`ABC order${otvet ? ': ответы' : ''}`, 'Расставь слова по английскому алфавиту')}${PO_PORYADKU.map(([slova, t], n) => { const [y0, h] = [n ? 178 : 48, slova.length * 13.5 + 6]; const gotovo = [...slova].sort(); return text(t, 14, y0 - 4, 5, 'l', cvetom('#555')) + `<rect x="14" y="${y0}" width="70" height="${h}" rx="5" fill="#fff6d6"/>` + slova.map((s, i) => text(s, 49, y0 + 13 + i * 13.5, 9, '') + text(`${i + 1}.`, 94, y0 + 13 + i * 13.5, 6.5, 'b l') + rule(103, 196, y0 + 14.5 + i * 13.5) + (otvet ? text(gotovo[i], 106, y0 + 13 + i * 13.5, 9, 'l', cvetom('#d81e45')) : '')).join(''); }).join('')}`);
}
export const SHIFR = [['cat', 'кот'], ['sun', 'солнце'], ['dog', 'собака'], ['fish', 'рыба'], ['tree', 'дерево'], ['ball', 'мяч'], ['cake', 'торт'], ['moon', 'луна']];
export function shifr(otvet = false) {
  const vraznoy = [4, 6, 0, 3, 7, 1, 5, 2]; const y = (i) => 88 + i * 24.5;
  const klyuch = ABC.map((q, i) => { const [x, yy] = [13.5 + (i % 13) * 14.150, 38 + Math.floor(i / 13) * 16]; return `<rect x="${f1(x)}" y="${yy}" width="13.500" height="15" rx="1.500" fill="#eaf1fc"/>${text(q.b, f1(x + 6.75), yy + 7.500, 7)}${text(q.n, f1(x + 6.75), yy + 13, 4.2)}`; }).join('');
  return sheet(P, `${zagolovok(otvet ? 'Secret words: ответы' : 'Secret words', 'Замени числа буквами, впиши слово и соедини с картинкой')}${klyuch}${SHIFR.map(([s], i) => text([...s].map((c) => nomer(c.toUpperCase()) + 1).join('-'), 14, y(i) + 2, 8, 'b l') + rule(64, 118, y(i) + 3.5) + (otvet ? otvetom(s, 91, y(i) + 2, 9) : '') + `<circle cx="126" cy="${y(i)}" r="1.200" fill="#222"/>`).join('')}${vraznoy.map((k, i) => `<circle cx="160" cy="${y(i)}" r="1.200" fill="#222"/>${ris(SHIFR[k][1], 168, y(i) - 10, 24, 20)}`).join('')}${otvet ? SHIFR.map((_, k) => `<path d="M126 ${y(k)}L160 ${y(vraznoy.indexOf(k))}" stroke="#d81e45" stroke-width="1"/>`).join('') : ''}`);
}
export function hodilka() {
  const [w, h] = [37, 35]; const mesto = (i) => { const r = Math.floor(i / 5); const k = i % 5; return [12.5 + (r % 2 ? 4 - k : k) * w, 32 + r * (h + 3)]; };
  const kletki = ABC.map((q, i) => { const [x, y] = mesto(i + 1); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${q.vid === 'g' ? '#ffe39a' : '#eaf1fc'}" stroke="#fff" stroke-width="1.200"/>${text(q.b + q.m, x + w / 2, y + 21, rovno(18, w - 8), 'b', cv(q))}${text(q.vid === 'g' ? 'roll again' : '', x + w / 2, y + 30, 4.4, '')}`; }).join('');
  const strelki = [0, 1, 2, 3, 4].map((r) => { const [x, y] = mesto(r * 5 + 4); return `<path d="M${x + w / 2 - 5} ${y + h - 0.5}h10l-5 5Z" fill="#e5007d"/>`; }).join('');
  const [, fy] = mesto(27); const f = [27, 28, 29].map(mesto).map((q) => q[0]);
  return sheet(P, `${text('ABC board game', 105, 22, 10)}${kletki}<rect x="12.500" y="32" width="${w}" height="${h}" fill="#1c8a50"/>${text('Start', 12.5 + w / 2, 53, 10, 'b', cvetom('#fff'))}<rect x="${Math.min(...f)}" y="${fy}" width="${3 * w}" height="${h}" fill="#e5007d"/>${text('Finish', Math.min(...f) + 1.5 * w, fy + 22, 13, 'b', cvetom('#fff'))}${strelki}${abzac('Нужны кубик и фишки. Встал на букву: назови её по-английски и скажи слово на неё. Не вспомнил, шаг назад. На жёлтой клетке кидаешь ещё раз. Для X подойдёт слово, где она внутри: fox, box.', 14, 267, 4.8, 80)}`);
}

/* ---------- «Find all the A words» ---------- */
const scena = (f) => readFileSync(new URL(`../risunki/raskraski/english-${f}.svg`, import.meta.url), 'utf8').replace(/<svg[^>]*>|<\/svg>/g, '');
export const zagolovokSceny = (q) => (q.b === 'X' ? 'Find the words with X' : `Find all the ${q.b} words`);
export function listSceny(q) {
  const { skor, perevod, slova } = SCENY[q.b];
  const h = 222; const w = f1((h * 2496) / 3420); const x = f1((210 - w) / 2); const n = Math.ceil(slova.length / 2); const kol = f1(188 / n);
  return sheet(P, `${text(`${q.b}${q.m}`, 26, 26, 18, 'b', cvetom('#222'))}${text(zagolovokSceny(q), 118, 17, 8.5)}${text(skor, 118, 25, vmesti(skor, 5.6, 150), '')}${text(perevod, 118, 31.5, 4.4, 's')}<svg x="${x}" y="36" width="${w}" height="${h}" viewBox="0 0 2496 3420">${scena(q.m)}</svg>${slova.map((s, i) => { const [k, r] = [i % n, Math.floor(i / n)]; const xx = f1(11 + k * kol); const yy = 266.5 + r * 12; const t = `${s.en} [${s.tr}]`; return `<rect x="${xx}" y="${yy - 4}" width="4.600" height="4.600" rx=".8" fill="#fff" stroke="#222" stroke-width=".5"/>${text(t, f1(xx + 6.300), yy, vmesti(t, 4.8, kol - 7.5), 'l')}${text(s.ru, f1(xx + 6.300), yy + 4.600, 3.8, 'l s')}`; }).join('')}`);
}
export const faylSceny = (q) => `scene-${q.m}`;

/* ---------- Всё вместе ---------- */
/** id, название листа, подпись карточки, раздел, листы; raskraska — второй вариант рядом, slovo — его подпись. */
export const LISTY = [
  { id: 'abc-s-kartinkami', n: 'Английский алфавит с картинками', t: 'С картинками и словами', r: 'plakat', alt: '26 букв, рисунки и английские слова', listy: () => [plakatKartinki(true)], raskraska: () => [plakatKartinki(false)], slovo: 'Раскраска' },
  { id: 'abc-s-transkripciey', n: 'Английский алфавит с транскрипцией и русскими буквами', t: 'С транскрипцией и произношением', r: 'plakat', alt: 'у каждой буквы транскрипция и русская подсказка', listy: () => [plakatNazvaniya(true)], raskraska: () => [plakatNazvaniya(false)], slovo: 'Чёрно-белый' },
  { id: 'abc-prostoy', n: 'Английский алфавит, только буквы', t: 'Только буквы', r: 'plakat', alt: 'большие и маленькие буквы по порядку, чёрным', listy: () => [prostoy()] },
  { id: 'bukvy-i-zvuki', n: 'Английские буквы и звуки, таблица', t: 'Таблица: буквы и звуки', r: 'plakat', alt: 'название, звуки и слово-пример', listy: () => [zvuki(true)], raskraska: () => [zvuki(false)], slovo: 'Чёрно-белая' },
  { id: 'abc-lenta', n: 'Лента с английским алфавитом на стену', t: 'Лента на стену, 3 листа', r: 'plakat', alt: 'полосы с буквами, рисунками и словами', listy: () => lenta(true), raskraska: () => lenta(false), slovo: 'Раскраска' },
  { id: 'abc-kartochki', n: 'Карточки с английскими буквами', t: '26 карточек и 4 памятки', r: 'kartochki', alt: 'буква, рисунок, слово, транскрипция и перевод', listy: () => kartochki(true), raskraska: () => kartochki(false), slovo: 'Раскраска' },
  { id: 'abc-pary', n: 'Большие и маленькие английские буквы', t: 'Найди пару: Aa', r: 'kartochki', alt: 'на одном листе большие буквы, на другом маленькие', listy: pary },
  { id: 'abc-domino', n: 'Домино с английскими буквами', t: 'Домино ABC', r: 'kartochki', alt: 'маленькая буква и следующая большая', listy: () => [domino()] },
  { id: 'abc-zakladki', n: 'Закладки с английским алфавитом', t: 'Четыре закладки', r: 'kartochki', alt: 'буквы и русские подсказки', listy: () => [zakladki()] },
  { id: 'abc-na-partu', n: 'Полоски с английским алфавитом на парту', t: 'Полоска на парту, 5 штук', r: 'kartochki', alt: 'весь алфавит с транскрипцией в две строки', listy: () => [naPartu()] },
  { id: 'abc-propuski', n: 'Каких английских букв не хватает', t: 'Каких букв не хватает?', r: 'zadaniya', alt: 'алфавит с пустыми клетками, три листа', listy: propuski },
  { id: 'abc-soedini', n: 'Соедини большую и маленькую английскую букву', t: 'Соедини Aa, Bb, Cc', r: 'zadaniya', alt: 'слева большие буквы, справа маленькие вразброс', listy: soediniPary },
  { id: 'abc-nazvaniya', n: 'Как зовут английскую букву', t: 'Как зовут букву?', r: 'zadaniya', alt: 'десять каверзных букв и их названия', listy: () => [soediniNazvaniya(), soediniNazvaniya(true)] },
  { id: 'abc-labirint', n: 'Лабиринт от A до Z', t: 'Лабиринт от A до Z', r: 'zadaniya', alt: 'сетка букв, дорога идёт по алфавиту', listy: () => [labirintBukv(), labirintBukv(true)] },
  { id: 'abc-angliyskie-ili-russkie', n: 'Английские или русские буквы', t: 'Английские или русские?', r: 'zadaniya', alt: 'буквы двух алфавитов вперемешку', listy: () => [chuzhie(), chuzhie(true)] },
  { id: 'abc-bdpq', n: 'Зеркальные буквы b, d, p, q', t: 'Зеркальные b, d, p, q', r: 'zadaniya', alt: 'шесть рядов похожих букв', listy: () => [zerkalnye(), zerkalnye(true)] },
  { id: 'abc-glasnye', n: 'Раскрась гласные и согласные английские буквы', t: 'Раскрась гласные и согласные', r: 'zadaniya', alt: 'контурные буквы вразброс', listy: () => [raskrasVidy()] },
  { id: 'abc-sosedi', n: 'Кто сосед в английском алфавите', t: 'Before and after: соседи', r: 'zadaniya', alt: 'вписать буквы до, после и между', listy: () => [sosedi(), sosedi(true)] },
  { id: 'abc-po-poryadku', n: 'Расставь слова по английскому алфавиту', t: 'Слова по алфавиту', r: 'zadaniya', alt: 'два столбика слов и строки для записи', listy: () => [poPoryadku(), poPoryadku(true)] },
  { id: 'abc-shifr', n: 'Английские слова по номерам букв', t: 'Secret words: шифр', r: 'zadaniya', alt: 'числа вместо букв и картинки', listy: () => [shifr(), shifr(true)] },
  { id: 'abc-hodilka', n: 'Ходилка ABC', t: 'Ходилка ABC', r: 'zadaniya', alt: 'поле из 26 клеток, старт и финиш', listy: () => [hodilka()] },
  ...ABC.map((q) => ({ id: faylSceny(q), n: `Буква ${q.b}: ${zagolovokSceny(q)}`, t: `${q.b}: ${SCENY[q.b].slova.slice(0, 3).map((s) => s.en).join(', ')}`, r: 'sceny', alt: SCENY[q.b].slova.slice(0, 5).map((s) => s.en).join(', '), listy: () => [listSceny(q)] })),
];

export const svgGlavnaya = () => stol(`${naStole(listSceny(ABC[1]), 432, 176, 268, 5)}${naStole(kartochki(true)[0], 318, 206, 236, -5)}${naStole(plakatKartinki(true), 146, 178, 322, -3)}${karandash(236, 334, -6, '#e2574c', 88)}${karandash(392, 330, 7, '#3b7dc4', 74)}`);
export function svgKarty() {
  const kubik = (q, x, y, ug, s) => `<g transform="translate(${x} ${y}) rotate(${ug})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="5" fill="${VID[q.vid][1]}" stroke="${VID[q.vid][0]}" stroke-width="1.600"/><text x="0" y="${f1(s * 0.29)}" font-size="${f1(s * 0.82)}" font-weight="700" style="fill:${VID[q.vid][0]}">${q.b}</text></g>`;
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#cfe3fa"/>${kubik(ABC[0], 34, 40, -8, 42)}${kubik(ABC[1], 84, 34, 7, 40)}${kubik(ABC[2], 60, 84, -3, 44)}${ris('яблоко', 3, 78, 30, 32, true, 0.6)}${ris('кот', 88, 68, 28, 42, true, 0.6)}</svg>`;
}
export const KARTINKI = R;
