// Степень окисления: разбор формулы или иона, решение по шагам, таблица элементов, задания.
import { ELEMENTS } from './mendeleev.js';
import { indeks, nayti, VESHESTVA } from './massa.js';

export { indeks };
const IMYA = new Map(ELEMENTS.map((e) => [e.symbol, e.name])); const NAZV = new Map(VESHESTVA.map((v) => [v.f, v.n]));
const nod = (a, b) => (b ? nod(b, a % b) : Math.abs(a) || 1); const D = (n, d = 1) => { const s = d < 0 ? -1 : 1; const g = nod(n, d); return [(s * n) / g || 0, (s * d) / g]; };
/** Степень окисления словом: +6, −2, 0, +2,5, +8/3. */
export const so = (v) => { const [n, d] = Array.isArray(v) ? v : [v, 1]; const a = Math.abs(n); return `${n > 0 ? '+' : n < 0 ? '−' : ''}${d === 1 ? a : d === 2 || d === 4 ? String(a / d).replace('.', ',') : `${a}/${d}`}`; };
const sk = (v) => { const t = so(v).replace('+', ''); return t[0] === '−' ? `(${t})` : t; }; const chsl = (n) => String(n).replace('-', '−');
/** Элемент: степени окисления в соединениях; * – самые частые. */
export const TABLICA = `H|−1 +1*
Li|+1*
Na|+1*
K|+1*
Rb|+1*
Cs|+1*
Ag|+1*
Cu|+1 +2*
Au|+1 +3*
Be|+2*
Mg|+2*
Ca|+2*
Sr|+2*
Ba|+2*
Zn|+2*
Cd|+2*
Hg|+1 +2*
Al|+3*
B|+3*
C|−4* −3 −2 −1 +2* +3 +4*
Si|−4 +2 +4*
Sn|+2* +4*
Pb|+2* +4*
N|−3* −2 −1 +1 +2* +3* +4* +5*
P|−3* +1 +3* +5*
As|−3 +3* +5*
O|−2* −1 +1 +2
S|−2* −1 +2 +4* +6*
Se|−2* +4* +6*
F|−1*
Cl|−1* +1* +3 +4 +5* +7*
Br|−1* +1 +5* +7
I|−1* +1 +5* +7*
Ti|+2 +3 +4*
V|+2 +3 +4 +5*
Cr|+2 +3* +6*
Mn|+2* +3 +4* +6* +7*
Fe|+2* +3* +6
Co|+2* +3*
Ni|+2* +3`.split('\n').map((s) => { const [z, v] = s.split('|'); return { z, n: IMYA.get(z), v: v.split(' ').map((q) => ({ t: q.replace('*', ''), chasto: q.endsWith('*'), k: Number(q.replace('*', '').replace('−', '-')) })) }; });
export const PO = new Map(TABLICA.map((e) => [e.z, e]));
const POST = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Ag: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Zn: 2, Cd: 2, Al: 3 };
const NEMET = new Set(['H', 'B', 'C', 'Si', 'N', 'P', 'As', 'O', 'S', 'Se', 'Te', 'F', 'Cl', 'Br', 'I', 'At', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn']);
/** Кто забирает электроны первым и сколько. */
const OTR = [['Cl', -1], ['Br', -1], ['I', -1], ['S', -2], ['Se', -2], ['N', -3], ['P', -3], ['C', -4]];
/** Остатки, ионы и нейтральные группы: заряд. */
export const OSTATKI = [['CH3COO', -1], ['H2PO4', -1], ['HPO4', -2], ['HCO3', -1], ['HSO4', -1], ['HSO3', -1], ['Cr2O7', -2], ['S2O3', -2], ['P2O7', -4], ['MnO4', -1], ['CrO4', -2], ['ClO4', -1], ['ClO3', -1], ['SiO3', -2], ['PO4', -3], ['SO4', -2], ['SO3', -2], ['CO3', -2], ['NO3', -1], ['NO2', -1], ['SCN', -1], ['NH4', 1], ['NH3', 0], ['H2O', 0], ['CN', -1], ['OH', -1]];
const zaryad = (q) => (q ? `${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}` : '0');
export const vVerh = (t) => [...String(t)].map((c) => ({ '+': '⁺', '−': '⁻', '-': '⁻' }[c] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? c)).join('');
/** Особые вещества: значения по порядку знаков в формуле и пояснение. */
const OSOBYE = {
  'Fe3O4': [null, 'Это смешанный оксид FeO · Fe₂O₃: один атом железа +2, два атома +3. Число +8/3 – среднее.'], 'Pb3O4': [null, 'Это смешанный оксид: два атома свинца +2, один атом +4. Число +8/3 – среднее.'], 'Mn3O4': [null, 'Это смешанный оксид: один атом марганца +2, два атома +3. Число +8/3 – среднее.'],
  'FeS2': [[2, -1], 'В пирите атомы серы связаны попарно, у каждого −1, у железа +2.'], 'CaOCl2': [[2, -2, 0], 'В хлорной извести один атом хлора +1, другой −1. В среднем 0.'], 'CO(NH2)2': [[4, -2, -3, 1], ''], 'OF2': [[2, -1], 'Фтор забирает электроны даже у кислорода, поэтому у кислорода +2.'], 'O2F2': [[1, -1], 'Фтор забирает электроны даже у кислорода, поэтому у кислорода +1.'],
  'Na2S2O3': [null, 'Число +2 – среднее: атомы серы в тиосульфате неодинаковы.'], 'Na2S4O6': [null, 'Число +2,5 – среднее: атомы серы здесь неодинаковы.'], 'NaN3': [null, 'Дробное число – среднее на три связанных атома азота.'],
  'CH3COOH': [null, 'Это среднее. По отдельности: в группе CH₃ у углерода −3, в группе COOH +3.'], 'C2H5OH': [null, 'Это среднее. По отдельности: в группе CH₃ у углерода −3, в группе CH₂OH −1.'], 'C3H8': [null, 'Это среднее. По отдельности: у крайних атомов углерода −3, у среднего −2.'], 'C4H10': [null, 'Это среднее. В бутане у крайних атомов углерода −3, у средних −2.'],
};
/** Разобрать запись: { f, q } – формула без заряда и заряд. */
function zapis(t) {
  const s = String(t ?? '').trim().replace(/([⁰¹²³⁴-⁹]*)([⁺⁻])/g, (_, c, k) => `^${[...c].map((x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x)).join('')}${k === '⁺' ? '+' : '-'}`).replace(/[−–]/g, '-'); if (!s) throw new Error('Впишите формулу, например KMnO4.'); if (!/[+-]\s*[)}\]]?$/.test(s) || /[а-яё]{3}/i.test(s)) return { f: nayti(s), q: 0 };
  let m = s.match(/^(.+?)(?:\^|\s|\^?[({])\s*(\d*)\s*([+-])\s*(\d*)[)}]?$/); if (!m) { m = s.match(/^(.*?)(\d*)([+-])$/); if (m) { const mono = /^\[?[A-ZА-Я][a-zа-я]?\]?$/.test(m[1]); if (!mono && m[2]) { const c = m[2]; m = c.length > 1 ? [0, m[1] + c.slice(0, -1), c.slice(-1), m[3]] : [0, m[1] + c, '', m[3]]; } } }
  if (!m || !m[1]) throw new Error('Проверьте запись иона. Пишите так: SO4^2- или NH4+.'); const n = Number(m[2] || m[4] || 1); if (n > 8) throw new Error('Проверьте заряд иона.'); return { f: nayti(m[1]), q: m[3] === '+' ? n : -n };
}
/** Знаки формулы: { s: знак, n: индекс, k: сколько всего атомов } и скобки { sk, n }. */
function znaki(f) {
  const T = [...f.matchAll(/([A-Z][a-z]?)(\d*)|([([])|([)\]])(\d*)/g)].map((m) => (m[1] ? { s: m[1], n: Number(m[2] || 1), i: m.index, dl: m[0].length } : m[3] ? { sk: m[3], i: m.index } : { sk: m[4], n: Number(m[5] || 1), i: m.index }));
  const st = [1]; for (let j = T.length - 1; j >= 0; j--) { const t = T[j]; if (t.sk === ')' || t.sk === ']') st.push(st.at(-1) * t.n); else if (t.sk) st.pop(); else t.k = t.n * st.at(-1); t.m = st.at(-1); } return T;
}
const drob = (n, d) => (d === 1 ? chsl(n) : `${chsl(n)}/${d}`);
/** Найти степени окисления в группе знаков A с общим зарядом q; sh – сюда шаги. */
function reshi(A, q, sh, zag = '') {
  const E = [...new Set(A.map((t) => t.s))]; const kol = (z) => A.filter((t) => t.s === z).reduce((s, t) => s + t.kv, 0); const V = {}; const est = (z) => E.includes(z);
  if (E.length === 1) { const v = D(q, kol(E[0])); V[E[0]] = v; sh.push(q ? `${zag}Ион состоит из атомов одного элемента, его заряд делим на число атомов: ${so(v)}.` : `${zag}Это простое вещество. Степень окисления равна 0.`); return V; }
  if (est('N') && est('Cl') && E.length === 2) throw new Error('У азота и хлора почти одинаковая электроотрицательность, и учебники здесь расходятся. Посмотрите, как принято в вашем.');
  const metally = E.filter((z) => !NEMET.has(z)); if (est('F')) V.F = D(-1); for (const z of E) if (POST[z]) V[z] = D(POST[z]);
  if (est('H') && !(E.length === 2 && est('O') && kol('O') > 1)) { const gidrid = metally.length && E.every((z) => z === 'H' || z === 'B' || !NEMET.has(z)); V.H = D(gidrid || (E.length === 2 && (est('Si') || est('B'))) ? -1 : 1); } else if (est('H')) V.H = D(1);
  const vse = () => E.filter((z) => !V[z]); if (est('O') && !V.O && !(vse().length === 1)) V.O = D(-2); else if (est('O') && vse().length === 1 && est('F')) { /* кислород найдём из суммы */ }
  for (const [z, v] of OTR) { if (vse().length < 2) break; if (est(z) && !V[z]) V[z] = D(v); }
  if (vse().length > 1) throw new Error('По одним правилам эту формулу не решить: неизвестных элементов больше одного.');
  const izv = E.filter((z) => V[z]); const X = vse()[0]; const chl = (z) => `${kol(z) > 1 ? `${kol(z)} · ` : ''}${kol(z) > 1 ? (V[z][0] < 0 ? `(${so(V[z])})` : so(V[z]).slice(1)) : sk(V[z])}`; const summa = izv.reduce((s, z) => s + (V[z][0] * kol(z)) / V[z][1], 0);
  if (!X) { if (Math.abs(summa - q) > 1e-9) throw new Error('Сумма степеней окисления не сходится. Проверьте индексы в формуле.'); sh.push(`${zag}Степени окисления известны: ${izv.map((z) => `${z} ${so(V[z])}`).join(', ')}.`); return V; }
  V[X] = D(q - summa, kol(X)); const kx = kol(X); const chleny = E.map((z) => (z === X ? `${kx > 1 ? kx : ''}x` : chl(z)));
  sh.push(`${zag}Известно: ${izv.map((z) => `${z} ${so(V[z])}`).join(', ')}.`, `Степень окисления ${X} обозначим x. Сумма равна ${q ? `заряду: ${chsl(q > 0 ? `+${q}` : q)}` : 'нулю'}. ${chleny.join(' + ')} = ${chsl(q)}.`, `${kx > 1 ? `${kx}x = ${chsl(q - summa)}, ` : ''}x = ${so(V[X])}.`); return V;
}
/** Полный разбор: { f, q, nazv, T: [{ s, n, so } | { sk, n }], itog: [[знак, степень]], shagi, prim }. */
export function okislenie(t) {
  const { f: F, q } = zapis(t); const chasti = F.split('·'); if (chasti.length > 1 && !/^\d*H2O$/.test(chasti[1])) throw new Error('Впишите одну формулу без знака умножения.'); const f = chasti[0]; const T = znaki(f); const A = T.filter((x) => x.s); const sh = []; const prim = []; const O = OSOBYE[f]; const el = [...new Set(A.map((x) => x.s))];
  if (A.length > 24) throw new Error('Слишком длинная формула.'); if (A.some((x) => ['He', 'Ne', 'Ar'].includes(x.s)) && el.length > 1) throw new Error('Такие соединения в школе не встречаются.');
  if (O?.[0] && !q) { A.forEach((x, i) => { x.so = D(O[0][i]); }); sh.push(`Степени окисления: ${A.map((x) => `${x.s} ${so(x.so)}`).join(', ')}.`); } else {
    // Группы: остатки и нейтральные молекулы внутри формулы
    const zan = new Set(); const G = []; const neizv = el.filter((z) => !POST[z] && !['H', 'O', 'F'].includes(z)); const am = /NH4/.test(f) && f !== 'NH4'; if ((neizv.length > 1 && (el.includes('O') || /CN|NH3/.test(f))) || am) for (const [g, z] of OSTATKI) { let j = -1; while ((j = f.indexOf(g, j + 1)) >= 0) { const k = j + g.length; const S = A.filter((x) => x.i >= j && x.i < k); if (/\d/.test(g.at(-1)) ? /\d/.test(f[k] ?? '') : /[a-z]/.test(f[k] ?? '') || (/\d/.test(f[k] ?? ''))) continue; if (!S.length || S[0].i !== j || S.some((x) => zan.has(x)) || S.length === A.length) continue; if (['CN', 'NH3', 'H2O', 'SCN'].includes(g) && !el.some((e) => !NEMET.has(e) && !POST[e]) && g !== 'NH3') continue; S.forEach((x) => zan.add(x)); G.push({ g, z, S, skolko: S[0].m }); } }
    if (G.length) {
      const ost = A.filter((x) => !zan.has(x)); const Z = [...new Set(ost.map((x) => x.s))]; let s = G.reduce((a, x) => a + x.z * x.skolko, 0); const zar = [...new Map(G.map((x) => [x.g, x])).values()];
      sh.push(`Разделим формулу на части: ${zar.map((x) => (x.z ? `${indeks(x.g)} – ион с зарядом ${zaryad(x.z).replace(/^[+−]$/, '1$&')}` : `${indeks(x.g)} – молекула, её заряд 0`)).join(', ')}.`);
      if (Z.length) { const V = {}; for (const z of Z) { if (POST[z]) V[z] = D(POST[z]); else if (z === 'H') V[z] = D(1); else if (z === 'F') V[z] = D(-1); else if (z === 'O') V[z] = D(-2); } for (const [z, v] of OTR) if (Z.includes(z) && !V[z] && (Z.filter((y) => !V[y]).length > 1)) V[z] = D(v); const X = Z.filter((z) => !V[z]); if (X.length > 1) throw new Error('По одним правилам эту формулу не решить: неизвестных элементов больше одного.'); const kol = (z) => ost.filter((x) => x.s === z).reduce((a, x) => a + x.k, 0); const chl = [...Z.filter((z) => V[z]).map((z) => `${kol(z) > 1 ? `${kol(z)} · ` : ''}${sk(V[z])}`), ...G.filter((x) => x.z).map((x) => `${x.skolko > 1 ? `${x.skolko} · ` : ''}${x.z < 0 ? `(${chsl(x.z)})` : x.z}`)]; s += Z.filter((z) => V[z]).reduce((a, z) => a + V[z][0] * kol(z), 0);
        if (X.length) { const x = X[0]; V[x] = D(q - s, kol(x)); sh.push(`Степень окисления ${x} обозначим x: ${kol(x) > 1 ? kol(x) : ''}x${chl.length ? ` + ${chl.join(' + ')}` : ''} = ${chsl(q)}, x = ${so(V[x])}.`); } else if (s !== q) throw new Error('Сумма зарядов не сходится. Проверьте индексы в формуле.'); else sh.push(`${Z.map((z) => `${z} ${so(V[z])}`).join(', ')}. Проверка: ${chl.join(' + ')} = ${chsl(q)}.`); ost.forEach((x) => { x.so = V[x.s]; }); } else if (s !== q) throw new Error('Сумма зарядов не сходится. Проверьте индексы в формуле.');
      const bylo = new Map(); for (const x of G) { const R = bylo.get(x.g) ?? (() => { x.S.forEach((y) => { y.kv = y.n; }); const V = reshi(x.S, x.z, sh, `В части ${indeks(x.g)}. `); bylo.set(x.g, V); return V; })(); x.S.forEach((y) => { y.so = R[y.s]; }); }
    } else { if (el.includes('C') && el.includes('H') && el.includes('N') && el.length > 2 && f !== 'HCN') throw new Error('У органических веществ с азотом степень окисления находят по структурной формуле, для каждого атома отдельно.'); A.forEach((x) => { x.kv = x.k; }); const V = reshi(A, q, sh); A.forEach((x) => { x.so = V[x.s]; }); }
  }
  if (O?.[1]) prim.push(O[1]); const o = A.find((x) => x.s === 'O')?.so; if (!q && !O && el.length > 1 && o && o[0] / o[1] === -1) prim.push('Это пероксид: атомы кислорода связаны между собой, поэтому у каждого −1.'); else if (!O && el.length === 2 && o && o[1] > 1) prim.push('Дробное число – среднее. В надпероксидах и озонидах атомы кислорода связаны между собой.');
  if (!O && el.length > 1 && A.find((x) => x.s === 'H')?.so?.[0] === -1) prim.push(el.some((z) => !NEMET.has(z)) ? 'Это гидрид: металл отдаёт электроны водороду, поэтому у водорода −1.' : 'Электроотрицательность водорода здесь больше, поэтому у него −1.');
  if (!O && el.includes('C') && el.includes('H') && A.filter((x) => x.s === 'C').reduce((s, x) => s + x.k, 0) > 1 && !/HCO3|CN/.test(f)) prim.push('Для углерода указано среднее значение: у отдельных атомов оно может отличаться.');
  for (const z of el) { const v = A.find((x) => x.s === z).so; if (el.length > 1 && v[1] === 1 && v[0] && PO.has(z) && !PO.get(z).v.some((y) => y.k === v[0]) && !(z === 'C' && Math.abs(v[0]) < 5)) prim.push(`Для ${z} значение ${so(v)} необычно. Проверьте формулу.`); }
  if (chasti[1]) prim.push('Вода в кристаллогидрате – отдельные молекулы: в ней у водорода +1, у кислорода −2.'); const itog = []; for (const x of A) if (!itog.some(([z, v]) => z === x.s && v === so(x.so))) itog.push([x.s, so(x.so)]);
  return { f: F, q, nazv: q ? '' : (NAZV.get(F) ?? ''), T, itog, shagi: sh, prim, hvost: chasti[1] ?? '' };
}
/** Формула для экрана: степень окисления над знаком. */
export const formulaHtml = (r) => `<span class="so-f" role="img" aria-label="${indeks(r.f)}${r.q ? `, заряд ${zaryad(r.q)}` : ''}: ${r.itog.map(([z, v]) => `${z} ${v}`).join(', ')}">${r.T.map((x) => `${x.s ? `<span><i>${so(x.so)}</i>${x.s}</span>` : `<span><i></i>${x.sk}</span>`}${x.n > 1 ? `<sub>${x.n}</sub>` : ''}`).join('')}${r.q ? `<sup>${zaryad(r.q)}</sup>` : ''}${r.hvost ? `<span><i></i>\u00a0·\u00a0${indeks(r.hvost)}</span>` : ''}</span>`;
export const ionTekst = (r) => indeks(r.f) + (r.q ? vVerh(zaryad(r.q)) : '');

/* ---------- Задания ---------- */
export const BIN = ['SO2', 'SO3', 'H2S', 'P2O5', 'NH3', 'NO2', 'N2O5', 'N2O3', 'NO', 'CO', 'CO2', 'Fe2O3', 'FeO', 'CuO', 'Cu2O', 'MnO2', 'Mn2O7', 'CrO3', 'Cr2O3', 'FeCl3', 'FeCl2', 'PCl5', 'PCl3', 'SF6', 'SiO2', 'Cl2O7', 'PbO2', 'PH3', 'CH4', 'CCl4', 'Al2S3', 'Ca3P2', 'Mg3N2'];
export const KISLOTY = ['H2SO4', 'H2SO3', 'HNO3', 'HNO2', 'H3PO4', 'H2CO3', 'HClO4', 'HClO', 'HClO3', 'KMnO4', 'K2MnO4', 'K2Cr2O7', 'K2CrO4', 'Na2SO3', 'Na2SO4', 'KNO3', 'NaNO2', 'KClO3', 'CaCO3', 'Na2SiO3', 'Na3PO4', 'NaClO', 'KIO3', 'HBrO3'];
export const SOLI = ['Fe2(SO4)3', 'FeSO4', 'CuSO4', 'Cu(NO3)2', 'Fe(NO3)3', 'Al2(SO4)3', 'Ca3(PO4)2', 'Cr2(SO4)3', 'NH4Cl', 'NH4NO3', '(NH4)2SO4', 'Fe(OH)3', 'Cu(OH)2', 'Mn(NO3)2', 'Pb(NO3)2', 'MnSO4', 'NaHCO3', 'Ca(HCO3)2', 'KHSO4', 'Hg(NO3)2'];
export const IONY = ['SO4^2-', 'SO3^2-', 'NO3^-', 'NO2^-', 'NH4^+', 'PO4^3-', 'CO3^2-', 'MnO4^-', 'MnO4^2-', 'Cr2O7^2-', 'CrO4^2-', 'ClO3^-', 'ClO4^-', 'S^2-', 'HCO3^-', 'SiO3^2-', 'IO3^-', 'HSO3^-'];
const GLAV = ['Mn', 'Cr', 'Fe', 'Cu', 'Pb', 'Hg', 'S', 'N', 'P', 'Cl', 'Br', 'I', 'C', 'Si']; export const iskat = (r) => GLAV.find((z) => r.itog.some(([y]) => y === z)) ?? r.itog[0][0];
const KRAI = [['N', 5, -3, 'V'], ['P', 5, -3, 'V'], ['S', 6, -2, 'VI'], ['Cl', 7, -1, 'VII'], ['C', 4, -4, 'IV'], ['Si', 4, -4, 'IV'], ['Br', 7, -1, 'VII'], ['Se', 6, -2, 'VI']];
/** Ответ ученика: «+6», «6», «6+», «-2», «−2», «0». */
export const chitat = (t) => { const s = String(t ?? '').trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.'); const m = s.match(/^([+-]?)(\d+(?:\.\d+)?)([+-]?)$/); return m && !(m[1] && m[3]) ? Number(m[2]) * ((m[1] || m[3]) === '-' ? -1 : 1) : null; };
/** Задача: 1 – два элемента, 2 – кислоты и соли, 3 – со скобками и аммонием, 4 – ионы, 5 – высшая и низшая. */
export function zadachaO(vid = 1, rnd = Math.random) {
  const vz = (a) => a[Math.floor(rnd() * a.length)]; const v = Number(vid) || 1 + Math.floor(rnd() * 5);
  if (v === 5) { const [z, a, b, g] = vz(KRAI); const vys = rnd() < 0.5; const k = vys ? a : b; return { vopros: `Какая ${vys ? 'высшая' : 'низшая'} степень окисления у элемента ${z} (${IMYA.get(z).toLowerCase()})?`, r: null, otvet: so(k), verno: (t) => chitat(t) === k, reshenie: [`${z} стоит в ${g} группе, на внешнем уровне ${a} электронов.`.replace('4 электронов', '4 электрона'), vys ? `Отдаст все ${a} – получится +${a}.` : `До восьми не хватает ${8 - a}. Примет их – получится ${so(b)}.`] }; }
  const r = okislenie(vz([BIN, KISLOTY, SOLI, IONY][v - 1])); const par = r.itog.filter(([z]) => z === 'N').length > 1; const X = iskat(r); const [, o] = r.itog.find(([z]) => z === X); const vse = r.itog.filter(([z]) => z === X).map(([, q]) => q); const k = Number(o.replace('−', '-').replace(',', '.'));
  return { vopros: `Найдите степень окисления ${X} в ${ionTekst(r)}${par ? ' (в первой части формулы, NH₄)' : ''}`, r, X, otvet: vse[0], verno: (t) => chitat(t) === k, reshenie: r.shagi };
}
