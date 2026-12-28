// Химическая связь: вид связи и решётка по формуле, разность электроотрицательностей, электронные схемы молекул, задания.
import { ELEMENTS } from './mendeleev-dannye.js';
import { formula } from './mendeleev.js';
import { chistit } from './oksidy.js';

const PO = new Map(ELEMENTS.map((e) => [e.symbol, e])); export const metall = (z) => [0, 1, 2, 3, 8, 9].includes(PO.get(z).tip); const inert = (z) => PO.get(z).tip === 7; const imya = (z) => PO.get(z).name.toLowerCase();
export const eo = (z) => { const v = PO.get(z)?.eo; return v && /\d/.test(v) ? Number(String(v).replace(',', '.')) : null; }; export const ch = (n) => String(Math.round(n * 100) / 100).replace('.', ',').replace('-', '−'); export const ind = (f) => f.replace(/(?<=[A-Za-z)\]])\d+/g, '_{$&}');
export const VIDY = { i: 'ионная', p: 'ковалентная полярная', n: 'ковалентная неполярная', m: 'металлическая' }; export const RESH = { mol: 'молекулярная', at: 'атомная', ion: 'ионная', met: 'металлическая' };
/** Вещества с проверенными ответами: формула, название, связи (d – донорно-акцепторный механизм, v – водородная между молекулами), решётка. */
export const VESHCH = `H2|водород|n|mol
O2|кислород|n|mol
N2|азот|n|mol
Cl2|хлор|n|mol
Br2|бром|n|mol
I2|иод|n|mol
F2|фтор|n|mol
S8|сера|n|mol
P4|белый фосфор|n|mol
C|алмаз|n|at
Si|кремний|n|at
Fe|железо|m|met
Cu|медь|m|met
Al|алюминий|m|met
Na|натрий|m|met
Mg|магний|m|met
Zn|цинк|m|met
HCl|хлороводород|p|mol
HBr|бромоводород|p|mol
HF|фтороводород|pv|mol
H2O|вода|pv|mol
H2S|сероводород|p|mol
NH3|аммиак|pv|mol
PH3|фосфин|p|mol
CH4|метан|p|mol
CO2|углекислый газ|p|mol
SO2|сернистый газ|p|mol
SO3|оксид серы(VI)|p|mol
P2O5|оксид фосфора(V)|p|mol
CCl4|тетрахлорметан|p|mol
SiO2|кварц|p|at
SiC|карборунд|p|at
HNO3|азотная кислота|pv|mol
H2SO4|серная кислота|pv|mol
H3PO4|фосфорная кислота|pv|mol
NaCl|хлорид натрия|i|ion
KBr|бромид калия|i|ion
CaF2|фторид кальция|i|ion
MgO|оксид магния|i|ion
CaO|оксид кальция|i|ion
K2O|оксид калия|i|ion
Na2S|сульфид натрия|i|ion
BaCl2|хлорид бария|i|ion
LiF|фторид лития|i|ion
KI|иодид калия|i|ion
NaOH|гидроксид натрия|ip|ion
Ca(OH)2|гидроксид кальция|ip|ion
KNO3|нитрат калия|ip|ion
Na2SO4|сульфат натрия|ip|ion
CaCO3|карбонат кальция|ip|ion
Na3PO4|фосфат натрия|ip|ion
CuSO4|сульфат меди(II)|ip|ion
NaHCO3|пищевая сода|ip|ion
NH4Cl|хлорид аммония|ipd|ion
NH4NO3|нитрат аммония|ipd|ion
(NH4)2SO4|сульфат аммония|ipd|ion
H2O2|пероксид водорода|pnv|mol
C2H6|этан|pn|mol
C2H4|этилен|pn|mol
C2H2|ацетилен|pn|mol
C2H5OH|этиловый спирт|pnv|mol
CH3OH|метиловый спирт|pv|mol
CH3COOH|уксусная кислота|pnv|mol
CH3COONa|ацетат натрия|ipn|ion
Na2O2|пероксид натрия|in|ion
N2H4|гидразин|pnv|mol`.split('\n').map((s) => { const [f, n, sv, r] = s.split('|'); return { f, n, sv: [...sv], r }; });
const IMENA = new Map([...VESHCH.map((v) => [v.n.toLowerCase(), v.f]), ['поваренная соль', 'NaCl'], ['соль', 'NaCl'], ['графит', 'C'], ['углерод', 'C'], ['озон', 'O3'], ['этанол', 'C2H5OH'], ['метанол', 'CH3OH'], ['сода', 'NaHCO3'], ['мел', 'CaCO3'], ['мрамор', 'CaCO3'], ['известняк', 'CaCO3'], ['песок', 'SiO2'], ['угарный газ', 'CO'], ['этен', 'C2H4'], ['этин', 'C2H2'], ['негашеная известь', 'CaO'], ['гашеная известь', 'Ca(OH)2'], ['глюкоза', 'C6H12O6'], ['золото', 'Au'], ['серебро', 'Ag'], ['ртуть', 'Hg'], ['калий', 'K'], ['кальций', 'Ca'], ['гелий', 'He'], ['аргон', 'Ar'], ['неон', 'Ne']]);
const SVYAZANY = new Set(['H2O2', 'N2H4', 'H2S2', 'S2Cl2', 'Na2S2O3', 'K2S2O3', 'NaN3', 'FeS2', 'KO2', 'Na2O2', 'K2O2', 'Li2O2', 'Rb2O2', 'Cs2O2', 'BaO2', 'CaO2', 'SrO2', 'N2O4', 'B2Cl4']); const BEZ_CC = new Set(['CH3OCH3', 'HCOOCH3', 'CH3NHCH3', 'Al4C3']); const KOV = new Set(['Mn2O7', 'CrO3', 'OsO4', 'RuO4', 'TiCl4', 'SnCl4', 'VCl4', 'CrO2Cl2']); const ATOM = new Set(['SiO2', 'SiC', 'BN', 'B4C', 'GeO2']); const VOD = new Set(['HF', 'H2O', 'NH3', 'H2O2', 'N2H4', 'C6H12O6', 'C12H22O11']);
/** Разбор вещества: { f, svyazi: [i, p, n, m], d, v, resh, shagi, itog }. */
export function razborSv(t) {
  const s = String(t ?? '').trim(); if (!s) throw new Error('Впишите формулу или название, например H2O или аммиак.'); const f = IMENA.get(s.toLowerCase().replaceAll('ё', 'е')) ?? IMENA.get(s.toLowerCase()) ?? chistit(s).replace(/\s/g, ''); if (/[а-яё]/i.test(f)) throw new Error('Такого названия нет в списке. Впишите формулу латинскими буквами, например CaCl2.');
  const A = formula(f).atoms.map((a) => [a.symbol, Number(a.count)]); const Z = A.map(([z]) => z); const M = Z.filter(metall); const N = Z.filter((z) => !metall(z)); const S = []; const o = { f, svyazi: [], d: false, v: false, resh: null, shagi: S }; const gotovo = () => { o.itog = o.svyazi.map((k) => VIDY[k]).join(' + ') || 'связи между атомами нет'; if (o.resh) S.push(`Кристаллическая решётка ${RESH[o.resh]}.`); return o; };
  if (Z.length === 1) { const [z, n] = A[0]; if (M.length) { o.svyazi = ['m']; o.resh = 'met'; S.push(`${z} – металл, простое вещество. Ионы металла связаны общими электронами.`); return gotovo(); }
    if (inert(z)) { o.resh = 'mol'; S.push(`${z} – благородный газ. Он состоит из отдельных атомов, внешний уровень заполнен.`); return gotovo(); } const D = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I']; if (n === 1 && D.includes(z)) throw new Error(`Простое вещество ${imya(z)} записывают ${z}2: впишите так.`);
    o.svyazi = ['n']; S.push(`Атомы одинаковые (${z}), это неметалл. Общие электронные пары никуда не смещены.`); o.resh = ['C', 'Si', 'B', 'Ge'].includes(z) ? 'at' : [...D, 'S', 'P'].includes(z) ? 'mol' : null; if (z === 'P') S.push('Так устроен белый фосфор. У красного и чёрного решётка атомная.'); return gotovo(); }
  if (!N.length) { o.svyazi = ['m']; o.resh = 'met'; S.push('Все элементы – металлы: это сплав.'); return gotovo(); } if (Z.some(inert)) throw new Error('Соединения благородных газов здесь не разбираем.');
  const amm = /NH4/.test(f); const kisl = /^H/.test(f) && Z.includes('O') && M.length > 0; const bez = f.replace(/([)\]])\d+/g, '$1'); const cc = !BEZ_CC.has(f) && Z.includes('C') && (formula(bez).atoms.find((a) => a.symbol === 'C')?.count ?? 0) > 1; const para = SVYAZANY.has(f) || cc; const ion = (M.length > 0 && !kisl && !KOV.has(f)) || amm;
  if (ion) { o.svyazi.push('i'); o.resh = 'ion'; if (amm) S.push('Есть ион аммония NH_{4}^{+}. Он связан с кислотным остатком ионной связью.'); else S.push(`${M[0]} – металл, рядом ${N.length > 1 || M.length > 1 ? 'сложный ион' : `неметалл ${N[0]}`}: связь ионная.`); if (Z.length > 2 || amm) { o.svyazi.push('p'); const vn = amm ? 'В ионе аммония N и H' : f.includes('OH') && Z.length === 3 ? 'В ионе OH^{−} атомы O и H' : 'Внутри сложного иона атомы разных элементов'; S.push(`${vn} связаны ковалентной полярной связью.`); } }
  else { o.svyazi.push('p'); o.resh = ATOM.has(f) ? 'at' : f === 'H2SiO3' ? null : 'mol'; S.push(KOV.has(f) ? 'Металл в высокой степени окисления: такое вещество состоит из молекул, связь ковалентная полярная.' : kisl ? 'Это кислота: её молекула построена ковалентными полярными связями.' : `Элементы разные, все неметаллы: ${Z.join(', ')}. Общие пары смещены к более электроотрицательному.`); }
  if (para) { o.svyazi.push('n'); S.push(`Есть связь между одинаковыми атомами${cc ? ' углерода' : ''}: она ковалентная неполярная.`); }
  if (Z.length === 2) { const [a, b] = [...Z].sort((x, y) => (eo(x) ?? 0) - (eo(y) ?? 0)); if (eo(a) && eo(b)) { const r = eo(b) - eo(a); S.push(`Электроотрицательность: ${b} ${ch(eo(b))}, ${a} ${ch(eo(a))}, разность ${ch(r)}.${ion && r < 1.7 ? ' Она меньше 1,7: связь отчасти ковалентная, но в школе её относят к ионным.' : !ion && r < 0.4 ? ' Она мала: связь слабо полярная.' : ''}`); } }
  if (amm) { o.d = true; S.push('Одна из связей N–H образована по донорно-акцепторному механизму: азот отдал на неё свою пару.'); } if (/\[/.test(f) && M.length) { o.d = true; S.push('В комплексном ионе связи с центральным атомом образованы по донорно-акцепторному механизму.'); } if (f === 'CO') { o.d = true; S.push('Связь тройная: одна пара образована по донорно-акцепторному механизму.'); }
  if (!ion && (VOD.has(f) || (/OH/.test(f) || /NH2/.test(f) || (/^H\d?[A-Z]/.test(f) && Z.includes('O') && !['HCHO', 'HCOOCH3'].includes(f))) && (!M.length || kisl))) { o.v = true; S.push('Между молекулами есть водородные связи: водород стоит рядом с F, O или N.'); }
  return gotovo();
}
/** Связь между двумя элементами по разности электроотрицательностей. */
export function para(a, b) {
  for (const z of [a, b]) { if (!PO.has(z)) throw new Error(`Нет элемента ${z}.`); if (inert(z)) throw new Error('Благородные газы почти не образуют связей.'); if (eo(z) === null) throw new Error(`Для ${z} нет данных об электроотрицательности.`); } const r = Math.abs(eo(a) - eo(b)); const [x, y] = eo(a) <= eo(b) ? [a, b] : [b, a]; const S = [a === b ? `Электроотрицательность ${a}: ${ch(eo(a))}. Атомы одинаковые, разность 0.` : `Разность: ${ch(eo(y))} − ${ch(eo(x))} = ${ch(r)}`]; const mm = [a, b].filter(metall).length; let v;
  if (mm === 2) { v = 'm'; S.push('Оба элемента – металлы: связь металлическая.'); } else if (mm === 1) { v = 'i'; S.push(`Металл и неметалл: электроны переходят к ${y}, связь ионная.`); if (r < 1.7) S.push('Разность меньше 1,7: у связи большая ковалентная доля. В школе её всё равно называют ионной.'); } else if (a === b) { v = 'n'; S.push('Одинаковые неметаллы: пара электронов посередине.'); } else { v = 'p'; S.push(r < 0.005 ? 'Электроотрицательности равны, но элементы разные. В школе такую связь относят к полярным.' : `Разные неметаллы: пара смещена к ${y}. На ${y} частичный заряд δ−, на ${x} – δ+.`); } return { vid: v, r, shagi: S, k: a === b ? null : y };
}

/* ---------- Электронные схемы молекул ---------- */
const VAL = { H: 1, C: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7 }; const ST = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** Атомы [символ, x, y] и связи [i, j, число пар]. */
export const SHEMY = { H2: [[['H', 0, 0], ['H', 1, 0]], [[0, 1, 1]]], Cl2: [[['Cl', 0, 0], ['Cl', 1, 0]], [[0, 1, 1]]], F2: [[['F', 0, 0], ['F', 1, 0]], [[0, 1, 1]]], O2: [[['O', 0, 0], ['O', 1, 0]], [[0, 1, 2]]], N2: [[['N', 0, 0], ['N', 1, 0]], [[0, 1, 3]]], HCl: [[['H', 0, 0], ['Cl', 1, 0]], [[0, 1, 1]]], HF: [[['H', 0, 0], ['F', 1, 0]], [[0, 1, 1]]], HBr: [[['H', 0, 0], ['Br', 1, 0]], [[0, 1, 1]]], H2O: [[['O', 1, 0], ['H', 0, 0], ['H', 1, 1]], [[0, 1, 1], [0, 2, 1]]], H2S: [[['S', 1, 0], ['H', 0, 0], ['H', 1, 1]], [[0, 1, 1], [0, 2, 1]]], NH3: [[['N', 1, 0], ['H', 0, 0], ['H', 2, 0], ['H', 1, 1]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]], PH3: [[['P', 1, 0], ['H', 0, 0], ['H', 2, 0], ['H', 1, 1]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]], CH4: [[['C', 1, 1], ['H', 0, 1], ['H', 2, 1], ['H', 1, 0], ['H', 1, 2]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]], CCl4: [[['C', 1, 1], ['Cl', 0, 1], ['Cl', 2, 1], ['Cl', 1, 0], ['Cl', 1, 2]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]], CO2: [[['O', 0, 0], ['C', 1, 0], ['O', 2, 0]], [[0, 1, 2], [1, 2, 2]]] };
/** Число общих пар и неподелённых пар каждого атома. */
export const pary = (f) => { const [A, B] = SHEMY[f]; return { obshchie: B.reduce((a, [, , n]) => a + n, 0), svoi: A.map(([z], i) => (VAL[z] - B.filter(([a, b]) => a === i || b === i).reduce((s, q) => s + q[2], 0)) / 2) }; };
export const razmer = (f, sh = 15) => { const A = SHEMY[f][0]; return { w: Math.max(...A.map((a) => a[1])) * sh + 14, h: Math.max(...A.map((a) => a[2])) * sh + 14 }; };
/** Части рисунка: центр схемы в (x, y), шаг sh; tochki: false – только знаки атомов. */
export function shemaMol(f, x, y, { sh = 15, tochki = true } = {}) {
  const [A, B] = SHEMY[f]; const mx = Math.max(...A.map((a) => a[1])); const my = Math.max(...A.map((a) => a[2])); const at = A.map(([z, a, b]) => [z, x + (a - mx / 2) * sh, y + (b - my / 2) * sh]); const o = at.map(([z, a, b]) => ({ t: z, x: a, y: b + 2.7, size: 7.6 })); if (!tochki) return o; const r2 = (n) => Math.round(n * 100) / 100; const toch = (a, b, c) => o.push({ d: `M${r2(a - 0.75)} ${r2(b)}a.75 .75 0 1 0 1.5 0a.75 .75 0 1 0 -1.5 0Z`, m: [0, 0, 1], fill: c }); const zan = A.map(() => []);
  for (const [i, j, n] of B) { const [, ax, ay] = at[i]; const [, bx, by] = at[j]; const dx = Math.sign(Math.round(bx - ax)); const dy = Math.sign(Math.round(by - ay)); zan[i].push(`${dx},${dy}`); zan[j].push(`${-dx},${-dy}`); const [cx, cy] = [(ax + bx) / 2, (ay + by) / 2]; const kol = n === 1 ? [0] : [-1.15, 1.15]; const ryad = n === 3 ? [-2.3, 0, 2.3] : [-1.25, 1.25]; for (const k of kol) for (const q of ryad) toch(cx + dx * k + dy * q, cy + dy * k + dx * q, '#b30062'); }
  pary(f).svoi.forEach((n, i) => { const sv = ST.filter(([a, b]) => !zan[i].includes(`${a},${b}`)); const [ox, oy] = zan[i][0].split(',').map(Number); const st = n === 1 && zan[i].length === 1 ? [[-ox, -oy]] : n === 2 && zan[i].length === 1 ? sv.filter(([a, b]) => a !== -ox || b !== -oy) : sv.slice(0, n); for (const [a, b] of st) { const q = A[i][0].length > 1 && a ? 6.3 : 5.2; for (const e of [-1.25, 1.25]) toch(at[i][1] + a * q + b * e, at[i][2] + b * q + a * e, '#222222'); } }); return o;
}
export const svgMol = (f, o = {}) => { const { w, h } = razmer(f, o.sh); return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Электронная схема ${f}" style="display:block;width:100%;max-width:${Math.round(w * 4.6)}px;margin:8px auto">${shemaMol(f, w / 2, h / 2, o).map((e) => (e.t ? `<text x="${e.x}" y="${e.y}" font-size="${e.size}" font-weight="700" text-anchor="middle" fill="#222">${e.t}</text>` : `<path d="${e.d}" fill="${e.fill}"/>`)).join('')}</svg>`; };
/** Образование ионной связи: металл, его заряд, неметалл, его заряд. */
export const IONNYE = [['Na', 1, 'Cl', 1], ['Mg', 2, 'O', 2], ['Ca', 2, 'Cl', 2 - 1], ['K', 1, 'O', 2], ['Al', 3, 'F', 1], ['Na', 1, 'S', 2], ['Mg', 2, 'N', 3], ['Li', 1, 'Br', 1]]; const nod = (a, b) => (b ? nod(b, a % b) : a); const zar = (n, z) => `^{${n > 1 ? n : ''}${z}}`;
export const ionnaya = ([m, a, n, b]) => { const g = nod(a, b); const [i, j] = [b / g, a / g]; return { f: `${m}${i > 1 ? i : ''}${n}${j > 1 ? j : ''}`, st: [`${m}^{0} − ${a}e^{−} → ${m}${zar(a, '+')}`, `${n}^{0} + ${b}e^{−} → ${n}${zar(b, '−')}`, `${i > 1 ? i : ''}${m}${zar(a, '+')} + ${j > 1 ? j : ''}${n}${zar(b, '−')} → ${ind(`${m}${i > 1 ? i : ''}${n}${j > 1 ? j : ''}`)}`] }; };

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['В молекуле азота N₂ три общие электронные пары.', true, 'Связь тройная, поэтому азот малоактивен.'], ['Ионная связь есть в веществе HCl.', false, 'H и Cl – неметаллы, связь ковалентная полярная.'], ['В хлориде натрия есть отдельные молекулы NaCl.', false, 'Это решётка из ионов, молекул в кристалле нет.'], ['Металлы проводят ток, потому что в них есть свободные электроны.', true, 'Общие электроны движутся по всему куску металла.'], ['В простых веществах-неметаллах связь ковалентная неполярная.', true, 'Атомы одинаковые, пара не смещена.'], ['Самый электроотрицательный элемент – кислород.', false, 'Фтор. Кислород на втором месте.'], ['В сульфате натрия есть и ионная, и ковалентная полярная связь.', true, 'Ионная – между Na и остатком, полярная – внутри остатка.'], ['Водородная связь прочнее ковалентной.', false, 'Она слабее примерно в 10–20 раз.'],
  ['В алмазе атомная решётка.', true, 'Поэтому он очень твёрдый.'], ['Из-за водородных связей вода кипит при 100 °C, а не при минусовой температуре.', true, 'H₂S без таких связей кипит при −60 °C.'], ['В молекуле аммиака связь неполярная.', false, 'N и H – разные неметаллы.'], ['В гелии атомы связаны ковалентной связью.', false, 'Гелий состоит из отдельных атомов.'], ['У веществ с ионной решёткой высокие температуры плавления.', true, 'Поваренная соль плавится при 801 °C.'], ['В ионе аммония все четыре связи N–H одинаковы.', true, 'Донорно-акцепторная отличается только способом образования.'], ['Чем больше разность электроотрицательностей, тем полярнее связь.', true, 'Пара сильнее смещена.'], ['В пероксиде водорода H₂O₂ есть неполярная связь.', true, 'Это связь O–O.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'вид связи по формуле'], ['2', 'ряд из ЕГЭ: выбрать два'], ['3', 'кристаллическая решётка'], ['4', 'какая связь полярнее'], ['5', 'число общих пар'], ['6', 'к какому атому смещены электроны'], ['7', 'верно – неверно']];
export const SVOYSTVA = [['ионная связь', (v) => v.sv.includes('i')], ['ковалентная неполярная связь', (v) => v.sv.includes('n')], ['ковалентная полярная связь', (v) => v.sv.includes('p')], ['металлическая связь', (v) => v.sv.includes('m')], ['водородные связи между молекулами', (v) => v.sv.includes('v')], ['и ионная, и ковалентная связь', (v) => v.sv.includes('i') && (v.sv.includes('p') || v.sv.includes('n'))], ['молекулярная кристаллическая решётка', (v) => v.r === 'mol'], ['атомная кристаллическая решётка', (v) => v.r === 'at'], ['ионная кристаллическая решётка', (v) => v.r === 'ion']];
/** Ряд ЕГЭ: пять веществ, ровно два подходят. */
export function ryadSv(rnd = Math.random, k = Math.floor(rnd() * SVOYSTVA.length)) { const mesh = (a) => a.map((x) => [rnd(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); const [s, f] = SVOYSTVA[k]; const R = mesh([...mesh(VESHCH.filter(f)).slice(0, 2), ...mesh(VESHCH.filter((v) => !f(v))).slice(0, 3)]); return { s, R, otvet: R.map((v, i) => (f(v) ? i + 1 : '')).join('') }; }
const POLYAR = ['H–F', 'H–Cl', 'H–Br', 'H–I', 'H–O', 'H–S', 'H–N', 'C–H', 'C–O', 'C–Cl', 'C–F', 'S–O', 'P–O', 'Si–O', 'N–O', 'P–Cl']; const raz = (s) => { const [a, b] = s.split('–'); return Math.abs(eo(a) - eo(b)); }; const slovo = (t) => String(t ?? '').trim().toLowerCase().replaceAll('ё', 'е');
export const vidVerno = (k) => (t) => { const s = slovo(t); return { i: /^ионн/, m: /^метал/, n: /неполяр/, p: /(^|[^е])полярн/ }[k].test(s) && !(k === 'p' && /неполяр/.test(s)); };
/** Задача тренажёра: { vopros, verno, otvet, razbor, shema }. */
export function zadachaSv(vid = 0, rnd = Math.random) {
  const vz = (A) => A[Math.floor(rnd() * A.length)]; vid = Number(vid) || 1 + Math.floor(rnd() * 7);
  if (vid === 1) { const k = vz(['i', 'p', 'n', 'm']); const v = vz(VESHCH.filter((q) => q.sv.filter((c) => VIDY[c]).join('') === k)); return { vopros: `Какая химическая связь в веществе ${ind(v.f)} (${v.n})?`, verno: vidVerno(k), otvet: VIDY[k], razbor: razborSv(v.f).shagi }; }
  if (vid === 2) { const q = ryadSv(rnd); return { vopros: `${q.R.map((v, i) => `${i + 1}) ${ind(v.f)}`).join('  ')}. Выберите два вещества, для которых характерна ${q.s.replace('водородные связи', 'водородная связь')}. Впишите два номера.`, verno: (t) => [...String(t).replace(/\D/g, '')].sort().join('') === q.otvet, otvet: q.otvet, razbor: q.R.map((v) => `${ind(v.f)}: ${razborSv(v.f).itog}${v.sv.includes('v') ? ', водородная между молекулами' : ''}, решётка ${RESH[v.r]}`) }; }
  if (vid === 3) { const r = vz(['mol', 'at', 'ion', 'met']); const v = vz(VESHCH.filter((q) => q.r === r)); return { vopros: `Какая кристаллическая решётка у вещества ${ind(v.f)} (${v.n}) в твёрдом виде?`, verno: (t) => new RegExp({ mol: '^молек', at: '^атом', ion: '^ион', met: '^метал' }[r]).test(slovo(t)), otvet: RESH[r], razbor: razborSv(v.f).shagi }; }
  if (vid === 4) { let a; let b; do { a = vz(POLYAR); b = vz(POLYAR); } while (Math.abs(raz(a) - raz(b)) < 0.15); const da = raz(a) > raz(b); return { vopros: `Какая связь полярнее: 1) ${a} или 2) ${b}? Впишите номер.`, verno: (t) => String(t).trim().replace(')', '') === (da ? '1' : '2'), otvet: da ? '1' : '2', razbor: [`${a}: разность электроотрицательностей ${ch(raz(a))}`, `${b}: разность ${ch(raz(b))}`] }; }
  if (vid === 5) { const f = vz(Object.keys(SHEMY)); const n = pary(f).obshchie; return { vopros: `Сколько общих электронных пар в молекуле ${ind(f)}?`, verno: (t) => String(t).trim() === String(n), otvet: String(n), razbor: ['Общие пары показаны красным.'], shema: f }; }
  if (vid === 6) { const [a, b] = vz(POLYAR).split('–'); const k = eo(a) > eo(b) ? a : b; return { vopros: `К какому атому смещена общая пара в связи ${a}–${b}? Впишите знак элемента.`, verno: (t) => slovo(t).replace('с', 'c').replace('о', 'o').replace('н', 'h') === k.toLowerCase(), otvet: k, razbor: [`Электроотрицательность: ${a} ${ch(eo(a))}, ${b} ${ch(eo(b))}. Пара ближе к ${k}.`] }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
