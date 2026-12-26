// Листы страниц «Судоку», «Филворды» и «Японские кроссворды»: готовые наборы с ответами, памятки и пустые бланки.
import { existsSync } from 'node:fs';
import { GOTOVYE, listyFilvord } from '../../site/js/engine/filvord-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { sozdat } from '../../site/js/engine/sudoku.js';
import { listySudoku } from '../../site/js/engine/sudoku-list.js';
import { KARTINKI as RISUNKI, cifry } from '../../site/js/engine/yaponskiy.js';
import { listyYaponskiy } from '../../site/js/engine/yaponskiy-list.js';
import { P, rule, sheet, text } from './listy.mjs';
import { abzac, f1, kartinka, naStole, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';
import { imya } from './zony-listy.mjs';

const TUSH = '#222'; const KR = '#c2185b';
const list = (l) => sheet(P, tekst(vSvg(l)));
/** Одни и те же листы при каждой сборке. */
const zerno = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const nl = (n) => `${n} ${n === 1 ? 'лист' : n < 5 ? 'листа' : 'листов'}`;
const est = new Set(); const kart = (r, x, y, a) => (est.has(r) ? kartinka(r, x, y, a) : '');
const liniya = (d, w, c = TUSH) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
/** Клетки n × n с толстыми линиями через bw столбцов и bh рядов. */
const pole = (x, y, a, n, bw, bh = bw, m = 1) => { const c = a / n; const v = (i) => `M${f1(x + i * c)} ${y}v${a}`; const g = (i) => `M${x} ${f1(y + i * c)}h${a}`; const r = Array.from({ length: n - 1 }, (_, i) => i + 1); return `${liniya(r.filter((i) => i % bw).map(v).join('') + r.filter((i) => i % bh).map(g).join(''), 0.3 * m, '#777')}${liniya(r.filter((i) => i % bw === 0).map(v).join('') + r.filter((i) => i % bh === 0).map(g).join('') + `M${x} ${y}h${a}v${a}h${-a}Z`, 0.9 * m)}`; };

/* ---------- Судоку ---------- */
const TEMY = [
  ['zveri', 'звери', ['yozhik', 'zayac', 'lisa', 'medved']], ['frukty', 'фрукты', ['yabloko', 'grusha', 'banan', 'limon']], ['transport', 'транспорт', ['avtobus', 'poezd', 'samolyot', 'korabl']],
  ['more', 'обитатели воды', ['kit', 'delfin', 'osminog', 'rak']], ['zima', 'зима', ['snegir', 'sanki', 'varezhki', 'konki']], ['ovoshchi', 'овощи', ['morkov', 'pomidor', 'ogurec', 'kapusta']],
];
/** Лист: поле 4 × 4 с картинками и карточки, которые нужно вырезать и разложить. */
function sKartinkami(q, t, nom, kk, rnd) {
  const [x0, y0, c] = [47, 40, 29]; const pusto = [];
  const v = q.zadanie.map((r, y) => r.map((d, x) => { if (!d) { pusto.push(q.otvet[y][x]); return ''; } return kart(kk[d - 1], f1(x0 + x * c + 2), f1(y0 + y * c + 2), c - 4); }).join('')).join('');
  for (let i = pusto.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pusto[i], pusto[j]] = [pusto[j], pusto[i]]; }
  const [k, w] = [Math.min(6, Math.ceil(pusto.length / 2)), 28]; const xk = 105 - (k * w) / 2;
  const karty = pusto.map((d, i) => { const [x, y] = [xk + (i % k) * w, 180 + Math.floor(i / k) * w]; return `<rect class="cut" x="${f1(x)}" y="${y}" width="${w}" height="${w}"/>${kart(kk[d - 1], f1(x + 2), y + 2, w - 4)}`; }).join('');
  return sheet(P, `${zagolovok(`Судоку с картинками: ${t} (${nom})`, 'В каждой строке, в каждом столбце и в каждом квадрате из четырёх клеток все картинки разные')}${v}${pole(x0, y0, c * 4, 4, 2)}${vpisat('Вырежи карточки и разложи их по пустым клеткам', 105, 172, 5, 180)}${karty}`);
}
function kartinkiSudoku([id, t, kk], n) {
  const rnd = zerno(700 + n); const vse = [];
  for (let i = 0; vse.length < 3 && i < 200; i++) { const q = sozdat(4, vse.length < 2 ? 'лёгкий' : 'средний', rnd); const p = q.zadanie.flat().filter((d) => !d).length; if (p >= [6, 8, 10][vse.length] && p <= [7, 9, 12][vse.length]) vse.push(q); }
  const a = 74; const mesto = [[21, 50], [115, 50], [68, 150]];
  const otv = sheet(P, `${zagolovok(`Судоку с картинками: ${t}, ответы`)}${vse.map((q, i) => { const [x, y] = mesto[i]; return `${text(`Лист ${i + 1}`, x + a / 2, y - 4, 5)}${q.otvet.map((r, yy) => r.map((d, xx) => kart(kk[d - 1], f1(x + (xx * a) / 4 + 1.2), f1(y + (yy * a) / 4 + 1.2), a / 4 - 2.4)).join('')).join('')}${pole(x, y, a, 4, 2)}`; }).join('')}`);
  return [...vse.map((q, i) => sKartinkami(q, t, i + 1, kk, rnd)), otv];
}
const chisla = (razmer, uroven, skolko, na, seed, figury = false) => () => listySudoku({ razmer, uroven, skolko, na, figury }, zerno(seed)).listy.map(list);
const cifra = (d, x, y, s, c = TUSH, b = 'b') => text(d, f1(x), f1(y + s * 0.35), s, b, ` style="fill:${c}"`);
function pamyatkaSudoku() {
  const q = [[1, 0, 3, 4], [3, 4, 0, 2], [0, 1, 4, 3], [4, 3, 2, 1]]; const [a, y] = [44, 78]; const c = a / 4;
  const malo = (x, fon, kr, nad) => `${fon.map(([l, t, w, h]) => `<rect x="${x + l * c}" y="${y + t * c}" width="${w * c}" height="${h * c}" fill="#fff3a6"/>`).join('')}${q.map((r, i) => r.map((d, j) => (d ? cifra(d, x + (j + 0.5) * c, y + (i + 0.5) * c, 7) : '')).join('')).join('')}${kr.map(([j, i, d]) => cifra(d, x + (j + 0.5) * c, y + (i + 0.5) * c, 7, KR)).join('')}${pole(x, y, a, 4, 2)}${vpisat(nad, x + a / 2, y - 4, 5, 54)}`;
  let s = `${zagolovok('Как решать судоку', 'Правила и четыре приёма')}`;
  s += abzac('Заполни пустые клетки цифрами. В строке, в столбце и в блоке с толстой рамкой каждая цифра встречается один раз. Цифры, которые уже напечатаны, не меняются. У хорошего судоку одно решение, и угадывать не нужно.', 14, 40, 182, 5, 7)[0];
  s += `${malo(18, [[0, 0, 4, 1]], [[1, 0, 2]], 'Строка: нет 2')}${malo(83, [[2, 0, 1, 4]], [[2, 1, 1]], 'Столбец: нет 1')}${malo(148, [[0, 2, 2, 2]], [[0, 2, 2]], 'Блок: нет 2')}`;
  const PRIYOMY = [
    ['Одна цифра для клетки', 'Вычеркни в уме всё, что уже есть в строке, столбце и блоке этой клетки. Осталась одна цифра – пиши её.'],
    ['Одно место для цифры', 'Выбери цифру и блок. Проверь, в какие клетки блока она может встать. Если место одно, цифра стоит там.'],
    ['Две клетки – две цифры', 'Если в двух клетках строки могут быть только 2 и 5, то в остальных клетках этой строки их уже нет.'],
    ['Цифра на одной линии', 'Если в блоке цифра помещается только в одной строке, в этой строке за пределами блока её нет.'],
  ];
  let yy = 138; PRIYOMY.forEach(([t, d], i) => { s += `<circle cx="20" cy="${f1(yy + 1)}" r="5.4" fill="#ffd200" stroke="#222" stroke-width=".5"/>${text(i + 1, 20, f1(yy + 3.2), 6.4)}${text(t, 30, f1(yy + 2.4), 6, 'b l')}`; const [r, n] = abzac(d, 30, yy + 10, i > 1 ? 112 : 164, 4.8, 6.6); s += r; yy = n + 6; });
  return [sheet(P, `${s}${kart('dumaet', 146, 200, 52)}`)];
}
const pustye = () => [
  sheet(P, `${zagolovok('Судоку 9 × 9: пустая сетка', 'Перепиши задание из журнала или придумай своё')}${pole(15, 34, 180, 9, 3)}${vpisat('Название или номер', 34, 230, 4.6, 40, 'l')}${rule(60, 195, 230.6)}${vpisat('Время', 34, 244, 4.6, 40, 'l')}${rule(60, 195, 244.6)}`),
  sheet(P, `${zagolovok('Судоку 9 × 9: четыре пустые сетки')}${[[14, 34], [110, 34], [14, 146], [110, 146]].map(([x, y]) => pole(x, y, 86, 9, 3, 3, 0.7)).join('')}`),
  sheet(P, `${zagolovok('Судоку 4 × 4 и 6 × 6: пустые сетки')}${[[14, 34], [110, 34]].map(([x, y]) => pole(x, y, 86, 4, 2)).join('')}${[[14, 146], [110, 146]].map(([x, y]) => pole(x, y, 86, 6, 3, 2, 0.8)).join('')}`),
];
const UR = { 'лёгкий': ['legkie', 'лёгкие'], 'средний': ['srednie', 'средние'], 'трудный': ['trudnye', 'трудные'], 'сложный': ['slozhnye', 'сложные'] };
const nabor = (razdel, r, u, n, na, seed, dop = '') => ({ id: `sudoku-${r}x${r}-${UR[u][0]}${dop && `-${dop}`}`, r: razdel, n: `Судоку ${r}×${r}, ${UR[u][1]}${dop ? `, часть ${dop}` : ''}`, alt: `${n} заданий, по ${na} на листе, ответы в конце`, t: `Судоку ${r}×${r}, ${UR[u][1]}${dop ? `, часть ${dop}` : ''}`, listy: chisla(r, u, n, na, seed) });
const SUDOKU = [
  ...TEMY.map((q, i) => ({ id: `sudoku-s-kartinkami-${q[0]}`, r: 'kartinki', n: `Судоку с картинками, ${q[1]}`, alt: 'три листа 4×4 с карточками для вырезания и ответы', t: `Судоку с картинками: ${q[1]}`, listy: () => kartinkiSudoku(q, i) })),
  { id: 'sudoku-s-figurami', r: 'kartinki', n: 'Судоку с фигурами', alt: 'круг, квадрат, треугольник и звезда, восемь заданий и ответы', t: 'Судоку с фигурами', listy: chisla(4, 'лёгкий', 8, 2, 41, true) },
  nabor('malye', 4, 'лёгкий', 18, 6, 11), nabor('malye', 4, 'средний', 18, 6, 12), nabor('malye', 4, 'трудный', 18, 6, 13),
  nabor('srednie', 6, 'лёгкий', 16, 4, 21), nabor('srednie', 6, 'средний', 16, 4, 22), nabor('srednie', 6, 'трудный', 16, 4, 23),
  nabor('bolshie', 9, 'лёгкий', 16, 4, 31, '1'), nabor('bolshie', 9, 'лёгкий', 16, 4, 32, '2'), nabor('bolshie', 9, 'средний', 16, 4, 33, '1'), nabor('bolshie', 9, 'средний', 16, 4, 34, '2'),
  nabor('bolshie', 9, 'трудный', 16, 4, 35, '1'), nabor('bolshie', 9, 'трудный', 16, 4, 36, '2'), nabor('bolshie', 9, 'сложный', 16, 4, 37),
  { id: 'sudoku-krupno-legkie', r: 'krupno', n: 'Судоку крупно, лёгкие', alt: 'восемь заданий 9×9, по одному на листе, и ответы', t: 'Судоку крупно, лёгкие', listy: chisla(9, 'лёгкий', 8, 1, 51) },
  { id: 'sudoku-krupno-srednie', r: 'krupno', n: 'Судоку крупно, средние', alt: 'восемь заданий 9×9, по одному на листе, и ответы', t: 'Судоку крупно, средние', listy: chisla(9, 'средний', 8, 1, 52) },
  { id: 'pamyatka-sudoku', r: 'pamyatki', n: 'Памятка: как решать судоку', alt: 'правила на трёх примерах и четыре приёма', t: 'Памятка: как решать судоку', listy: pamyatkaSudoku },
  { id: 'sudoku-pustye-setki', r: 'pamyatki', n: 'Пустые сетки для судоку', alt: 'поля 9×9, 6×6 и 4×4 на трёх листах', t: 'Пустые сетки для судоку', listy: pustye },
];

/* ---------- Филворды ---------- */
const LAT = 'zhivotnye-lesa domashnie-zhivotnye pticy nasekomye cvety derevya ovoshchi frukty odezhda posuda shkola transport ryby griby-i-yagody obuv sport muzyka professii geografiya biologiya pogoda vremena-goda more kuhnya igrushki skazka semya dom novyy-god vesna gory teatr cirk instrumenty matematika russkiy-yazyk kosmos istoriya orientirovanie vodnyy-transport'.split(' ');
const RAZDEL = { '6–7': 'k67', '8–9': 'k89', '10–12': 'k1012' };
const mal = (t) => (/^(Новый год|Русский)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t.toLowerCase());
const svoyFilvord = () => [
  sheet(P, `${zagolovok('Составь свой филворд', 'Впиши слова так, чтобы они заняли все клетки, а пути не пересекались')}${pole(35, 36, 140, 8, 8, 8, 0.8)}${text('Слова, которые спрятаны', 15, 190, 5, 'b l')}${[202, 214, 226, 238, 250].map((y) => `${rule(15, 100, y)}${rule(110, 195, y)}`).join('')}${text('Составил', 15, 270, 4.6, 's l')}${rule(38, 108, 270.6)}`),
  sheet(P, `${zagolovok('Составь свой поиск слов', 'Впиши слова по прямой, а пустые клетки заполни любыми буквами')}${pole(35, 36, 140, 10, 10, 10, 0.8)}${text('Слова, которые спрятаны', 15, 190, 5, 'b l')}${[202, 214, 226, 238, 250].map((y) => `${rule(15, 100, y)}${rule(110, 195, y)}`).join('')}${text('Составил', 15, 270, 4.6, 's l')}${rule(38, 108, 270.6)}`),
];
const FILVORDY = [
  ...GOTOVYE.map((q, i) => ({ id: `${q.vid === 'filvord' ? 'filvord' : 'naydi-slova'}-${LAT[i]}`, r: RAZDEL[q.vozrast], n: `${q.vid === 'filvord' ? 'Филворд' : 'Найди слова'}, ${mal(q.tema)}`, alt: `два задания ${q.shirina}×${q.vysota} для ${q.vozrast} лет и ответы`, t: `${q.vid === 'filvord' ? 'Филворд' : 'Найди слова'}: ${mal(q.tema)}`, listy: () => listyFilvord({ ...q, skolko: 2, na: 1 }, zerno(q.seed)).listy.map(list) })),
  { id: 'sostav-svoy-filvord', r: 'blanki', n: 'Составь свой филворд', alt: 'пустые поля 8×8 и 10×10 и строки для слов', t: 'Составь свой филворд', listy: svoyFilvord },
];

/* ---------- Японские кроссворды ---------- */
const shirokie = (a) => Math.max(1, ...a.map((q) => q.length));
/** Задание уменьшенным: из готового листа берём только поле с числами. */
function polovina(i, x, y, w, h, nom) {
  const q = RISUNKI[i]; const c0 = { 5: 22, 10: 14 }[q.razmer]; const n = q.razmer; const { stroki, stolbcy } = cifry(q.kartinka); const [ls, ts] = [shirokie(stroki), shirokie(stolbcy)];
  const c = Math.min(c0, 189 / (n + ls), 233.5 / (n + ts)); const [W, H] = [c * (n + ls), c * (n + ts)]; const [X, Y] = [(210 - W) / 2, 50 + (233.5 - H) / 2];
  const k = Math.min(w / W, h / H); const s = n === 5 ? 1.7 : 1.3; const [dx, dy] = [x + (w - W * k) / 2 - X * k, y + (h - H * k) / 2 - Y * k];
  const l = listyYaponskiy({ razmer: n, nomera: [i] })[0].filter((p) => !p.t || p.y > 45).map((p) => (p.t ? { ...p, x: dx + p.x * k, y: dy + p.y * k + (s - 1) * p.size * k * 0.35, size: p.size * k * s } : { ...p, m: [dx + p.m[0] * k, dy + p.m[1] * k, p.m[2] * k], ...(p.lw && { lw: Math.max(0.25, p.lw * 0.8) }) }));
  return `${tekst(vSvg(l))}${text(nom, f1(dx + X * k + (ls * c * k) / 2), f1(dy + Y * k + (ts * c * k) / 2 + 2.4), 7, 'b', ` style="fill:${KR}"`)}`;
}
const gotovyy = (i, x, y, a) => { const q = RISUNKI[i]; const c = a / q.razmer; return `<path d="${q.kartinka.flatMap((r, yy) => r.map((v, xx) => (v ? `M${f1(x + xx * c)} ${f1(y + yy * c)}h${f1(c)}v${f1(c)}h${f1(-c)}Z` : ''))).join('')}" fill="${TUSH}" stroke="${TUSH}" stroke-width=".1"/>${pole(x, y, a, q.razmer, 5, 5, 0.5)}`; };
const otvety = (t, nn) => { const k = nn.length > 4 ? 3 : 2; const a = k === 3 ? 54 : 82; const w = 188 / k; return sheet(P, `${zagolovok(t, 'Ответы')}${nn.map((i, j) => { const [x, y] = [11 + (j % k) * w + (w - a) / 2, 44 + Math.floor(j / k) * (a + 24)]; return `${gotovyy(i, f1(x), y, a)}${vpisat(`${j + 1}. ${RISUNKI[i].nazvanie}`, f1(x + a / 2), y + a + 8, 5, w - 4)}`; }).join('')}`); };
const PODPIS = 'Числа говорят, сколько клеток подряд закрасить. Между группами есть хотя бы одна пустая клетка';
const chast = (n, nn, t, naListe) => () => {
  if (naListe === 1) return [...listyYaponskiy({ razmer: n, nomera: nn }).map(list), otvety(t, nn)];
  const l = []; const kol = naListe === 6 ? 2 : 1; const [w, h] = naListe === 6 ? [92, 78] : [184, 118];
  for (let i = 0; i < nn.length; i += naListe) l.push(sheet(P, `${zagolovok(t, PODPIS)}${nn.slice(i, i + naListe).map((q, j) => polovina(q, 11 + (j % kol) * 96, 32 + Math.floor(j / kol) * (h + 6), w, h, i + j + 1)).join('')}`));
  return [...l, otvety(t, nn)];
};
function pamyatkaYap() {
  const [R, C] = [[1, 3, 5, 1, 1], [1, 2, 5, 2, 1]]; const c = 8;
  const mini = (x, y, m, nad) => `${m.map((r, i) => [...r].map((v, j) => (v === '#' ? `<rect x="${x + (j + 1) * c}" y="${y + (i + 1) * c}" width="${c}" height="${c}" fill="${TUSH}"/>` : v === 'x' ? liniya(`M${x + (j + 1.3) * c} ${y + (i + 1.3) * c}l${c * 0.4} ${c * 0.4}m0 ${-c * 0.4}l${-c * 0.4} ${c * 0.4}`, 0.6, KR) : '')).join('')).join('')}${pole(x + c, y + c, c * 5, 5, 5)}${R.map((d, i) => cifra(d, x + c / 2, y + (i + 1.5) * c, 5.4)).join('')}${C.map((d, i) => cifra(d, x + (i + 1.5) * c, y + c / 2, 5.4)).join('')}${vpisat(nad, x + c * 3, y - 4, 5, 60)}`;
  let s = zagolovok('Как решать японский кроссворд', 'Правила и пример пять на пять'); let y = 38;
  for (const t of ['Число слева или сверху показывает, сколько клеток подряд закрашено в этой строке или столбце.', 'Если чисел несколько, группы стоят в том же порядке, а между ними есть хотя бы одна пустая клетка.', 'Клетку, которая точно пустая, отмечай крестиком. Не уверен – оставь её без отметки.']) { const [r, n] = abzac(t, 22, y, 172, 5, 7); s += `<circle cx="16" cy="${f1(y - 1.6)}" r="1.6" fill="${KR}"/>${r}`; y = n + 2.5; }
  s += mini(12, 98, ['  #  ', '  #  ', '#####', '  #  ', '  #  '], '1. Закрась ряды с числом 5');
  s += mini(80, 98, ['xx#xx', 'x # x', '#####', 'xx#xx', 'xx#xx'], '2. Поставь крестики');
  s += mini(148, 98, ['xx#xx', 'x###x', '#####', 'xx#xx', 'xx#xx'], '3. Доделай остальное');
  y = 170; s += text('Что помогает', 14, y, 6.4, 'b l'); y += 10;
  for (const t of ['Начинай с самых больших чисел: в ряду из десяти клеток группа из восьми всегда закрывает шесть средних.', 'Сложи числа ряда и добавь по одной клетке между группами. Получилась длина ряда – он готов целиком.', 'Ряд закончен – сразу смотри столбцы, которые его пересекают.', 'Не угадывай по рисунку: проверяй каждую клетку числами.']) { const [r, n] = abzac(t, 22, y, 116, 5, 7); s += `<circle cx="16" cy="${f1(y - 1.6)}" r="1.6" fill="${KR}"/>${r}`; y = n + 2.5; }
  return [sheet(P, `${s}${kart('yaponskiy', 142, 186, 56)}`)];
}
/** Пустой бланк: поле n × n и место для чисел k клеток. */
const blank = (n, k, c) => { const [x, y] = [f1((210 - c * (n + k)) / 2), 46]; const a = c * n; return sheet(P, `${zagolovok(`Составь японский кроссворд ${n} × ${n}`, 'Нарисуй картинку клетками, посчитай группы и впиши числа. Потом перепиши числа на чистый лист и отдай другу')}${imya('', 36)}${liniya(`${Array.from({ length: n + 1 }, (_, i) => `M${f1(x + k * c + i * c)} ${y}v${f1(k * c)}M${x} ${f1(y + k * c + i * c)}h${f1(k * c)}`).join('')}M${f1(x + k * c)} ${y}h${a}M${x} ${f1(y + k * c)}v${a}`, 0.3, '#999')}${pole(f1(x + k * c), f1(y + k * c), a, n, 5)}`); };
const po = (n) => RISUNKI.map((q, i) => i).filter((i) => RISUNKI[i].razmer === n);
const kusok = (a, k) => Array.from({ length: Math.ceil(a.length / k) }, (_, i) => a.slice(i * k, (i + 1) * k));
const chasti = (n, k, naListe) => { const vse = kusok(po(n), k); return vse.map((nn, i) => { const t = `Японские кроссворды ${n}×${n}${vse.length > 1 ? `, часть ${i + 1}` : ''}`; return { id: `yaponskiy-krossvord-${n}x${n}-${i + 1}`, r: `r${n}`, n: t, alt: `${nn.length} ${nn.length < 5 ? 'рисунка' : 'рисунков'}, ${nl(Math.ceil(nn.length / naListe))} с заданиями и ответы`, t, listy: chast(n, nn, t, naListe) }; }); };
const YAPONSKIE = [
  ...chasti(5, 6, 6), ...chasti(10, 6, 2), ...chasti(15, 4, 1), ...chasti(20, 4, 1),
  { id: 'pamyatka-yaponskiy-krossvord', r: 'pamyatki', n: 'Памятка: как решать японский кроссворд', alt: 'правила, пример пять на пять в три шага и советы', t: 'Памятка: как решать', listy: pamyatkaYap },
  { id: 'sostav-yaponskiy-krossvord', r: 'pamyatki', n: 'Составь свой японский кроссворд', alt: 'пустые бланки 10×10 и 15×15 с местом для чисел', t: 'Составь свой японский кроссворд', listy: () => [blank(10, 4, 12), blank(15, 5, 9)] },
];

/* ---------- Главные картинки и карточки каталога ---------- */
const odin = (a, id, s = 0) => a.find((q) => q.id === id).listy()[s];
const karta = (t, pod, kuski) => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kuski}${vpisat(t, 60, 92, 13, 92)}${vpisat(pod, 60, 102, 7.4, 92)}</svg>`;
const glavnaya = (a, b, c) => stol(`${naStole(438, 190, 188, 6, a)}${naStole(104, 192, 188, -6, b)}${naStole(272, 186, 222, 1, c)}${karandash(18, 330, -14, '#2f7d4f')}`);
const bukvy = (s, x, y, c, put) => `<rect x="${x}" y="${y}" width="${c * 4}" height="${c * 4}" fill="#fff"/>${put.map(([i, j]) => `<rect x="${x + i * c}" y="${y + j * c}" width="${c}" height="${c}" fill="#ffe98a"/>`).join('')}${[...s].map((b, i) => cifra(b, x + ((i % 4) + 0.5) * c, y + (Math.floor(i / 4) + 0.5) * c, c * 0.62)).join('')}${pole(x, y, c * 4, 4, 4, 4, 1.2)}`;
export const NABORY_LISTOV = {
  sudoku: { LISTY: SUDOKU, svgKarty: () => karta('Судоку', 'играть и распечатать', `${pole(16, 18, 58, 4, 2, 2, 1.2)}${[[1, '', 3, ''], ['', 4, '', 2], [2, '', 4, ''], ['', 3, '', 1]].map((r, i) => r.map((d, j) => (d ? cifra(d, 16 + (j + 0.5) * 14.5, 18 + (i + 0.5) * 14.5, 10) : '')).join('')).join('')}${kart('reshil', 75.5, 34, 33)}`), svgGlavnaya: () => glavnaya(odin(SUDOKU, 'sudoku-9x9-legkie-1'), odin(SUDOKU, 'sudoku-s-kartinkami-zveri'), odin(SUDOKU, 'sudoku-6x6-legkie')) },
  filvordy: { LISTY: FILVORDY, svgKarty: () => karta('Филворды', 'найди слова на поле', `${bukvy('КОШЛИСКАГУЗАБЬЕР', 16, 18, 14.5, [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1]])}${kart('krossvord', 75.5, 33, 33)}`), svgGlavnaya: () => glavnaya(odin(FILVORDY, 'naydi-slova-kosmos'), odin(FILVORDY, 'filvord-pticy'), odin(FILVORDY, 'filvord-zhivotnye-lesa')) },
  'yaponskie-krossvordy': { LISTY: YAPONSKIE, svgKarty: () => karta('Японские кроссворды', 'играть и распечатать', `${gotovyy(17, 16, 18, 58)}${kart('yaponskiy', 75.5, 33, 33)}`), svgGlavnaya: () => glavnaya(odin(YAPONSKIE, 'yaponskiy-krossvord-15x15-1'), odin(YAPONSKIE, 'yaponskiy-krossvord-5x5-1'), odin(YAPONSKIE, 'yaponskiy-krossvord-10x10-1')) },
};
const ZHIVYE = [...new Set(TEMY.flatMap((q) => q[2]))]; const MEDVED = ['dumaet', 'reshil', 'krossvord', 'yaponskiy'];
export async function gotovit() {
  const a = ZHIVYE.filter((k) => existsSync(`site/shablony/zagadki/kartinki/${k}.webp`)); if (a.length !== ZHIVYE.length) throw new Error(`нет картинок: ${ZHIVYE.filter((k) => !a.includes(k))}`);
  await zagruzit('zagadki', a); await zagruzit('sudoku', MEDVED); for (const k of [...a, ...MEDVED]) est.add(k);
}
for (const { LISTY } of Object.values(NABORY_LISTOV)) for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((q) => q[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
