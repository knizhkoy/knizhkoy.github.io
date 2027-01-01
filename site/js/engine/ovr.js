// «Окислительно-восстановительные реакции»: коэффициенты, электронный баланс, окислитель и восстановитель, вид реакции, задания.
import { indeks, ionTekst, okislenie, so } from './okislenie.js';

export { indeks, yadro }; const nod = (a, b) => (b ? nod(b, a % b) : Math.abs(a) || 1); const nok = (a, b) => (a * b) / nod(a, b); const D = (n, d = 1) => { const s = d < 0 ? -1 : 1; const g = nod(n, d); return [(s * n) / g || 0, (s * d) / g]; };
/** Реакции для заданий и подсказки: 1 – простые, 2 – кислоты и металлы, 3 – сложные. */
export const REAKCII = `1|Fe + Cl2 = FeCl3
1|Al + O2 = Al2O3
1|P + O2 = P2O5
1|H2S + O2 = SO2 + H2O
1|NH3 + O2 = NO + H2O
1|NH3 + O2 = N2 + H2O
1|Fe2O3 + CO = Fe + CO2
1|CuO + NH3 = Cu + N2 + H2O
1|KClO3 = KCl + O2
1|H2S + SO2 = S + H2O
1|Mg + CO2 = MgO + C
1|KI + Cl2 = KCl + I2
1|FeCl2 + Cl2 = FeCl3
1|H2O2 = H2O + O2
2|Cu + HNO3 = Cu(NO3)2 + NO2 + H2O
2|Cu + HNO3 = Cu(NO3)2 + NO + H2O
2|Cu + H2SO4 = CuSO4 + SO2 + H2O
2|Ag + HNO3 = AgNO3 + NO2 + H2O
2|Zn + H2SO4 = ZnSO4 + H2S + H2O
2|Mg + HNO3 = Mg(NO3)2 + N2O + H2O
2|Zn + HNO3 = Zn(NO3)2 + NH4NO3 + H2O
2|MnO2 + HCl = MnCl2 + Cl2 + H2O
2|Cl2 + KOH = KCl + KClO3 + H2O
2|S + KOH = K2S + K2SO3 + H2O
2|P + HNO3 + H2O = H3PO4 + NO
2|S + HNO3 = H2SO4 + NO2 + H2O
2|C + HNO3 = CO2 + NO2 + H2O
2|NO2 + H2O = HNO3 + NO
2|HI + H2SO4 = I2 + H2S + H2O
2|KMnO4 = K2MnO4 + MnO2 + O2
2|FeS2 + O2 = Fe2O3 + SO2
3|KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O
3|KMnO4 + Na2SO3 + H2SO4 = MnSO4 + Na2SO4 + K2SO4 + H2O
3|KMnO4 + K2SO3 + H2O = MnO2 + K2SO4 + KOH
3|KMnO4 + K2SO3 + KOH = K2MnO4 + K2SO4 + H2O
3|KMnO4 + H2S + H2SO4 = S + MnSO4 + K2SO4 + H2O
3|KMnO4 + KI + H2SO4 = I2 + MnSO4 + K2SO4 + H2O
3|KMnO4 + KNO2 + H2SO4 = KNO3 + MnSO4 + K2SO4 + H2O
3|KMnO4 + FeSO4 + H2SO4 = Fe2(SO4)3 + MnSO4 + K2SO4 + H2O
3|KMnO4 + H2O2 + H2SO4 = O2 + MnSO4 + K2SO4 + H2O
3|K2Cr2O7 + H2S + H2SO4 = S + Cr2(SO4)3 + K2SO4 + H2O
3|K2Cr2O7 + HCl = CrCl3 + Cl2 + KCl + H2O
3|K2Cr2O7 + KI + H2SO4 = I2 + Cr2(SO4)3 + K2SO4 + H2O
3|K2Cr2O7 + FeSO4 + H2SO4 = Fe2(SO4)3 + Cr2(SO4)3 + K2SO4 + H2O
3|Cr2O3 + KNO3 + KOH = K2CrO4 + KNO2 + H2O
3|Cr2(SO4)3 + Br2 + NaOH = Na2CrO4 + NaBr + Na2SO4 + H2O
3|KNO2 + KI + H2SO4 = NO + I2 + K2SO4 + H2O
3|MnO2 + KClO3 + KOH = K2MnO4 + KCl + H2O
3|KClO3 + HCl = KCl + Cl2 + H2O`.split('\n').map((s) => ({ u: Number(s[0]), t: s.slice(2) }));

/** Разделить сторону уравнения на вещества; коэффициенты впереди отбрасываем. */
const storona = (s) => (/[\^⁺⁻]|[+-]\s*\+/.test(s) ? s.replace(/\s\+\s|\+/g, (m, i, str) => (m.length > 1 || /[⁺⁻]/.test(str[i - 1] ?? '') ? '\u0000' : m)).split('\u0000') : s.split('+')).map((x) => x.trim().replace(/[↑↓]/g, '').replace(/^\d+\s*(?=[A-ZА-Я([])/, '').trim()).filter(Boolean);
const veshchestvo = (f) => { try { const r = okislenie(f); return { r, f: indeks(r.f), n: ionTekst(r), q: r.q, A: r.T.filter((x) => x.s).map((x) => ({ s: x.s, k: x.k, so: x.so })) }; } catch (e) { throw new Error(`${f}: ${e.message}`); } };
const klyuch = (v) => v.join('/'); const skolko = (v, s, st) => v.A.reduce((a, x) => a + (x.s === s && (!st || klyuch(x.so) === st) ? x.k : 0), 0);

/** Решения однородной системы: строки – элементы, столбцы – вещества. */
function yadro(M, n) {
  const A = M.map((r) => r.map((v) => D(v))); const min = (a, b) => D(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); const um = (a, b) => D(a[0] * b[0], a[1] * b[1]); const ved = []; let r = 0;
  for (let c = 0; c < n && r < A.length; c++) { const p = A.findIndex((s, i) => i >= r && s[c][0]); if (p < 0) continue; [A[r], A[p]] = [A[p], A[r]]; const o = [A[r][c][1], A[r][c][0]]; A[r] = A[r].map((v) => um(v, o)); A.forEach((s, i) => { if (i !== r && s[c][0]) { const m = s[c]; A[i] = s.map((v, j) => min(v, um(m, A[r][j]))); } }); ved.push(c); r++; }
  const sv = [...Array(n).keys()].filter((c) => !ved.includes(c)); if (sv.length !== 1) return { svob: sv.length }; const x = Array.from({ length: n }, () => [0, 1]); x[sv[0]] = [1, 1]; ved.forEach((c, i) => { const v = A[i][sv[0]]; x[c] = [-v[0] || 0, v[1]]; });
  const z = x.reduce((a, v) => nok(a, v[1]), 1); const X = x.map((v) => (v[0] * z) / v[1]); const g = X.reduce((a, v) => nod(a, v), 0) || 1; const zn = X.filter((v) => v < 0).length > X.length / 2 ? -1 : 1; return { svob: 1, x: X.map((v) => (zn * v) / g) };
}
/** Дописать продукты по списку известных реакций: «KMnO4 + HCl» → варианты. */
export function produkty(levo) { const n = (s) => storona(s).map((f) => { try { return okislenie(f).f; } catch { return f; } }).sort().join('+'); const l = n(levo); return REAKCII.filter((r) => n(r.t.split('=')[0]) === l).map((r) => r.t); }

const chast = (s, st, unit, V) => { const v = V.find((x) => skolko(x, s, klyuch(st))); const m = v && st[0] === 0 && new Set(v.A.map((x) => x.s)).size === 1 ? v.A[0].k : 1; const k = m > 1 && unit % m === 0 ? unit / m : unit; const mm = m > 1 && unit % m === 0 ? m : 1; return `${k > 1 ? k : ''}${s}${mm > 1 ? `_{${mm}}` : ''}^{${so(st)}}`; };
const slovo = (n, [a, b, c]) => { const d = n % 10; const s = n % 100; return d === 1 && s !== 11 ? a : d > 1 && d < 5 && (s < 12 || s > 14) ? b : c; };
/** Уравнять реакцию. → { L, R, koef, uravnenie, pary, okislitel, vosstanovitel, vid, shagi, summa }. */
export function uravnyat(t) {
  const s = String(t ?? '').replace(/[→⟶⇒⇄]|-+>|=+>?/g, '=').trim(); const st = s.split('='); if (!s) throw new Error('Впишите реакцию, например KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O.'); if (st.length !== 2 || !st[1].trim()) throw new Error('Допишите продукты после знака =.');
  const [L, R] = st.map((x) => storona(x).map(veshchestvo)); if (!L.length || !R.length) throw new Error('Впишите вещества слева и справа от знака =.'); const V = [...L, ...R]; const n = V.length; if (n > 12) throw new Error('Слишком много веществ.'); if (new Set(L.map((v) => v.n)).size < L.length || new Set(R.map((v) => v.n)).size < R.length) throw new Error('Одно вещество записано дважды.'); const zn = (i) => (i < L.length ? 1 : -1); const el = [...new Set(V.flatMap((v) => v.A.map((x) => x.s)))];
  for (const e of el) { const [a, b] = [L, R].map((q) => q.some((v) => skolko(v, e))); if (a !== b) throw new Error(`${e} есть только ${a ? 'слева' : 'справа'}. Проверьте формулы или допишите вещество.`); }
  const M = el.map((e) => V.map((v, i) => zn(i) * skolko(v, e))); if (V.some((v) => v.q)) M.push(V.map((v, i) => zn(i) * v.q));
  const sost = (q, e) => new Map(q.flatMap((v) => v.A.filter((x) => x.s === e).map((x) => [klyuch(x.so), x.so]))); let otv = yadro(M, n);
  if (otv.svob > 1) { const N = [...M]; for (const e of el) { const [a, b] = [sost(L, e), sost(R, e)]; const l = [...a.keys()].filter((k) => !b.has(k)); const r = [...b.keys()].filter((k) => !a.has(k)); if (l.length && r.length) N.push(V.map((v, i) => zn(i) * (i < L.length ? l : r).reduce((z, k) => z + skolko(v, e, k), 0))); } otv = yadro(N, n); if (otv.svob > 1) throw new Error('По этим веществам коэффициенты определяются неоднозначно: реакция идёт сразу по двум направлениям. Разделите её на две.'); }
  if (!otv.x) throw new Error('Коэффициенты подобрать нельзя. Проверьте формулы и продукты.'); const koef = otv.x; const plohoe = koef.findIndex((k) => k <= 0); if (plohoe >= 0) throw new Error(`Не сходится на веществе ${V[plohoe].n}. Проверьте, нужно ли оно и на той ли стороне стоит.`);
  // Электронный баланс
  const pary = []; const ostalis = [];
  for (const e of el) {
    const net = [L, R].map((q, j) => { const m = new Map(); q.forEach((v, i) => v.A.forEach((x) => { if (x.s === e) { const k = klyuch(x.so); const z = m.get(k) ?? { so: x.so, n: 0 }; z.n += x.k * koef[j ? L.length + i : i]; m.set(k, z); } })); return m; }); for (const [k, z] of net[0]) { const y = net[1].get(k); if (!y) continue; const m = Math.min(z.n, y.n); if (z.n > m || y.n > m) ostalis.push({ s: e, so: z.so, vse: z.n, n: m }); z.n -= m; y.n -= m; }
    const [a, b] = net.map((m) => [...m.values()].filter((z) => z.n).sort((p, q) => p.so[0] / p.so[1] - q.so[0] / q.so[1])); let [i, j] = [0, 0]; while (i < a.length && j < b.length) { const m = Math.min(a[i].n, b[j].n); if (m > 1e-9) pary.push({ s: e, a: a[i].so, b: b[j].so, n: m }); a[i].n -= m; b[j].n -= m; if (a[i].n < 1e-9) i++; if (b[j]?.n < 1e-9) j++; }
  }
  for (const p of pary) { const ind = (q, z) => q.map((v) => skolko(v, p.s, klyuch(z))).filter(Boolean).reduce((x, y) => (x ? nod(x, y) : y), 0) || 1; const prost = (q, z) => q.some((v) => skolko(v, p.s, klyuch(z)) && v.A.every((x) => x.s === p.s) && !v.q); let u = prost(L, p.a) ? ind(L, p.a) : prost(R, p.b) ? ind(R, p.b) : nok(ind(L, p.a), ind(R, p.b)); const d = D(p.b[0] * p.a[1] - p.a[0] * p.b[1], p.a[1] * p.b[1]); if ((u * d[0]) % d[1]) u *= d[1]; p.unit = u; p.e = (u * d[0]) / d[1]; p.m = D(p.n, u); p.vos = p.e < 0; }
  const obsh = pary.reduce((a, p) => nok(a, p.m[1]), 1); for (const p of pary) p.m = (p.m[0] * obsh) / p.m[1]; const g = pary.reduce((a, p) => nod(a, p.m), 0) || 1; for (const p of pary) { p.m /= g; p.stroka = `${chast(p.s, p.a, p.unit, L)} ${p.vos ? '+' : '−'} ${Math.abs(p.e) > 1 ? Math.abs(p.e) : ''}e^{−} → ${chast(p.s, p.b, p.unit, R)}`; } pary.sort((a, b) => Number(b.vos) - Number(a.vos));
  const kto = (vos) => [...new Set(pary.filter((p) => p.vos === vos).flatMap((p) => L.filter((v) => skolko(v, p.s, klyuch(p.a))).map((v) => v.n)))]; const [okislitel, vosstanovitel] = [kto(true), kto(false)]; const E = new Set(pary.map((p) => p.s)); const otkuda = new Set(pary.map((p) => klyuch(p.a))); const kuda = new Set(pary.map((p) => klyuch(p.b)));
  const vid = !pary.length ? 0 : E.size === 1 && otkuda.size === 1 ? 3 : okislitel.join() === vosstanovitel.join() ? 2 : E.size === 1 && kuda.size === 1 ? 4 : 1;
  const K = (i) => `${koef[i] > 1 ? koef[i] : ''}${V[i].n}`; const uravnenie = `${L.map((_, i) => K(i)).join(' + ')} = ${R.map((_, i) => K(L.length + i)).join(' + ')}`; const vsego = pary.filter((p) => p.vos).reduce((a, p) => a - p.e * p.m, 0); const sh = [];
  if (pary.length) {
    sh.push(`Найдём, у каких элементов меняется степень окисления: ${pary.map((p) => `${p.s} ${so(p.a)} → ${so(p.b)}`).join(', ')}.`); sh.push(`Составим электронный баланс: ${pary.map((p) => p.stroka).join('; ')}.`); sh.push(`Уравняем число электронов. Принято и отдано по ${vsego}, множители: ${pary.map((p) => `${p.m} для ${p.s}${pary.filter((q) => q.s === p.s).length > 1 ? ` (${so(p.b)})` : ''}`).join(', ')}.`);
    for (const o of ostalis) { const p = pary.find((q) => q.s === o.s && klyuch(q.a) === klyuch(o.so)); if (p && o.vse > o.n) sh.push(`Не все атомы ${o.s} ${so(o.so)} участвуют в обмене: из ${o.vse} ${slovo(o.vse, ['атома', 'атомов', 'атомов'])} ${o.vse - o.n} ${p.vos ? 'принимают' : 'отдают'} электроны, а ${o.n} ${slovo(o.n, ['остаётся', 'остаются', 'остаются'])} без изменения.`); }
    sh.push(`Поставим множители перед этими веществами, потом уравняем металлы, кислотные остатки, водород.${obsh / g > 1 ? ' Все коэффициенты поделим на 2.' : ''}`);
  } else sh.push('Степени окисления не меняются ни у одного элемента. Коэффициенты подбирают по числу атомов.');
  const O = el.includes('O') ? 'O' : el[0]; const sum = L.reduce((a, v, i) => a + koef[i] * skolko(v, O), 0); sh.push(`Проверим по ${{ O: 'кислороду' }[O] ?? `элементу ${O}`}: слева ${sum}, справа ${R.reduce((a, v, i) => a + koef[L.length + i] * skolko(v, O), 0)}.`);
  return { L, R, koef, uravnenie, pary, okislitel, vosstanovitel, vid, shagi: sh, summa: koef.reduce((a, b) => a + b, 0), elektronov: vsego };
}
export const VIDY = ['Это не ОВР: степени окисления не меняются', 'межмолекулярная', 'внутримолекулярная', 'диспропорционирование', 'контрпропорционирование'];
export const krasivo = (t) => t.replace(/=/, '→').replace(/[A-Z][A-Za-z0-9()]*/g, (f) => indeks(f));

/* ---------- Тренажёр ---------- */
export const ZADANIYA = [['0', 'все подряд'], ['1', 'сколько электронов'], ['2', 'окислитель'], ['3', 'восстановитель'], ['4', 'коэффициенты, простые'], ['5', 'коэффициенты, металлы и кислоты'], ['6', 'коэффициенты, сложные'], ['7', 'вид реакции']];
export const ZNACH = { S: [-2, 0, 4, 6], N: [-3, 0, 1, 2, 3, 4, 5], Cl: [-1, 0, 1, 5, 7], Mn: [2, 4, 6, 7], Cr: [2, 3, 6], Fe: [0, 2, 3], C: [-4, 0, 2, 4], P: [-3, 0, 3, 5], I: [-1, 0, 5], Cu: [0, 1, 2] };
export function zadachaR(vid, rnd = Math.random) {
  const vz = (a) => a[Math.floor(rnd() * a.length)]; const v = Number(vid) || 1 + Math.floor(rnd() * 7); const chislo = (n) => (t) => { const m = String(t ?? '').trim().match(/^\d+$/); return !!m && Number(m[0]) === n; };
  if (v === 1) { const s = vz(Object.keys(ZNACH)); const a = vz(ZNACH[s]); const b = vz(ZNACH[s].filter((x) => x !== a)); const n = Math.abs(a - b); return { vopros: `Степень окисления ${s} меняется с ${so(a)} на ${so(b)}. Сколько электронов ${b < a ? 'принимает' : 'отдаёт'} один атом?`, verno: chislo(n), otvet: String(n), razbor: [`${b < a ? 'Степень окисления падает: атом принимает электроны, он окислитель' : 'Степень окисления растёт: атом отдаёт электроны, он восстановитель'}.`, `${s}^{${so(a)}} ${b < a ? '+' : '−'} ${n > 1 ? n : ''}e^{−} → ${s}^{${so(b)}}`] }; }
  const bank = REAKCII.filter((r) => (v === 4 ? r.u === 1 : v === 5 ? r.u === 2 : v === 6 ? r.u === 3 : v === 7 ? true : r.u > 1)); let q; let r; let i = 0; do { q = vz(bank); r = uravnyat(q.t); } while (i++ < 80 && ((v === 2 || v === 3) ? r.okislitel.length !== 1 || r.vosstanovitel.length !== 1 || r.vid !== 1 : v === 7 ? false : r.L.length < 2 && v > 4)); const ur = krasivo(q.t);
  if (v === 2 || v === 3) { const f = (v === 2 ? r.okislitel : r.vosstanovitel)[0]; const p = r.pary.find((x) => x.vos === (v === 2)); return { vopros: `${ur}. Напишите формулу вещества, которое здесь ${v === 2 ? 'окислитель' : 'восстановитель'}.`, verno: (t) => { try { return indeks(okislenie(t).f) === f; } catch { return false; } }, otvet: f, razbor: [`${p.s} меняет степень окисления: ${so(p.a)} → ${so(p.b)}.`, `Она ${v === 2 ? 'падает, значит, вещество принимает электроны' : 'растёт, значит, вещество отдаёт электроны'}: ${f}.`] }; }
  if (v === 7) return { vopros: `${ur}. Какая это реакция: 1 – межмолекулярная, 2 – внутримолекулярная, 3 – диспропорционирование, 4 – контрпропорционирование?`, verno: (t) => chislo(r.vid)(t) || (String(t ?? '').trim().length > 3 && VIDY[r.vid].startsWith(String(t).trim().toLowerCase().slice(0, 5))), otvet: `${r.vid}, ${VIDY[r.vid]}`, razbor: [r.shagi[0], `Окислитель ${r.okislitel.join(', ')}, восстановитель ${r.vosstanovitel.join(', ')}.`] };
  return { vopros: `${ur}. Расставьте коэффициенты и найдите их сумму. Единицы тоже считайте.`, verno: chislo(r.summa), otvet: `${r.summa}: ${r.uravnenie}`, razbor: [...r.pary.map((p) => `${p.stroka}, множитель ${p.m}`), r.uravnenie] };
}
