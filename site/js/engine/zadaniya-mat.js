// Примеры с дробями и уравнения по классам. Условие придумывает эта программа, а ответ всегда считает решатель.
// Задание: { usl: кусочки условия, otv: кусочки ответа, primer: строка для решателя, v: неверные ответы с подсказкой [{ r, h }] }.
import { nod, reshit as resheniyeDrobi } from './drobi.js';
import { reshit as resheniyeUravneniya } from './uravneniya.js';

let sluchay = Math.random;
/** Для готовых листов: один и тот же номер даёт одни и те же задания. */
export const posev = (n) => { if (n === undefined) { sluchay = Math.random; return; } let s = n; sluchay = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const cel = (a, b) => a + Math.floor(sluchay() * (b - a + 1));
const iz = (a) => a[cel(0, a.length - 1)];
export const peremeshat = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = cel(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const nd = (a, b) => Number(nod(BigInt(a), BigInt(b)));
const nk = (a, b) => (a / nd(a, b)) * b;

/* ---------- Дроби ---------- */
const d = (c, z) => ({ c: String(c), z: String(z) });
const sm = (w, c, z) => (w ? { w: String(w), c: String(c), z: String(z) } : d(c, z));
/** Число n/z как в ответе: сокращено, целая часть выделена. */
const chislo = (n, z) => { const g = nd(Math.abs(n), z) || 1; n /= g; z /= g; const a = Math.abs(n); const m = n < 0 ? ['−'] : []; return z === 1 ? [...m, String(a)] : [...m, a > z ? sm(Math.floor(a / z), a % z, z) : d(a, z)]; };
const stroka = (r) => r.map((q) => (typeof q === 'string' ? q : `${q.w ? `${q.w} ` : ''}${q.c}/${q.z}`)).join('');
/** Правильная несократимая дробь со знаменателем из списка. */
const prostaya = (zn) => { for (;;) { const z = iz(zn); const c = cel(1, z - 1); if (nd(c, z) === 1) return [c, z]; } };
const MAL = [2, 3, 4, 5, 6, 8, 10]; const SRED = [3, 4, 5, 6, 7, 8, 9, 10, 12];
const primer = (a, znak, b) => [...a, ` ${znak} `, ...b];
const KLYUCH = { '+': '+', '−': '-', '·': '*', ':': ':' };
/** Пример решает решатель; скобки нужны, чтобы деление на дробь не слилось. */
const reshi = (a, znak, b) => resheniyeDrobi(`(${stroka(a)}) ${KLYUCH[znak]} (${stroka(b)})`);
const zadanie = (a, znak, b, v) => ({ usl: primer(a, znak, b), otv: reshi(a, znak, b).otvet, primer: `(${stroka(a)}) ${KLYUCH[znak]} (${stroka(b)})`, v });

export const DROBI = {
  sokratit: { n: 'Сократить дробь', k: 5, vopros: 'Сократите дробь до конца.', gen() {
    const [c, z] = prostaya(SRED); const m = iz([2, 3, 4, 5, 6, 7, 8]); const del = [2, 3].find((x) => m % x === 0 && m > x);
    return { usl: [d(c * m, z * m)], otv: [d(c, z)], primer: `${c * m}/${z * m}`, v: [...(del ? [{ r: [d((c * m) / del, (z * m) / del)], h: 'Эту дробь ещё можно сократить.' }] : []), { r: [d(c, z * m)], h: 'Делить нужно и числитель, и знаменатель.' }, { r: [d(c * m, z)], h: 'Делить нужно и числитель, и знаменатель.' }, { r: [d(c + 1, z + 1)], h: 'Числитель и знаменатель делим на одно и то же число, а не вычитаем.' }] };
  } },
  smeshannoe: { n: 'Выделить целую часть', k: 5, vopros: 'Запишите смешанным числом.', gen() {
    const z = iz(SRED); const w = cel(1, 9); let c = cel(1, z - 1); while (nd(c, z) > 1) c = cel(1, z - 1); const n = w * z + c;
    return { usl: [d(n, z)], otv: [sm(w, c, z)], primer: `${n}/${z}`, v: [{ r: [sm(w, c, n)], h: 'Знаменатель не меняется: он показывает размер доли.' }, { r: [sm(c, w, z)], h: 'Частное – это целая часть, а остаток – числитель.' }, { r: [sm(w + 1, c, z)], h: `Сколько раз ${z} помещается в ${n}?` }] };
  } },
  nepravilnaya: { n: 'Записать неправильной дробью', k: 5, vopros: 'Запишите неправильной дробью.', gen() {
    const z = iz(SRED); const w = cel(1, 9); let c = cel(1, z - 1); while (nd(c, z) > 1) c = cel(1, z - 1);
    return { usl: [sm(w, c, z)], otv: [d(w * z + c, z)], primer: null, v: [{ r: [d(w + c, z)], h: 'Целую часть сначала умножаем на знаменатель, потом прибавляем числитель.' }, { r: [d(w * c + z, z)], h: 'Умножаем целую часть на знаменатель, а не на числитель.' }, { r: [d(w * z, c)], h: 'Знаменатель остаётся прежним.' }, { r: [d(w * z - c, z)], h: 'Числитель прибавляем, а не вычитаем.' }] };
  } },
  sravnit: { n: 'Сравнить дроби', k: 5, vopros: 'Какой знак поставить?', znaki: true, gen() {
    let [a, b] = [prostaya(SRED), prostaya(SRED)]; const vid = cel(0, 3);
    if (vid === 0) { do b = [cel(1, a[1] - 1), a[1]]; while (b[0] === a[0] && a[1] > 2); }
    if (vid === 1) b = [a[0], iz(SRED.filter((z) => z > a[0] && z !== a[1])) ?? a[1]];
    if (vid === 2 && sluchay() < 0.35) { const m = cel(2, 4); b = [a[0] * m, a[1] * m]; }
    while (a[0] === b[0] && a[1] === b[1]) b = prostaya(SRED);
    const z = Math.sign(a[0] * b[1] - b[0] * a[1]); const znak = z < 0 ? '<' : z > 0 ? '>' : '=';
    const h = a[1] === b[1] ? 'Знаменатели одинаковые: больше та дробь, у которой больше числитель.' : a[0] === b[0] ? 'Числители одинаковые: чем больше знаменатель, тем мельче доля.' : 'Приведите дроби к общему знаменателю и сравните числители.';
    return { usl: [d(...a), ' … ', d(...b)], otv: [znak], sravnit: [`${a[0]}/${a[1]}`, `${b[0]}/${b[1]}`], v: ['<', '>', '='].filter((x) => x !== znak).map((r) => ({ r: [r], h })) };
  } },
  odinakovye: { n: 'Сложение и вычитание, знаменатели одинаковые', k: 5, vopros: 'Чему равно?', gen() {
    const z = iz([5, 6, 7, 8, 9, 10, 11, 12, 15]); const plus = sluchay() < 0.5; let [a, b] = [cel(1, z - 1), cel(1, z - 1)]; if (!plus) { while (a === b) b = cel(1, z - 1); [a, b] = [Math.max(a, b), Math.min(a, b)]; }
    const n = plus ? a + b : a - b;
    return zadanie([d(a, z)], plus ? '+' : '−', [d(b, z)], [...(plus ? [{ r: chislo(n, 2 * z), h: 'Знаменатели не складываем: доли остались такими же.' }] : [{ r: [String(n)], h: 'Знаменатель остаётся прежним.' }]), { r: chislo(plus ? Math.abs(a - b) || 1 : a + b, z), h: 'Проверьте знак действия.' }, { r: chislo(n + 1, z), h: 'Пересчитайте числители.' }, { r: chislo(n + 2, z), h: 'Пересчитайте числители.' }]);
  } },
  raznye: { n: 'Сложение и вычитание, знаменатели разные', k: 5, vopros: 'Чему равно?', gen() {
    for (;;) {
      const [a, b] = [prostaya(SRED), prostaya(SRED)]; if (a[1] === b[1] || nk(a[1], b[1]) > 72) continue;
      const plus = sluchay() < 0.5; const [x, y] = plus || a[0] * b[1] > b[0] * a[1] ? [a, b] : [b, a]; const z = nk(x[1], y[1]); const zn = plus ? 1 : -1; const n = (x[0] * z) / x[1] + (zn * y[0] * z) / y[1];
      if (n <= 0) continue;
      const v = [{ r: plus ? chislo(x[0] + y[0], x[1] + y[1]) : [d(Math.abs(x[0] - y[0]) || 1, Math.abs(x[1] - y[1]))], h: 'Числители с числителями, а знаменатели со знаменателями складывать и вычитать нельзя.' }, { r: chislo(plus ? x[0] + y[0] : Math.abs(x[0] - y[0]) || 2, z), h: 'Общий знаменатель найден, но числители тоже нужно умножить.' }, { r: chislo(n + 1, z), h: `Проверьте дополнительные множители: общий знаменатель ${z}.` }, { r: chislo(n + 2, z), h: `Проверьте дополнительные множители: общий знаменатель ${z}.` }];
      return zadanie([d(...x)], plus ? '+' : '−', [d(...y)], v);
    }
  } },
  smeshannye: { n: 'Сложение и вычитание смешанных чисел', k: 5, vopros: 'Чему равно?', gen() {
    for (;;) {
      const [a, b] = [prostaya(MAL), prostaya(MAL)]; const z = nk(a[1], b[1]); if (z > 40) continue;
      const plus = sluchay() < 0.5; const [w1, w2] = plus ? [cel(1, 7), cel(1, 7)] : [cel(3, 9), cel(1, 2)]; const zn = plus ? 1 : -1;
      const n = w1 * z + (a[0] * z) / a[1] + zn * (w2 * z + (b[0] * z) / b[1]); if (n <= 0) continue;
      const bez = Math.abs((a[0] * z) / a[1] + (zn * b[0] * z) / b[1]);
      return zadanie([sm(w1, ...a)], plus ? '+' : '−', [sm(w2, ...b)], [{ r: chislo((w1 + zn * w2) * z + bez + (plus ? z : 0), z), h: plus ? 'Дробные части дают целую только один раз.' : 'Если дробная часть меньше, занимаем одну целую.' }, { r: chislo(n + z, z), h: 'Проверьте целые части.' }, { r: chislo(n + 1, z), h: 'Проверьте дробные части.' }, { r: chislo(Math.max(1, n - 1), z), h: 'Проверьте дробные части.' }]);
    }
  } },
  umnozhenie: { n: 'Умножение дробей', k: 5, vopros: 'Чему равно?', gen() {
    const a = prostaya(SRED); if (sluchay() < 0.25) { const m = cel(2, 12); return zadanie([d(...a)], '·', [String(m)], [{ r: chislo(a[0], a[1] * m), h: 'На целое число умножаем числитель, а не знаменатель.' }, { r: chislo(a[0] + m, a[1]), h: 'Числитель умножаем, а не складываем.' }, { r: chislo(a[0] * m + 1, a[1]), h: 'Пересчитайте произведение.' }, { r: chislo(a[0] * m + a[1], a[1]), h: 'Пересчитайте произведение.' }]); }
    const b = prostaya(SRED);
    return zadanie([d(...a)], '·', [d(...b)], [{ r: chislo(a[0] * b[1], a[1] * b[0]), h: 'Переворачиваем дробь только при делении.' }, { r: chislo(a[0] + b[0], a[1] + b[1]), h: 'Числители умножаем, а не складываем.' }, { r: chislo(a[0] * b[0], nk(a[1], b[1])), h: 'Общий знаменатель здесь не нужен: знаменатели умножаем.' }, { r: chislo(a[0] * b[0] + 1, a[1] * b[1]), h: 'Пересчитайте произведение.' }]);
  } },
  delenie: { n: 'Деление дробей', k: 5, vopros: 'Чему равно?', gen() {
    const a = prostaya(SRED); if (sluchay() < 0.25) { const m = cel(2, 9); return zadanie([d(...a)], ':', [String(m)], [{ r: chislo(a[0] * m, a[1]), h: 'При делении на целое число умножаем знаменатель.' }, { r: chislo(a[1] * m, a[0]), h: 'Переворачиваем только делитель.' }, { r: chislo(a[0] + 1, a[1] * m), h: 'Пересчитайте.' }, { r: chislo(a[0], a[1] + m), h: 'Знаменатель умножаем, а не складываем.' }]); }
    let b = prostaya(SRED); while (b[0] * a[1] === a[0] * b[1]) b = prostaya(SRED);
    return zadanie([d(...a)], ':', [d(...b)], [{ r: chislo(a[0] * b[0], a[1] * b[1]), h: 'Сначала переверните вторую дробь, потом умножайте.' }, { r: chislo(a[1] * b[0], a[0] * b[1]), h: 'Переворачиваем только вторую дробь.' }, { r: chislo(a[0] * b[1] + 1, a[1] * b[0]), h: 'Пересчитайте произведение.' }, { r: chislo(a[0] * b[1] + 2, a[1] * b[0]), h: 'Пересчитайте произведение.' }]);
  } },
  ot_chisla: { n: 'Дробь от числа', k: 5, vopros: 'Сколько это?', gen() {
    const [c, z] = prostaya(SRED); const m = cel(2, 12); const vsego = z * m;
    return { usl: [d(c, z), ` от ${vsego}`], otv: [String(c * m)], primer: `${vsego} * ${c}/${z}`, v: [{ r: [String(m)], h: c === 1 ? 'Пересчитайте: число делим на знаменатель.' : `Это только одна доля, а нужно ${c}.` }, { r: [String(vsego - c * m)], h: 'Это остаток, а спрашивают саму часть.' }, { r: [String(vsego * c)], h: 'Число ещё нужно разделить на знаменатель.' }, { r: [String(c * m + c)], h: 'Сначала разделите число на знаменатель, потом умножьте на числитель.' }, { r: [String(c * m + 1)], h: 'Пересчитайте.' }] };
  } },
  chislo_po: { n: 'Число по его дроби', k: 5, vopros: 'Найдите всё число.', gen() {
    const [c, z] = prostaya(SRED); const m = cel(2, 12);
    return { usl: [d(c, z), ` числа – это ${c * m}`], otv: [String(z * m)], primer: `${c * m} : (${c}/${z})`, v: [{ r: [String(m)], h: 'Это одна доля, а в числе их столько, сколько показывает знаменатель.' }, { r: [String(c * m * z)], h: 'Сначала разделите на числитель.' }, { r: [String((z - c) * m)], h: 'Это остальная часть, а нужно всё число.' }, { r: [String(z * m + z)], h: 'Пересчитайте одну долю.' }, { r: [String(z * m + 1)], h: 'Пересчитайте.' }] };
  } },
};

/* ---------- Уравнения ---------- */
export const CHLENY = { slagaemoe: 'слагаемое', umenshaemoe: 'уменьшаемое', vychitaemoe: 'вычитаемое', mnozhitel: 'множитель', delimoe: 'делимое', delitel: 'делитель' };
/** Число для записи: минус настоящий, запятая. */
const nn = (v) => String(Math.round(v * 1e6) / 1e6).replace('-', '−').replace('.', ',');
/** Слагаемое со знаком: « + 3», « − 3». */
const so = (v, x = '') => (v < 0 ? ` − ${x && v === -1 ? '' : nn(-v)}${x}` : ` + ${x && v === 1 ? '' : nn(v)}${x}`);
const kx = (v, x = 'x') => (v === 1 ? x : v === -1 ? `−${x}` : `${nn(v)}${x}`);
const uravnenie = (t, v = [], dop = {}) => { const r = resheniyeUravneniya(t); return { usl: r.zapis[0], otv: r.otvet.flatMap((q, i) => (i ? [', ', ...q] : q)), korni: r.korni, primer: t, v: v.map(([k, h]) => ({ r: [`x = ${typeof k === 'string' ? k : nn(k)}`], h })), ...dop }; };
/** Простое уравнение на один компонент: x – корень, m – второе число. */
function komponent(tip, x, m) {
  const [t, dey, ne] = {
    slagaemoe: sluchay() < 0.5 ? [`x + ${nn(m)} = ${nn(x + m)}`, `${nn(x + m)} − ${nn(m)}`, x + 2 * m] : [`${nn(m)} + x = ${nn(x + m)}`, `${nn(x + m)} − ${nn(m)}`, x + 2 * m],
    umenshaemoe: [`x − ${nn(m)} = ${nn(x - m)}`, `${nn(x - m)} + ${nn(m)}`, x - 2 * m],
    vychitaemoe: [`${nn(m)} − x = ${nn(m - x)}`, `${nn(m)} − ${nn(m - x)}`, 2 * m - x],
    mnozhitel: sluchay() < 0.5 ? [`${nn(m)} · x = ${nn(x * m)}`, `${nn(x * m)} : ${nn(m)}`, x * m * m] : [`x · ${nn(m)} = ${nn(x * m)}`, `${nn(x * m)} : ${nn(m)}`, x * m * m],
    delimoe: [`x : ${nn(m)} = ${nn(x / m)}`, `${nn(x / m)} · ${nn(m)}`, x / m / m],
    delitel: [`${nn(m)} : x = ${nn(m / x)}`, `${nn(m)} : ${nn(m / x)}`, (m * m) / x],
  }[tip];
  const naoborot = { slagaemoe: dey.replace(' − ', ' + '), umenshaemoe: dey.replace(' + ', ' − '), vychitaemoe: dey.replace(' − ', ' + '), mnozhitel: dey.replace(' : ', ' · '), delimoe: dey.replace(' · ', ' : '), delitel: dey.replace(' : ', ' · ') }[tip];
  const h = 'Подставьте это число вместо x и проверьте, верно ли равенство.';
  return uravnenie(t, [[ne > 0 && Number.isInteger(ne * 100) ? ne : x + 3, h], [x + 1, h], [x + 10, h], [Math.max(1, x - 2), h]], { tip, dey, naoborot });
}
const SLOZH = ['slagaemoe', 'umenshaemoe', 'vychitaemoe']; const UMNOZH = ['mnozhitel', 'delimoe', 'delitel'];
const slozhenie = (predel) => { const tip = iz(SLOZH); for (;;) { const [a, b] = [cel(2, predel - 3), cel(2, predel - 3)]; if (tip === 'slagaemoe' ? a + b <= predel : a > b) return tip === 'vychitaemoe' ? komponent(tip, b, a) : komponent(tip, a, b); } };
const umnozhenie = (m = 9, p = 9) => { const tip = iz(UMNOZH); const [a, b] = [cel(2, m), cel(2, p)]; return tip === 'mnozhitel' ? komponent(tip, a, b) : tip === 'delimoe' ? komponent(tip, a * b, a) : komponent(tip, a, a * b); };
const PODST = 'Подставьте это число вместо x и проверьте, верно ли равенство.';
const okolo = (x) => peremeshat([[x + 1, PODST], [x - 1, PODST], [-x || 4, 'Проверьте знаки.'], [x + 2, PODST], [2 * x || 6, PODST]]);

export const URAVNENIYA = {
  2: { n: '2 класс: сложение и вычитание', k: '2 класс', gen: () => slozhenie(sluchay() < 0.4 ? 20 : 100) },
  3: { n: '3 класс: умножение и деление', k: '3 класс', gen: () => (sluchay() < 0.75 ? umnozhenie() : slozhenie(1000)) },
  4: { n: '4 класс: в два действия', k: '4 класс', gen() {
    const x = cel(3, 20); const [a, b] = [cel(2, 9), cel(3, 60)]; const vid = cel(0, 5);
    if (vid === 0) { const [p, q] = [cel(3, 9), cel(6, 9)]; const s = cel(5, p * q - 2); return uravnenie(`x + ${s} = ${p} · ${q}`, [[p * q + s, 'Чтобы найти слагаемое, из суммы вычитаем известное слагаемое.'], [p * q - s + 10, PODST], [p * q - s + 1, PODST]]); }
    if (vid === 1) return uravnenie(`${a} · x + ${b} = ${a * x + b}`, okolo(x).filter(([k]) => k > 0));
    if (vid === 2) return uravnenie(`${a} · x − ${Math.min(b, a * x - 1)} = ${a * x - Math.min(b, a * x - 1)}`, okolo(x).filter(([k]) => k > 0));
    if (vid === 3) { const y = a * x; const s = cel(2, y - 1); return uravnenie(`(x + ${s}) : ${a} = ${x}`, [[y + s, 'Сначала найдите всю скобку, потом слагаемое в ней.'], [y - s + 1, PODST], [y - s + 10, PODST]]); }
    if (vid === 4) return uravnenie(`${a * x + b} − ${a} · x = ${b}`, okolo(x).filter(([k]) => k > 0));
    const s = Math.min(b, x - 1) || 1; return uravnenie(`${a} · (x − ${s}) = ${a * (x - s)}`, [[x - s, 'Это значение скобки, осталось найти x.'], ...okolo(x).filter(([k]) => k > 0 && k !== x - s)]);
  } },
  5: { n: '5 класс: с десятичными и обыкновенными дробями', k: '5 класс', gen() {
    const vid = cel(0, 6);
    if (vid < 3) { const [a, b] = [cel(11, 95) / 10, sluchay() < 0.5 ? cel(11, 95) / 10 : cel(101, 495) / 100]; const tip = SLOZH[vid]; const [bol, men] = [Math.max(a, b) + 1, Math.min(a, b)]; return tip === 'vychitaemoe' ? komponent(tip, men, bol) : komponent(tip, bol, men); }
    if (vid === 3) { const [a, b] = [cel(2, 9), cel(11, 99) / 10]; return komponent('mnozhitel', b, a); }
    if (vid === 4) { const [a, b] = [iz([0.2, 0.4, 0.5, 0.8, 1.5, 2.5]), cel(2, 12)]; return komponent('delimoe', a * b, a); }
    if (vid === 5) { const [x, a, b] = [cel(11, 60) / 10, cel(2, 6), cel(5, 95) / 10]; return uravnenie(`${a} · x + ${nn(b)} = ${nn(a * x + b)}`, [[x + 0.1, PODST], [x + 1, PODST], [x * 10, 'Проверьте запятую.']]); }
    for (;;) {
      const [a, b] = [prostaya(MAL), prostaya(MAL)]; const z = nk(a[1], b[1]); if (z > 24 || a[1] === b[1]) continue; const s = (a[0] * z) / a[1] + (b[0] * z) / b[1]; if (s >= z) continue; const g = nd(s, z);
      return uravnenie(`x + ${a[0]}/${a[1]} = ${s / g}/${z / g}`, [], { v: [[s + (a[0] * z) / a[1], 'Известное слагаемое вычитаем, а не прибавляем.'], [(b[0] * z) / b[1] + 1, PODST], [(b[0] * z) / b[1] + 2, PODST]].map(([n, h]) => ({ r: ['x = ', ...chislo(n, z)], h })) });
    }
  } },
  6: { n: '6 класс: пропорции и отрицательные числа', k: '6 класс', gen() {
    const vid = cel(0, 5); const x = cel(-9, 9) || 5; const a = cel(2, 9);
    if (vid === 0) { const [p, q] = prostaya([3, 4, 5, 6, 7, 8, 9]); const m = cel(2, 9); return uravnenie(`x/${q * m} = ${p}/${q}`, [[q * m * q / nd(q * m * q, p) || 1, 'В пропорции произведение крайних членов равно произведению средних.'], [p * m + 1, PODST], [p * m + p, PODST], [p + m, PODST]]); }
    if (vid === 1) { const b = cel(2, 30); return uravnenie(`x + ${b} = ${nn(x + b)}`, okolo(x)); }
    if (vid === 2) return uravnenie(`−${a}x = ${nn(-a * x)}`, okolo(x));
    if (vid === 3) { const b = cel(-20, 20) || 7; return uravnenie(`${a}x${so(b)} = ${nn(a * x + b)}`, okolo(x)); }
    if (vid === 4) { const b = cel(2, 6); const y = cel(3, 12); return uravnenie(`${a}x + ${b}x = ${(a + b) * y}`, [[a === b ? y + 1 : y * 2, 'Сначала сложите слагаемые с x.'], ...okolo(y).filter(([k]) => k > 0)]); }
    const s = cel(1, 8) * (sluchay() < 0.5 ? -1 : 1); return uravnenie(`${a}(x${so(s)}) = ${nn(a * (x + s))}`, [[x + s || x + 3, 'Это значение скобки, осталось найти x.'], ...okolo(x)]);
  } },
  7: { n: '7 класс: x в обеих частях и скобки', k: '7 класс', gen() {
    const x = cel(-9, 9) || 4; const vid = cel(0, 4); let [a, c] = [cel(2, 9), cel(2, 9)]; while (a === c) c = cel(2, 9); const b = cel(-15, 15) || 6;
    if (vid < 2) return uravnenie(`${kx(a)}${so(b)} = ${kx(c)}${so(a * x + b - c * x)}`.replace(/ \+ 0$/, ''), okolo(x));
    if (vid === 2) { const [s, t] = [cel(1, 7), a * x]; return uravnenie(`${a}(x − ${s}) = ${kx(c)}${so(t - a * s - c * x)}`.replace(/ \+ 0$/, ''), okolo(x)); }
    if (vid === 3) { const [p, q] = iz([[2, 3], [3, 6], [2, 4], [4, 6], [3, 4], [2, 5]]); const z = nk(p, q); const m = cel(1, 4); const y = z * m; return uravnenie(`x/${p} + x/${q} = ${y / p + y / q}`, [[y + z, PODST], [y / p + y / q, 'Умножьте обе части на общий знаменатель.'], [y * 2, PODST]]); }
    const s = cel(1, 6); return uravnenie(`${a}x − ${c}(x${so(s)}) = ${nn(a * x - c * (x + s))}`, okolo(x));
  } },
  8: { n: '8 класс: квадратные уравнения', k: '8 класс', gen() {
    const vid = cel(0, 5); const para = (p, q) => { const [l, r] = p < q ? [p, q] : [q, p]; return l === r ? `x = ${nn(l)}` : `x₁ = ${nn(l)}, x₂ = ${nn(r)}`; };
    const v = (p, q) => [[-p, -q, 'Проверьте знаки: подставьте эти числа в уравнение.'], [p + 1, q, 'Одно из чисел не подходит, проверьте подстановкой.'], [p, q + 1, 'Одно из чисел не подходит, проверьте подстановкой.'], [p - 1, q - 1, 'Проверьте вычисления дискриминанта.']].map(([a, b, h]) => ({ r: [para(a, b)], h }));
    if (vid === 0) { const x = cel(2, 12); const a = iz([1, 1, 2, 3]); return uravnenie(`${kx(a, 'x²')} − ${a * x * x} = 0`, [], { v: [{ r: [`x = ${x}`], h: 'Есть ещё отрицательный корень.' }, { r: [para(-x * x, x * x)], h: 'Осталось извлечь корень.' }, ...v(-x, x)] }); }
    if (vid === 1) { const x = (cel(1, 9)) * (sluchay() < 0.5 ? -1 : 1); const a = iz([1, 1, 2, 3]); return uravnenie(`${kx(a, 'x²')}${so(-a * x, 'x')} = 0`, [], { v: [{ r: [`x = ${nn(x)}`], h: 'x = 0 тоже корень: на x делить нельзя.' }, ...v(0, x)] }); }
    let [p, q] = [cel(-9, 9), cel(-9, 9)]; while (!p || !q || p === -q) [p, q] = [cel(-9, 9), cel(-9, 9)];
    const a = vid === 2 ? iz([2, 3]) : vid === 3 ? -1 : 1;
    return uravnenie(`${kx(a, 'x²')}${so(-a * (p + q), 'x')}${so(a * p * q)} = 0`, [], { v: v(p, q) });
  } },
};
const klyuch = (q) => q.usl.map((c) => (typeof c === 'string' ? c : `${c.w ?? ''}_${c.c}/${c.z}`)).join('');
/** n разных заданий вида (или видов) из набора. */
export function zadaniya(nabor, vidy, n) {
  const bylo = new Set(); const out = [];
  for (let i = 0; out.length < n && i < n * 60; i++) {
    const vid = vidy[out.length % vidy.length]; const q = nabor[vid].gen();
    const k = klyuch(q); if (bylo.has(k)) continue;
    bylo.add(k); out.push({ ...q, vid });
  }
  return out;
}
/** Варианты ответа для тренажёра: верный и до трёх неверных, без повторов. */
export function varianty(q) {
  const bylo = new Set([stroka(q.otv)]); const v = [{ r: q.otv, verno: true, h: '' }];
  for (const x of q.v) { const k = stroka(x.r); if (v.length < 4 && !bylo.has(k)) { bylo.add(k); v.push({ ...x, verno: false }); } }
  return q.sravnit ? ['<', '=', '>'].map((z) => v.find((x) => x.r[0] === z)) : peremeshat(v);
}
