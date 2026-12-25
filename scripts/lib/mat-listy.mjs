// Листы страниц «Дроби» и «Уравнения»: памятки, стена дробей, круги долей, задания по видам и классам, задачи.
import { chasti, kusochki } from '../../site/js/engine/drob-pokaz.js';
import { vSvg } from '../../site/js/engine/list.js';
import { chert, listyZadaniy, setka } from '../../site/js/engine/mat-list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { DROBI, URAVNENIYA, posev, zadaniya } from '../../site/js/engine/zadaniya-mat.js';
import { DROBI_ZADACHI, UR_ZADACHI } from './mat-teksty.mjs';
import { P, sheet, text } from './listy.mjs';
import { f1, kartinka, naStole, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';
import { imya, krug, ramka } from './zony-listy.mjs';

const [KR, SIN, SER] = ['#c2185b', '#1f5fae', '#777777'];
const risuj = (l) => tekst(vSvg(l));
const list = (l) => sheet(P, risuj(l.filter((q) => q.t !== 'книжкой.рф')));
const cvet = (c) => ` style="fill:${c}"`;
const d = (c, z) => ({ c: String(c), z: String(z) });
/** Строка с дробями: слева от x или по центру. */
const ryad = (r, x, y, size, o) => risuj(chasti(r, x, y, size, o).list);
const poCentru = (r, x, y, size, o) => { const w = chasti(r, 0, 0, size, o).w; return ryad(r, x - w / 2, y, size, o); };

/** Перенос строк: смешанное число и предлог не отрываем. */
const perenos = (t, w, size) => {
  const out = ['']; const s = t.replace(/(\d) (\d+\/\d)/g, '$1\u00a0$2').replace(/ – /g, '\u00a0– ').replace(/(^| )([А-ЯЁа-яё]{1,2}) /g, '$1$2\u00a0').replace(/(\d) ([а-яё])/g, '$1\u00a0$2');
  const sh = (q) => chasti(kusochki(q.replace(/\u00a0/g, ' ')), 0, 0, size).w;
  for (const x of s.split(' ')) { const proba = `${out.at(-1)} ${x}`.trim(); if (out.at(-1) && sh(proba) > w) out.push(x); else out[out.length - 1] = proba; }
  return out.map((q) => q.replace(/\u00a0/g, ' '));
};
/** Абзац с дробями: рисунок и нижняя граница. y – верх первой строки. */
const abzac = (t, x, y, w, size, o) => {
  let svg = '';
  for (const s of perenos(t, w, size)) { const { list: l, vysoko } = chasti(kusochki(s), x, 0, size, o); const vverh = size * (vysoko ? 1.28 : 0.98); y += vverh; svg += risuj(l.map((q) => (q.t ? { ...q, y: q.y + y } : { ...q, m: [0, y, 1] }))); y += size * (vysoko ? 0.62 : 0.34); }
  return [svg, y];
};
const FONY = ['#eaf2fb', '#fff6d6', '#e9f6e6', '#fdecef'];
/** Правила карточками на одном листе: кегль подбираем под высоту. */
function pamyatka(nazvanie, chto, punkty) {
  const telo = (m) => {
    let [svg, y] = ['', 32];
    punkty.forEach(([n, t, p], i) => {
      const y0 = y; let vnutri = text(n, 19, f1(y + m * 1.55), f1(m * 1.12), 'b l', cvet(KR)); y += m * 2;
      for (const [s, o] of [[t, {}], ...(p ? [[p, { zhirno: true, c: SIN }]] : [])]) { const [a, ny] = abzac(s, 19, y, 172, m, o); vnutri += a; y = ny; }
      y += m * 0.42; svg += ramka(12, y0, 186, y - y0, FONY[i % 4]) + vnutri; y += 2.4;
    });
    return [svg, y];
  };
  let m = 6.4; while (telo(m)[1] > 286) m -= 0.05;
  if (m < 4) throw new Error(`мелко: ${nazvanie} ${m}`);
  return sheet(P, `${zagolovok(nazvanie, chto)}${telo(m)[0]}`);
}

/* ---------- Дроби: рисунки ---------- */
const CVETA = ['#ffd200', '#f7a6b8', '#a8d5f2', '#b9dfa6', '#f9c48a', '#cdb8ec', '#9fdcd0', '#f3b0d3', '#d9e08a', '#b7c6ee', '#f2b9a0', '#c5e3e6'];
const STENA = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12];
const stena = () => sheet(P, `${zagolovok('Стена дробей', 'Сравнивайте доли: чем больше частей, тем каждая меньше')}
${STENA.map((n, i) => { const [y, h, w] = [33 + i * 24.6, 23, 184 / n]; return Array.from({ length: n }, (_, j) => { const x = 13 + j * w; return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h}" fill="${CVETA[i]}" stroke="#222" stroke-width=".4"/>${n === 1 ? text('1', 105, f1(y + 15.4), 12) : poCentru([d(1, n)], x + w / 2, y + 14.6, n > 9 ? 7.4 : 8.6, { zhirno: true })}`; }).join(''); }).join('')}`);
const tochka = (cx, cy, r, i, n) => [f1(cx + r * Math.sin((2 * Math.PI * i) / n)), f1(cy - r * Math.cos((2 * Math.PI * i) / n))];
/** Круг из n долей, первые c закрашены. */
const kruglyash = (cx, cy, r, n, c, fon = '#ffd200') => (n === 1 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c ? fon : '#fff'}" stroke="#222" stroke-width=".5"/>` : Array.from({ length: n }, (_, i) => { const [x1, y1] = tochka(cx, cy, r, i, n); const [x2, y2] = tochka(cx, cy, r, i + 1, n); return `<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="${i < c ? fon : '#fff'}" stroke="#222" stroke-width=".5" stroke-linejoin="round"/>`; }).join(''));
const KRUGI = [[1, 2, 3, 4, 6, 8], [1, 5, 7, 9, 10, 12]];
const krugi = () => KRUGI.map((ns) => sheet(P, `${zagolovok('Круги с долями', 'Вырежьте круги и разрежьте по линиям. Из долей собирайте целое')}
${ns.map((n, i) => { const [cx, cy, r] = [58 + (i % 2) * 94, 77 + Math.floor(i / 2) * 86, 41]; return `${kruglyash(cx, cy, r, n, n, CVETA[Math.max(0, n - 1)])}${n === 1 ? text('1', cx, cy + 6, 17) : Array.from({ length: n }, (_, j) => { const [x, y] = tochka(cx, cy, r * (n > 8 ? 0.76 : 0.64), j + 0.5, n); return poCentru([d(1, n)], x, y + 3, n > 8 ? 6 : n > 4 ? 8 : 10, { zhirno: true }); }).join('')}`; }).join('')}`));
/** Фигуры для «закрась» и «запиши»: круг, полоска, прямоугольник в клетку. */
const figura = (vid, cx, cy, n, c, fon) => {
  if (vid === 'krug') return kruglyash(cx, cy, 20, n, c, fon);
  const [k, r] = vid === 'polosa' ? [n, 1] : [n / 2, 2]; const [w, h] = vid === 'polosa' ? [50, 20] : [48, 32];
  return Array.from({ length: n }, (_, i) => `<rect x="${f1(cx - w / 2 + ((i % k) * w) / k)}" y="${f1(cy - h / 2 + (Math.floor(i / k) * h) / r)}" width="${f1(w / k)}" height="${h / r}" fill="${i < c ? fon : '#fff'}" stroke="#222" stroke-width=".5"/>`).join('');
};
const FIG = [
  [['krug', 4, 3], ['polosa', 5, 2], ['setka', 6, 5], ['polosa', 3, 1], ['krug', 6, 1], ['setka', 8, 3], ['krug', 8, 5], ['polosa', 7, 4], ['setka', 10, 7], ['krug', 3, 2], ['setka', 12, 5], ['polosa', 9, 4]],
  [['polosa', 4, 1], ['krug', 5, 3], ['setka', 8, 7], ['krug', 2, 1], ['polosa', 6, 4], ['setka', 10, 3], ['setka', 12, 7], ['krug', 10, 9], ['polosa', 8, 5], ['krug', 9, 4], ['polosa', 10, 6], ['setka', 6, 2]],
];
const figury = (nazv, chto, spisok, zadanie) => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? `${nazv}: ответы` : nazv, chto)}${imya(otv, 34)}
${spisok.map(([v, n, c], i) => { const [cx, cy] = [43 + (i % 3) * 62, 61.5 + Math.floor(i / 3) * 61]; const podpis = otv || zadanie === 'zakras' ? poCentru([d(c, n)], cx, cy + 32.4, 9.6, { zhirno: true, ...(otv && zadanie !== 'zakras' ? { c: KR } : {}) }) : `<rect x="${cx - 8}" y="${f1(cy + 22.6)}" width="16" height="6" rx="1" fill="#fff" stroke="#8a8a8a" stroke-width=".4"/><path d="M${cx - 9} ${f1(cy + 30.2)}h18" stroke="#222" stroke-width=".5"/><rect x="${cx - 8}" y="${f1(cy + 31.8)}" width="16" height="6" rx="1" fill="#fff" stroke="#8a8a8a" stroke-width=".4"/>`; return `${figura(v, cx, cy, n, otv || zadanie !== 'zakras' ? c : 0, CVETA[i % 9])}${podpis}`; }).join('')}`));
const LUCHI = [[1, 2, [1]], [1, 4, [1, 3]], [1, 5, [2, 4]], [1, 8, [3, 5, 7]], [2, 3, [2, 4, 5]], [2, 4, [2, 5, 7]], [2, 6, [1, 5, 9]], [3, 2, [1, 3, 5]]];
const luchi = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Дроби на числовом луче: ответы' : 'Дроби на числовом луче', 'Отметь на луче точками каждую дробь. Делений между 0 и 1 столько, сколько показывает знаменатель')}${imya(otv, 34)}
${LUCHI.map(([ed, z, t], i) => { const y = 58 + i * 30; const w = 166 / ed; const mest = (q) => f1(18 + (q * w) / z); return `${text(`${i + 1}`, 10, y + 1.4, 4, 's')}<path d="M18 ${y}H193M190 ${y - 1.6}l3.500 1.600l-3.500 1.600${Array.from({ length: ed * z + 1 }, (_, j) => `M${mest(j)} ${y - (j % z ? 1.8 : 3)}v${j % z ? 3.6 : 6}`).join('')}" fill="none" stroke="#222" stroke-width=".5"/>${Array.from({ length: ed + 1 }, (_, j) => text(`${j}`, mest(j * z), y + 9, 5.4)).join('')}${otv ? t.map((q) => `<circle cx="${mest(q)}" cy="${y}" r="1.700" fill="${KR}"/>${poCentru([d(q, z)], Number(mest(q)), y - 8, 6, { zhirno: true, c: KR })}`).join('') : ryad(t.flatMap((q, j) => [...(j ? [',  '] : []), d(q, z)]), 18, y - 10, 6.4, { zhirno: true })}`; }).join('')}`));
/** Равные дроби: пропущено одно число. */
function ravnye(n0) {
  posev(n0); const q = zadaniya(DROBI, ['sokratit'], 48).filter((x) => { const [a, b] = [x.usl[0], x.otv[0]]; return Number(a.z) <= 60 && Number(a.z) !== Number(b.z); }).slice(0, 24); posev();
  return [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Равные дроби: ответы' : 'Равные дроби', 'Впиши пропущенное число: числитель и знаменатель умножают и делят на одно и то же')}${imya(otv, 34)}
${q.map((x, i) => { const [cx, y] = [24 + (i % 3) * 62, 56 + Math.floor(i / 3) * 29.6]; const v = i % 4; const [a, b] = v < 2 ? [x.otv[0], x.usl[0]] : [x.usl[0], x.otv[0]]; const pole = { ...b, [v % 2 ? 'c' : 'z']: otv ? b[v % 2 ? 'c' : 'z'] : '' }; const s = 9; const l = chasti([a, ' = '], cx, y, s); const xx = cx + l.w; const cel = chasti([b], xx, y, s, otv ? { zhirno: true, c: KR } : {}); const kletka = !otv ? `<rect x="${f1(xx + 0.6)}" y="${f1(v % 2 ? y - 12.4 : y - 2)}" width="13" height="8.200" rx="1" fill="#fff" stroke="#8a8a8a" stroke-width=".4"/>` : ''; void pole; return `${text(`${i + 1})`, cx - 10, y - 1.4, 4, 's l')}${risuj(l.list)}${otv ? risuj(cel.list) : `${text(b[v % 2 ? 'z' : 'c'], f1(xx + 7), f1(v % 2 ? y + 4.4 : y - 4.8), 7.8, '')}<path d="M${f1(xx)} ${f1(y - 3.1)}h14.200" stroke="#222" stroke-width=".55"/>${kletka}`}`; }).join('')}`));
}
const PRAVILA_DROBEY = [
  ['Что показывает дробь', 'Знаменатель внизу: на сколько равных частей разделили. Числитель вверху: сколько таких частей взяли.', 'Круг разделили на 8 частей, закрасили 3. Закрашено 3/8 круга.'],
  ['Сокращение', 'Раздели числитель и знаменатель на одно и то же число.', '18/24 = 3/4 (разделили на 6)'],
  ['Целая часть', 'Раздели числитель на знаменатель. Частное – целая часть, остаток – новый числитель.', '17/5 = 3 2/5, потому что 17 : 5 = 3 (ост. 2)'],
  ['Неправильная дробь', 'Целую часть умножь на знаменатель и прибавь числитель.', '3 2/5 = 17/5, потому что 3 · 5 + 2 = 17'],
  ['Сравнение', 'Знаменатели одинаковые: больше та, у которой больше числитель. Числители одинаковые: больше та, у которой меньше знаменатель.', '5/8 > 3/8, а 1/3 > 1/8'],
  ['Сложение и вычитание', 'Приведи дроби к общему знаменателю. Числители сложи или вычти, знаменатель оставь.', '3/4 + 5/6 = 9/12 + 10/12 = 19/12 = 1 7/12'],
  ['Умножение', 'Числитель умножь на числитель, знаменатель на знаменатель.', '2/3 · 5/8 = 10/24 = 5/12'],
  ['Деление', 'Вторую дробь переверни и умножь.', '3/4 : 2/5 = 3/4 · 5/2 = 15/8 = 1 7/8'],
  ['Дробь от числа', 'Число раздели на знаменатель и умножь на числитель.', '3/8 от 56: 56 : 8 = 7, 7 · 3 = 21'],
  ['Число по его дроби', 'Раздели на числитель и умножь на знаменатель.', '5/6 пути – это 20 км. 20 : 5 = 4, 4 · 6 = 24 км'],
];
/** Ответ с маленькой буквы, если это не имя из условия. */
const otvetTekst = ({ u, o }) => (` ${u}`.includes(` ${o.slice(0, 3)}`) ? o : o[0].toLowerCase() + o.slice(1));
/** Задачи: пять на листе, место для решения в клетку, в конце решения. */
const zadachi = (vse, nazv, chto, kart, reshenie) => {
  const po = Array.from({ length: Math.ceil(vse.length / 5) }, (_, i) => vse.slice(i * 5, i * 5 + 5));
  const listy = po.map((c, l) => {
    const [a, b] = [kart[l * 2], kart[l * 2 + 1]]; const m = 5.2; const h = 50;
    return sheet(P, `${zagolovok(nazv, chto)}${imya(false, 34)}${c.map((q, i) => { const y = 39 + i * h; const k = i === 1 ? a : i === 3 ? b : null; const w = k ? 144 : 174; const [svg, ny] = abzac(q.u, 23, y, w, m); const rows = Math.floor((y + h - 3 - ny - 2) / 5); return `${krug(`${l * 5 + i + 1}`, 16, y + 4.6, 4.2)}${svg}${k ? kartinka(k, 170, y - 1, 28) : ''}${risuj([setka(23, ny + 1.6, k ? 29 : 35, Math.min(rows, 7))])}`; }).join('')}`);
  });
  const otvety = (m, ot, po) => { let y = 33; let s = ''; vse.slice(ot, po).forEach((q, i) => { s += text(`${ot + i + 1}`, 14, f1(y + m * 1.1), f1(m), 'b', cvet(SER)); for (const t of reshenie(q)) { const [a, ny] = abzac(t, 20, y, 178, m); s += a; y = ny; } const [o, ny] = abzac(`Ответ: ${otvetTekst(q)}`, 20, y, 178, m, { zhirno: true, c: KR }); s += o; y = ny + m * 0.42; }); return [s, y]; };
  const kegl = (ot, po) => { let m = 5; while (otvety(m, ot, po)[1] > 285) m -= 0.05; return m; };
  const chasti2 = kegl(0, vse.length) < 3.8 ? [[0, 5], [5, vse.length]] : [[0, vse.length]]; const m = Math.min(...chasti2.map((q) => kegl(...q)));
  if (m < 3.6) throw new Error(`мелко: ${nazv} ${m}`);
  return [...listy, ...chasti2.map((q) => sheet(P, `${zagolovok(`${nazv}: решения`, 'Сверьте не только ответ, но и ход')}${otvety(m, ...q)[0]}`))];
};

/* ---------- Дроби: список ---------- */
const poVidu = (razdel, nabor, vidy, n, nomer, nazv, chto, ok = () => true) => { posev(nomer); const q = zadaniya(nabor, vidy, n * 12).filter(ok).slice(0, n); posev(); if (q.length < n) throw new Error(`${nazv}: ${q.length} из ${n}`); return listyZadaniy(razdel, q, nazv, chto).map(list); };
const RESHI = 'Реши примеры. Ответ сократи, выдели целую часть';
const VIDY_DROBEY = [
  ['sokrashchenie-drobey', 'sokratit', 54, 'Сокращение дробей', 'Раздели числитель и знаменатель на одно и то же число'],
  ['vydelit-celuyu-chast', 'smeshannoe', 54, 'Выдели целую часть', 'Раздели числитель на знаменатель с остатком'],
  ['nepravilnaya-drob', 'nepravilnaya', 54, 'Запиши неправильной дробью', 'Целую часть умножь на знаменатель и прибавь числитель'],
  ['sravnenie-drobey', 'sravnit', 54, 'Сравнение дробей', 'Впиши в кружок знак: меньше, больше или равно'],
  ['slozhenie-odinakovye-znamenateli', 'odinakovye', 32, 'Дроби с одинаковыми знаменателями', RESHI],
  ['slozhenie-raznye-znamenateli', 'raznye', 32, 'Дроби с разными знаменателями', 'Приведи к общему знаменателю, потом складывай или вычитай'],
  ['smeshannye-chisla', 'smeshannye', 32, 'Сложение и вычитание смешанных чисел', RESHI],
  ['umnozhenie-drobey', 'umnozhenie', 32, 'Умножение дробей', 'Сократи до умножения: числа будут меньше'],
  ['delenie-drobey', 'delenie', 32, 'Деление дробей', 'Вторую дробь переверни и умножь'],
  ['drob-ot-chisla', 'ot_chisla', 32, 'Дробь от числа', 'Раздели на знаменатель, умножь на числитель'],
  ['chislo-po-ego-drobi', 'chislo_po', 32, 'Число по его дроби', 'Раздели на числитель, умножь на знаменатель'],
];
const ZAD_DROBI = [
  ['Дробь от числа', 'zadachi-drob-ot-chisla', 'Задачи: найти дробь от числа', ['kniga', 'muzey', 'yabloki', 'dorozhka']],
  ['Число по дроби', 'zadachi-chislo-po-drobi', 'Задачи: найти число по его дроби', ['kniga', 'dorozhka', null, 'karta']],
  ['Какую часть составляет', 'zadachi-kakuyu-chast', 'Задачи: какую часть составляет', [null, 'uchenik', 'lenta', 'velosiped']],
  ['Сложение и вычитание', 'zadachi-slozhenie-drobey', 'Задачи на сложение и вычитание дробей', ['lenta', null, null, 'apelsiny']],
  ['Движение и работа', 'zadachi-dvizhenie-drobi', 'Задачи на движение и работу с дробями', ['dorozhka', 'velosiped', 'lenta', 'zabor']],
  ['Составные в 3–4 действия', 'zadachi-na-drobi-slozhnye', 'Задачи на дроби в несколько действий', ['kniga', 'muka', 'monety', 'velosiped']],
];
const est = new Set();
const kart = (a) => a.map((k) => (est.has(k) ? k : null));
const reshDrobi = (q) => (q.r.length === 1 ? q.r : q.r.map((t, i) => `${i + 1}) ${t}`));
export const DROBI_LISTY = [
  { id: 'pamyatka-drobi', r: 'pamyatki', n: 'Памятка: все правила о дробях', alt: 'десять правил с примерами на двух листах', t: 'Все правила о дробях', listy: () => [pamyatka('Дроби: что нужно знать', 'Сокращение, целая часть, сравнение', PRAVILA_DROBEY.slice(0, 5)), pamyatka('Дроби: действия', 'Сложение, вычитание, умножение, деление и две главные задачи', PRAVILA_DROBEY.slice(5))] },
  { id: 'stena-drobey', r: 'pamyatki', n: 'Стена дробей', alt: 'цветные полоски от целого до двенадцатых долей', t: 'Стена дробей', listy: () => [stena()] },
  { id: 'krugi-s-dolyami', r: 'pamyatki', n: 'Круги с долями: вырезать', alt: 'двенадцать цветных кругов, разделённых на равные доли', t: 'Круги с долями', listy: krugi },
  { id: 'zakras-drob', r: 'pamyatki', n: 'Закрась дробь', alt: 'двенадцать фигур и дробь под каждой', t: 'Закрась дробь', listy: () => figury('Закрась дробь', 'Закрась столько частей, сколько показывает числитель', FIG[0], 'zakras') },
  { id: 'zapishi-drob', r: 'pamyatki', n: 'Запиши дробь по рисунку', alt: 'двенадцать фигур с закрашенными частями и место для записи', t: 'Запиши дробь по рисунку', listy: () => figury('Запиши дробь по рисунку', 'Сверху – сколько закрашено, снизу – сколько частей всего', FIG[1], 'zapishi') },
  { id: 'drobi-na-luche', r: 'pamyatki', n: 'Дроби на числовом луче', alt: 'восемь лучей с делениями, на которых нужно отметить дроби', t: 'Дроби на числовом луче', listy: luchi },
  { id: 'ravnye-drobi', r: 'zadaniya', n: 'Равные дроби: впиши число', alt: 'двадцать четыре равенства с пропуском и ответы', t: 'Равные дроби', listy: () => ravnye(77) },
  ...VIDY_DROBEY.map(([id, vid, n, t, chto], i) => ({ id, r: 'zadaniya', n: `${t}: ${n} ${n % 10 === 4 || n % 10 === 2 ? 'примера' : 'примеров'}`, alt: `два листа заданий, ответы${n < 50 ? ' с решением' : ''}`, t, listy: () => poVidu('drobi', DROBI, [vid], n, 100 + i, t, chto) })),
  { id: 'vse-deystviya-s-drobyami', r: 'zadaniya', n: 'Все действия с дробями: 48 примеров', alt: 'три листа вперемешку, ответы с решением', t: 'Все действия с дробями', listy: () => poVidu('drobi', DROBI, ['raznye', 'umnozhenie', 'delenie', 'smeshannye'], 48, 200, 'Все действия с дробями', RESHI) },
  ...ZAD_DROBI.map(([tip, id, n, k]) => ({ id, r: 'zadachi', n: n.replace('Задачи: ', 'Задачи: '), alt: 'десять задач с местом для решения и решения', t: n, listy: () => zadachi(DROBI_ZADACHI.filter((q) => q.tip === tip), n, 'Реши задачу, запиши действия и ответ', kart(k), reshDrobi) })),
];

/* ---------- Уравнения ---------- */
const SHEST = [
  ['Неизвестное слагаемое', 'Чтобы найти слагаемое, из суммы вычти известное слагаемое.', 'x + 18 = 45', 'x = 45 − 18', 'x = 27'],
  ['Неизвестное уменьшаемое', 'Чтобы найти уменьшаемое, к разности прибавь вычитаемое.', 'x − 16 = 29', 'x = 29 + 16', 'x = 45'],
  ['Неизвестное вычитаемое', 'Чтобы найти вычитаемое, из уменьшаемого вычти разность.', '64 − x = 38', 'x = 64 − 38', 'x = 26'],
  ['Неизвестный множитель', 'Чтобы найти множитель, произведение раздели на известный множитель.', '7 · x = 56', 'x = 56 : 7', 'x = 8'],
  ['Неизвестное делимое', 'Чтобы найти делимое, частное умножь на делитель.', 'x : 6 = 9', 'x = 9 · 6', 'x = 54'],
  ['Неизвестный делитель', 'Чтобы найти делитель, делимое раздели на частное.', '72 : x = 8', 'x = 72 : 8', 'x = 9'],
];
const plakat = () => sheet(P, `${zagolovok('Как решать уравнения: шесть правил', 'Назови, что неизвестно, вспомни правило, сделай проверку')}
${SHEST.map(([n, t, a, b, c], i) => { const y = 32 + i * 42.4; const f = i < 3 ? '#eaf2fb' : '#fff6d6'; return `${ramka(12, y, 186, 39.6, f)}${krug(`${i + 1}`, 22, y + 10, 6)}${vpisat(n, 33, y + 12.4, 7.6, 100, 'b l')}${abzac(t, 18, y + 17.4, 108, 6)[0]}<rect x="132" y="${y + 3}" width="62" height="33.600" rx="2" fill="#fff" stroke="#8a8a8a" stroke-width=".4"/>${[a, b, c].map((s, j) => text(s, 139, f1(y + 12.4 + j * 9.6), 7.2, j === 2 ? 'b l' : 'l', j === 2 ? cvet(KR) : '')).join('')}`; }).join('')}`);
const kartochki = () => sheet(P, `<path class="cut" d="M105 6V291M8 102H202M8 196H202"/>
${SHEST.map(([n, t, a, b, c], i) => { const [x, y] = [10 + (i % 2) * 97, 9 + Math.floor(i / 2) * 94]; return `${ramka(x, y, 91, 88, i < 3 ? '#eaf2fb' : '#fff6d6')}${vpisat(n, x + 45.5, y + 13, 7, 82)}${abzac(t, x + 6, y + 18, 80, 5.8)[0]}${[a, b, c].map((s, j) => text(s, x + 45.5, y + 56 + j * 12, 9.4, j === 2 ? 'b' : '', j === 2 ? cvet(KR) : '')).join('')}`; }).join('')}`);
const KVADRATNOE = [
  ['Общий вид', 'ax² + bx + c = 0, число a не равно нулю. Выпиши a, b и c вместе со знаками.', '2x² − 7x + 3 = 0: a = 2, b = −7, c = 3'],
  ['Дискриминант', 'D = b² − 4ac. Он показывает, сколько корней.', 'D = (−7)² − 4 · 2 · 3 = 49 − 24 = 25'],
  ['D больше нуля: два корня', 'К числу −b прибавь корень из D, а потом вычти его. Каждый раз раздели на 2a.', 'x = (7 − 5)/4 = 1/2 и x = (7 + 5)/4 = 3'],
  ['D равен нулю: один корень', 'Раздели −b на 2a.', 'x² − 6x + 9 = 0: D = 0, x = 6/2 = 3'],
  ['D меньше нуля', 'Действительных корней нет.', 'x² + 2x + 5 = 0: D = 4 − 20 = −16'],
  ['Нет слагаемого с x', 'Вырази x² и извлеки корень. Корней два: положительный и отрицательный.', '2x² − 50 = 0, x² = 25, x = 5 или x = −5'],
  ['Нет свободного числа', 'Вынеси x за скобки. Произведение равно нулю, если один из множителей равен нулю.', 'x² − 4x = 0, x(x − 4) = 0, x = 0 или x = 4'],
  ['Теорема Виета, если a = 1', 'Сумма корней равна −b, произведение равно c.', 'x² − 5x + 6 = 0: 2 + 3 = 5, 2 · 3 = 6, корни 2 и 3'],
];
const SEDMOY = [
  ['1. Раскрой скобки', 'Число перед скобкой умножь на каждое слагаемое. Перед скобкой минус – все знаки внутри меняются.', '3(x − 2) = 3x − 6, а 8 − (x − 5) = 8 − x + 5'],
  ['2. Собери x слева, числа справа', 'Переносишь слагаемое через знак «равно» – меняешь его знак.', '5x + 4 = 2x + 19, 5x − 2x = 19 − 4'],
  ['3. Приведи подобные', 'Сложи слагаемые с x и отдельно числа.', '3x = 15'],
  ['4. Раздели на число при x', 'Обе части делим на одно и то же число, не равное нулю.', 'x = 15 : 3, x = 5'],
  ['5. Проверь', 'Подставь ответ в самое первое уравнение.', '5 · 5 + 4 = 29 и 2 · 5 + 19 = 29. Верно'],
  ['Если есть дроби', 'Умножь обе части на общий знаменатель, и дроби исчезнут.', 'x/2 + x/3 = 5, умножаем на 6: 3x + 2x = 30, x = 6'],
  ['Если x исчез', 'Получилось 0 = 7: корней нет. Получилось 0 = 0: подходит любое число.', 'x + 1 = x + 2: корней нет'],
];
const p = (re) => (q) => re.test(q.primer);
const PO_KLASSAM = [
  [2, 'neizvestnoe-slagaemoe', 'Неизвестное слагаемое', (q) => q.tip === 'slagaemoe'],
  [2, 'neizvestnoe-umenshaemoe-vychitaemoe', 'Неизвестное уменьшаемое и вычитаемое', (q) => q.tip !== 'slagaemoe'],
  [2, 'uravneniya-2-klass', 'Уравнения, 2 класс', () => true],
  [3, 'neizvestnyy-mnozhitel', 'Неизвестный множитель', (q) => q.tip === 'mnozhitel'],
  [3, 'neizvestnoe-delimoe-delitel', 'Неизвестное делимое и делитель', (q) => ['delimoe', 'delitel'].includes(q.tip)],
  [3, 'uravneniya-3-klass', 'Уравнения, 3 класс', () => true],
  [4, 'uravneniya-4-klass', 'Уравнения, 4 класс', p(/^x \+/)],
  [4, 'uravneniya-v-dva-deystviya', 'Уравнения в два действия', p(/^(?!x \+|.*\()/)],
  [4, 'uravneniya-so-skobkami', 'Уравнения со скобками', p(/\(/)],
  [5, 'uravneniya-s-desyatichnymi-drobyami', 'Уравнения с десятичными дробями', p(/,/)],
  [5, 'uravneniya-s-drobyami', 'Уравнения с обыкновенными дробями', p(/\//)],
  [5, 'uravneniya-5-klass', 'Уравнения, 5 класс', () => true],
  [6, 'proporcii', 'Пропорции', p(/^x\//)],
  [6, 'uravneniya-otricatelnye-chisla', 'Уравнения с отрицательными числами', p(/−/)],
  [6, 'uravneniya-6-klass', 'Уравнения, 6 класс', () => true],
  [7, 'uravneniya-x-v-obeih-chastyah', 'Уравнения с x в обеих частях', p(/^[^(/]+x[^(/]*=[^(/]*x/)],
  [7, 'uravneniya-7-klass', 'Уравнения, 7 класс', () => true],
  [8, 'nepolnye-kvadratnye-uravneniya', 'Неполные квадратные уравнения', p(/x²( [−+] \d*x = 0| − \d+ = 0)/)],
  [8, 'kvadratnye-uravneniya', 'Квадратные уравнения', p(/x² [−+] \d*x [−+] /)],
];
const klass = (k) => `${k} класс`;
const obshchee = (t, k) => (/класс/.test(t) ? t : `${t}, ${klass(k)}`);
const ZAD_UR = [[3, [null, 'korobochki', 'kopilka', null]], [4, ['kniga', 'korobochki', null, 'mashina']], [5, ['lenta', 'kuvshin', 'kniga', 'tkan']], [6, ['tetrad', null, null, 'cvety']], [7, ['korobochki', null, 'kniga', 'monety']]];
const reshUr = (q) => [`Пусть x – ${q.x[0].toLowerCase()}${q.x.slice(1)}. ${q.ur}`, q.r.join(', ')];
export const UR_LISTY = [
  { id: 'shest-pravil-uravneniya', r: 'pamyatki', n: 'Плакат: шесть правил', alt: 'как найти слагаемое, уменьшаемое, вычитаемое, множитель, делимое и делитель', t: 'Уравнения: шесть правил', listy: () => [plakat()] },
  { id: 'kartochki-pravila-uravneniy', r: 'pamyatki', n: 'Карточки с правилами: вырезать', alt: 'шесть карточек, на каждой правило и решённый пример', t: 'Карточки с правилами уравнений', listy: () => [kartochki()] },
  { id: 'pamyatka-lineynye-uravneniya', r: 'pamyatki', n: 'Памятка: уравнения в 7 классе', alt: 'раскрыть скобки, перенести, привести подобные, разделить, проверить', t: 'Памятка: линейные уравнения', listy: () => [pamyatka('Как решать уравнение по шагам', 'Линейные уравнения: скобки, перенос, подобные слагаемые', SEDMOY)] },
  { id: 'pamyatka-kvadratnye-uravneniya', r: 'pamyatki', n: 'Памятка: квадратные уравнения', alt: 'дискриминант, формула корней, неполные уравнения, теорема Виета', t: 'Памятка: квадратные уравнения', listy: () => [pamyatka('Квадратные уравнения', 'Дискриминант, корни, неполные уравнения и теорема Виета', KVADRATNOE)] },
  ...PO_KLASSAM.map(([k, id, t, ok], i) => ({ id, r: `k${k}`, n: `${obshchee(t, k)}: 20 уравнений`, alt: 'два листа в клетку и ответы с решением', t: obshchee(t, k), listy: () => poVidu('uravn', URAVNENIYA, [String(k)], 20, 300 + i, obshchee(t, k), 'Реши уравнение и сделай проверку', ok) })),
  ...ZAD_UR.map(([k, kk]) => ({ id: `zadachi-na-uravneniya-${k}-klass`, r: 'zadachi', n: `Задачи на составление уравнений, ${klass(k)}`, alt: 'десять задач с местом для решения и решения', t: `Задачи на составление уравнений, ${klass(k)}`, listy: () => zadachi(UR_ZADACHI.filter((q) => q.k === k), `Задачи на составление уравнений, ${klass(k)}`, 'Обозначь неизвестное буквой x, составь уравнение и реши его', kart(kk), reshUr) })),
];

const pervyy = (a, id, s = 0) => a.find((q) => q.id === id).listy()[s];
const karta = (kuski) => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kuski}</svg>`;
export const NABORY_LISTOV = {
  drobi: { LISTY: DROBI_LISTY, svgKarty: () => karta(`${kruglyash(38, 42, 20, 4, 3)}${poCentru([d(3, 4), ' + ', d(1, 4), ' = 1'], 82, 45, 11, { zhirno: true })}${vpisat('Дроби', 60, 84, 17, 92)}${vpisat('калькулятор и листы', 60, 98, 8.4, 92)}`), svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, pervyy(DROBI_LISTY, 'slozhenie-raznye-znamenateli'))}${naStole(104, 192, 188, -6, pervyy(DROBI_LISTY, 'krugi-s-dolyami'))}${naStole(272, 186, 222, 1, stena())}${karandash(18, 330, -14, '#2f7d4f')}`) },
  uravneniya: { LISTY: UR_LISTY, svgKarty: () => karta(`${text('x + 18 = 45', 60, 36, 13)}${text('x = 45 − 18', 60, 52, 13, '')}${text('x = 27', 60, 68, 13, 'b', cvet(KR))}${vpisat('Уравнения', 60, 90, 14, 92)}${vpisat('решение с объяснением', 60, 102, 8, 92)}`), svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, pervyy(UR_LISTY, 'uravneniya-3-klass'))}${naStole(104, 192, 188, -6, kartochki())}${naStole(272, 186, 222, 1, plakat())}${karandash(18, 330, -14, '#2f7d4f')}`) },
};
export const KARTINKI = [...new Set([...ZAD_DROBI.flatMap((q) => q[3]), ...ZAD_UR.flatMap((q) => q[1])])].filter(Boolean);
export async function gotovit() { const { existsSync } = await import('node:fs'); for (const k of KARTINKI) if (existsSync(`site/shablony/drobi/kartinki/${k}.webp`)) est.add(k); if (est.size) await zagruzit('drobi', [...est]); }
void [chert, shirina];
for (const { LISTY } of Object.values(NABORY_LISTOV)) for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((q) => q[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
