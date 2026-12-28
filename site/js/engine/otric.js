// Положительные и отрицательные числа: действия с объяснением, цепочки, сравнение, числовая прямая, термометр. Точно, в дробях.
import { abs, chislo, delit, minus, plus, spisokChisel, sravnit, tochno, umn } from './schet.js';

export const Z = (x) => tochno(x); const otr = (x) => [-x[0], x[1]]; const mod = (x) => [abs(x[0]), x[1]]; export const sk = (x) => (x[0] < 0n ? `(${Z(x)})` : Z(x)); const D = (n) => [BigInt(n), 1n];
export const OPS = { '+': '+', '-': '−', '*': '·', ':': ':' };
function slozhit(a, b) {
  const v = plus(a, b); if (!a[0] || !b[0]) return { v, st: ['Прибавляем ноль: число не меняется.'] }; const [p, q] = [mod(a), mod(b)];
  if (a[0] < 0n === b[0] < 0n) return { v, st: [a[0] < 0n ? `Оба числа отрицательные. Складываем модули: ${Z(p)} + ${Z(q)} = ${Z(plus(p, q))}. Ставим минус.` : `Оба числа положительные: ${Z(p)} + ${Z(q)} = ${Z(v)}`] };
  const s = sravnit(p, q); if (!s) return { v, st: ['Числа противоположные, их сумма равна нулю.'] }; const [b1, m1, z] = s > 0 ? [p, q, a] : [q, p, b];
  return { v, st: [`Знаки разные. Из большего модуля вычитаем меньший: ${Z(b1)} − ${Z(m1)} = ${Z(minus(b1, m1))}.`, `Больший модуль у числа ${Z(z)}, берём его знак: ${Z(v)}`] };
}
/** Действие с двумя числами: { v, zapis, shagi }. op: + - * : */
export function dejstvie(a, op, b) {
  const levo = `${Z(a)} ${OPS[op]} ${sk(b)}`; if (op === '+') { const r = slozhit(a, b); return { v: r.v, zapis: `${levo} = ${Z(r.v)}`, shagi: r.st }; }
  if (op === '-') { const r = slozhit(a, otr(b)); return { v: r.v, zapis: `${levo} = ${Z(r.v)}`, shagi: b[0] ? [`Вычесть число – значит прибавить противоположное: ${levo} = ${Z(a)} + ${sk(otr(b))}`, ...r.st] : ['Вычитаем ноль: число не меняется.'] }; }
  if (op === ':' && !b[0]) throw new Error('На ноль делить нельзя.'); const v = op === '*' ? umn(a, b) : delit(a, b); const m = op === '*' ? umn(mod(a), mod(b)) : delit(mod(a), mod(b)); const chto = op === '*' ? 'произведение' : 'частное';
  if (!v[0]) return { v, zapis: `${levo} = 0`, shagi: [op === '*' ? 'Один из множителей ноль, произведение равно нулю.' : 'Ноль, делённый на любое другое число, – ноль.'] };
  return { v, zapis: `${levo} = ${Z(v)}`, shagi: [`${op === '*' ? 'Умножаем' : 'Делим'} модули: ${Z(mod(a))} ${OPS[op]} ${Z(mod(b))} = ${Z(m)}`, a[0] < 0n === b[0] < 0n ? `Знаки одинаковые, ${chto} положительное: ${Z(v)}` : `Знаки разные, ${chto} отрицательное: ${Z(v)}`] };
}
/** Сумма и разность нескольких чисел: «−5 + 8 − (−3) − 12». */
export function cepochka(t) {
  const s = String(t).replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/=.*$/, ''); const C = []; const re = /([+-]?)(?:\(([+-]?)([\d.,/]+)\)|([\d.,/]+))/y; if (!s) throw new Error('Впишите пример, например −5 + 8 − (−3).');
  while (re.lastIndex < s.length) { const nach = re.lastIndex; const m = re.exec(s); const x = m && chislo(m[3] ?? m[4]); if (!x || (nach && !m[1])) throw new Error('Здесь можно складывать и вычитать. Отрицательное число после знака берите в скобки: 5 − (−3).'); C.push((m[1] === '-') !== (m[2] === '-') ? otr(x) : x); }
  if (C.length > 20) throw new Error('Не больше 20 чисел.'); const bez = C.map((x, i) => (i ? (x[0] < 0n ? ` − ${Z(mod(x))}` : ` + ${Z(x)}`) : Z(x))).join(''); const [P, M] = [C.filter((x) => x[0] > 0n), C.filter((x) => x[0] < 0n)]; const sum = (A) => A.reduce((q, x) => plus(q, x), D(0)); const [p, m] = [sum(P), sum(M)]; const v = plus(p, m);
  return { v, chisla: C, bez, shagi: [...(/[()]/.test(s) ? [`Раскрываем скобки. Два минуса рядом дают плюс, плюс и минус – минус: ${bez}`] : []), ...(P.length > 1 ? [`Складываем положительные: ${P.map(Z).join(' + ')} = ${Z(p)}`] : []), ...(M.length > 1 ? [`Складываем отрицательные: ${M.map((x) => Z(mod(x))).join(' + ')} = ${Z(mod(m))}, с минусом ${Z(m)}`] : []), P.length && M.length ? `Остаётся ${Z(p)} − ${Z(mod(m))} = ${Z(v)}` : `Ответ: ${Z(v)}`] };
}
/** Список чисел: по возрастанию, модули, противоположные. */
export function sravni(t) { const { chisla, nepon } = spisokChisel(t); if (nepon.length) throw new Error(`Не понимаю «${nepon[0]}».`); if (chisla.length < 2) throw new Error('Впишите хотя бы два числа через пробел: −3 5 −1,5.'); if (chisla.length > 12) throw new Error('Не больше 12 чисел.'); const S = [...chisla].sort(sravnit); return { S, stroka: S.map((x, i) => (i ? `${sravnit(S[i - 1], x) ? ' < ' : ' = '}${Z(x)}` : Z(x))).join(''), tabl: S.map((x) => [Z(x), Z(mod(x)), Z(otr(x))]) }; }

/* ---------- Рисунки ---------- */
const c2 = (n) => Math.round(n * 100) / 100;
/** Числовая прямая от a до b. tochki: [[число, подпись, цвет]], skachok: [от, до, подпись]. Поле 120 × 34. */
export function risOs(a, b, { tochki = [], skachok = null, podpisi = true } = {}, { x = 0, y = 0, k = 1, sp = 4.6, lw = 0.5 } = {}) {
  const L = []; const X = (q) => c2(x + q * k); const Y = (q) => c2(y + q * k); const put = (d, o = {}) => L.push({ d, m: [0, 0, 1], stroke: '#222222', lw, ...o }); const t = (s, p, q, o = {}) => L.push({ t: String(s), x: X(p), y: c2(Y(q) + sp * 0.35), size: sp, c: '#222222', ...o });
  const shag = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((q) => (b - a) / q <= 21) ?? (b - a) / 10; const na = Math.floor(a / shag) * shag; const ko = Math.ceil(b / shag) * shag; const px = (n) => 7 + ((n - na) / (ko - na)) * 104; const n = Math.round((ko - na) / shag); const cherez = n > 14 ? 2 : 1;
  put(`M${X(2)} ${Y(24)}L${X(118)} ${Y(24)}M${X(115)} ${Y(22.4)}L${X(118)} ${Y(24)}L${X(115)} ${Y(25.6)}`);
  for (let i = 0; i <= n; i++) { const z = na + i * shag; put(`M${X(px(z))} ${Y(22.6)}L${X(px(z))} ${Y(25.4)}`); if (z === 0 || (podpisi && Math.round(z / shag) % cherez === 0)) t(String(z).replace('-', '−'), px(z), 30, { c: z < 0 ? '#1565c0' : z > 0 ? '#b8005c' : '#222222' }); }
  if (skachok) { const [p, q, s] = skachok; const [u, v] = [px(p), px(q)]; if (Math.abs(u - v) > 0.5) { const h = Math.min(15, 5 + Math.abs(u - v) * 0.22); const z = v > u ? 1 : -1; put(`M${X(u)} ${Y(21.6)}Q${X((u + v) / 2)} ${Y(21.6 - 2 * h)} ${X(v)} ${Y(21.6)}M${X(v - 0.4 * z)} ${Y(18.2)}L${X(v)} ${Y(21.6)}L${X(v - 3.2 * z)} ${Y(20)}`, { stroke: '#d32f2f', lw: lw * 1.4 }); if (s) t(s, (u + v) / 2, 21.6 - h - 3.4, { c: '#d32f2f' }); } }
  for (const [z, s, cv = '#d32f2f'] of tochki) { const r = c2(1.15 * k); put(`M${c2(X(px(z)) - r)} ${Y(24)}a${r} ${r} 0 1 0 ${c2(2 * r)} 0a${r} ${r} 0 1 0 ${c2(-2 * r)} 0`, { fill: cv, stroke: cv }); if (s) t(s, px(z), 18.6, { c: cv }); } return L;
}
/** Термометр: поле 30 × 78, шкала от −20 до 30. gr = null – пустой. */
export function risTerm(gr, { x = 0, y = 0, k = 1, sp = 4, lw = 0.5 } = {}) {
  const L = []; const X = (q) => c2(x + q * k); const Y = (q) => c2(y + q * k); const put = (d, o = {}) => L.push({ d, m: [0, 0, 1], stroke: '#222222', lw, ...o }); const py = (g) => 62 - ((g + 20) / 50) * 56;
  put(`M${X(9)} ${Y(65)}L${X(9)} ${Y(4)}Q${X(9)} ${Y(1)} ${X(12)} ${Y(1)}Q${X(15)} ${Y(1)} ${X(15)} ${Y(4)}L${X(15)} ${Y(65)}`, { fill: '#ffffff' }); const r = c2(5.4 * k); put(`M${c2(X(12) - r)} ${Y(69)}a${r} ${r} 0 1 0 ${c2(2 * r)} 0a${r} ${r} 0 1 0 ${c2(-2 * r)} 0`, { fill: gr === null ? '#ffffff' : gr < 0 ? '#1565c0' : '#d32f2f' });
  if (gr !== null) put(`M${X(10.4)} ${Y(66)}L${X(10.4)} ${Y(py(gr))}L${X(13.6)} ${Y(py(gr))}L${X(13.6)} ${Y(66)}Z`, { fill: gr < 0 ? '#1565c0' : '#d32f2f', stroke: gr < 0 ? '#1565c0' : '#d32f2f', lw: 0.1 });
  for (let g = -20; g <= 30; g += 2) { const bol = g % 10 === 0; put(`M${X(15)} ${Y(py(g))}L${X(bol ? 19 : 17)} ${Y(py(g))}`, { lw: bol ? lw : lw * 0.6 }); if (bol) L.push({ t: String(g).replace('-', '−'), x: X(24), y: c2(Y(py(g)) + sp * 0.35), size: sp, c: '#222222' }); } return L;
}

export const UTVERZHDENIYA = [
  ['Любое отрицательное число меньше нуля.', true, 'На числовой прямой оно левее нуля.'], ['−10 больше, чем −3.', false, 'Число −10 левее, значит, оно меньше.'], ['Модуль числа −7 равен 7.', true, 'Модуль – расстояние до нуля.'], ['Сумма двух отрицательных чисел может быть положительной.', false, 'Она всегда отрицательная: −2 + (−3) = −5.'],
  ['Произведение двух отрицательных чисел положительное.', true, '−4 · (−5) = 20.'], ['Ноль – положительное число.', false, 'Ноль не положительный и не отрицательный.'], ['−8 + 8 = 0.', true, 'Сумма противоположных чисел равна нулю.'], ['5 − (−3) = 2.', false, 'Минус на минус даёт плюс: 5 + 3 = 8.'],
  ['Из двух отрицательных чисел больше то, у которого модуль меньше.', true, '−3 больше, чем −10: 3 меньше 10.'], ['−12 : 4 = 3.', false, 'Знаки разные, ответ −3.'], ['Число, противоположное −6, – это 6.', true, 'Они на одинаковом расстоянии от нуля.'], ['Модуль числа может быть отрицательным.', false, 'Расстояние не бывает меньше нуля.'],
  ['−7 − 3 = −10.', true, '−7 + (−3): складываем модули и ставим минус.'], ['Разность двух отрицательных чисел всегда отрицательная.', false, '−2 − (−9) = 7.'], ['Произведение трёх отрицательных чисел отрицательное.', true, '−1 · (−2) · (−3) = −6.'], ['Если число отрицательное, то −a тоже отрицательное.', false, 'При a = −4 получится 4.'],
  ['Температура поднялась с −5 до 3 градусов – это на 8 градусов.', true, '3 − (−5) = 8.'], ['(−2)² = −4.', false, '−2 · (−2) = 4.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'сложение'], ['2', 'вычитание'], ['3', 'умножение и деление'], ['4', 'цепочки'], ['5', 'сравнение'], ['6', 'модуль и противоположные'], ['7', 'десятичные и дроби'], ['8', 'задачи про температуру'], ['9', 'верно – неверно']];
const verno = (v) => (s) => { const q = chislo(String(s).replace(/^[^=]*=/, '').replace(/[°С\sC]+$/i, '')); return !!q && sravnit(q, v) === 0; };
/** Задача тренажёра: { vopros, verno(s), otvet, razbor, ris }. */
export function zadachaOtr(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const nn = (a, b) => { let q = 0; while (!q) q = ot(a, b); return q; }; const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 9);
  const para = (a, op, b) => { const r = dejstvie(a, op, b); return { vopros: `Вычислите: ${Z(a)} ${OPS[op]} ${sk(b)}`, verno: verno(r.v), otvet: Z(r.v), razbor: [...r.shagi, r.zapis], ris: null }; };
  if (vid === 1 || vid === 2) { let a = nn(-20, 20); let b = nn(-20, 20); if (a > 0 && b > 0) { if (vid === 1) a = -a; else if (a >= b) [a, b] = [b, a + 1]; } const r = para(D(a), vid === 1 ? '+' : '-', D(b)); const v = vid === 1 ? a + b : a - b; return { ...r, ris: [Math.min(a, v, 0) - 1, Math.max(a, v, 0) + 1, { tochki: [[a, '', '#1565c0']], skachok: [a, v, ''] }], risPosle: true }; }
  if (vid === 3) { const a = nn(-12, 12); let b = nn(-12, 12); if (a > 0 && b > 0) b = -b; return rnd() < 0.5 ? para(D(a), '*', D(b)) : para(D(a * b), ':', D(b)); }
  if (vid === 4) { const C = Array.from({ length: ot(3, 5) }, () => nn(-15, 15)); if (C.every((q) => q > 0)) C[1] = -C[1]; const t = C.map((q, i) => (i ? (rnd() < 0.4 ? ` − ${sk(D(-q))}` : q < 0 ? ` − ${-q}` : ` + ${q}`) : Z(D(q)))).join(''); const r = cepochka(t); return { vopros: `Вычислите: ${t}`, verno: verno(r.v), otvet: Z(r.v), razbor: r.shagi, ris: null }; }
  if (vid === 5) { let a = nn(-30, 10); let b = nn(-30, 10); while (b === a) b = nn(-30, 10); const z = a < b ? '<' : '>'; return { vopros: `Какой знак поставить: ${Z(D(a))} и ${Z(D(b))}? Впишите < или >`, verno: (s) => new RegExp(a < b ? '^\\s*(<|меньше)' : '^\\s*(>|больше)', 'i').test(s), otvet: `${Z(D(a))} ${z} ${Z(D(b))}`, razbor: [`${Z(D(Math.min(a, b)))} левее на числовой прямой, значит, оно меньше.`], ris: [Math.min(a, b, 0) - 1, Math.max(a, b, 0) + 1, { tochki: [[a, Z(D(a)), '#1565c0'], [b, Z(D(b)), '#d32f2f']] }], risPosle: true }; }
  if (vid === 6) { const a = nn(-50, 50); const w = ot(1, 3); if (w === 1) return { vopros: `Чему равен модуль числа ${Z(D(a))}?`, verno: verno(D(Math.abs(a))), otvet: String(Math.abs(a)), razbor: [`|${Z(D(a))}| = ${Math.abs(a)}: модуль – расстояние до нуля.`], ris: null }; if (w === 2) return { vopros: `Какое число противоположно числу ${Z(D(a))}?`, verno: verno(D(-a)), otvet: Z(D(-a)), razbor: ['Меняем знак: числа стоят на одинаковом расстоянии от нуля.'], ris: null }; const b = nn(-20, -1); const c = nn(-20, 20); return { vopros: `Вычислите: |${Z(D(b))}| + |${Z(D(c))}|`, verno: verno(D(Math.abs(b) + Math.abs(c))), otvet: String(Math.abs(b) + Math.abs(c)), razbor: [`${Math.abs(b)} + ${Math.abs(c)} = ${Math.abs(b) + Math.abs(c)}`], ris: null }; }
  if (vid === 7) { const des = () => [BigInt(nn(-60, 60)), 10n]; const norm = (q) => plus(q, D(0)); let a = norm(des()); const b = norm(des()); if (a[0] > 0n && b[0] > 0n) a = otr(a); return para(a, vz(['+', '-']), b); }
  if (vid === 8) { const a = nn(-20, 5); const b = nn(3, 18); const w = ot(1, 3); const gr = (n) => `${Z(D(n))} °C`; if (w === 1) return { vopros: `Утром было ${gr(a)}. К обеду потеплело на ${b} °C. Какой стала температура?`, verno: verno(D(a + b)), otvet: gr(a + b), razbor: [`${Z(D(a))} + ${b} = ${Z(D(a + b))}`], ris: null }; if (w === 2) return { vopros: `Днём было ${gr(a)}. К ночи похолодало на ${b} °C. Сколько градусов стало?`, verno: verno(D(a - b)), otvet: gr(a - b), razbor: [`${Z(D(a))} − ${b} = ${Z(D(a - b))}`], ris: null }; return { vopros: `Ночью было ${gr(a)}, днём ${gr(a + b)}. На сколько градусов потеплело?`, verno: verno(D(b)), otvet: `${b} °C`, razbor: [`Из новой температуры вычитаем старую: ${Z(D(a + b))} − ${sk(D(a))} = ${b}`], ris: null }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p], ris: null };
}
