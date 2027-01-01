// Молярная масса: школьный расчёт с округлёнными массами, доли элементов, пересчёт m, n, V и числа частиц.
import { ELEMENTS, formula as tochno } from './mendeleev.js';

const PO = new Map(ELEMENTS.map((e) => [e.symbol, e]));
export const VM = 22.4; export const NA = 6.02;
/** Формула | название | группа: p – простое, o – оксид, k – кислота, h – основание, s – соль, r – органическое, x – другое | газ при н. у. */
export const VESHESTVA = `H2|водород|p|1
O2|кислород|p|1
N2|азот|p|1
O3|озон|p|1
Cl2|хлор|p|1
F2|фтор|p|1
He|гелий|p|1
Ne|неон|p|1
Ar|аргон|p|1
C|углерод|p|
S|сера|p|
P|фосфор|p|
Si|кремний|p|
Na|натрий|p|
K|калий|p|
Ca|кальций|p|
Mg|магний|p|
Al|алюминий|p|
Zn|цинк|p|
Fe|железо|p|
Cu|медь|p|
Ag|серебро|p|
Au|золото|p|
Hg|ртуть|p|
Pb|свинец|p|
H2O|вода|o|
H2O2|пероксид водорода|x|
CO2|углекислый газ|o|1
CO|угарный газ|o|1
SO2|сернистый газ|o|1
SO3|оксид серы(VI)|o|
NO|оксид азота(II)|o|1
NO2|оксид азота(IV)|o|
P2O5|оксид фосфора(V)|o|
SiO2|оксид кремния, кварц|o|
CaO|оксид кальция, негашёная известь|o|
MgO|оксид магния|o|
Na2O|оксид натрия|o|
K2O|оксид калия|o|
Al2O3|оксид алюминия|o|
FeO|оксид железа(II)|o|
Fe2O3|оксид железа(III)|o|
Fe3O4|железная окалина|o|
CuO|оксид меди(II)|o|
ZnO|оксид цинка|o|
HCl|соляная кислота, хлороводород|k|1
H2SO4|серная кислота|k|
HNO3|азотная кислота|k|
H3PO4|фосфорная кислота|k|
H2CO3|угольная кислота|k|
H2SO3|сернистая кислота|k|
H2S|сероводород|k|1
H2SiO3|кремниевая кислота|k|
HF|фтороводород|k|
HBr|бромоводород|k|1
HI|иодоводород|k|1
NaOH|гидроксид натрия, едкий натр|h|
KOH|гидроксид калия|h|
Ca(OH)2|гидроксид кальция, гашёная известь|h|
Ba(OH)2|гидроксид бария|h|
Mg(OH)2|гидроксид магния|h|
Al(OH)3|гидроксид алюминия|h|
Cu(OH)2|гидроксид меди(II)|h|
Fe(OH)2|гидроксид железа(II)|h|
Fe(OH)3|гидроксид железа(III)|h|
Zn(OH)2|гидроксид цинка|h|
NaCl|хлорид натрия, поваренная соль|s|
KCl|хлорид калия|s|
CaCl2|хлорид кальция|s|
BaCl2|хлорид бария|s|
FeCl3|хлорид железа(III)|s|
AgCl|хлорид серебра|s|
NH4Cl|хлорид аммония, нашатырь|s|
AgNO3|нитрат серебра|s|
NaNO3|нитрат натрия|s|
KNO3|нитрат калия, калийная селитра|s|
NH4NO3|нитрат аммония, аммиачная селитра|s|
CaCO3|карбонат кальция, мел|s|
NaHCO3|гидрокарбонат натрия, пищевая сода|s|
Na2CO3|карбонат натрия, кальцинированная сода|s|
Na2SO4|сульфат натрия|s|
CuSO4|сульфат меди(II)|s|
CuSO4·5H2O|медный купорос|s|
FeSO4|сульфат железа(II)|s|
Fe2(SO4)3|сульфат железа(III)|s|
Al2(SO4)3|сульфат алюминия|s|
BaSO4|сульфат бария|s|
MgSO4|сульфат магния|s|
Ca3(PO4)2|фосфат кальция|s|
Na3PO4|фосфат натрия|s|
KMnO4|перманганат калия, марганцовка|s|
K2Cr2O7|дихромат калия|s|
NH3|аммиак|x|1
CH4|метан|r|1
C2H6|этан|r|1
C2H4|этилен|r|1
C2H2|ацетилен|r|1
C3H8|пропан|r|1
C4H10|бутан|r|1
C6H6|бензол|r|
C6H12O6|глюкоза|r|
C12H22O11|сахароза, сахар|r|
CH3COOH|уксусная кислота|r|
C2H5OH|этанол, этиловый спирт|r|`.split('\n').map((q) => { const [f, n, g, gaz] = q.split('|'); return { f, n, g, gaz: gaz === '1' }; });
const nizh = (t) => String(t).trim().toLowerCase().replace(/ё/g, 'е');
const PO_F = new Map(VESHESTVA.map((v) => [v.f, v])); const PO_NIZH = new Map(VESHESTVA.map((v) => [v.f.toLowerCase(), v]));
export const GRUPPY = { p: 'Простые вещества', o: 'Оксиды', k: 'Кислоты', h: 'Основания', s: 'Соли', r: 'Органические вещества', x: 'Другие вещества' };

export const indeks = (f) => f.replace(/([A-Za-z)\]])(\d+)/g, (_, pre, d) => pre + [...d].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
export const indeksHtml = (f) => f.replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
/** Число для ответа: четыре значащие цифры, запятая, большие и маленькие – через степень десяти. */
export function chislo(x) {
  if (!Number.isFinite(x)) throw new Error('Проверьте число.'); if (x === 0) return '0'; const n = Number(x.toPrecision(4)); const a = Math.abs(n);
  if (a >= 1e7 || a < 1e-3) { const e = Math.floor(Math.log10(a)); return `${String(Number((n / 10 ** e).toPrecision(4))).replace('.', ',')}·10${[...String(e)].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])).join('')}`; }
  const [c, d] = String(n).split('.'); return `${c.length > 4 ? c.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : c}${d ? `,${d}` : ''}`;
}
const POHOZHIE = { А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x' };
/** Что ввели: формула (в том числе русскими похожими буквами или строчными) или название. Возвращает формулу. */
export function nayti(t) {
  const s = String(t ?? '').trim(); if (!s) throw new Error('Введите формулу, например H2SO4, или название: вода.'); if (s.length > 80) throw new Error('Слишком длинная запись.');
  if (/^воздух$/i.test(s)) throw new Error('Воздух – смесь газов. Его средняя молярная масса 29 г/моль.');
  if (/[а-яё]{2}/i.test(s) && !/\d/.test(s) && !(s.length < 4 && /^([АВЕКМНОРСТХ][аеорсух]?)+$/.test(s))) {
    const q = nizh(s); const est = (v, f) => v.n.split(', ').some((w) => f(nizh(w))); const v = VESHESTVA.find((x) => est(x, (w) => w === q)) ?? VESHESTVA.find((x) => est(x, (w) => w.startsWith(q))) ?? VESHESTVA.find((x) => est(x, (w) => w.includes(q)));
    if (v) return v.f; const e = ELEMENTS.find((x) => nizh(x.name) === q); if (e) return e.symbol; throw new Error('Такого вещества нет в списке. Впишите формулу, например CaCO3.');
  }
  const f = [...s.replace(/\s+/g, '').replace(/[*.•⋅×]/g, '·').replace(/[₀-₉]/g, (c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c))].map((c) => POHOZHIE[c] ?? c).join('');
  if (PO_F.has(f)) return f; try { tochno(f); return f; } catch (e) { const v = PO_NIZH.get(f.toLowerCase()); if (v) return v.f; throw e; }
}
/** Расчёт по школьным массам: { f, nazv, gaz, M, tochnaya, atomy, stroka, shagi }. */
export function razobrat(t) {
  const f = nayti(t); const r = tochno(f); const v = PO_F.get(f);
  const atomy = r.atoms.map((a) => { const k = Number(a.count); if (k > 1e6) throw new Error('Слишком большой индекс.'); const A = PO.get(a.symbol).massSchool; return { z: a.symbol, n: a.name, k, A, vklad: A * k }; });
  const M = Number(atomy.reduce((s, a) => s + a.vklad, 0).toFixed(4)); atomy.forEach((a) => { a.w = (a.vklad / M) * 100; });
  const chast = (a) => (a.k > 1 ? `${a.k} · ${chislo(a.A)}` : chislo(a.A)); const summa = atomy.map(chast).join(' + ');
  const stroka = `M(${indeks(f)}) = ${atomy.length > 1 || atomy[0].k > 1 ? `${summa} = ` : ''}${chislo(M)} г/моль`;
  const shagi = [`Атомные массы по таблице: ${atomy.map((a) => `${a.z} – ${chislo(a.A)}`).join(', ')}.`, `Число атомов: ${atomy.map((a) => `${a.z} – ${a.k}`).join(', ')}.`, `Умножаем и складываем: ${stroka}.`];
  return { f, nazv: v?.n ?? '', gaz: Boolean(v?.gaz), M, tochnaya: `${r.mass} г/моль`, atomy, stroka, shagi, izotop: r.warnings.length > 0 };
}
export const doli = (r) => r.atomy.map((a) => `w(${a.z}) = ${chislo(a.vklad)} / ${chislo(r.M)} = ${chislo(a.w)}%`);
/** Известно одно из m, n, V (н. у.), N (в 10²³ штук) – находим остальное. */
export function pereschitat(r, chto, x) {
  if (!Number.isFinite(x) || x <= 0) throw new Error('Впишите положительное число.'); const M = chislo(r.M); const X = chislo(x); const F = indeks(r.f);
  const n = chto === 'm' ? x / r.M : chto === 'V' ? x / VM : chto === 'N' ? x / NA : x; const shagi = [];
  if (chto === 'm') shagi.push(`n = m / M = ${X} / ${M} = ${chislo(n)} моль`); if (chto === 'V') shagi.push(`n = V / Vm = ${X} / 22,4 = ${chislo(n)} моль`); if (chto === 'N') shagi.push(`n = N / NA = ${X}·10²³ / 6,02·10²³ = ${chislo(n)} моль`);
  const m = n * r.M; const V = n * VM; const N = n * NA; const nn = chislo(n);
  if (chto !== 'm') shagi.push(`m = n · M = ${nn} · ${M} = ${chislo(m)} г`); if (chto !== 'V' && r.gaz) shagi.push(`V = n · Vm = ${nn} · 22,4 = ${chislo(V)} л (при н. у.)`); if (chto !== 'N') shagi.push(`N = n · NA = ${nn} · 6,02·10²³ = ${chislo(N * 1e23)} частиц`);
  return { n, m, V, N, shagi, itog: `${F}: ${[`n = ${nn} моль`, `m = ${chislo(m)} г`, ...(r.gaz ? [`V = ${chislo(V)} л`] : [])].join(', ')}` };
}
const LEGKIE = ['H2O', 'CO2', 'O2', 'N2', 'NH3', 'CH4', 'NaCl', 'HCl', 'CaO', 'MgO', 'SO2', 'NaOH', 'KOH', 'CuO', 'H2S', 'NO', 'KCl', 'CO', 'ZnO', 'SO3']; const SREDNIE = ['H2SO4', 'HNO3', 'H3PO4', 'CaCO3', 'Al2O3', 'Fe2O3', 'P2O5', 'Na2CO3', 'KNO3', 'AgNO3', 'Na2SO4', 'KMnO4', 'BaSO4', 'C6H12O6', 'NaHCO3', 'CuSO4']; const TRUDNYE = ['Ca(OH)2', 'Al(OH)3', 'Fe(OH)3', 'Mg(OH)2', 'Al2(SO4)3', 'Fe2(SO4)3', 'Ca3(PO4)2', 'Ba(OH)2', 'NH4NO3', 'CuSO4·5H2O', 'Cu(OH)2'];
/** Задачи: 1 – простая формула, 2 – сложнее, 3 – со скобками, 4 – масса и количество вещества, 5 – доля элемента. */
export function zadacha(rnd, uroven = 1) {
  const vz = (a) => a[Math.floor(rnd() * a.length)];
  if (uroven <= 3) { const r = razobrat(vz([LEGKIE, SREDNIE, TRUDNYE][uroven - 1])); return { r, vopros: `Найдите молярную массу ${indeks(r.f)}`, dano: r.nazv, y: r.M, ed: 'г/моль', reshenie: r.shagi, itog: r.stroka }; }
  const r = razobrat(vz([...LEGKIE, ...SREDNIE])); const M = chislo(r.M); const F = indeks(r.f);
  if (uroven === 5) { const a = vz(r.atomy.length > 1 ? r.atomy : razobrat('H2O').atomy); const q = r.atomy.length > 1 ? r : razobrat('H2O'); return { r: q, vopros: `Найдите массовую долю ${a.z} в ${indeks(q.f)}`, dano: 'ответ в процентах', y: a.w, ed: '%', reshenie: [`${q.stroka}.`, `w(${a.z}) = ${a.k} · ${chislo(a.A)} / ${chislo(q.M)} · 100% = ${chislo(a.w)}%.`], itog: `w(${a.z}) = ${chislo(a.w)}%` }; }
  const n = vz([0.1, 0.2, 0.25, 0.5, 1.5, 2, 3, 4, 5]); const m = Number((n * r.M).toFixed(4));
  if (rnd() < 0.5) return { r, vopros: `Найдите массу ${chislo(n)} моль ${F}`, dano: r.nazv, y: m, ed: 'г', reshenie: [`${r.stroka}.`, `m = n · M = ${chislo(n)} · ${M} = ${chislo(m)} г.`], itog: `m = ${chislo(m)} г` };
  return { r, vopros: `Сколько моль содержится в ${chislo(m)} г ${F}`, dano: r.nazv, y: n, ed: 'моль', reshenie: [`${r.stroka}.`, `n = m / M = ${chislo(m)} / ${M} = ${chislo(n)} моль.`], itog: `n = ${chislo(n)} моль` };
}
/** Ответ ученика: число с запятой или точкой, единица необязательна, ошибка до 1 %. */
export const verno = (t, y) => { const k = String(t).trim().replace(/\s/g, '').replace(',', '.').match(/^(\d+(?:\.\d+)?)(г\/моль|г|моль|л|%)?$/i); return Boolean(k) && Math.abs(Number(k[1]) - y) <= Math.max(y * 0.0101, 1e-9); };
