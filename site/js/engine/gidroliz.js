// «Гидролиз солей»: тип гидролиза, среда, ионные и молекулярные уравнения по ступеням, необратимый гидролиз, тренажёр.
import { chisto, koef, veshchestvo, vid } from './ionnye.js';
import { poFormule } from './rastvorimost.js';

const zar = (z) => (z ? `^{${Math.abs(z) > 1 ? Math.abs(z) : ''}${z > 0 ? '+' : '−'}}` : ''); const ion = (f, z) => `${vid(f)}${zar(z)}`; const gr = (f, n) => (n === 1 ? f : (/^[A-Z][a-z]?$/.test(f) ? f : f.includes('(') ? `[${f}]` : `(${f})`) + n); const nod = (a, b) => (b ? nod(b, a % b) : a);
const OSN = new Set(['Li', 'K', 'Na', 'Ba', 'Ca', 'Sr']); const NE_BERUT = new Set(['H', 'Ag', 'Hg']);
const SIL = { Cl: 'HCl', Br: 'HBr', I: 'HI', NO3: 'HNO3', SO4: 'H2SO4', ClO4: 'HClO4', ClO3: 'HClO3', MnO4: 'HMnO4' };
/** Слабые кислоты: от аниона к кислоте. */
const SLAB = { F: ['F', 'HF'], NO2: ['NO2', 'HNO2'], CH3COO: ['CH3COO', 'CH3COOH'], S: ['S', 'HS', 'H2S'], SO3: ['SO3', 'HSO3', 'H2SO3'], CO3: ['CO3', 'HCO3', 'H2CO3'], SiO3: ['SiO3', 'HSiO3', 'H2SiO3'], PO4: ['PO4', 'HPO4', 'H2PO4', 'H3PO4'], HS: ['HS', 'H2S'], HCO3: ['HCO3', 'H2CO3'], HPO4: ['HPO4', 'H2PO4', 'H3PO4'] };
/** Кислые соли, у которых распад аниона сильнее гидролиза. */
const RASPAD = { HSO4: ['SO4', 'H2SO4', 'кислая'], HSO3: ['SO3', 'H2SO3', 'слабокислая'], H2PO4: ['HPO4', 'H3PO4', 'слабокислая'] };
const GAZ = { S: ['H2S'], CO3: ['CO2', 'H2O'], SO3: ['SO2', 'H2O'] }; const NEOBR = { Al: ['S', 'CO3', 'SO3'], Cr: ['S', 'CO3', 'SO3'], Fe3: ['CO3'] };
export const SREDY = { 'кислая': ['красный', 'бесцветный', 'красный', 'меньше 7'], 'щелочная': ['синий', 'малиновый', 'жёлтый', 'больше 7'], 'нейтральная': ['фиолетовый', 'бесцветный', 'оранжевый', 'равен 7'] };
export const INDIKATORY = ['лакмус', 'фенолфталеин'];

const urav = (L, R, strel = '⇄', mark = {}) => { const k = koef(L, R); const s = (A, o) => A.map((f, i) => `${k[o + i] > 1 ? k[o + i] : ''}${vid(f)}${mark[f] ?? ''}`).join(' + '); return `${s(L, 0)} ${strel} ${s(R, L.length)}`; };
const osnSol = (m, z, n, a, za) => { const c = z - n; const M = n > 1 ? `${m}(OH)${n}` : `${m}OH`; const g = nod(c, za); return gr(M, za / g) + gr(a, c / g); };
const kislSol = (m, z, ha, c) => { const g = nod(z, c); const M = m === 'NH4' && c / g > 1 ? `(NH4)${c / g}` : gr(m, c / g); return ha === 'CH3COO' && m !== 'NH4' ? gr(ha, z / g) + M : M + gr(ha, z / g); };
const osnovanie = (m, z) => (m === 'NH4' ? 'NH4OH' : m + gr('OH', z));

/** Ступени гидролиза катиона: ионное и молекулярное уравнение. */
function poKationu(c, a, f) { const [m, z] = [c.formula, c.charge]; const za = -a.charge; const kis = SIL[a.id] ?? SLAB[a.id].at(-1); if (m === 'NH4') return [{ ion: `${ion('NH4', 1)} + ${vid('H2O')} ⇄ ${vid('NH4OH')} + ${ion('H', 1)}`, mol: urav([f, 'H2O'], ['NH4OH', kis]) }]; const S = []; for (let n = 1; n <= z; n += 1) { const l = n === 1 ? ion(m, z) : ion(n > 2 ? `${m}(OH)${n - 1}` : `${m}OH`, z - n + 1); const r = n === 1 ? `${m}OH` : `${m}(OH)${n}`; const do_ = n === 1 ? f : osnSol(m, z, n - 1, a.formula, za); const posle = n === z ? osnovanie(m, z) : osnSol(m, z, n, a.formula, za); S.push({ ion: `${l} + ${vid('H2O')} ⇄ ${ion(r, z - n)} + ${ion('H', 1)}`, mol: urav([do_, 'H2O'], [posle, kis]) }); } return S; }
/** Ступени гидролиза аниона. */
function poAnionu(c, a, f) { const C = SLAB[a.id]; const za = -a.charge; const [m, z] = [c.formula, c.charge]; const osn = osnovanie(m, z); return C.slice(1).map((ha, i) => { const l = za - i; return { ion: `${ion(C[i], -l)} + ${vid('H2O')} ⇄ ${ion(ha, 1 - l)} + ${ion('OH', -1)}`, mol: urav([i ? kislSol(m, z, C[i], l) : f, 'H2O'], [l === 1 ? ha : kislSol(m, z, ha, l - 1), osn]) }; }); }
/** Ka кислоты, которая получается на первой ступени: сравниваем с NH3·H2O. */
const NH4SREDA = { HF: 'слабокислая', HNO2: 'слабокислая', CH3COOH: 'почти нейтральная' };

/** Главная функция: формула соли. → { f, tip, naz, sreda, ph, osn, kis, stupeni, tekst, ind }. */
export function gidroliz(t) {
  const f0 = chisto(t); if (!f0) throw new Error('Впишите формулу соли, например Na2CO3.'); let r = null; try { r = poFormule(f0); } catch { /* нет в таблице */ }
  if (!r) { const v = veshchestvo(f0); if (v.tip !== 'sol') throw new Error(`${v.f}: это не соль (${v.pochemu}). Гидролиз здесь рассматривают у солей.`); throw new Error(`${v.f}: такой соли нет в школьной таблице. Возьмите среднюю соль, например Na2CO3 или AlCl3.`); }
  const [c, a] = [r.c, r.a]; const f = r.formula; if (c.id === 'H') throw new Error(`${f} – кислота, а не соль. Впишите соль, например Na2CO3.`); if (a.id === 'OH') throw new Error(`${f} – основание, а не соль. Впишите соль, например AlCl3.`); if (NE_BERUT.has(c.id) || !(SIL[a.id] || SLAB[a.id] || RASPAD[a.id])) throw new Error(`${f}: в школьных заданиях на гидролиз эту соль не берут.`);
  const so = OSN.has(c.id); const sk = Boolean(SIL[a.id]); const osn = osnovanie(c.formula, c.charge); const kis = SIL[a.id] ?? (RASPAD[a.id] ? RASPAD[a.id][1] : SLAB[a.id].at(-1)); const o = { f, osn, kis, silOsn: so, silKis: a.id === 'HSO4' ? true : sk, stupeni: [], malo: r.value === 'М' }; const s = (x) => ({ ...o, ...x, ind: SREDY[x.sreda.replace(/^слабо|^почти /, '')] ?? SREDY['нейтральная'] });
  if (NEOBR[c.id]?.includes(a.id)) { const g = GAZ[a.id]; const os = osnovanie(c.formula, c.charge); return { ...o, tip: 'do', naz: 'необратимый гидролиз', sreda: null, mol: urav([f, 'H2O'], [os, g[0]], '→', { [os]: '↓', [g[0]]: '↑' }), tekst: `Соль полностью разлагается водой. В растворе её нет, в таблице растворимости стоит прочерк.` }; }
  if (r.value === '–' || r.value === '?') throw new Error(`${f}: в таблице растворимости прочерк, в растворе такой соли нет.`);
  if (r.value === 'Н') return { ...o, tip: 'nr', naz: 'гидролиз почти не идёт', sreda: null, tekst: 'Соль почти нерастворима, ионов в растворе очень мало.' };
  if (RASPAD[a.id]) { const [b, , sr] = RASPAD[a.id]; return s({ tip: 'ks', naz: a.id === 'HSO4' ? 'гидролиза по аниону нет' : 'распад аниона сильнее гидролиза', sreda: sr, raspad: `${ion(a.formula, a.charge)} ${a.id === 'HSO4' ? '→' : '⇄'} ${ion('H', 1)} + ${ion(b, a.charge - 1)}`, tekst: 'Это кислая соль. Её анион отдаёт ионы водорода, поэтому среда кислая.' }); }
  if (so && sk) return s({ tip: 'n', naz: 'гидролиза нет', sreda: 'нейтральная', tekst: 'Соль образована сильным основанием и сильной кислотой. Её ионы с водой не реагируют.' });
  if (!so && sk) return s({ tip: 'k', naz: 'гидролиз по катиону', sreda: 'кислая', stupeni: poKationu(c, a, f), tekst: `Слабое основание ${vid(osn)}, сильная кислота ${vid(kis)}. Катион связывает ионы ${ion('OH', -1)}, в растворе остаются ионы ${ion('H', 1)}.` });
  if (so) return s({ tip: 'a', naz: 'гидролиз по аниону', sreda: a.id === 'HCO3' ? 'слабощелочная' : 'щелочная', stupeni: poAnionu(c, a, f), tekst: `Сильное основание ${vid(osn)}, слабая кислота ${vid(kis)}. Анион связывает ионы ${ion('H', 1)}, в растворе остаются ионы ${ion('OH', -1)}.` });
  const ha = SLAB[a.id][1]; const za = -a.charge; const nh = c.id === 'NH4'; const na = SLAB[a.id]; const ur = nh ? { ion: `${ion('NH4', 1)} + ${ion(na[0], -za)} + ${vid('H2O')} ⇄ ${vid('NH4OH')} + ${ion(ha, 1 - za)}`, mol: urav([f, 'H2O'], ['NH4OH', za === 1 ? ha : kislSol('NH4', 1, ha, za - 1)]) } : null;
  return s({ tip: 'ka', naz: 'гидролиз по катиону и по аниону', sreda: nh ? NH4SREDA[ha] ?? 'слабощелочная' : 'почти нейтральная', stupeni: ur ? [ur] : [{ ion: `${ion(c.formula, c.charge)} + ${vid('H2O')} ⇄ ${ion(`${c.formula}OH`, c.charge - 1)} + ${ion('H', 1)}` }, { ion: `${ion(na[0], -za)} + ${vid('H2O')} ⇄ ${ion(ha, 1 - za)} + ${ion('OH', -1)}` }], tekst: `Слабое основание ${vid(osn)} и слабая кислота ${vid(kis)}. Идут обе реакции, а среда зависит от того, что слабее.` });
}

/** Совместный гидролиз двух солей: растворы сливают. */
export const SOLI_K = ['AlCl3', 'Al2(SO4)3', 'Al(NO3)3', 'CrCl3', 'FeCl3']; export const SOLI_A = ['Na2CO3', 'K2CO3', 'Na2SO3', 'Na2S', 'K2S'];
export function vmeste(t1, t2) {
  const [p, q] = [t1, t2].map((t) => poFormule(chisto(t))); if (!NEOBR[p.c.id]) throw new Error('Первой возьмите соль алюминия, хрома(III) или железа(III).'); if (!NEOBR[p.c.id].includes(q.a.id)) throw new Error(p.c.id === 'Fe3' ? 'Соли железа(III) с сульфидами и сульфитами вступают в окислительно-восстановительную реакцию. Совместный гидролиз здесь не пишут.' : 'Второй возьмите карбонат, сульфит или сульфид натрия или калия.');
  const os = osnovanie(p.c.formula, p.c.charge); const g = GAZ[q.a.id][0]; const na = q.c.formula; const za = -p.a.charge; const sol = gr(na, za) + p.a.formula; const M = 'H2O'; const a = -q.a.charge; const z = p.c.charge; const n = 2 / nod(2, z) * z / a; const mi = 2 / nod(2, z);
  return { mol: urav([p.formula, q.formula, M], [os, g, sol], '→', { [os]: '↓', [g]: '↑' }), ion: `${mi}${ion(p.c.formula, z)} + ${n}${ion(q.a.formula, -a)} + ${q.a.id === 'S' ? 6 : 3}${vid(M)} → ${mi}${vid(os)}↓ + ${n}${vid(g)}↑`, os, g };
}

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Гидролиз соли – это её реакция с водой.', true, 'Ионы соли реагируют с водой.'], ['Раствор NaCl имеет нейтральную среду.', true, 'Сильное основание и сильная кислота.'], ['Раствор Na_{2}CO_{3} окрашивает фенолфталеин в малиновый цвет.', true, 'Гидролиз по аниону, среда щелочная.'], ['В растворе AlCl_{3} лакмус синий.', false, 'Среда кислая, лакмус красный.'],
  ['Гидролизу подвергаются все соли.', false, 'Соли сильных оснований и сильных кислот – нет.'], ['Соль слабого основания и сильной кислоты даёт кислую среду.', true, 'Гидролиз идёт по катиону.'], ['Соль сильного основания и слабой кислоты даёт кислую среду.', false, 'Среда щелочная.'], ['При нагревании гидролиз усиливается.', true, 'Это эндотермическая реакция.'],
  ['При разбавлении раствора гидролиз ослабевает.', false, 'Степень гидролиза растёт.'], ['Если добавить кислоту к раствору FeCl_{3}, гидролиз ослабеет.', true, 'Ионы H^{+} сдвигают равновесие влево.'], ['Al_{2}S_{3} можно получить в водном растворе.', false, 'Вода полностью разлагает эту соль.'], ['Гидролиз Na_{2}CO_{3} идёт в основном по первой ступени.', true, 'Вторая ступень намного слабее.'],
  ['Раствор NH_{4}Cl имеет щелочную среду.', false, 'Среда кислая: NH_{3}·H_{2}O – слабое основание.'], ['В растворе KNO_{3} лакмус фиолетовый.', true, 'Среда нейтральная.'], ['Нерастворимая соль BaSO_{4} сильно гидролизуется.', false, 'Ионов в растворе почти нет.'], ['Пищевая сода NaHCO_{3} даёт слабощелочную среду.', true, 'Гидролиз по аниону HCO_{3}^{−}.'],
];
export const SOLI = { n: ['NaCl', 'KNO3', 'Na2SO4', 'KBr', 'BaCl2', 'Ca(NO3)2', 'LiCl', 'K2SO4', 'NaNO3', 'KI'], k: ['AlCl3', 'FeCl3', 'CuSO4', 'ZnCl2', 'NH4Cl', 'NH4NO3', 'Al2(SO4)3', 'FeSO4', 'MgCl2', 'Cu(NO3)2', '(NH4)2SO4', 'CrCl3', 'Zn(NO3)2', 'FeCl2'], a: ['Na2CO3', 'K2CO3', 'Na2S', 'K2S', 'Na3PO4', 'K3PO4', 'Na2SiO3', 'K2SiO3', 'CH3COONa', 'Na2SO3', 'NaNO2', 'NaF', 'K2SO3'] };
export const ZADANIYA = [['0', 'все подряд'], ['1', 'среда раствора'], ['2', 'тип гидролиза'], ['3', 'цвет индикатора'], ['4', 'pH раствора'], ['5', 'какая соль подходит'], ['6', 'ион в первой ступени'], ['7', 'верно – неверно']];
const norm = (t) => String(t ?? '').trim().toLowerCase().replace(/ё/g, 'е');
export function zadachaG(tipZ = 0, rnd = Math.random) {
  const vz = (A) => A[Math.floor(rnd() * A.length)]; const n = Number(tipZ) || 1 + Math.floor(rnd() * 7); const T = vz(['n', 'k', 'a', 'k', 'a']); const f = vz(SOLI[T]); const r = gidroliz(f); const razb = [r.tekst, ...(r.stupeni[0] ? [r.stupeni[0].ion] : []), `Среда ${r.sreda}`]; const V = vid(f);
  if (n === 1) return { vopros: `Какая среда в растворе ${V}: кислая, щелочная или нейтральная?`, verno: (t) => norm(t).startsWith(r.sreda.slice(0, 4)), otvet: r.sreda, razbor: razb };
  if (n === 2) { const O = { n: 'гидролиза нет', k: 'по катиону', a: 'по аниону' }[T]; return { vopros: `Как идёт гидролиз ${V}: по катиону, по аниону или его нет?`, verno: (t) => { const q = norm(t); return T === 'n' ? /(^|\s)не(т|\s)/.test(q) : T === 'k' ? /катион/.test(q) && !/анион/.test(q) : /анион/.test(q) && !/катион/.test(q); }, otvet: O, razbor: razb }; }
  if (n === 3) { const i = Math.floor(rnd() * 2); const c = r.ind[i]; return { vopros: `Какого цвета ${INDIKATORY[i]} в растворе ${V}?`, verno: (t) => { const q = norm(t); return q.startsWith(norm(c).slice(0, 4)); }, otvet: c, razbor: razb }; }
  if (n === 4) return { vopros: `pH раствора ${V} больше 7, меньше 7 или равен 7?`, verno: (t) => { const q = norm(t); const z = T === 'n' ? /равен|равно|=|^7$/ : T === 'k' ? /меньше|</ : /больше|>/; return z.test(q) && [/равен|равно|=/, /меньше|</, />|больше/].filter((e) => e.test(q)).length <= 1; }, otvet: r.ind[3], razbor: razb };
  if (n === 5) { const A = [['n', 1], ['k', 1], ['a', 1]].map(([k]) => [k, vz(SOLI[k])]).sort(() => rnd() - 0.5); const O = A.find(([k]) => k === T)[1]; return { vopros: `В растворе какой соли среда ${{ n: 'нейтральная', k: 'кислая', a: 'щелочная' }[T]}: ${A.map(([, q], i) => `${i + 1}) ${vid(q)}`).join(', ')}? Впишите номер.`, verno: (t) => (norm(t).match(/^([123])([).\s]|$)/)?.[1] ?? '') === String(A.findIndex(([, q]) => q === O) + 1) || chisto(t) === O, otvet: `${A.findIndex(([, q]) => q === O) + 1}) ${vid(O)}`, razbor: A.map(([, q]) => `${vid(q)}: среда ${gidroliz(q).sreda}`) }; }
  if (n === 6) { const K = vz(['k', 'a']); const g = vz(SOLI[K]); const q = gidroliz(g); return { vopros: `Какой ион соли ${vid(g)} реагирует с водой? Впишите формулу без заряда.`, verno: (t) => chisto(String(t).replace(/\^\{[^}]*\}|[⁰¹²³⁴-⁹⁺⁻_{}]/g, '').replace(/\^?\d?[+−–-]$/, '')).toUpperCase() === chisto(q.stupeni[0].ion.split(' + ')[0].replace(/\^\{[^}]*\}/, '').replace(/[_{}]/g, '')).toUpperCase(), otvet: q.stupeni[0].ion.split(' + ')[0], razbor: [q.tekst, q.stupeni[0].ion] }; }
  const [u, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${u}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
