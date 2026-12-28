// Листы страницы «Валентность»: таблица, памятка, карточки, задания на формулы с ответами.
import { text } from './listy.mjs';
import { levo, T, liniya, pole, listy, OTV, zagolovok, tablica, pamyatka } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { himiya, znaki } from './indeksy.mjs';
import { ELEMENTY, OSTATKI, PO, SOLI, SOSTAV, opredelit, rim, sostavit } from '../../site/js/engine/valentnost.js';

const lst = (...f) => listy(...f.map((g) => () => g().flatMap(znaki))); const X = himiya; const bol = (t) => t[0].toUpperCase() + t.slice(1);
const vsyo = (e) => e.v.map(rim).join(', ');
const CV = { 1: '#fff3c9', 2: '#e2eefc', 3: '#fbe3ef' };
/** Главная таблица: постоянная валентность слева, переменная справа, внизу группы атомов. */
const tabVal = (chb) => () => {
  const out = [...zagolovok('Таблица валентности химических элементов')]; const post = ELEMENTY.filter((e) => e.v.length === 1); const per = ELEMENTY.filter((e) => e.v.length > 1);
  const kol = (x, w, nazv, a, h) => {
    let y = 27; out.push(pole(x, y, w, 10, chb ? '#e6e6e6' : '#ffe27a'), T(nazv, x + w / 2, y + 6.8, 5, { zhirno: true })); y += 10;
    a.forEach((e, i) => { out.push(pole(x, y, w, h, chb ? (i % 2 ? '#f4f4f4' : '#fff') : e.v.length === 1 ? CV[e.v[0]] : i % 2 ? '#f3f8ee' : '#fff'), levo(e.z, x + 4, y + h / 2 + 2.3, 6.4, { zhirno: true }), levo(bol(e.n), x + 20, y + h / 2 + 1.7, 4.8), T(vsyo(e), x + w - 17, y + h / 2 + 2, 5.6, { zhirno: true, ...(chb ? {} : { c: OTV }) })); y += h; out.push(liniya(x, y, x + w, y, 0.2)); });
    out.push(pole(x, 27, w, y - 27, 'none', 0.5)); return y;
  };
  kol(12, 91, 'Постоянная валентность', post, 11.4); kol(107, 91, 'Переменная валентность', per, 10.8);
  let y = 246; out.push(levo('Группы атомов (кислотные остатки и гидроксид)', 12, y, 5, { zhirno: true })); y += 4;
  OSTATKI.forEach((o, i) => { const x = 12 + (i % 4) * 46.7; const Y = y + Math.floor(i / 4) * 15; out.push(pole(x, Y, 45.5, 13.5, chb ? '#f4f4f4' : '#efe9fb'), levo(X(o.f), x + 4, Y + 8.8, 5.8, { zhirno: true }), T(rim(o.v), x + 37, Y + 8.8, 5.8, { zhirno: true, ...(chb ? {} : { c: OTV }) })); });
  return out;
};
const pam = () => pamyatka('Валентность: памятка', [
  ['Что это такое', ['Валентность – число связей, которые атом образует с другими атомами. Её пишут римскими цифрами над знаком элемента.']],
  ['Запомни', ['Всегда I: H, Li, Na, K, Ag, F. Всегда II: O, Be, Mg, Ca, Ba, Zn. Всегда III: Al, B. В соединениях с металлами: Cl, Br, I – I; S – II; N, P – III.']],
  ['Правило', [['валентность · индекс = валентность · индекс', 'Al_2O_3:  III · 2 = II · 3']]],
  ['Как составить формулу', ['1. Подпиши валентности: P – V, O – II. 2. Найди наименьшее общее кратное: 10. 3. Раздели его на каждую валентность: 10 : 5 = 2 и 10 : 2 = 5.', ['P_2O_5']]],
  ['Как найти валентность по формуле', ['1. Возьми элемент с известной валентностью: в SO_3 это O – II. 2. Умножь на его индекс: 2 · 3 = 6. 3. Раздели на индекс второго элемента: 6 : 1 = 6.', ['SO_3:  S – VI']]],
  ['Высшая и низшая валентность', ['Высшая обычно равна номеру группы: S – VI группа, VI. Низшая у неметаллов: 8 минус номер группы, у серы это 2. Исключения: O, F, N.']],
], { size: 5.2 });
const kartochki = () => {
  const a = ['H', 'Na', 'K', 'Ag', 'Mg', 'Ca', 'Zn', 'Ba', 'Al', 'Fe', 'Cu', 'Pb', 'O', 'S', 'Cl', 'N', 'P', 'C', 'Si', 'F']; const m = [...a.map((z) => [z, bol(PO.get(z).n), vsyo(PO.get(z)), PO.get(z).metall]), ...['OH', 'NO3', 'SO4', 'PO4'].map((f) => { const o = OSTATKI.find((q) => q.f === f); return [X(f), bol(o.n), rim(o.v), false]; })];
  return [...zagolovok('Карточки с валентностью', 'Разрежь, вытяни две карточки и составь формулу вещества'), ...m.flatMap(([z, n, v, met], i) => { const x = 12 + (i % 4) * 46.5; const y = 30 + Math.floor(i / 4) * 42.3; return [pole(x, y, 46.5, 42.3, met ? '#e2eefc' : i > 19 ? '#efe9fb' : '#fff3c9', 0.35), T(v, x + 23.25, y + 9.5, v.length > 9 ? 5 : 6.6, { zhirno: true, c: OTV }), T(z, x + 23.25, y + 27, 15, { zhirno: true }), T(n, x + 23.25, y + 38, 5)]; })];
};
const PARY = ['Al2O3', 'SO3', 'CO2', 'P2O5', 'Fe2O3', 'FeO', 'CuO', 'Cu2O', 'CrO3', 'Mn2O7', 'SiO2', 'PbO2', 'HCl', 'H2S', 'NH3', 'CH4', 'FeCl3', 'CuCl2', 'Al2S3', 'Ca3P2', 'SF6', 'PCl5', 'N2O3', 'SO2'];
/** Клетки заданий: вопрос, линия или ответ, короткое решение. */
const kletki = (nazv, pod, z, vys = 21) => lst(...[0, 1].map((o) => () => [...zagolovok(o ? `${nazv}: ответы` : nazv, o ? '' : pod), ...z.flatMap(([q, v, r], i) => {
  const x = 12 + (i % 2) * 94; const y = 32 + Math.floor(i / 2) * vys;
  return [pole(x, y, 92, vys - 2.6, i % 4 === 0 || i % 4 === 3 ? '#faf6e6' : '#f4f4f4'), levo(`${i + 1})`, x + 3, y + 11.5, 4.8), levo(q, x + 13, y + 11.5, q.length > 16 ? 5.6 : 6.4, { zhirno: true }), ...(o ? [T(v, x + 72, y + 9.6, v.length > 14 ? 5.2 : 6, { zhirno: true, c: OTV }), T(r, x + 72, y + 16, 3.8)] : [liniya(x + 55, y + 13, x + 88, y + 13, 0.3, '#777')])];
})]));
const NAYDI = PARY.map((f) => { const r = opredelit(f); return [X(f), `${r.a} – ${rim(r.va)}, ${r.b} – ${rim(r.vb)}`, r.a === 'C' ? 'C – IV группа' : `${r.va} · ${Number(f.match(/^[A-Z][a-z]?(\d*)/)[1] || 1)} = ${r.vb} · ${Number(f.match(/(\d*)$/)[1] || 1)}`]; });
const SOST = SOSTAV.slice(0, 24).map((q) => { const r = sostavit(...q); return [`${q[0]} (${rim(q[1])}) и ${q[2]} (${rim(q[3])})`, X(r.f), r.im]; });
const OST = [...SOLI, ['Pb', 2, 'NO3'], ['K', 1, 'SO4'], ['Mg', 2, 'PO4'], ['Fe', 3, 'NO3'], ['Na', 1, 'CO3'], ['Cu', 2, 'OH']].map(([a, va, b]) => { const r = sostavit(a, va, b); return [`${a} (${rim(va)}) и ${X(b)}`, X(r.f), r.im]; });
const STR = [['Na', 1], ['K', 1], ['Ag', 1], ['Mg', 2], ['Ca', 2], ['Zn', 2], ['Cu', 2], ['Fe', 2], ['Fe', 3], ['Al', 3]]; const STO = [['O', 2], ['Cl', 1], ['S', 2], ['OH', 1], ['SO4', 2]];
const skelet = (o) => () => {
  const st = [['', ...STO.map(([b, v]) => `${X(b)} (${rim(v)})`)].map((q) => q || 'элемент'), ...STR.map(([a, va]) => [`${a} (${rim(va)})`, ...STO.map(([b, vb]) => { const f = sostavit(a, va, b, vb).f; return f === 'AgOH' ? '–' : o ? X(f) : ''; })])];
  return [...zagolovok(o ? 'Составь формулы: ответы' : 'Составь формулы в таблице', o ? '' : 'На пересечении строки и столбца запиши формулу. Прочерк – такое вещество сразу распадается.'), ...tablica(12, 34, [31, 31, 31, 31, 31, 31], 23, st, { size: 6.2, levyy: [], shapka: 12, cveta: (i, j) => (o && j ? OTV : null) }).chasti];
};

export const NABORY = { valentnost: nabor('valentnost', [
  { id: 'tablica', n: 'Таблица валентности элементов', alt: 'Постоянная и переменная валентность, группы атомов', t: 'Таблица валентности, цветная', listy: lst(tabVal(false)) },
  { id: 'tablica-chb', n: 'Таблица валентности чёрно-белая', alt: 'Та же таблица валентности для чёрно-белого принтера', t: 'Таблица валентности, чёрно-белая', listy: lst(tabVal(true)) },
  { id: 'pamyatka', n: 'Валентность: памятка', alt: 'Как составить формулу и как найти валентность', t: 'Памятка: правила и разбор', listy: lst(pam) },
  { id: 'kartochki', n: 'Карточки с валентностью', alt: 'Двадцать четыре карточки элементов и групп атомов', t: 'Карточки: разрежь и составь формулу', listy: lst(kartochki) },
  { id: 'opredeli', n: 'Определи валентность по формуле', alt: 'Двадцать четыре вещества и лист с ответами', t: 'Определи валентность: 24 формулы', listy: kletki('Определи валентность', 'Запиши валентность каждого элемента римскими цифрами.', NAYDI) },
  { id: 'sostav', n: 'Составь формулу по валентности', alt: 'Двадцать четыре пары элементов с ответами', t: 'Составь формулу: два элемента', listy: kletki('Составь формулу', 'Валентность указана в скобках. Запиши формулу вещества.', SOST) },
  { id: 'soli', n: 'Формулы солей и оснований', alt: 'Двадцать формул с группами атомов и ответами', t: 'Составь формулу: соли и основания', listy: kletki('Формулы солей и оснований', 'OH и NO_3 – I, SO_4 и CO_3 – II, PO_4 – III. Не забудь скобки.', OST, 25) },
  { id: 'setka', n: 'Составь формулы в таблице', alt: 'Десять металлов и пять столбцов с ответами', t: 'Таблица формул: заполни сам', listy: lst(skelet(false), skelet(true)) },
], [0, 2, 3, '#2e6b1f'], ['Валентность', 'элементов', text('H – I, O – II, Al – III', 60, 45, 11, 'b') + text('Al₂O₃', 60, 66, 14, 'b')]) };
