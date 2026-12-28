// «Строение атома»: протоны, нейтроны, электроны и слои любого элемента, изотопа и иона, рисунок модели, задания.
import { ELEMENTS } from './mendeleev.js';
import { atom, blok, chastica, ion, sloi, zaryad } from './elektrony.js';

const el = (z) => ELEMENTS[z - 1]; const sklon = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
export const protonov = (n) => `${n} ${sklon(n, 'протон', 'протона', 'протонов')}`; export const neytronov = (n) => `${n} ${sklon(n, 'нейтрон', 'нейтрона', 'нейтронов')}`; export const elektronov = (n) => `${n} ${sklon(n, 'электрон', 'электрона', 'электронов')}`; const sloyov = (n) => `${n} ${sklon(n, 'слой', 'слоя', 'слоёв')}`;
/** Изотопы: массовое число, доля в природе (%) или пояснение, своё название. */
export const IZOTOPY = { H: [[1, 99.98, 'протий'], [2, 0.02, 'дейтерий'], [3, 'радиоактивен', 'тритий']], He: [[3, 'следы'], [4, 99.99]], Li: [[6, 7.6], [7, 92.4]], B: [[10, 20], [11, 80]], C: [[12, 98.9], [13, 1.1], [14, 'радиоактивен']], N: [[14, 99.6], [15, 0.4]], O: [[16, 99.76], [17, 0.04], [18, 0.2]], Ne: [[20, 90.5], [21, 0.3], [22, 9.2]], Mg: [[24, 79], [25, 10], [26, 11]], Si: [[28, 92.2], [29, 4.7], [30, 3.1]], S: [[32, 95], [33, 0.8], [34, 4.2]], Cl: [[35, 75.8], [37, 24.2]], K: [[39, 93.3], [40, 'радиоактивен'], [41, 6.7]], Fe: [[54, 5.8], [56, 91.8], [57, 2.1], [58, 0.3]], Cu: [[63, 69], [65, 31]], U: [[234, 'радиоактивен'], [235, 'радиоактивен, 0,7 %'], [238, 'радиоактивен, 99,3 %']] };
/** Массовое число для расчёта: округлённая атомная масса, у хлора – частый изотоп. */
export const massovoe = (z) => (z === 17 ? 35 : z === 29 ? 64 : Math.round(el(z).massSchool));
const POHOZHI = { С: 'C', О: 'O', Н: 'H', К: 'K', В: 'B', Р: 'P', М: 'M', Т: 'T', а: 'a', е: 'e', о: 'o', с: 'c' }; const latin = (t) => (/^[СОНКВРМТ][аеос]?(?![а-яё])/.test(t) ? t.replace(/^[СОНКВРМТ][аеос]?/, (q) => [...q].map((x) => POHOZHI[x]).join('')) : t);
const nadstr = (t) => t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (q) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(q));
/** «Натрий», «Cl-37», «углерод-14», «S2-», «26» и массовое число отдельно → { z, q, A }. */
export function razobrat(t, a = '') {
  const s = nadstr(String(t ?? '')).trim(); if (!s) throw new Error('Впишите знак, название или номер элемента.'); let A = String(a ?? '').trim(); let r = null;
  const m = s.match(/^([A-Za-zА-Яа-яЁё]+)\s*[-–−]?\s*(\d{1,3})$/) ?? s.match(/^(\d{1,3})\s*([A-Za-zА-Яа-яЁё]+)$/)?.map((x, i, q) => (i === 1 ? q[2] : i === 2 ? q[1] : x));
  if (m) { r = chastica(latin(m[1])); A ||= m[2]; } else r = chastica(latin(s));
  if (A && !/^\d{1,3}$/.test(A)) throw new Error('Массовое число – целое, например 14.'); const { z, q } = r; const ch = A ? Number(A) : massovoe(z);
  if (ch < z) throw new Error(`Массовое число не меньше числа протонов. У элемента ${el(z).symbol} протонов ${z}.`); if (ch > Math.max(3, z * 3)) throw new Error(`Слишком большое массовое число: у элемента ${el(z).symbol} ${protonov(z)}, столько нейтронов ядро не удержит.`);
  return { z, q, A: ch, svoya: Boolean(A) };
}
export const slova = (z) => el(z).name.toLowerCase();
/** Полный разбор частицы. */
export function razbor(t, a) {
  const { z, q, A, svoya } = razobrat(t, a); const e = el(z); const n = A - z; const el0 = z - q; const S = sloi(q ? ion(z, q) : atom(z)).filter((x) => x); const b = blok(z); const gl = b === 's' || b === 'p'; const P = [];
  P.push(`Номер элемента в таблице Менделеева – ${z}. Значит, в ядре ${protonov(z)}, заряд ядра +${z}.`);
  P.push(svoya ? `Массовое число ${A}. Нейтронов: ${A} − ${z} = ${n}.` : z === 17 ? 'Атомная масса хлора 35,5, потому что в природе смешаны изотопы 35 и 37. Берём частый изотоп: нейтронов 35 − 17 = 18.' : `Атомная масса, округлённая до целого, – ${A}. Нейтронов: ${A} − ${z} = ${n}.`);
  P.push(q ? `Заряд иона ${zaryad(q)}: атом ${q > 0 ? 'отдал' : 'принял'} ${elektronov(Math.abs(q))}. Электронов: ${z} ${q > 0 ? '−' : '+'} ${Math.abs(q)} = ${el0}.` : `Атом не заряжен, поэтому электронов столько же, сколько протонов: ${el0}.`);
  if (el0) P.push(`Электроны расположены на ${sloyov(S.length).replace('слой', 'слое').replace('слоя', 'слоях').replace('слоёв', 'слоях')}: ${S.join(', ')}.${q ? '' : ` Период ${e.period} – ${sloyov(e.period)}${gl && z > 2 ? `, группа ${e.schoolGroup} – ${elektronov(S.at(-1))} на внешнем слое` : ''}.`}`); else P.push('Электронов не осталось, это голое ядро.');
  return { z, q, A, n, e: el0, S, imya: e.name, znak: e.symbol, zapis: `${e.symbol}${q ? zaryad(q) : ''}`, period: e.period, gruppa: e.schoolGroup, shagi: P, izotopy: IZOTOPY[e.symbol] ?? null };
}

/* ---------- Рисунок модели ---------- */
export const CVET = { p: '#e0503c', n: '#a7afb9', e: '#2f6fd0', s: '#8892a0' };
/** Кружки модели вокруг (0; 0): слои, ядро из частиц, электроны. vid – 's' слой, 'p' протон, 'n' нейтрон, 'e' электрон, 'y' ядро одним кругом. */
export function model(p, n, S, { R = 50, yr = R * (S.length > 3 ? 0.2 : 0.26), er = R * 0.05, klaster = p + n <= 45, elektrony = true } = {}) {
  const K = []; S.forEach((_, i) => { const r = yr * 1.25 + (R - yr * 1.25) * ((i + 1) / S.length); K.push({ vid: 's', x: 0, y: 0, r }); });
  const N = p + n; if (klaster) { const c = N === 1 ? 0 : yr / Math.sqrt(N); const pr = N === 1 ? yr * 0.6 : Math.min(yr * 0.5, c * 1.02); for (let i = N - 1; i >= 0; i--) { const a = i * 2.39996; const r = N === 2 ? pr * 0.95 : c * Math.sqrt(i + 0.5); K.push({ vid: Math.floor(((i + 1) * p) / N + 1e-9) > Math.floor((i * p) / N + 1e-9) ? 'p' : 'n', x: N === 2 ? (i ? pr * 0.9 : -pr * 0.9) : r * Math.cos(a), y: N === 2 ? 0 : r * Math.sin(a), r: pr }); } } else K.push({ vid: 'y', x: 0, y: 0, r: yr });
  if (elektrony) S.forEach((k, i) => { const r = yr * 1.25 + (R - yr * 1.25) * ((i + 1) / S.length); for (let j = 0; j < k; j++) { const a = ((-90 + i * 24 + (360 * j) / k) * Math.PI) / 180; K.push({ vid: 'e', x: r * Math.cos(a), y: r * Math.sin(a), r: Math.min(er, (Math.PI * r) / k * 0.8) }); } });
  return K;
}
/** Модель для страницы. */
export function modelSvg(d) {
  const K = model(d.z, d.n, d.S); const f = (x) => Math.round(x * 100) / 100; const KR = K.map((k) => `<circle cx="${f(k.x)}" cy="${f(k.y)}" r="${f(k.r)}" ${k.vid === 's' ? `fill="none" stroke="${CVET.s}" stroke-width="0.6"` : `fill="${k.vid === 'y' ? CVET.p : CVET[k.vid]}" stroke="#fff" stroke-width="0.3"`}/>`).join('');
  return `<svg class="at-model" viewBox="-55 -55 110 110" role="img" aria-label="Модель: ${d.zapis.replace(/[\^{}]/g, '')}, в ядре ${protonov(d.z)} и ${neytronov(d.n)}, электроны по слоям ${d.S.join(', ') || 0}">${KR}${K.some((k) => k.vid === 'y') ? `<text x="0" y="3" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">+${d.z}</text>` : ''}</svg>`;
}

/* ---------- Задания ---------- */
export const PRIMERY = ['натрий', 'углерод', 'кислород', 'хлор', 'железо', 'C-14', 'Cl-37', 'Na+', 'S2-', 'уран'];
export const UTVERZHDENIYA = [['Атом состоит из ядра и электронов', true, 'в ядре – протоны и нейтроны'], ['Заряд ядра равен числу нейтронов', false, 'он равен числу протонов'], ['Номер элемента равен числу протонов', true, 'у натрия № 11 – 11 протонов'], ['В атоме протонов столько же, сколько электронов', true, 'поэтому атом не заряжен'], ['Нейтрон заряжен отрицательно', false, 'нейтрон не имеет заряда'], ['Почти вся масса атома сосредоточена в ядре', true, 'электрон почти в 2000 раз легче протона'], ['У изотопов разное число протонов', false, 'разное число нейтронов'], ['На первом слое помещается не больше 2 электронов', true, 'на втором – не больше 8'], ['Номер периода равен числу электронных слоёв', true, 'натрий: 3-й период, 3 слоя'], ['У иона Na⁺ 11 электронов', false, 'атом отдал один, осталось 10'], ['У фтора и хлора на внешнем слое по 7 электронов', true, 'оба в группе VII А'], ['Массовое число – это сумма протонов и электронов', false, 'сумма протонов и нейтронов'], ['Углерод-12 и углерод-14 – изотопы', true, 'протонов 6, нейтронов 6 и 8'], ['Ядро занимает почти весь объём атома', false, 'диаметр ядра меньше примерно в 100 000 раз']];
export const ZADANIYA = [['0', 'всё вперемешку'], ['c', 'протоны, нейтроны, электроны'], ['s', 'электронные слои'], ['i', 'изотопы и ионы']];
const iz = (a, r) => a[Math.min(a.length - 1, Math.floor(r() * a.length))]; const GL20 = Array.from({ length: 20 }, (_, i) => i + 1); const IONY = [[11, 1], [12, 2], [13, 3], [19, 1], [20, 2], [3, 1], [9, -1], [17, -1], [8, -2], [16, -2], [35, -1], [7, -3]];
const chislo = (n) => (t) => t.replace(/[^\d]/g, '') === String(n) && !/[-−]/.test(t); const tot = (z) => (t) => { try { const q = chastica(t); return q.z === z && !q.q; } catch { return false; } };
export function zadacha(u = '0', r = Math.random) {
  const v = u === '0' ? iz(['c', 's', 'i'], r) : u;
  if (v === 'c') { const z = iz([...GL20, 26, 30, 35, 47, 53, 79, 82], r); const d = razbor(String(z)); const [chto, n, k] = iz([['протонов', d.z, 0], ['нейтронов', d.n, 1], ['электронов', d.e, 2]], r); return { vopros: `Сколько ${chto} в атоме элемента ${d.imya.toLowerCase()} (${d.znak}, № ${z}${k === 1 ? `, массовое число ${d.A}` : ''})?`, verno: chislo(n), otvet: String(n), razbor: k === 1 ? [`Нейтронов: ${d.A} − ${z} = ${n}.`] : [d.shagi[0], ...(k ? [d.shagi[2]] : [])] }; }
  if (v === 's') { const z = iz(GL20.slice(2), r); const d = razbor(String(z)); if (r() < 0.5) return { vopros: `Электроны атома расположены по слоям так: ${d.S.join(', ')}. Какой это элемент?`, verno: tot(z), otvet: `${d.imya.toLowerCase()}, ${d.znak}`, razbor: [`Всего электронов: ${d.S.join(' + ')} = ${z}. Столько же протонов, значит, номер элемента ${z}.`] }; return { vopros: `Сколько электронов на внешнем слое атома: ${d.imya.toLowerCase()}, № ${z}?`, verno: chislo(d.S.at(-1)), otvet: String(d.S.at(-1)), razbor: [`Электронов ${z}. По слоям: ${d.S.join(', ')}.`] }; }
  if (r() < 0.5) { const s = iz(Object.keys(IZOTOPY), r); const [A] = iz(IZOTOPY[s], r); const d = razbor(s, String(A)); return { vopros: `Сколько нейтронов в ядре изотопа ${d.imya.toLowerCase()}-${A} (№ ${d.z})?`, verno: chislo(d.n), otvet: String(d.n), razbor: [`Массовое число ${A} – это протоны и нейтроны вместе. ${A} − ${d.z} = ${d.n}.`] }; }
  const [z, q] = iz(IONY, r); const e = z - q; return { vopros: `Сколько электронов у иона ${el(z).symbol}${zaryad(q)} (№ ${z})?`, verno: chislo(e), otvet: String(e), razbor: [`У атома ${elektronov(z)}. Ион ${q > 0 ? 'отдал' : 'принял'} ${Math.abs(q)}: ${z} ${q > 0 ? '−' : '+'} ${Math.abs(q)} = ${e}.`] };
}
export { el, zaryad };
