// Пропорция: неизвестный член, проверка, прямая и обратная зависимость, деление в отношении, масштаб, проценты. Счёт в точных дробях.
const nod = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d === 0n) throw new Error('На ноль делить нельзя.'); if (d < 0n) { n = -n; d = -d; } const g = nod(n, d) || 1n; return { n: n / g, d: d / g }; };
const um = (a, b) => Q(a.n * b.n, a.d * b.d); const del = (a, b) => Q(a.n * b.d, a.d * b.n); const plus = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d); export const rovno = (a, b) => a.n === b.n && a.d === b.d; const menshe = (a, b) => a.n * b.d < b.n * a.d;
/** Число из строки: 3; 2,5; 3/4; 1 1/2. Пусто, x или ? – null. */
export function chit(t) {
  const s = String(t ?? '').trim().replace(/[−–]/g, '-').replace(/[\u00a0\u202f]/g, ' '); if (!s || /^[xх?]$/i.test(s)) return null; const ne = () => new Error(`«${String(t).trim().slice(0, 20)}» – не число. Пишите так: 12, 2,5 или 3/4.`); if (s.length > 24) throw ne();
  let m = s.match(/^(-?)(\d+) +(\d+) *\/ *(\d+)$/); if (m) { const z = Q(BigInt(m[2]) * BigInt(m[4]) + BigInt(m[3]), m[4]); return m[1] ? Q(-z.n, z.d) : z; } m = s.match(/^(-?\d+) *\/ *(\d+)$/); if (m) return Q(m[1], m[2]);
  const k = s.replace(/ /g, '').replace(',', '.'); m = k.match(/^(-?)(\d*)(?:\.(\d+))?$/); if (!m || !(m[2] || m[3])) throw ne(); const dr = m[3] ?? ''; const z = Q(BigInt((m[2] || '0') + dr), 10n ** BigInt(dr.length)); return m[1] ? Q(-z.n, z.d) : z;
}
const razr = (s) => (s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, ' ') : s);
/** Число для показа: целое, конечная десятичная или смешанная дробь (^{числитель}⁄_{знаменатель}). */
export function pok(q) {
  const mi = q.n < 0n ? '−' : ''; const n = q.n < 0n ? -q.n : q.n; if (q.d === 1n) return mi + razr(String(n)); let d = q.d; let k2 = 0; let k5 = 0; while (d % 2n === 0n) { d /= 2n; k2 += 1; } while (d % 5n === 0n) { d /= 5n; k5 += 1; } const k = Math.max(k2, k5);
  if (d === 1n && k <= 5) { const s = String((n * 10n ** BigInt(k)) / q.d).padStart(k + 1, '0'); return `${mi}${razr(s.slice(0, -k))},${s.slice(-k)}`; } const w = n / q.d; return `${mi}${w ? `${razr(String(w))} ` : ''}^{${n % q.d}}⁄_{${q.d}}`;
}
const sk = (q) => (q.n < 0n ? `(${pok(q)})` : pok(q)); const kr = (a, b) => `${sk(a)} · ${sk(b)}`; const vse = (V) => V.map((v) => (v === null || typeof v === 'object' ? v : chit(v)));

/* ---------- Пропорция ---------- */
export const zapis = (V, x = 'x') => { const [a, b, c, d] = vse(V).map((q) => (q === null ? x : sk(q))); return `${a} : ${b} = ${c} : ${d}`; };
/** a : b = c : d. Пустой член находится; если заполнены все четыре – проверка. */
export function proporciya(...V) {
  const [a, b, c, d] = vse(V); const M = [a, b, c, d]; const p = [0, 1, 2, 3].filter((i) => M[i] === null); if (p.length > 1) throw new Error('Оставьте пустым только одно поле – то число, которое нужно найти.'); if (M.some((q) => q && q.n === 0n)) throw new Error('Впишите числа, кроме нуля: на ноль делить нельзя.');
  if (!p.length) { const [k, s] = [um(a, d), um(b, c)]; const da = rovno(k, s); return { verna: da, shagi: [`Крайние члены: ${kr(a, d)} = ${pok(k)}`, `Средние члены: ${kr(b, c)} = ${pok(s)}`, da ? 'Произведения равны: пропорция верная' : 'Произведения разные: это не пропорция'] }; }
  const i = p[0]; const kray = i === 0 || i === 3; const [m, n, dr] = kray ? [b, c, i === 0 ? d : a] : [a, d, i === 1 ? c : b]; const pr = um(m, n); const x = del(pr, dr); const N = [...M]; N[i] = x; const X = (q) => (q === null ? 'x' : sk(q));
  return { x, shagi: [zapis(M), `Произведение крайних членов равно произведению средних: ${X(a)} · ${X(d)} = ${X(b)} · ${X(c)}`, `x = ${kr(m, n)} : ${sk(dr)} = ${pok(pr)} : ${sk(dr)} = ${pok(x)}`, `Проверка: ${kr(N[0], N[3])} = ${pok(um(N[0], N[3]))} и ${kr(N[1], N[2])} = ${pok(um(N[1], N[2]))}`] };
}
/** Задача на зависимость: было a1 – b1, стало a2 – x. vid: pr – прямая, ob – обратная. */
export function zavisimost({ vid, a1, b1, a2 }) {
  const [p, q, r] = vse([a1, b1, a2]); if (!p || !q || !r) throw new Error('Заполните три числа: первую пару и новое значение.'); if ([p, q, r].some((z) => z.n <= 0n)) throw new Error('Здесь нужны числа больше нуля.'); const pr = vid === 'pr'; const rost = menshe(p, r); const o = rost ? del(r, p) : del(p, r); const raz = `в ${pok(o)} раза`.replace(/ раза$/, o.d === 1n && (o.n % 10n === 0n || o.n % 10n > 4n || (o.n % 10n === 1n && o.n !== 1n) || (o.n % 100n > 10n && o.n % 100n < 20n)) ? ' раз' : ' раза');
  const x = pr ? del(um(r, q), p) : del(um(p, q), r); const slovo = rovno(p, r) ? 'Первая величина не изменилась, вторая тоже' : `Первая величина ${rost ? 'выросла' : 'уменьшилась'} ${raz}, значит, вторая ${rost === pr ? 'вырастет' : 'уменьшится'} во столько же раз`;
  return { x, shagi: [pr ? 'Зависимость прямая: пары стоят в одном порядке' : 'Зависимость обратная: вторую пару переворачиваем', pr ? `${pok(p)} : ${pok(r)} = ${pok(q)} : x` : `${pok(p)} : ${pok(r)} = x : ${pok(q)}`, pr ? `x = ${kr(r, q)} : ${pok(p)} = ${pok(x)}` : `x = ${kr(p, q)} : ${pok(r)} = ${pok(x)}`, slovo] };
}
/** Отношение из строки «2 : 3 : 5». */
export function chitOtn(t) { const A = String(t ?? '').split(/[:;]/).map(chit); if (A.length < 2 || A.length > 6 || A.some((q) => !q || q.n <= 0n)) throw new Error('Впишите отношение через двоеточие, например 2 : 3 или 1 : 4 : 5. От двух до шести частей.'); return A; }
/** Наименьшие целые числа в том же отношении. */
export function sokratit(A) { const z = A.reduce((m, q) => (m / nod(m, q.d)) * q.d, 1n); const N = A.map((q) => (q.n * z) / q.d); const g = N.reduce(nod); return N.map((n) => n / g); }
/** Разделить число в отношении. Без числа – только упростить. */
export function otnoshenie({ N, t }) {
  const A = chitOtn(t); const S = sokratit(A); const n = N === null || N === undefined || N === '' ? null : typeof N === 'object' ? N : chit(N); const ish = A.map(pok).join(' : '); const pro = S.map((q) => pok(Q(q))).join(' : '); const sh = ish === pro ? [`Отношение ${ish} уже в самых простых числах`] : [`${ish} = ${pro}`]; const vsego = S.reduce((a, b) => a + b, 0n);
  if (n === null) return { prostoe: pro, shagi: [...sh, `Всего частей: ${S.join(' + ')} = ${vsego}`] }; if (n.n <= 0n) throw new Error('Делить нужно число больше нуля.'); const dolya = del(n, Q(vsego)); const D = S.map((q) => um(dolya, Q(q)));
  return { prostoe: pro, chasti: D, shagi: [...sh, `Всего частей: ${S.join(' + ')} = ${vsego}`, `Одна часть: ${pok(n)} : ${vsego} = ${pok(dolya)}`, ...D.map((q, i) => `${pok(dolya)} · ${S[i]} = ${pok(q)}`), `Проверка: ${D.map(pok).join(' + ')} = ${pok(D.reduce(plus))}`] };
}
/** Масштаб 1 : M, расстояние на карте в см, на местности в км. Пустое находится. */
export function masshtab({ M, k, m }) {
  const [a, b, c] = vse([M, k, m]); if ([a, b, c].filter((q) => q === null).length !== 1) throw new Error('Оставьте пустым одно поле: масштаб, расстояние на карте или на местности.'); if ([a, b, c].some((q) => q && q.n <= 0n)) throw new Error('Здесь нужны числа больше нуля.'); const T = Q(100000);
  if (c === null) { const s = um(a, b); return { chto: 'm', x: del(s, T), shagi: [`1 см на карте – это ${pok(a)} см на местности`, `${pok(b)} · ${pok(a)} = ${pok(s)} см`, `В 1 км 100 000 см: ${pok(s)} : 100 000 = ${pok(del(s, T))} км`] }; } const s = um(c, T);
  if (b === null) return { chto: 'k', x: del(s, a), shagi: [`${pok(c)} км = ${pok(s)} см`, `1 : ${pok(a)} = x : ${pok(s)}`, `x = ${pok(s)} : ${pok(a)} = ${pok(del(s, a))} см`] }; return { chto: 'M', x: del(s, b), shagi: [`${pok(c)} км = ${pok(s)} см`, `${pok(b)} : ${pok(s)} = 1 : x`, `x = ${pok(s)} : ${pok(b)} = ${pok(del(s, b))}, масштаб 1 : ${pok(del(s, b))}`] };
}
/** Проценты через пропорцию: число – 100 %, часть – P %. Пустое находится. */
export function procenty({ A, B, P }) { const [a, b, p] = vse([A, B, P]); if ([a, b, p].filter((q) => q === null).length !== 1) throw new Error('Оставьте пустым одно поле: число, часть или проценты.'); const r = proporciya(a, b, Q(100), p); return { chto: a === null ? 'A' : b === null ? 'B' : 'P', x: r.x, shagi: [`${a === null ? 'x' : pok(a)} – это 100 %`, `${b === null ? 'x' : pok(b)} – это ${p === null ? 'x' : pok(p)} %`, r.shagi[0], r.shagi[2]] }; }

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Пропорция – это равенство двух отношений.', true, 'Например, 2 : 3 = 8 : 12.'], ['В пропорции a : b = c : d числа a и d – крайние члены.', true, 'А числа b и c – средние.'], ['Средние члены пропорции можно поменять местами.', true, 'Их произведение не изменится.'], ['Произведение крайних членов равно сумме средних.', false, 'Оно равно произведению средних.'],
  ['3 : 4 = 9 : 12 – верная пропорция.', true, '3 · 12 = 36 и 4 · 9 = 36.'], ['2 : 5 = 6 : 10 – верная пропорция.', false, '2 · 10 = 20, а 5 · 6 = 30.'], ['Скорость и время на одном и том же пути связаны прямой зависимостью.', false, 'Обратной: чем больше скорость, тем меньше время.'], ['При обратной зависимости одна величина растёт, а другая уменьшается во столько же раз.', true, 'Например, число рабочих и срок работы.'],
  ['Стоимость покупки прямо пропорциональна количеству товара.', true, 'Если цена не меняется: вдвое больше товара – вдвое дороже.'], ['Масштаб 1 : 100 000 значит, что 1 см на карте – это 1 км.', true, '100 000 см = 1000 м = 1 км.'], ['Отношение 12 : 18 равно 2 : 3.', true, 'Оба числа разделили на 6.'], ['Если 40 конфет разделить в отношении 3 : 5, получится 12 и 28.', false, 'Частей 8, одна часть – 5 конфет: 15 и 25.'],
  ['Чтобы найти крайний член, произведение средних делят на другой крайний.', true, 'Это следует из основного свойства пропорции.'], ['Отношение показывает, на сколько одно число больше другого.', false, 'Оно показывает, во сколько раз больше или какую часть составляет.'], ['Процент от числа можно найти с помощью пропорции.', true, 'Всё число – 100 %, искомая часть – нужный процент.'], ['Рост ребёнка прямо пропорционален его возрасту.', false, 'В 10 лет рост не вдвое больше, чем в 5.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'найди x'], ['2', 'верна ли пропорция'], ['3', 'прямая и обратная зависимость'], ['4', 'раздели в отношении'], ['5', 'масштаб'], ['6', 'верно – неверно']];
const PRYAM = [[(a, b, c) => `За ${a} кг яблок заплатили ${b} ₽. Сколько рублей стоят ${c} кг?`, [[3, 360, 5], [4, 500, 6], [2, 190, 7], [5, 700, 8]]], [(a, b, c) => `На ${a} л бензина машина проезжает ${b} км. Сколько километров она проедет на ${c} л?`, [[8, 100, 20], [6, 75, 16], [5, 60, 12], [10, 125, 24]]], [(a, b, c) => `За ${a} ч насос накачивает ${b} м³ воды. Сколько кубометров он накачает за ${c} ч?`, [[2, 30, 7], [4, 50, 6], [5, 40, 8], [3, 24, 10]]]];
const OBRAT = [[(a, b, c) => `${a} рабочих выполнят заказ за ${b} дней. За сколько дней его выполнят ${c} рабочих?`, [[6, 10, 12], [8, 9, 6], [5, 12, 10], [9, 8, 6]]], [(a, b, c) => `Со скоростью ${a} км/ч путь занимает ${b} ч. Сколько часов займёт тот же путь со скоростью ${c} км/ч?`, [[60, 4, 80], [90, 2, 60], [50, 6, 75], [40, 6, 60]]], [(a, b, c) => `${a} насосов наполняют бассейн за ${b} ч. За сколько часов его наполнят ${c} насосов?`, [[6, 4, 8], [5, 8, 10], [9, 4, 6], [10, 6, 12]]]];
const otv = (q, e = '') => ({ verno: (t) => { try { const v = chit(String(t).replace(/^[^=]*=/, '').replace(/\s*(₽|руб[а-я.]*|км|см|м³|ч|дн[а-я]*|%)\s*$/i, '')); return v !== null && rovno(v, q); } catch { return false; } }, otvet: `${pok(q)}${e}` });
export function zadachaPn(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 6);
  if (vid === 1) { let a; let b; do { a = ot(2, 9); b = ot(2, 9); } while (a === b || Number(nod(BigInt(a), BigInt(b))) > 1); const k = ot(2, 6); const m = ot(1, 4); const D = rnd() < 0.35 ? 10n : 1n; const V = [Q(a * m, D), Q(b * m, D), Q(a * k), Q(b * k)]; const i = ot(0, 3); const x = V[i]; V[i] = null; return { vopros: `Найдите x: ${zapis(V)}`, ...otv(x), razbor: proporciya(...V).shagi }; }
  if (vid === 2) { const a = ot(2, 9); const b = ot(2, 9) + (rnd() < 0.5 ? 1 : 0); const k = ot(2, 6); const da = rnd() < 0.5; const V = [Q(a), Q(b), Q(a * k), Q(b * k + (da ? 0 : vz([-1, 1, 2])))]; return { vopros: `Верна ли пропорция ${zapis(V)}?`, verno: (s) => (da ? /^\s*(да|верн|\+)/i : /^\s*(нет|неверн|не верн|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: proporciya(...V).shagi }; }
  if (vid === 3) { const pr = rnd() < 0.5; const [f, L] = vz(pr ? PRYAM : OBRAT); const [a1, b1, a2] = vz(L).map((q) => Q(q)); const r = zavisimost({ vid: pr ? 'pr' : 'ob', a1, b1, a2 }); return { vopros: f(pok(a1), pok(b1), pok(a2)), ...otv(r.x), razbor: r.shagi }; }
  if (vid === 4) { const [a, b] = vz([[2, 3], [3, 5], [1, 4], [3, 4], [2, 7], [5, 3], [4, 5], [1, 6]]); const k = ot(2, 12); const N = Q((a + b) * k); const r = otnoshenie({ N, t: `${a}:${b}` }); const i = ot(0, 1); return { vopros: `Число ${pok(N)} разделили в отношении ${a} : ${b}. Чему равна ${i ? 'вторая' : 'первая'} часть?`, ...otv(r.chasti[i]), razbor: r.shagi }; }
  if (vid === 5) { const M = vz([25000, 50000, 100000, 200000, 300000, 500000, 1000000]); const k = vz([2, 3, 4, 5, 6, 8, 2.5, 4.5]); const K = chit(String(k)); const r = masshtab({ M: Q(M), k: K }); if (rnd() < 0.5) return { vopros: `Масштаб карты 1 : ${pok(Q(M))}. Расстояние на карте ${pok(K)} см. Сколько километров на местности?`, ...otv(r.x, ' км'), razbor: r.shagi }; const o = masshtab({ M: Q(M), m: r.x }); return { vopros: `Масштаб карты 1 : ${pok(Q(M))}. На местности ${pok(r.x)} км. Сколько это сантиметров на карте?`, ...otv(o.x, ' см'), razbor: o.shagi }; }
  const [q, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${q}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
