// «Количество вещества»: моли, граммы, литры, частицы, растворы, расчёт по уравнению реакции, задания.
import { prochitat } from './fizika.js';
import { chislo as ch, indeks, pereschitat, razobrat, VESHESTVA, VM } from './massa.js';
import { vsvg } from './uprugost.js';

export { ch, indeks, razobrat }; const A = Math.abs; const P4 = (n) => Number(n.toPrecision(4)); const rav = (n) => (A(P4(n) - n) <= A(n) * 1e-9 ? '=' : '≈'); const r4 = (n, e = '') => `${rav(n)} ${ch(n)}${e ? ` ${e}` : ''}`;
const pusto = (v) => v === null || v === undefined; const odno = (K, d) => { const p = K.filter((k) => pusto(d[k])); if (p.length !== 1) throw new Error(p.length ? `Оставьте пустым одно поле, сейчас пустых ${p.length}.` : 'Оставьте пустым то поле, которое нужно найти.'); for (const k of K) if (!pusto(d[k]) && !(d[k] > 0)) throw new Error('Все числа должны быть больше нуля.'); return p[0]; };
const doProc = (w) => { if (!(w <= 100)) throw new Error('Массовая доля не бывает больше 100%.'); return w; };
const gazLi = (r) => { const v = VESHESTVA.find((x) => x.f === r.f); return v ? v.gaz : null; };

/** Количество вещества: известно одно из m (г), n (моль), V (л, газ при н. у.), N (в 10²³). */
export function kolvo(f, d) {
  const est = ['m', 'n', 'V', 'N'].filter((k) => !pusto(d[k])); if (est.length !== 1) throw new Error(est.length ? 'Впишите только одно известное: массу, моли, объём газа или число частиц.' : 'Впишите одно известное: массу, моли, объём газа или число частиц.');
  const r = razobrat(f); const g = gazLi(r); if (est[0] === 'V' && g === false) throw new Error(`${indeks(r.f)} при нормальных условиях не газ, поэтому делить на 22,4 нельзя. Впишите массу.`);
  const q = pereschitat(r, est[0], d[est[0]]); const S = [r.stroka, ...q.shagi]; if (est[0] === 'V' && g === null) S.push('Vm = 22,4 л/моль подходит только для газа при 0 °C и нормальном давлении.');
  return { r, n: q.n, m: q.m, V: g ? q.V : null, N: q.N, zapis: q.itog, shagi: S };
}
/** Массовая доля в растворе: mv – вещество, mr – раствор, w – проценты; одно null. */
export function dolya(d) {
  const u = odno(['mv', 'mr', 'w'], d); if (!pusto(d.w)) doProc(d.w); if (u === 'w' && d.mv > d.mr) throw new Error('Вещество не может весить больше, чем весь раствор.'); const S = ['w = m(вещества) : m(раствора) · 100%']; let n; let z;
  if (u === 'w') { n = (d.mv / d.mr) * 100; z = `w ${r4(n)}%`; S.push(`w = ${ch(d.mv)} : ${ch(d.mr)} · 100% ${r4(n)}%`); } else if (u === 'mv') { n = (d.mr * d.w) / 100; z = `m(вещества) ${r4(n, 'г')}`; S.push(`m(вещества) = m(раствора) · w : 100% = ${ch(d.mr)} · ${ch(d.w)} : 100 ${r4(n, 'г')}`); } else { n = (d.mv / d.w) * 100; z = `m(раствора) ${r4(n, 'г')}`; S.push(`m(раствора) = m(вещества) : w · 100% = ${ch(d.mv)} : ${ch(d.w)} · 100 ${r4(n, 'г')}`); }
  const x = { ...d, [u]: n }; const voda = x.mr - x.mv; S.push(`Воды: ${ch(x.mr)} − ${ch(x.mv)} ${r4(voda, 'г')}`); return { x, n, voda, zapis: z, shagi: S };
}
/** Молярная концентрация: m (г), V (л), c (моль/л); одно null. */
export function konc(f, d, { ev = 'л' } = {}) {
  const r = razobrat(f); const x = { ...d }; const S = [r.stroka]; const u = odno(['m', 'V', 'c'], d); if (u !== 'V' && ev === 'мл') { x.V = d.V / 1000; S.push(`V = ${ch(d.V)} мл = ${ch(x.V)} л`); } let n; let z; let nu; const M = ch(r.M);
  if (u === 'c') { nu = x.m / r.M; n = nu / x.V; S.push(`n = m : M = ${ch(x.m)} : ${M} ${r4(nu, 'моль')}`, `c = n : V = ${ch(nu)} : ${ch(x.V)} ${r4(n, 'моль/л')}`); z = `c ${r4(n, 'моль/л')}`; } else if (u === 'm') { nu = x.c * x.V; n = nu * r.M; S.push(`n = c · V = ${ch(x.c)} · ${ch(x.V)} ${r4(nu, 'моль')}`, `m = n · M = ${ch(nu)} · ${M} ${r4(n, 'г')}`); z = `m ${r4(n, 'г')}`; } else { nu = x.m / r.M; n = nu / x.c; S.push(`n = m : M = ${ch(x.m)} : ${M} ${r4(nu, 'моль')}`, `V = n : c = ${ch(nu)} : ${ch(x.c)} ${r4(n, 'л')}`); z = `V ${r4(n, 'л')}`; if (ev === 'мл') { S.push(`V ${r4(n * 1000, 'мл')}`); z = `V ${r4(n * 1000, 'мл')}`; } }
  return { r, n, nu, zapis: z, shagi: S };
}
/** Проценты в моль/л и обратно: w (%), ro (г/мл), c (моль/л). */
export function perevod(f, d) {
  const r = razobrat(f); const u = odno(['w', 'ro', 'c'], d); if (!pusto(d.w)) doProc(d.w); const M = ch(r.M); const S = [r.stroka]; let n; let z;
  if (u === 'c') { n = (10 * d.w * d.ro) / r.M; S.push('Берём 1 л раствора: c = 10 · w · ρ : M', `c = 10 · ${ch(d.w)} · ${ch(d.ro)} : ${M} ${r4(n, 'моль/л')}`); z = `c ${r4(n, 'моль/л')}`; } else if (u === 'w') { n = (d.c * r.M) / (10 * d.ro); if (n > 100) throw new Error('Получилось больше 100%. Проверьте концентрацию и плотность.'); S.push('w = c · M : (10 · ρ)', `w = ${ch(d.c)} · ${M} : (10 · ${ch(d.ro)}) ${r4(n)}%`); z = `w ${r4(n)}%`; } else { n = (d.c * r.M) / (10 * d.w); S.push('ρ = c · M : (10 · w)', `ρ = ${ch(d.c)} · ${M} : (10 · ${ch(d.w)}) ${r4(n, 'г/мл')}`); z = `ρ ${r4(n, 'г/мл')}`; }
  return { r, n, zapis: z, shagi: S };
}
/** Смешали два раствора одного вещества; вода – раствор 0%. */
export function smes({ m1, w1, m2, w2 }) {
  if ([m1, w1, m2, w2].some(pusto)) throw new Error('Впишите массы и проценты обоих растворов. Для воды поставьте 0%.'); if (!(m1 > 0 && m2 > 0) || w1 < 0 || w2 < 0) throw new Error('Масса должна быть больше нуля, проценты – не меньше нуля.'); doProc(w1); doProc(w2);
  const a = (m1 * w1) / 100; const b = (m2 * w2) / 100; const m = m1 + m2; const n = ((a + b) / m) * 100; return { n, m, zapis: `w ${r4(n)}%`, shagi: [`Вещества в первом растворе: ${ch(m1)} · ${ch(w1)} : 100 ${r4(a, 'г')}`, w2 ? `Во втором: ${ch(m2)} · ${ch(w2)} : 100 ${r4(b, 'г')}` : 'Во втором вещества нет, это вода.', `Масса смеси: ${ch(m1)} + ${ch(m2)} ${r4(m, 'г')}`, `w = ${ch(a + b)} : ${ch(m)} · 100% ${r4(n)}%`] };
}
/** По уравнению реакции: масса одного вещества → масса другого. k1 и k2 – коэффициенты. */
export function poUravneniyu({ f1, m1, k1, f2, k2 }) {
  if (!(m1 > 0)) throw new Error('Впишите известную массу больше нуля.'); for (const k of [k1, k2]) if (!Number.isInteger(k) || k < 1 || k > 99) throw new Error('Коэффициенты – целые числа от 1 до 99.');
  const a = razobrat(f1); const b = razobrat(f2); const n1 = m1 / a.M; const n2 = (n1 * k2) / k1; const m2 = n2 * b.M; const S = [a.stroka, `n(${indeks(a.f)}) = ${ch(m1)} : ${ch(a.M)} ${r4(n1, 'моль')}`, `По уравнению n(${indeks(a.f)}) : n(${indeks(b.f)}) = ${k1} : ${k2}, значит, n(${indeks(b.f)}) ${r4(n2, 'моль')}`, b.stroka, `m(${indeks(b.f)}) = ${ch(n2)} · ${ch(b.M)} ${r4(m2, 'г')}`]; const V = gazLi(b) ? n2 * VM : null; if (V) S.push(`V(${indeks(b.f)}) = ${ch(n2)} · 22,4 ${r4(V, 'л')} при н. у.`);
  return { n: m2, n1, n2, V, zapis: `m(${indeks(b.f)}) ${r4(m2, 'г')}`, shagi: S };
}

/* ---------- Схема переходов между величинами ---------- */
const F = (n) => +n.toFixed(2); const ramka = (x, y, w, h, fill, c = '#222') => ({ d: `M${F(x)} ${F(y)}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: c, lw: 0.4 }); const T = (t, x, y, size, c = '#222') => ({ t, x: F(x), y: F(y), size, c });
const strelka = (x1, y1, x2, y2, c) => { const u = Math.atan2(y2 - y1, x2 - x1); const k = (s) => `${F(x2 - 2.6 * Math.cos(u + s))} ${F(y2 - 2.6 * Math.sin(u + s))}`; return { d: `M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}M${k(0.5)}L${F(x2)} ${F(y2)}L${k(-0.5)}`, m: [0, 0, 1], fill: 'none', stroke: c, lw: 0.6 }; };
/** Посередине n, вокруг m, V и N; у стрелок действия. pusto – без действий. */
export function shema({ x = 0, y = 0, pusto: p = false } = {}) {
  const K = '#b30062'; const E = [ramka(x + 58, y + 32, 34, 22, '#fdeaf3', K), T('n, моль', x + 75, y + 45.5, 6, K), ramka(x, y + 32, 32, 22, '#eaf3fb'), T('m, г', x + 16, y + 45.5, 6), ramka(x + 118, y + 32, 32, 22, '#f1f8ec'), T('V, л', x + 134, y + 45.5, 6), ramka(x + 53, y, 44, 14, '#fff9e6'), T('N, частиц', x + 75, y + 9.4, 5.4)];
  E.push(strelka(x + 33, y + 39, x + 57, y + 39, '#1565c0'), strelka(x + 57, y + 48, x + 33, y + 48, '#1565c0'), strelka(x + 117, y + 39, x + 93, y + 39, '#2e7d32'), strelka(x + 93, y + 48, x + 117, y + 48, '#2e7d32'), strelka(x + 70, y + 15, x + 70, y + 31, '#a86400'), strelka(x + 80, y + 31, x + 80, y + 15, '#a86400'));
  if (!p) E.push(T(': M', x + 45, y + 36.4, 5, '#1565c0'), T('· M', x + 45, y + 54, 5, '#1565c0'), T(': 22,4', x + 105, y + 36.4, 4.6, '#2e7d32'), T('· 22,4', x + 105, y + 54, 4.6, '#2e7d32'), T(': 6,02·10²³', x + 54.5, y + 24.6, 4, '#a86400'), T('· 6,02·10²³', x + 95.5, y + 24.6, 4, '#a86400')); return E;
}
export const svgShema = () => vsvg(shema({ x: 1, y: 1 }), 152, 58, 'Схема: как перейти от массы, объёма газа и числа частиц к количеству вещества', 560);

/* ---------- Задания ---------- */
/** Уравнение | известное вещество, коэффициент | искомое, коэффициент | молей известного. */
export const URAVNENIYA = [['2H₂ + O₂ = 2H₂O', 'H2', 2, 'H2O', 2, [1, 2, 3]], ['CaCO₃ = CaO + CO₂', 'CaCO3', 1, 'CaO', 1, [0.5, 1, 2]], ['Zn + 2HCl = ZnCl₂ + H₂', 'Zn', 1, 'H2', 1, [0.2, 1, 2]], ['2Mg + O₂ = 2MgO', 'Mg', 2, 'MgO', 2, [0.2, 0.5, 1]], ['4Al + 3O₂ = 2Al₂O₃', 'Al', 4, 'Al2O3', 2, [0.2, 0.4, 2]], ['CuO + H₂ = Cu + H₂O', 'CuO', 1, 'Cu', 1, [0.1, 0.5, 1]], ['S + O₂ = SO₂', 'S', 1, 'SO2', 1, [0.5, 1, 3]], ['Fe₂O₃ + 3H₂ = 2Fe + 3H₂O', 'Fe2O3', 1, 'Fe', 2, [0.1, 0.5, 1]], ['CH₄ + 2O₂ = CO₂ + 2H₂O', 'CH4', 1, 'H2O', 2, [0.5, 1, 2]], ['2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O', 'NaOH', 2, 'Na2SO4', 1, [0.2, 1, 2]]];
export const UTVERZHDENIYA = [
  ['В одном моле любого вещества 6,02·10²³ частиц.', 1, 'Это число Авогадро.'], ['Один моль воды весит 18 г.', 1, 'M(H₂O) = 18 г/моль.'], ['Один моль железа и один моль меди весят одинаково.', 0, 'Частиц поровну, но их массы разные: 56 и 64 г.'], ['Один моль воды при 20 °C занимает 22,4 л.', 0, 'Вода – жидкость, 18 г занимают 18 мл. 22,4 л – для газов.'],
  ['Количество вещества измеряют в молях.', 1, 'n – количество вещества, единица – моль.'], ['Чтобы найти моли, массу умножают на молярную массу.', 0, 'Делят: n = m : M.'], ['В 44,8 л кислорода при н. у. 2 моль.', 1, '44,8 : 22,4 = 2 моль.'], ['Если к раствору долить воды, массовая доля соли вырастет.', 0, 'Соли столько же, раствора больше – доля меньше.'],
  ['В 200 г раствора с долей соли 5% содержится 10 г соли.', 1, '200 · 5 : 100 = 10 г.'], ['Масса раствора равна массе воды.', 0, 'Раствор – это вода и растворённое вещество вместе.'], ['Коэффициенты в уравнении показывают отношение молей.', 1, '2H₂ + O₂: на 2 моль водорода 1 моль кислорода.'], ['Молярную концентрацию измеряют в г/моль.', 0, 'В моль/л. А г/моль – это молярная масса.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'моли из граммов'], ['2', 'граммы из молей'], ['3', 'объём газа'], ['4', 'число частиц'], ['5', 'массовая доля раствора'], ['6', 'молярная концентрация'], ['7', 'по уравнению реакции'], ['8', 'верно – неверно']];
const EDI = /\s*(моль\/л|моль|г|л|мл|%|·?\s*10²³|молекул\S*|атом\S*)\.?\s*$/i; const otv = (n, e = '') => ({ verno: (t) => { try { const v = prochitat(String(t).replace(/^[^=≈]*[=≈]/, '').replace(EDI, '').replace(EDI, '')).x; return A(v - n) <= Math.max(A(n) * 0.015, 1e-9); } catch { return false; } }, otvet: `${ch(n)}${e ? ` ${e}` : ''}` });
const slovo = (re, otvet) => ({ verno: (t) => re.test(String(t).trim().toLowerCase().replace(/ё/g, 'е')), otvet });
const VES = ['H2O', 'CO2', 'NaOH', 'H2SO4', 'CaCO3', 'NaCl', 'CuO', 'MgO', 'NH3', 'SO2', 'KOH', 'Fe2O3', 'HNO3', 'CaO', 'Al2O3']; const GAZ = [['O2', 'кислорода'], ['CO2', 'углекислого газа'], ['H2', 'водорода'], ['N2', 'азота'], ['CH4', 'метана'], ['NH3', 'аммиака']];
export function zadachaMol(vid = 0, rnd = Math.random) {
  const vz = (M) => M[Math.floor(rnd() * M.length)]; vid = Number(vid) || 1 + Math.floor(rnd() * 8);
  if (vid <= 2) { const r = razobrat(vz(VES)); const n = vz([0.1, 0.2, 0.25, 0.5, 1.5, 2, 3, 5]); const m = Number((n * r.M).toFixed(4)); return vid === 1 ? { vopros: `Сколько молей в ${ch(m)} г ${indeks(r.f)}?`, ...otv(n, 'моль'), razbor: kolvo(r.f, { m }).shagi.slice(0, 2) } : { vopros: `Найдите массу ${ch(n)} моль ${indeks(r.f)} в граммах.`, ...otv(m, 'г'), razbor: kolvo(r.f, { n }).shagi.slice(0, 2) }; }
  if (vid === 3) { const [f, im] = vz(GAZ); const n = vz([0.1, 0.5, 1.5, 2, 3, 5, 10]); const V = Number((n * 22.4).toFixed(4)); return rnd() < 0.5 ? { vopros: `Какой объём при н. у. занимают ${ch(n)} моль ${im}? Ответ в литрах.`, ...otv(V, 'л'), razbor: [`V = n · Vm = ${ch(n)} · 22,4 = ${ch(V)} л`] } : { vopros: `Сколько молей в ${ch(V)} л ${im} (${indeks(f)}) при н. у.?`, ...otv(n, 'моль'), razbor: [`n = V : Vm = ${ch(V)} : 22,4 = ${ch(n)} моль`] }; }
  if (vid === 4) { const n = vz([0.1, 0.5, 2, 3, 4, 5]); const r = razobrat(vz(['H2O', 'CO2', 'O2', 'NH3'])); const N = Number((n * 6.02).toFixed(4)); return { vopros: `Сколько молекул в ${ch(n)} моль ${indeks(r.f)}? Впишите число перед 10²³.`, ...otv(N, '· 10²³'), razbor: [`N = n · NA = ${ch(n)} · 6,02·10²³ = ${ch(N)}·10²³`] }; }
  if (vid === 5) { const w = vz([2, 5, 8, 10, 15, 20, 25]); const mr = vz([50, 100, 150, 200, 250, 400]); const mv = (w * mr) / 100; const k = vz([0, 1, 2]); const v = vz(['соли', 'сахара']); if (!k) return { vopros: `В ${mr - mv} г воды растворили ${ch(mv)} г ${v}. Найдите массовую долю ${v} в процентах.`.replace(`В ${mr - mv}`, `В ${ch(mr - mv)}`), ...otv(w, '%'), razbor: [`m(раствора) = ${ch(mr - mv)} + ${ch(mv)} = ${mr} г`, ...dolya({ mv, mr, w: null }).shagi.slice(0, 2)] }; return k === 1 ? { vopros: `Сколько граммов ${v} нужно для ${mr} г раствора с долей ${w}%?`, ...otv(mv, 'г'), razbor: dolya({ mv: null, mr, w }).shagi.slice(1) } : { vopros: `Из ${ch(mv)} г ${v} сделали раствор с долей ${w}%. Найдите массу раствора в граммах.`, ...otv(mr, 'г'), razbor: dolya({ mv, mr: null, w }).shagi.slice(1, 2) }; }
  if (vid === 6) { const r = razobrat(vz(['NaCl', 'NaOH', 'KOH', 'H2SO4', 'HNO3', 'KCl', 'C6H12O6'])); const V = vz([0.1, 0.2, 0.5, 2, 4]); const c = vz([0.1, 0.25, 0.5, 1, 2]); const n = Number((c * V).toFixed(4)); const m = Number((n * r.M).toFixed(4)); return rnd() < 0.5 ? { vopros: `В ${ch(V)} л раствора ${ch(n)} моль ${indeks(r.f)}. Найдите молярную концентрацию в моль/л.`, ...otv(c, 'моль/л'), razbor: [`c = n : V = ${ch(n)} : ${ch(V)} = ${ch(c)} моль/л`] } : { vopros: `Сколько граммов ${indeks(r.f)} в ${ch(V)} л раствора с концентрацией ${ch(c)} моль/л?`, ...otv(m, 'г'), razbor: konc(r.f, { m: null, V, c }).shagi }; }
  if (vid === 7) { const [u, f1, k1, f2, k2, N] = vz(URAVNENIYA); const m1 = Number((vz(N) * razobrat(f1).M).toFixed(4)); const r = poUravneniyu({ f1, m1, k1, f2, k2 }); return { vopros: `${u}. В реакцию вступило ${ch(m1)} г ${indeks(f1)}. Сколько граммов ${indeks(f2)} получится?`, ...otv(r.n, 'г'), razbor: r.shagi.slice(0, 5) }; }
  const [t, v, p] = vz(UTVERZHDENIYA); return { vopros: `${t} Верно или неверно?`, ...slovo(v ? /^(верно|да|\+)$/ : /^(неверно|не верно|нет|-|−|–)$/, v ? 'верно' : 'неверно'), razbor: [p] };
}
