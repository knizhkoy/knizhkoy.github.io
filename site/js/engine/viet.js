// Теорема Виета: подбор корней, уравнение по корням, второй корень, выражения с корнями. Точно, в дробях [числитель, знаменатель].
import { abs, delit, drob, minus, plus, spisokChisel, sravnit, tochno, umn } from './schet.js';
import { reshitKv, uravnenie } from './diskriminant.js';

export { uravnenie };
export const Z = (x) => tochno(x); const D = (n) => [BigInt(n), 1n]; const NOL = [0n, 1n]; const otr = (x) => [-x[0], x[1]];
export const sk = (x) => (x[0] < 0n || Z(x).includes('/') ? `(${Z(x)})` : Z(x)); const celoe = (x) => x[1] === 1n;
const nodb = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };

/** Пары целых множителей числа c с суммами: [[m, n, m + n], …], |m| ≤ |n|. */
export function pary(c) {
  const n = abs(c); const P = []; if (!n || n > 1000000n) return P;
  for (let i = 1n; i * i <= n; i += 1n) if (n % i === 0n) { const k = n / i; for (const [a, b] of c > 0n ? [[i, k], [-i, -k]] : [[i, -k], [-i, k]]) P.push([a, b, a + b]); }
  return P.filter(([a, b], j) => P.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a)) === j);
}
const vMinus = (S) => (S[0] === 0n ? '0' : Z(S));
/** Решение ax² + bx + c = 0 подбором. vid: ploho | nol | net | podbor | perebros | tochno. */
export function podobrat(a, b, c) {
  if (!a[0]) return { vid: 'ploho', shagi: ['При a = 0 уравнение не квадратное, теорема Виета к нему не подходит.'] };
  const S = delit(otr(b), a); const P = delit(c, a); const r = reshitKv(a, b, c); const odin = a[0] === a[1];
  const st = [odin ? `Уравнение приведённое, a = 1. Сумма корней равна −b, произведение равно c.` : `Сумма корней −b : a = ${Z(otr(b))} : ${sk(a)} = ${Z(S)}. Произведение c : a = ${Z(c)} : ${sk(a)} = ${Z(P)}.`]; if (odin) st.push(`x₁ + x₂ = ${vMinus(S)}, x₁ · x₂ = ${Z(P)}`);
  const out = { S, P, D: r.D, r, tabl: [], nashli: null, vyr: r.vid === 'net' ? [] : vyrazheniya(S, P) };
  if (r.vid === 'net') return { ...out, vid: 'net', shagi: [...st, `Дискриминант ${Z(r.D)} меньше нуля. Действительных корней нет, поэтому подбирать нечего.`] };
  if (!c[0]) { const x = S; return { ...out, vid: 'nol', nashli: x[0] ? [NOL, x] : [NOL, NOL], shagi: [...st, `Произведение равно нулю, значит, один корень 0. Второй равен сумме: ${Z(x)}.`] }; }
  const otvet = (x) => `Проверка: ${Z(x[0])} + ${sk(x[1])} = ${Z(S)}, ${Z(x[0])} · ${sk(x[1])} = ${Z(P)}`;
  if (celoe(S) && celoe(P)) {
    const T = pary(P[0]); const j = T.findIndex((q) => q[2] === S[0]);
    if (j >= 0) { const x = [D(T[j][0]), D(T[j][1])].sort(sravnit); return { ...out, vid: 'podbor', tabl: T, j, nashli: x, shagi: [...st, znaki(S, P), `Ищем пару множителей числа ${Z(P)} с суммой ${Z(S)}: это ${Z(x[0])} и ${Z(x[1])}.`, otvet(x)] }; }
  } else {
    const m = [a, b, c].reduce((q, x) => (q * x[1]) / nodb(q, x[1]), 1n); let [A, B, C] = [a, b, c].map((x) => (x[0] * m) / x[1]); const g = nodb(nodb(A, B), C) * (A < 0n ? -1n : 1n); A /= g; B /= g; C /= g;
    const T = pary(A * C); const j = T.findIndex((q) => q[2] === -B);
    if (j >= 0) {
      const y = [T[j][0], T[j][1]]; const x = y.map((q) => drob(q, A)).sort(sravnit);
      return { ...out, vid: 'perebros', tabl: T, j, nashli: x, shagi: [...st, ...(m !== 1n || g !== 1n ? [`Приводим к целым числам: ${uravnenie(D(A), D(B), D(C))}`] : []), `Метод переброски: умножаем c на a. Вместо x берём y = ${A}x: ${uravnenie(D(1), D(B), D(A * C)).replaceAll('x', 'y')}`, `Подбираем: сумма ${Z(D(-B))}, произведение ${Z(D(A * C))}. Это ${Z(D(y[0]))} и ${Z(D(y[1]))}.`, `Делим на ${A}: ${x.map((q) => Z(q)).join(' и ')}`, otvet(x)] };
    }
  }
  return { ...out, vid: 'tochno', tabl: celoe(P) ? pary(P[0]) : [], j: -1, korni: r.slovom, priblizhenno: r.priblizhenno, shagi: [...st, `Рациональных корней нет, подбором их не найти. Считаем через дискриминант: D = ${Z(r.D)}.`, `x₁ = ${r.slovom[0]}, x₂ = ${r.slovom[1]}`, 'Сумма и произведение при этом те же самые: их можно взять для проверки.'] };
}
/** Что говорят знаки суммы и произведения. */
export function znaki(S, P) {
  if (P[0] < 0n) return `Произведение отрицательное – корни разных знаков. ${S[0] > 0n ? 'Сумма положительная – по модулю больше положительный.' : S[0] < 0n ? 'Сумма отрицательная – по модулю больше отрицательный.' : 'Сумма равна нулю – корни противоположные.'}`;
  return S[0] > 0n ? 'Произведение и сумма положительные – оба корня положительные.' : 'Произведение положительное, сумма отрицательная – оба корня отрицательные.';
}
/** Уравнение с корнями x1, x2: приведённое и с целыми коэффициентами. */
export function sostavit(x1, x2) {
  const S = plus(x1, x2); const P = umn(x1, x2); const b = otr(S); const m = (S[1] * P[1]) / nodb(S[1], P[1]); const priv = uravnenie(D(1), b, P); const cel = uravnenie(D(m), umn(b, D(m)), umn(P, D(m)));
  return { S, P, priv, cel, shagi: [`Сумма: ${Z(x1)} + ${sk(x2)} = ${Z(S)}`, `Произведение: ${sk(x1)} · ${sk(x2)} = ${Z(P)}`, 'Подставляем в x² − (сумма)x + произведение = 0', priv, ...(m === 1n ? [] : [`Умножаем на ${m}, чтобы убрать дроби: ${cel}`])] };
}
/** Известен корень x1, один из коэффициентов b и c неизвестен (null). */
export function poKornyu(a, b, c, x1) {
  if (!a[0]) throw new Error('Коэффициент a не может быть нулём.'); if ((b === null) === (c === null)) throw new Error('Оставьте пустым одно поле: b или c.');
  let x2; const st = [];
  if (c === null) { const S = delit(otr(b), a); x2 = minus(S, x1); c = umn(a, umn(x1, x2)); st.push(`Сумма корней −b : a = ${Z(S)}`, `x₂ = ${Z(S)} − ${sk(x1)} = ${Z(x2)}`, `c = a · x₁ · x₂ = ${Z(a)} · ${sk(x1)} · ${sk(x2)} = ${Z(c)}`); } else {
    const P = delit(c, a); if (!x1[0]) throw new Error(c[0] ? 'Корень 0 бывает только при c = 0.' : 'При c = 0 и корне 0 второй корень может быть любым: данных мало.');
    x2 = delit(P, x1); b = otr(umn(a, plus(x1, x2))); st.push(`Произведение корней c : a = ${Z(P)}`, `x₂ = ${Z(P)} : ${sk(x1)} = ${Z(x2)}`, `b = −a · (x₁ + x₂) = ${Z(otr(a))} · ${sk(plus(x1, x2))} = ${Z(b)}`);
  }
  return { a, b, c, x2, ur: uravnenie(a, b, c), shagi: [...st, `Уравнение: ${uravnenie(a, b, c)}`] };
}
/** Выражения с корнями через сумму S и произведение P: [выражение, формула, значение]. */
export function vyrazheniya(S, P) {
  const S2 = umn(S, S); const kv = minus(S2, umn(D(2), P)); const s = sk(S); const p = sk(P);
  return [['x₁² + x₂²', 'S² − 2P', kv, `${s}² − 2 · ${p}`], ['(x₁ − x₂)²', 'S² − 4P', minus(S2, umn(D(4), P)), `${s}² − 4 · ${p}`], ['x₁³ + x₂³', 'S³ − 3PS', minus(umn(S2, S), umn(D(3), umn(P, S))), `${s}³ − 3 · ${p} · ${s}`], ['x₁²x₂ + x₁x₂²', 'P · S', umn(P, S), `${p} · ${s}`],
    ...(P[0] ? [['1/x₁ + 1/x₂', 'S : P', delit(S, P), `${Z(S)} : ${p}`], ['x₁/x₂ + x₂/x₁', '(S² − 2P) : P', delit(kv, P), `${Z(kv)} : ${p}`]] : [])];
}

export const UTVERZHDENIYA = [
  ['Сумма корней уравнения x² − 7x + 10 = 0 равна 7.', true, 'Сумма равна −b, а b = −7. Значит, сумма 7.'], ['Сумма корней уравнения x² + 5x + 6 = 0 равна 5.', false, 'Сумма равна −b, то есть −5. Корни −2 и −3.'],
  ['Произведение корней уравнения x² + 3x − 10 = 0 равно −10.', true, 'Произведение равно свободному члену: −10.'], ['Если c меньше нуля, корни приведённого уравнения разных знаков.', true, 'Произведение отрицательное, значит, знаки разные.'],
  ['Если c больше нуля, оба корня обязательно положительные.', false, 'Они одного знака. Знак показывает сумма: при x² + 5x + 6 = 0 оба отрицательные.'], ['Сумма корней уравнения 2x² − 6x + 4 = 0 равна 6.', false, 'Надо поделить на a: 6 : 2 = 3.'],
  ['Произведение корней уравнения 3x² + x − 12 = 0 равно −4.', true, 'c : a = −12 : 3 = −4.'], ['У уравнения x² + x + 5 = 0 сумма действительных корней равна −1.', false, 'Дискриминант 1 − 20 меньше нуля, действительных корней нет.'],
  ['Уравнение с корнями 4 и −1 – это x² − 3x − 4 = 0.', true, 'Сумма 3, поэтому b = −3. Произведение −4.'], ['Уравнение с корнями −2 и −5 – это x² − 7x + 10 = 0.', false, 'Сумма −7, поэтому b = 7: x² + 7x + 10 = 0.'],
  ['Если a + b + c = 0, то один из корней равен 1.', true, 'При x = 1 левая часть равна a + b + c.'], ['Если a − b + c = 0, то один из корней равен −1.', true, 'При x = −1 левая часть равна a − b + c.'],
  ['Если b = 0, а c меньше нуля, корни приведённого уравнения противоположны.', true, 'Сумма корней равна нулю.'], ['Для корней 2 и 3 сумма квадратов равна 25.', false, 'S² − 2P = 25 − 12 = 13. И прямо: 4 + 9 = 13.'],
  ['Теорему Виета можно применять, когда a не равно 1.', true, 'Сумма −b : a, произведение c : a.'], ['Для уравнения x² − 6x + 9 = 0 теорема Виета не работает: корень один.', false, 'Корень 3 считают дважды: 3 + 3 = 6, 3 · 3 = 9.'],
  ['Если один корень уравнения x² − 8x + c = 0 равен 3, то другой равен 5.', true, 'Сумма корней 8, 8 − 3 = 5.'], ['Обратная теорема: числа с суммой S и произведением P – корни уравнения x² + Sx + P = 0.', false, 'Перед S стоит минус: x² − Sx + P = 0.'],
];

export const ZADANIYA = [['0', 'все подряд'], ['1', 'подбери корни'], ['2', 'сумма и произведение'], ['3', 'составь уравнение'], ['4', 'второй корень'], ['5', 'a не равно 1'], ['6', 'выражения с корнями'], ['7', 'знаки корней'], ['8', 'верно – неверно']];
const chisla = (s) => { const { chisla: q, nepon } = spisokChisel(String(s).replace(/[a-zа-яё]\s*[₁₂12]?\s*=/gi, ' ').replace(/(^|\s)(и|или)(?=\s|$)/gi, ' ')); return nepon.length ? [] : q; }; const rav = (x, y) => sravnit(x, y) === 0;
export const paraVerno = (A) => (s) => { const q = chisla(s); if (q.length === 1 && rav(A[0], A[1])) return rav(q[0], A[0]); return q.length === 2 && ((rav(q[0], A[0]) && rav(q[1], A[1])) || (rav(q[0], A[1]) && rav(q[1], A[0]))); };
const poryadok = (A) => (s) => { const q = chisla(s); return q.length === A.length && q.every((x, i) => rav(x, A[i])); };
/** Задача тренажёра: { vopros, verno(s), otvet, razbor }. */
export function zadachaViet(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const nn = (a, b) => { let x = 0; while (!x) x = ot(a, b); return x; }; const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 8);
  if (vid === 8) { const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] }; }
  const x1 = nn(-9, 9); let x2 = nn(-9, 9); if (vid !== 1) while (x2 === x1 || x2 === -x1) x2 = nn(-9, 9); const [A, B] = [D(x1), D(x2)]; const S = plus(A, B); const P = umn(A, B); const ur = uravnenie(D(1), otr(S), P); const st = podobrat(D(1), otr(S), P).shagi;
  if (vid === 1) return { vopros: `Подберите корни: ${ur}`, verno: paraVerno([A, B]), otvet: x1 === x2 ? `${Z(A)} (один корень)` : `${[A, B].sort(sravnit).map(Z).join(' и ')}`, razbor: st };
  if (vid === 2) { const a = nn(2, 5); const chto = rnd() < 0.5; const v = chto ? S : P; return { vopros: `Найдите ${chto ? 'сумму' : 'произведение'} корней: ${uravnenie(D(a), umn(D(a), otr(S)), umn(D(a), P))}`, verno: poryadok([v]), otvet: Z(v), razbor: [chto ? `Сумма −b : a = ${Z(umn(D(a), S))} : ${a} = ${Z(S)}` : `Произведение c : a = ${Z(umn(D(a), P))} : ${a} = ${Z(P)}`] }; }
  if (vid === 3) return { vopros: `Корни уравнения x² + px + q = 0 – ${Z(A)} и ${Z(B)}. Найдите p и q. Впишите два числа через пробел: сначала p.`, verno: poryadok([otr(S), P]), otvet: `p = ${Z(otr(S))}, q = ${Z(P)}`, razbor: sostavit(A, B).shagi };
  if (vid === 4) { const sum = rnd() < 0.5; const u = sum ? uravnenie(D(1), otr(S), D(1)).replace(/ \+ 1 = 0$/, ' + c = 0') : `x² + bx ${P[0] < 0n ? '−' : '+'} ${Z([abs(P[0]), 1n])} = 0`; return { vopros: `Один корень уравнения ${u} равен ${Z(A)}. Найдите второй корень.`, verno: poryadok([B]), otvet: Z(B), razbor: (sum ? poKornyu(D(1), otr(S), null, A) : poKornyu(D(1), null, P, A)).shagi }; }
  if (vid === 5) { const a = nn(2, 4); let k = nn(-7, 7); while (k % a === 0 || (a === 4 && k % 2 === 0)) k = nn(-7, 7); const X = [drob(BigInt(k), BigInt(a)), D(vz([-3, -2, -1, 1, 2, 3]))]; const s = plus(...X); const u = [D(a), otr(umn(D(a), s)), umn(D(a), umn(...X))]; return { vopros: `Найдите корни методом переброски: ${uravnenie(...u)}. Дробь пишите так: 1/2.`, verno: paraVerno(X), otvet: [...X].sort(sravnit).map(Z).join(' и '), razbor: podobrat(...u).shagi }; }
  if (vid === 6) { const [v, f, z, q] = vz(vyrazheniya(S, P)); return { vopros: `Корни уравнения ${ur} – x₁ и x₂. Не находя корней, вычислите ${v}`, verno: poryadok([z]), otvet: Z(z), razbor: [`S = x₁ + x₂ = ${Z(S)}, P = x₁ · x₂ = ${Z(P)}`, `${v} = ${f} = ${q} = ${Z(z)}`] }; }
  const [t, otv] = P[0] < 0n ? ['разных знаков', 'разные'] : S[0] > 0n ? ['оба положительные', 'плюс'] : ['оба отрицательные', 'минус']; return { vopros: `Не решая, определите знаки корней: ${ur}. Впишите «плюс», «минус» или «разные».`, verno: (s) => ({ 'разные': /^\s*разн/i, 'плюс': /^\s*(\+|плюс|(оба )?полож)/i, 'минус': /^\s*([-–−]|минус|(оба )?отриц)/i })[otv].test(s), otvet: `${otv} (${t})`, razbor: [`Сумма ${Z(S)}, произведение ${Z(P)}`, znaki(S, P)] };
}
