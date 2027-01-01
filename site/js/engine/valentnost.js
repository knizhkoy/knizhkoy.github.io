// Валентность: таблица школьных значений, формула по валентности, валентность по формуле, задания.
const RIM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
export const rim = (n) => RIM[n] ?? String(n);
export const izRim = (t) => { const s = String(t ?? '').trim().toUpperCase(); if (/^[1-8]$/.test(s)) return Number(s); const i = RIM.indexOf(s.replace(/[І1L|]/g, 'I').replace(/У/g, 'V')); return i > 0 ? i : 0; };
/** Знак | название | в родительном | валентности | металл? | название в соединении (для неметаллов) */
export const ELEMENTY = `H|водород|водорода|1||
Li|литий|лития|1|м|
Na|натрий|натрия|1|м|
K|калий|калия|1|м|
Rb|рубидий|рубидия|1|м|
Cs|цезий|цезия|1|м|
Ag|серебро|серебра|1|м|
F|фтор|фтора|1||фторид
O|кислород|кислорода|2||оксид
Be|бериллий|бериллия|2|м|
Mg|магний|магния|2|м|
Ca|кальций|кальция|2|м|
Sr|стронций|стронция|2|м|
Ba|барий|бария|2|м|
Zn|цинк|цинка|2|м|
Al|алюминий|алюминия|3|м|
B|бор|бора|3||
Cu|медь|меди|1,2|м|
Hg|ртуть|ртути|1,2|м|
Au|золото|золота|1,3|м|
Fe|железо|железа|2,3|м|
Co|кобальт|кобальта|2,3|м|
Ni|никель|никеля|2,3|м|
Cr|хром|хрома|2,3,6|м|
Mn|марганец|марганца|2,4,6,7|м|
Sn|олово|олова|2,4|м|
Pb|свинец|свинца|2,4|м|
C|углерод|углерода|2,4||карбид
Si|кремний|кремния|2,4||силицид
N|азот|азота|1,2,3,4||нитрид
P|фосфор|фосфора|3,5||фосфид
S|сера|серы|2,4,6||сульфид
Cl|хлор|хлора|1,3,5,7||хлорид
Br|бром|брома|1,3,5,7||бромид
I|иод|иода|1,3,5,7||иодид`.split('\n').map((s) => { const [z, n, r, v, m, s2] = s.split('|'); return { z, n, r, v: v.split(',').map(Number), metall: m === 'м', sol: s2 }; });
export const PO = new Map(ELEMENTY.map((e) => [e.z, e]));
export const postoyannaya = (e) => e.v.length === 1;
/** Группы атомов: их валентность нужна для солей и оснований. */
export const OSTATKI = [['OH', 1, 'гидроксид'], ['NO3', 1, 'нитрат'], ['NO2', 1, 'нитрит'], ['SO4', 2, 'сульфат'], ['SO3', 2, 'сульфит'], ['CO3', 2, 'карбонат'], ['SiO3', 2, 'силикат'], ['PO4', 3, 'фосфат']].map(([f, v, n]) => ({ f, v, n }));
const PO_OST = new Map(OSTATKI.map((o) => [o.f, o]));
/** В каком порядке пишут неметаллы в формуле. */
const PORYADOK = ['B', 'Si', 'C', 'P', 'N', 'H', 'S', 'I', 'Br', 'Cl', 'O', 'F'];
/** Валентность неметалла в паре с металлом или водородом. */
export const NIZSHAYA = { F: 1, Cl: 1, Br: 1, I: 1, O: 2, S: 2, N: 3, P: 3, C: 4, Si: 4 };
export const indeks = (f) => f.replace(/([A-Za-z)])(\d+)/g, (_, pre, d) => pre + [...d].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
const nod = (a, b) => (b ? nod(b, a % b) : a); export const nok = (a, b) => (a / nod(a, b)) * b;
const sklad = (f, n) => (n === 1 ? f : /^[A-Z][a-z]?$/.test(f) ? `${f}${n}` : `(${f})${n}`);
/** Составить формулу: a – элемент с валентностью va, b – элемент или остаток с валентностью vb. */
export function sostavit(a, va, b, vb) {
  const A = PO.get(a); const o = PO_OST.get(b); const B = o ?? PO.get(b); if (!A || !B) throw new Error('Выберите оба элемента.'); if (a === b) throw new Error('Выберите разные элементы.');
  if (o && !A.metall && a !== 'H') throw new Error(`Группа ${indeks(b)} соединяется с металлами и водородом. Выберите слева металл или водород.`); if (a === 'H' && b === 'OH') throw new Error('Водород и группа OH – это вода, H₂O.');
  if (!o && !A.metall && PORYADOK.indexOf(a) > PORYADOK.indexOf(b)) throw new Error(`Первым в этой формуле пишут ${b}. Выберите его слева.`);
  if (b === 'H' && !A.metall && Number(va) !== (NIZSHAYA[a] ?? 3)) throw new Error(`С водородом ${A.n} проявляет валентность ${rim(NIZSHAYA[a] ?? 3)}. Выберите её слева.`);
  va = Number(va); vb = Number(o ? o.v : vb); const n = nok(va, vb); const ia = n / va; const ib = n / vb; const f = `${sklad(a, ia)}${sklad(b, ib)}`;
  const nazv = o ? o.n : B.sol; const im = a === 'H' && b === 'O' ? 'вода' : b === 'H' ? (A.metall ? `гидрид ${A.r}` : { N: 'аммиак', C: 'метан', P: 'фосфин', Si: 'силан' }[a] ?? '') : nazv && !(a === 'H') ? `${nazv} ${A.r}${postoyannaya(A) ? '' : `(${rim(va)})`}` : ''; const bb = o ? `группы ${indeks(b)}` : b;
  const shagi = [`Подпишем валентности: ${a} – ${rim(va)}, ${o ? indeks(b) : b} – ${rim(vb)}.`, `Наименьшее общее кратное чисел ${va} и ${vb} равно ${n}.`, `Индекс у ${a}: ${n} : ${va} = ${ia}. Индекс у ${bb}: ${n} : ${vb} = ${ib}.`, `Единицу не пишем${o && ib > 1 ? ', группу берём в скобки' : ''}. Получаем ${indeks(f)}.`];
  const osobo = OSOBYE[f] ?? (!o && !A.metall && !['O', 'H', 'F'].includes(b) ? 'Формула составлена по правилу. Не каждое такое вещество существует на самом деле.' : ''); return { f, ia, ib, shagi, im, osobo };
}
const OSOBYE = {
  H2O2: 'Это пероксид. Каждый атом кислорода двухвалентен: он связан с водородом и с другим кислородом. Правило с умножением здесь не работает.', Na2O2: 'Это пероксид: атомы кислорода связаны между собой. Правило с умножением здесь не работает.', Fe3O4: 'Это смешанный оксид: в нём есть и железо(II), и железо(III). FeO · Fe₂O₃.', Pb3O4: 'Это смешанный оксид: в нём есть и свинец(II), и свинец(IV).', Mn3O4: 'Это смешанный оксид: в нём марганец разной валентности.',
  N2O5: 'По формуле получается V, но у азота не бывает пяти связей. Его высшая валентность IV, а V – это степень окисления.', CO: 'По правилу получается II. На самом деле связь в молекуле тройная, поэтому в старших классах говорят о валентности III.', N2O: 'По правилу получается I. Настоящее строение молекулы сложнее, его разбирают в старших классах.',
};
/** al2o3 или AL2O3 → Al2O3, если прочитать можно одним способом. */
function popravit(f) {
  const big = (q) => q[0].toUpperCase() + q.slice(1).toLowerCase(); const g = f.match(new RegExp(`^([a-z]{1,2})(\\d*)(\\(?)(${OSTATKI.map((o) => o.f).join('|')})(\\)?\\d*)$`, 'i'));
  if (g && (PO.get(big(g[1]))?.metall || /^h$/i.test(g[1]))) return big(g[1]) + g[2] + g[3] + g[4].toUpperCase() + g[5];
  const m = f.match(/^([a-z]{1,3}?)(\d*)([a-z]{0,3})(\d*)$/i); if (!m) return f; const bukvy = m[2] ? null : m[1] + m[3]; const pary = bukvy ? [1, 2].map((n) => [bukvy.slice(0, n), '', bukvy.slice(n), m[4]]) : [[m[1], m[2], m[3], m[4]]];
  const da = pary.filter(([a, , b]) => a && b && PO.has(big(a)) && PO.has(big(b))); return da.length === 1 ? big(da[0][0]) + da[0][1] + big(da[0][2]) + da[0][3] : f;
}
function razobratFormulu(t, vtoroy = false) {
  const f = String(t ?? '').trim().replace(/\s/g, '').replace(/[₀-₉]/g, (c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[АВЕКМНОРСТХаеорсу]/g, (c) => ({ А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'u' }[c]));
  if (!f) throw new Error('Введите формулу, например Al2O3.'); const ost = OSTATKI.map((o) => o.f).join('|');
  const el = (z) => { if (!PO.has(z)) throw new Error(`Элемента ${z} нет в таблице. Большие и маленькие буквы важны: Al, а не AL.`); return z; };
  let m = f.match(new RegExp(`^([A-Z][a-z]?)(\\d*)(?:\\((${ost})\\)(\\d+)|(${ost}))$`)); if (m) return { f, a: el(m[1]), ia: Number(m[2] || 1), b: m[3] ?? m[5], ib: Number(m[4] || 1), ost: true };
  m = f.match(/^([A-Z][a-z]?)(\d*)([A-Z][a-z]?)(\d*)$/); if (m && m[1] !== m[3]) return { f, a: el(m[1]), ia: Number(m[2] || 1), b: el(m[3]), ib: Number(m[4] || 1), ost: false };
  if (!vtoroy && popravit(f) !== f) return razobratFormulu(popravit(f), true);
  if (/^[A-Z][a-z]?\d*$/.test(f)) throw new Error('Это простое вещество. Впишите соединение из двух элементов, например SO3.');
  throw new Error('Нужна формула из двух элементов, например SO3, либо соль или основание: Al2(SO4)3, Ca(OH)2.');
}
/** Определить валентность по формуле: { f, a, va, b, vb, shagi, osobo }. */
export function opredelit(t) {
  const { f, a, ia, b, ib, ost } = razobratFormulu(t); const A = PO.get(a); const O = ost ? PO_OST.get(b) : null; const B = PO.get(b);
  if (OSOBYE[f] && !['N2O5', 'CO', 'N2O'].includes(f)) return { f, a, b, va: null, vb: null, shagi: [], osobo: OSOBYE[f] };
  if ((a === 'C' && b === 'H') || (a === 'H' && b === 'C')) return { f, a, b, va: 4, vb: 1, shagi: ['Углерод в соединениях с водородом четырёхвалентен, водород одновалентен.'], osobo: ia > 1 ? 'Атомы углерода здесь связаны и между собой, поэтому произведения не совпадают.' : '' };
  let izv; let iz; // известный элемент и его валентность
  if (O) { izv = b; iz = O.v; } else if ([a, b].includes('F')) { izv = 'F'; iz = 1; } else if ([a, b].includes('O')) { izv = 'O'; iz = 2; } else if ([a, b].includes('H')) { izv = 'H'; iz = 1; } else if (postoyannaya(A)) { izv = a; iz = A.v[0]; } else if (postoyannaya(B)) { izv = b; iz = B.v[0]; } else if (NIZSHAYA[b]) { izv = b; iz = NIZSHAYA[b]; } else throw new Error('По этой формуле валентность не определить.');
  const kak = izv === b ? [ib, ia, a] : [ia, ib, b]; const v = (iz * kak[0]) / kak[1]; const X = kak[2];
  if (!Number.isInteger(v) || v > 8) throw new Error('Произведения не сходятся. Проверьте индексы в формуле.');
  const poch = O ? `Валентность группы ${indeks(b)} равна ${rim(iz)}` : ['O', 'H', 'F'].includes(izv) || postoyannaya(PO.get(izv)) ? `Валентность ${PO.get(izv).r} постоянная: ${rim(iz)}` : `В соединениях с металлами валентность ${PO.get(izv).r} равна ${rim(iz)}`;
  const shagi = [`${poch}.`, `Умножаем валентность на индекс: ${iz} · ${kak[0]} = ${iz * kak[0]}.`, `Делим на индекс у ${X}: ${iz * kak[0]} : ${kak[1]} = ${v}.`, `Проверка: ${rim(v)} · ${kak[1]} = ${rim(iz)} · ${kak[0]}.`];
  const spisok = PO.get(X).v.includes(v) || OSOBYE[f]; return { f, a, b, va: X === a ? v : iz, vb: X === b ? v : iz, iskomyy: X, shagi, osobo: OSOBYE[f] ?? (spisok ? '' : `Для ${PO.get(X).r} такая валентность необычна. Проверьте формулу.`) };
}
export const OPREDELI = ['Al2O3', 'SO3', 'SO2', 'P2O5', 'P2O3', 'CO2', 'Fe2O3', 'FeO', 'CuO', 'Cu2O', 'CrO3', 'Cr2O3', 'Mn2O7', 'MnO2', 'Cl2O7', 'SiO2', 'NO', 'N2O3', 'PbO2', 'HCl', 'H2S', 'NH3', 'PH3', 'CH4', 'HBr', 'FeCl2', 'FeCl3', 'CuCl2', 'ZnS', 'Al2S3', 'Na2S', 'Ca3P2', 'Li3N', 'SF6', 'PCl5', 'SnO2'];
export const SOSTAV = [['Al', 3, 'O', 2], ['Na', 1, 'O', 2], ['Ca', 2, 'O', 2], ['Fe', 3, 'O', 2], ['P', 5, 'O', 2], ['S', 6, 'O', 2], ['C', 4, 'O', 2], ['Cr', 3, 'O', 2], ['Cu', 1, 'O', 2], ['Mn', 7, 'O', 2], ['Al', 3, 'S', 2], ['K', 1, 'S', 2], ['Fe', 2, 'S', 2], ['Al', 3, 'Cl', 1], ['Mg', 2, 'Cl', 1], ['Fe', 3, 'Cl', 1], ['Cu', 2, 'Br', 1], ['Ca', 2, 'N', 3], ['Mg', 2, 'P', 3], ['Al', 3, 'C', 4], ['Na', 1, 'N', 3], ['Zn', 2, 'S', 2], ['Pb', 4, 'O', 2], ['Si', 4, 'O', 2], ['Ag', 1, 'O', 2]];
export const SOLI = [['Ca', 2, 'OH'], ['Al', 3, 'OH'], ['Na', 1, 'SO4'], ['Al', 3, 'SO4'], ['Fe', 3, 'SO4'], ['Ca', 2, 'PO4'], ['Mg', 2, 'NO3'], ['Cu', 2, 'NO3'], ['K', 1, 'CO3'], ['Fe', 2, 'OH'], ['Zn', 2, 'PO4'], ['Ba', 2, 'SO4'], ['Na', 1, 'PO4'], ['Al', 3, 'NO3']];
/** Задача: vid 1 – найти валентность, 2 – составить формулу, 3 – формула соли или основания. */
export function zadacha(rnd, vid = 1) {
  const vz = (a) => a[Math.floor(rnd() * a.length)];
  if (vid === 1) { const r = opredelit(vz(OPREDELI)); const X = r.iskomyy ?? 'C'; const v = X === r.a ? r.va : r.vb; return { vopros: `Определите валентность ${PO.get(X).r} в ${indeks(r.f)}`, otvet: rim(v), verno: (t) => izRim(t) === v, reshenie: r.shagi }; }
  const [a, va, b, vb] = vz(vid === 2 ? SOSTAV : SOLI); const r = sostavit(a, va, b, vb);
  return { vopros: `Составьте формулу: ${a} (${rim(va)}) и ${indeks(b)} (${rim(vb ?? PO_OST.get(b).v)})`, otvet: indeks(r.f), verno: (t) => { try { return razobratFormulu(t).f === r.f; } catch { return false; } }, reshenie: r.shagi, im: r.im };
}
