// Листы страницы «Молярная масса»: таблица веществ, атомные массы, памятка, задания с ответами.
import { text } from './listy.mjs';
import { levo, T, liniya, pole, listy, OTV, zagolovok, tablica, pamyatka, zadaniya } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { himiya, znaki } from './indeksy.mjs';
import { ELEMENTS } from '../../site/js/engine/mendeleev.js';
import { GRUPPY, VESHESTVA, VM, chislo, razobrat } from '../../site/js/engine/massa.js';

const lst = (...f) => listy(...f.map((g) => () => g().flatMap(znaki)));
const M = (f) => razobrat(f).M; const X = himiya; const bol = (t) => t[0].toUpperCase() + t.slice(1);
/** Таблица веществ: два столбца групп на листе. */
const veshestva = (nazv, stolbcy, chb) => () => {
  const out = [...zagolovok(nazv, 'Молярная масса M в г/моль, атомные массы округлены')];
  stolbcy.forEach((gr, k) => {
    const x = 12 + k * 94; let y = 32;
    for (const g of gr) {
      const v = VESHESTVA.filter((q) => q.g === g); out.push(pole(x, y, 92, 8, chb ? '#e6e6e6' : '#ffe27a'), T(GRUPPY[g], x + 46, y + 5.7, 4.6, { zhirno: true })); y += 8;
      v.forEach((q, i) => { if (i % 2) out.push(pole(x, y, 92, 7, chb ? '#f4f4f4' : '#faf6e6')); const n = bol(q.n.split(', ')[0]); out.push(levo(X(q.f), x + 2, y + 5, 4.6, { zhirno: true }), levo(n, x + 28, y + 5, Math.min(4, 4 * (47 / Math.max(47, n.length * 2.1)))), T(chislo(M(q.f)), x + 84, y + 5, 4.8, { zhirno: true, ...(chb ? {} : { c: OTV }) })); y += 7; });
      out.push(liniya(x, y, x + 92, y, 0.4)); y += 5;
    }
    if (y > 292) throw new Error(`${nazv}: столбец ${k} до ${y}`);
  }); return out;
};
const ATOMY = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Ti', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Br', 'Kr', 'Sr', 'Ag', 'Sn', 'I', 'Cs', 'Ba', 'W', 'Pt', 'Au', 'Hg', 'Pb', 'U'].map((z) => ELEMENTS.find((e) => e.symbol === z));
const atomy = () => {
  const st = (a) => [['№', 'знак', 'элемент', 'масса'], ...a.map((e) => [e.number, e.symbol, bol(e.name), chislo(e.massSchool)])]; const o = { size: 5, levyy: [2], shapka: 9 }; const n = ATOMY.length / 2;
  return [...zagolovok('Относительные атомные массы', 'Округлены до целых, как принято в школе. У хлора – 35,5'), ...tablica(12, 32, [14, 17, 39, 22], 11.6, st(ATOMY.slice(0, n)), o).chasti, ...tablica(106, 32, [14, 17, 39, 22], 11.6, st(ATOMY.slice(n)), o).chasti];
};
const pam = () => pamyatka('Молярная масса: памятка', [
  ['Что это такое', ['Молярная масса M – масса одного моля вещества. Единица – г/моль. Число совпадает с относительной молекулярной массой.']],
  ['Как посчитать', ['Умножь атомную массу каждого элемента на число его атомов и сложи.', ['M(H_2SO_4) = 2 · 1 + 32 + 4 · 16 = 98 г/моль', 'M(Ca(OH)_2) = 40 + 2 · (16 + 1) = 74 г/моль']]],
  ['Формулы', [['n = m : M', 'm = n · M', 'M = m : n', 'V = n · 22,4 л (газ, н. у.)', 'N = n · 6,02 · 10²³']]],
  ['Массовая доля элемента', [['w = число атомов · атомная масса : M · 100%', 'w(O) в H_2O = 16 : 18 · 100% = 88,9%']]],
  ['Обозначения', ['m – масса в граммах, n – количество вещества в молях, V – объём газа в литрах, N – число частиц. Нормальные условия (н. у.) – 0 °C и давление 101,3 кПа.']],
], { size: 5.2 });
/** Двадцать клеток «формула = ____»; второй лист – с решением. */
const kletki = (nazv, pod, f, vys = 25) => lst(...[0, 1].map((o) => () => [...zagolovok(o ? `${nazv}: ответы` : nazv, o ? '' : pod), ...f.flatMap((v, i) => {
  const x = 12 + (i % 2) * 94; const y = 33 + Math.floor(i / 2) * vys; const r = razobrat(v); const s = r.stroka.split(' = ');
  return [pole(x, y, 92, vys - 2.6, i % 4 === 0 || i % 4 === 3 ? '#faf6e6' : '#f4f4f4'), levo(`${i + 1})`, x + 3, y + 8.5, 4.8), levo(`M(${X(v)}) =`, x + 13, y + 8.5, 5.8, { zhirno: true }), ...(o ? [levo(s.slice(1, -1).join(' = '), x + 13, y + 16.5, Math.min(4.6, 4.6 * (74 / Math.max(74, s[1].length * 2.3)))), T(chislo(r.M), x + 80, y + 8.5, 5.6, { zhirno: true, c: OTV })] : [liniya(x + 13, y + vys - 6, x + 87, y + vys - 6, 0.25, '#777')])];
})]));
const dva = (nazv, pod, z, o = {}) => lst(() => zadaniya(nazv, pod, z, { strok: 2, size: 4.4, shag: 8.2, verh: 34, ...o }), () => zadaniya(nazv, pod, z, { size: 4.8, otvety: true }));
const nm = (n, f) => { const m = Number((n * M(f)).toFixed(4)); return m; };
const KOL = [
  ['n', 2, 'H2O', 'воды'], ['m', 0.5, 'CaCO3', 'мела'], ['n', 0.5, 'NaOH', 'гидроксида натрия'], ['m', 3, 'CO2', 'углекислого газа'], ['m', 0.1, 'CuSO4', 'сульфата меди(II)'], ['n', 0.25, 'H2SO4', 'серной кислоты'], ['m', 2, 'NaCl', 'поваренной соли'], ['n', 0.2, 'C6H12O6', 'глюкозы'], ['m', 1.5, 'Al2O3', 'оксида алюминия'], ['n', 4, 'NH3', 'аммиака'],
].map(([k, n, f, im]) => { const m = nm(n, f); const q = X(f); return k === 'n' ? [`Сколько моль содержится в ${chislo(m)} г ${im} ${q}?`, `M = ${chislo(M(f))} г/моль, n = ${chislo(m)} : ${chislo(M(f))} = ${chislo(n)} моль`] : [`Найди массу ${chislo(n)} моль ${im} ${q}.`, `M = ${chislo(M(f))} г/моль, m = ${chislo(n)} · ${chislo(M(f))} = ${chislo(m)} г`]; });
const DOLI = [['H2O', 'O', 'кислорода', 'воде'], ['CO2', 'C', 'углерода', 'углекислом газе'], ['CaCO3', 'Ca', 'кальция', 'меле'], ['Fe2O3', 'Fe', 'железа', 'оксиде железа(III)'], ['NH4NO3', 'N', 'азота', 'аммиачной селитре'], ['H2SO4', 'S', 'серы', 'серной кислоте'], ['NaCl', 'Na', 'натрия', 'поваренной соли'], ['CuSO4·5H2O', 'Cu', 'меди', 'медном купоросе'], ['Al2O3', 'Al', 'алюминия', 'оксиде алюминия'], ['C6H12O6', 'C', 'углерода', 'глюкозе']]
  .map(([f, z, r, v]) => { const q = razobrat(f); const a = q.atomy.find((e) => e.z === z); return [`Найди массовую долю ${r} в ${v} ${X(f)}.`, `M = ${chislo(q.M)} г/моль, w = ${chislo(a.vklad)} : ${chislo(q.M)} · 100% = ${chislo(a.w)}%`]; });
const GAZY = [['V', 2, 'O2', 'кислорода'], ['n', 0.5, 'CO2', 'углекислого газа'], ['m', 0.25, 'H2', 'водорода'], ['V', 0.1, 'NH3', 'аммиака'], ['mV', 2, 'N2', 'азота'], ['n', 3, 'CH4', 'метана'], ['V', 1.5, 'SO2', 'сернистого газа'], ['mV', 0.5, 'CO', 'угарного газа'], ['m', 5, 'He', 'гелия'], ['mV', 0.2, 'Cl2', 'хлора']].map(([k, n, f, im]) => {
  const m = nm(n, f); const V = chislo(n * VM); const q = X(f); const g = `M = ${chislo(M(f))} г/моль`;
  if (k === 'V') return [`Какой объём при н. у. займут ${chislo(n)} моль ${im} ${q}?`, `V = ${chislo(n)} · 22,4 = ${V} л`]; if (k === 'n') return [`Сколько моль в ${V} л ${im} ${q} при н. у.?`, `n = ${V} : 22,4 = ${chislo(n)} моль`];
  if (k === 'm') return [`Найди массу ${V} л ${im} ${q} при н. у.`, `n = ${V} : 22,4 = ${chislo(n)} моль, ${g}, m = ${chislo(m)} г`]; return [`Какой объём при н. у. займут ${chislo(m)} г ${im} ${q}?`, `${g}, n = ${chislo(m)} : ${chislo(M(f))} = ${chislo(n)} моль, V = ${V} л`];
});
/** Пустая таблица: в каждой строке известно одно число. */
const STR = [['H2O', 2, 'n'], ['O2', 0.5, 'm'], ['CO2', 0.25, 'V'], ['NaOH', 0.5, 'm'], ['N2', 3, 'n'], ['H2SO4', 0.1, 'm'], ['CH4', 0.5, 'V'], ['CaCO3', 2, 'n'], ['NH3', 2, 'm'], ['H2', 5, 'V'], ['KOH', 0.2, 'n'], ['SO2', 0.5, 'm'], ['Al2O3', 0.5, 'n'], ['HCl', 0.2, 'V'], ['NaCl', 4, 'm']];
const zapolni = (o) => () => {
  const st = [['вещество', 'M, г/моль', 'm, г', 'n, моль', 'V газа, л'], ...STR.map(([f, n, d]) => { const r = razobrat(f); const v = { m: chislo(nm(n, f)), n: chislo(n), V: r.gaz ? chislo(n * VM) : '–' }; const ya = (k) => (o || k === d || v[k] === '–' ? v[k] : ''); return [X(f), o ? chislo(r.M) : '', ya('m'), ya('n'), ya('V')]; })];
  const kl = ['m', 'n', 'V']; return [...zagolovok(o ? 'Заполни таблицу: ответы' : 'Заполни таблицу', o ? '' : 'Найди молярную массу и пустые ячейки. Объём – при н. у.'), ...tablica(12, 33, [46, 35, 35, 35, 35], 15.6, st, { size: 6, levyy: [], shapka: 11, cveta: (i, j) => (o && j && STR[i - 1][2] !== kl[j - 2] && st[i][j] !== '–' ? OTV : null) }).chasti];
};
const Z1 = ['H2O', 'CO2', 'O2', 'NH3', 'NaCl', 'CaO', 'SO2', 'HCl', 'NaOH', 'CH4', 'H2SO4', 'HNO3', 'Al2O3', 'CaCO3', 'P2O5', 'KNO3', 'Na2SO4', 'Fe2O3', 'KMnO4', 'C2H5OH'];
const Z2 = ['Ca(OH)2', 'Al(OH)3', 'Fe(OH)3', 'Mg(OH)2', 'Ba(OH)2', 'Cu(OH)2', 'Al2(SO4)3', 'Fe2(SO4)3', 'Ca3(PO4)2', 'NH4NO3', '(NH4)2SO4', 'Mg(NO3)2', 'Cu(NO3)2', 'Ba(NO3)2', 'CuSO4·5H2O', 'FeSO4·7H2O'];
const G1 = [['p', 'x'], ['o', 'k']]; const G2 = [['h', 'r'], ['s']];

export const NABORY = { massa: nabor('molyarnaya-massa', [
  { id: 'tablica', n: 'Таблица молярных масс веществ', alt: 'Простые вещества, оксиды, кислоты, основания, соли и органика', t: 'Таблица молярных масс, 2 листа', listy: lst(veshestva('Таблица молярных масс', G1, false), veshestva('Таблица молярных масс', G2, false)) },
  { id: 'tablica-chb', n: 'Таблица молярных масс чёрно-белая', alt: 'Та же таблица веществ для чёрно-белого принтера', t: 'Таблица молярных масс, чёрно-белая', listy: lst(veshestva('Таблица молярных масс', G1, true), veshestva('Таблица молярных масс', G2, true)) },
  { id: 'atomnye-massy', n: 'Относительные атомные массы элементов', alt: 'Сорок два элемента с округлёнными массами', t: 'Атомные массы элементов', listy: lst(atomy) },
  { id: 'pamyatka', n: 'Молярная масса: памятка', alt: 'Формулы массы, количества вещества, объёма и массовой доли', t: 'Памятка с формулами', listy: lst(pam) },
  { id: 'zadaniya', n: 'Найди молярную массу', alt: 'Двадцать формул и лист с решениями', t: 'Найди молярную массу: 20 веществ', listy: kletki('Найди молярную массу', 'Возьми атомные массы из таблицы Менделеева и округли до целых.', Z1) },
  { id: 'skobki', n: 'Молярная масса формул со скобками', alt: 'Основания, соли и кристаллогидраты с решениями', t: 'Формулы со скобками', listy: kletki('Формулы со скобками', 'Индекс за скобкой умножает всё, что в скобках. Точка в формуле означает сложение.', Z2, 31) },
  { id: 'kolichestvo', n: 'Масса и количество вещества', alt: 'Десять задач на моли и граммы с решениями', t: 'Задачи: масса и моль', listy: dva('Масса и количество вещества', 'Найди молярную массу, потом ответь на вопрос.', KOL) },
  { id: 'gazy', n: 'Молярный объём газов', alt: 'Десять задач на объём газа при нормальных условиях', t: 'Задачи: объём газа', listy: dva('Молярный объём газов', 'Один моль любого газа при н. у. занимает 22,4 л.', GAZY) },
  { id: 'doli', n: 'Массовая доля элемента', alt: 'Десять задач с решением в процентах', t: 'Задачи: массовая доля', listy: dva('Массовая доля элемента', 'Ответ запиши в процентах.', DOLI) },
  { id: 'zapolni', n: 'Масса, моль и объём: заполни таблицу', alt: 'Пятнадцать веществ с пустыми ячейками и ответами', t: 'Заполни таблицу', listy: lst(zapolni(false), zapolni(true)) },
], [0, 2, 4, '#1565c0'], ['Молярная', 'масса', text('H₂O – 18 г/моль', 60, 45, 11, 'b') + text('CO₂ – 44 г/моль', 60, 66, 11, 'b')]) };
