// Листы страницы «Признаки равенства треугольников»: таблица признаков, прямоугольные, памятка, карточки, задачи на готовых чертежах, доказательства.
import { vSvg } from '../../site/js/engine/list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, zadaniya, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { znaki } from './indeksy.mjs';
import { CHERTEZHI, NAZV, PRYAMOUGOLNYE, chertezh, para, priznak, ravenstvo } from '../../site/js/engine/treugolniki.js';

const I = (t) => String(t).replace(/₁/g, '_1'); const lst = (...f) => listy(...f.map((g) => () => g().map((q) => (q.t ? { ...q, t: I(q.t) } : q)).flatMap(znaki)));
const FON = ['#fff9e6', '#eef5fd', '#fdf1f6']; const RIM = ['', 'I', 'II', 'III']; const bol = (t) => t[0].toUpperCase() + t.slice(1);
const DANO = [['AB', 'AC', 'A'], ['AC', 'A', 'C'], ['AB', 'BC', 'AC']];
export const FORMUL = ['Если две стороны и угол между ними одного треугольника равны двум сторонам и углу между ними другого треугольника, то такие треугольники равны.', 'Если сторона и два прилежащих к ней угла одного треугольника равны стороне и двум прилежащим к ней углам другого треугольника, то такие треугольники равны.', 'Если три стороны одного треугольника равны трём сторонам другого треугольника, то такие треугольники равны.'];
/** Три признака: чертёж, формулировка, запись. */
const priznaki = (chb) => () => [...zagolovok('Признаки равенства треугольников', 'Одинаковыми чёрточками и дугами отмечены равные стороны и углы'), ...DANO.flatMap((d, i) => {
  const y = 32 + i * 85; const z = { zhirno: true, ...(chb ? {} : { c: OTV }) };
  return [pole(12, y, 186, 81, chb ? '#fff' : FON[i], 0.4), pole(12, y, 186, 12, chb ? '#e6e6e6' : '#ffe27a', 0.4), T(`${bol(NAZV[i + 1][0])} признак: ${NAZV[i + 1][2]}`, 105, y + 8.2, 6, { zhirno: true }), ...chertezh(para(d, { fig: i }), { x: 20, y: y + 24, cvet: !chb, size: 5.4 }), ...abzac(FORMUL[i], 124, y + 23, 71, 4.7).chasti,
    levo(d.map(ravenstvo).join(',  '), 18, y + 75, 5.4, z), T('△ABC = △A₁B₁C₁', 160, y + 75, 6, z)];
})];
const pryam = () => [...zagolovok('Признаки равенства прямоугольных треугольников', 'Прямой угол известен заранее, поэтому достаточно двух элементов'), ...PRYAMOUGOLNYE.flatMap(([n, f, p], i) => { const y = 31 + i * 51; const a = abzac(n, 118, y + 11, 76, 5.4, { zhirno: true }); return [pole(12, y, 186, 48.5, i % 2 ? '#eef5fd' : '#fff9e6', 0.35), ...chertezh(f, { x: 21, y: y + 9.5, k: 0.94, size: 4.8 }), ...a.chasti, ...abzac(p, 118, a.niz + 2, 76, 4.5).chasti]; })];
const pam = () => pamyatka('Равенство треугольников: памятка', [
  ['Что значит «равны»', ['Треугольники равны, если их можно совместить наложением. Тогда равны все стороны и все углы. Доказывать все шесть равенств не нужно: хватает трёх.']],
  ['Три признака', [['1. Две стороны и угол между ними', '2. Сторона и два прилежащих угла', '3. Три стороны']]],
  ['Где искать третье равенство', ['Общая сторона: она принадлежит обоим треугольникам. Вертикальные углы: они равны всегда. Середина отрезка делит его пополам. Биссектриса делит пополам угол. Прямые углы равны.']],
  ['Как записать доказательство', ['1. Назови два треугольника. 2. Выпиши три равенства и укажи, почему каждое верно. 3. Назови признак. 4. Сделай вывод: в равных треугольниках против равных сторон лежат равные углы, и наоборот.']],
  ['Порядок букв важен', ['Запись △ABC = △KMN означает: A переходит в K, B – в M, C – в N. Значит, AB = KM, BC = MN, ∠C = ∠N.']],
  ['Чего не хватает', ['Трёх углов мало: треугольники могут быть разного размера. Двух сторон и угла не между ними тоже мало.']],
], { size: 6.2 });
const O_CH = CHERTEZHI.map((c) => c.sh);
const kartochki = (o) => () => (o ? [...zagolovok('Карточки: ответы'), ...CHERTEZHI.flatMap((c, i) => { const y = 32 + i * 20.6; return [pole(12, y, 186, 18.8, i % 2 ? '#fff' : '#faf6e6'), levo(`${i + 1}`, 17, y + 11.6, 6, { zhirno: true }), levo(`${bol(NAZV[c.n][0])} признак`, 30, y + 11.4, 5.2, { zhirno: true, c: OTV }), ...O_CH[i].map((t, j, a) => levo(t, 90, y + (a.length > 2 ? 5.6 : 7.8) + j * (a.length > 2 ? 5.4 : 6.4), 4.4))]; })]
  : [...zagolovok('Признаки равенства: карточки', 'Разрежь и разложи на три стопки: первый, второй, третий признак'), ...CHERTEZHI.flatMap((c, i) => { const x = 12 + (i % 3) * 62; const y = 30 + Math.floor(i / 3) * 64; const xs = Object.values(c.f.t).map((p) => p[0]); return [pole(x, y, 62, 64, '#fff', 0.3), levo(`${i + 1}`, x + 3, y + 7, 4.6, { zhirno: true, c: '#777' }), ...chertezh(c.f, { x: x + 31 - Math.max(...xs) * 0.38, y: y + 13, k: 0.76, size: 4.4, lw: 0.45 }), T(c.dano, x + 31, y + 59, Math.min(4.4, (56 * 4.4) / shirina(c.dano, 4.4, true)), { zhirno: true })]; })]);
const gotovye = (nazv, a) => lst(...[0, 1].map((o) => () => [...zagolovok(o ? `${nazv}: ответы` : nazv, o ? '' : 'Рассмотри чертёж и докажи, что треугольники равны. Назови признак.'), ...a.flatMap((c, i) => {
  const x = 12 + (i % 2) * 94; const y = 31 + Math.floor(i / 2) * 86; const w = Math.max(...Object.values(c.f.t).map((p) => p[0]));
  return [pole(x, y, 92, 83, i % 4 === 0 || i % 4 === 3 ? '#fffdf5' : '#f8fafd', 0.3), levo(`${i + 1})`, x + 3, y + 8, 5, { zhirno: true }), ...chertezh(c.f, { x: x + 46 - w * 0.39, y: y + 9, k: 0.78, size: 4.8, lw: 0.5 }), levo(`Дано: ${c.dano}`, x + 4, y + 52.5, 4.3), levo(`Докажи: △${c.a} = △${c.b}`, x + 4, y + 59, 4.3, { zhirno: true }), ...(o ? [...c.sh, `${bol(NAZV[c.n][0])} признак`].map((t, j, q) => levo(t, x + 4, y + 65.5 + j * (q.length > 3 ? 4.8 : 5.4), 4.1, { zhirno: true, c: OTV })) : [0, 1, 2].map((j) => liniya(x + 4, y + 66 + j * 6.6, x + 88, y + 66 + j * 6.6, 0.2, '#888')))];
})]));
const PARY = [[['AB', 'BC', 'B'], 'ryadom', 1], [['BC', 'B', 'C'], 'zerkalo', 0], [['AB', 'BC', 'AC'], 'poverot', 3], [['AB', 'BC', 'A'], 'ryadom', 0], [['AB', 'A', 'B'], 'zerkalo', 2], [['A', 'B', 'C'], 'ryadom', 1], [['AC', 'BC', 'C'], 'poverot', 0], [['AB', 'A', 'C'], 'zerkalo', 3], [['AC', 'BC', 'AB'], 'ryadom', 2], [['AC', 'BC', 'B'], 'zerkalo', 1]];
const pary = (o) => () => [...zagolovok(o ? 'По какому признаку? Ответы' : 'По какому признаку равны треугольники?', o ? '' : 'Запиши номер признака. Если данных не хватает, поставь прочерк.'), ...PARY.flatMap(([d, vid, fig], i) => { const x = 12 + (i % 2) * 94; const y = 31 + Math.floor(i / 2) * 51.5; const p = priznak(d); const dop = d.length === 3 && d.includes('A') && d.includes('C') && d.includes('AB'); return [pole(x, y, 92, 49, '#fff', 0.3), levo(`${i + 1})`, x + 3, y + 7, 4.8, { zhirno: true }), ...chertezh(para(d, { vid, fig, shag: 57 }), { x: x + 12, y: y + 9, k: 0.72, size: 4.4, lw: 0.45 }), levo('Признак:', x + 4, y + 45.5, 4.3), ...(o ? [levo(p.nomer ? `${RIM[p.nomer]}${dop ? ' (третьи углы тоже равны)' : ''}` : d.every((k) => k.length === 1) ? '– (только углы)' : '– (угол не между сторонами)', x + 25, y + 45.5, 4.6, { zhirno: true, c: OTV })] : [liniya(x + 24, y + 46, x + 60, y + 46, 0.25, '#777')])]; })];
// доказательства с пропусками: [ответ] – место для записи
const PROP = [[3, ['1) AB = [AD] – по условию', '2) ∠BAC = ∠[DAC] – по условию', '3) AC – [общая] сторона', '△ABC = △[ADC] по [первому] признаку', 'Значит, BC = [DC], ∠B = ∠[D]']], [2, ['1) AO = [OC] – по условию', '2) ∠A = ∠[C] – по условию', '3) ∠AOB = ∠[COD] – [вертикальные] углы', '△AOB = △[COD] по [второму] признаку', 'Значит, AB = [CD], BO = [OD]']], [6, ['1) AB = [BC] – по условию', '2) AD = [DC] – по условию', '3) BD – [общая] сторона', '△ABD = △[CBD] по [третьему] признаку', 'Значит, ∠A = ∠[C], ∠ADB = ∠[CDB]']], [10, ['1) BC = [AD] – по условию', '2) ∠BCA = ∠[DAC] – по условию', '3) AC – [общая] сторона', '△ABC = △[CDA] по [первому] признаку', 'Значит, AB = [CD], ∠B = ∠[D]']]];
const propuski = (o) => () => [...zagolovok(o ? 'Докажи равенство: ответы' : 'Докажи равенство: вставь пропуски', o ? '' : 'Каждый пропуск можно заполнить по чертежу'), ...PROP.flatMap(([n, st], i) => {
  const y = 31 + i * 64; const c = CHERTEZHI[n]; const out = [pole(12, y, 186, 61, i % 2 ? '#f8fafd' : '#fffdf5', 0.35), levo(`${i + 1})`, 15, y + 8, 5, { zhirno: true }), ...chertezh(c.f, { x: 25, y: y + 13, k: 0.92, size: 5, lw: 0.5 })];
  st.forEach((s, j) => { let x = 92; const Y = y + 11.5 + j * 10.4; for (const k of s.split(/(\[[^\]]+\])/)) { if (!k) continue; if (k[0] === '[') { const t = k.slice(1, -1); const w = Math.max(t.length > 4 ? 25 : 13, shirina(t, 4.9, true) + 2); out.push(liniya(x, Y + 1.2, x + w, Y + 1.2, 0.25, '#777')); if (o) out.push(T(t, x + w / 2, Y, 4.9, { zhirno: true, c: OTV })); x += w; } else { const l = k.length - k.trimStart().length; out.push(levo(k.trim(), x + l * 1.4, Y, 4.9, j === 3 ? { zhirno: true } : {})); x += shirina(k, 4.9, j === 3); } } }); return out;
})];
// равенство не рвём между строками
const nb = (t) => t.replace(/ = (?=\S)/g, '\u00a0=\u00a0');
export const ZADACHI = [
  ['Отрезки AC и BD пересекаются в точке O, AO = OC, BO = OD, AB = 8 см. Найдите CD.', 'AO = OC, BO = OD, ∠AOB = ∠COD (вертикальные). △AOB = △COD по первому признаку, поэтому CD = AB = 8 см.'],
  ['△ABC = △KMN, AB = 5 см, BC = 7 см, периметр △KMN равен 18 см. Найдите AC.', 'У равных треугольников равны периметры: AC = 18 − 5 − 7 = 6 см.'],
  ['△ABC = △A₁B₁C₁, ∠A = 48°, ∠B = 72°. Найдите ∠C₁.', '∠C = 180° − 48° − 72° = 60°, ∠C₁ = ∠C = 60°.'],
  ['В треугольнике ABC стороны AB и BC равны, BD – биссектриса. Докажите, что AD = DC.', 'AB = BC, ∠ABD = ∠CBD, BD – общая. △ABD = △CBD по первому признаку, поэтому AD = DC.'],
  ['На сторонах угла A взяли точки B и D, внутри угла – точку C. AB = AD, BC = DC. Докажите, что AC – биссектриса угла A.', 'AB = AD, BC = DC, AC – общая. △ABC = △ADC по третьему признаку, поэтому ∠BAC = ∠DAC.'],
  ['В четырёхугольнике ABCD стороны AB и CD равны, BC и AD тоже равны, ∠BAC = 35°. Найдите ∠DCA.', 'AB = CD, BC = AD, AC – общая. △ABC = △CDA по третьему признаку, ∠DCA = ∠BAC = 35°.'],
  ['M – середина отрезка AB. Прямые a и b проходят через A и B и перпендикулярны AB. Через M провели прямую, она пересекла их в точках C и D. Докажите, что AC = BD.', 'AM = MB, ∠A = ∠B = 90°, ∠AMC = ∠BMD (вертикальные). △AMC = △BMD по второму признаку, поэтому AC = BD.'],
].map((q) => q.map(nb));

const KONTR = [
  { ch: [0, 2], t: [
    ['△ABC = △MNK, AB = 6 см, BC = 9 см, периметр △MNK равен 22 см. Найди MK.', 'MK = AC = 22 − 6 − 9 = 7 см.'],
    ['Отрезки AB и CD пересекаются в точке O, которая делит каждый из них пополам. ∠OAC = 40°. Найди ∠OBD.', 'AO = OB, CO = OD, ∠AOC = ∠BOD (вертикальные). △AOC = △BOD по первому признаку, ∠OBD = ∠OAC = 40°.'],
    ['В равнобедренном треугольнике ABC с основанием AC на сторонах BA и BC отложили равные отрезки BM и BN. Докажи, что CM = AN.', 'BM = BN, BC = BA, угол B общий. △BMC = △BNA по первому признаку, поэтому CM = AN.']] },
  { ch: [6, 1], t: [
    ['△ABC = △PQR, AB = 8 см, AC = 5 см, периметр △PQR равен 24 см. Найди QR.', 'QR = BC = 24 − 8 − 5 = 11 см.'],
    ['Отрезки KL и MN пересекаются в точке O, KO = OL, ∠OKM = ∠OLN, KM = 12 см. Найди LN.', 'KO = OL, ∠OKM = ∠OLN, ∠KOM = ∠LON (вертикальные). △KOM = △LON по второму признаку, LN = KM = 12 см.'],
    ['В равнобедренном треугольнике ABC с основанием AC на основании отметили точки M и N так, что AM = NC. Докажи, что BM = BN.', 'AB = BC, ∠A = ∠C (углы при основании), AM = NC. △ABM = △CBN по первому признаку, поэтому BM = BN.']] },
];
const kontr = (v) => () => {
  const k = KONTR[v]; const out = [...zagolovok(`Контрольная работа: вариант ${v + 1}`), levo('Признаки равенства треугольников', 12, 27, 4.4), levo('Имя, класс:', 108, 27, 4.4), liniya(133, 28, 198, 28, 0.25, '#777')];
  k.ch.forEach((n, i) => { const c = CHERTEZHI[n]; const x = 12 + i * 94; const w = Math.max(...Object.values(c.f.t).map((p) => p[0])); out.push(pole(x, 33, 92, 94, '#fff', 0.3), levo(`${i + 1}.`, x + 3, 41, 5, { zhirno: true }), ...chertezh(c.f, { x: x + 46 - w * 0.4, y: 42, k: 0.8, size: 4.8, lw: 0.5, cvet: false }), levo(`Дано: ${c.dano}`, x + 4, 86.5, 4.4), levo(`Докажи: △${c.a} = △${c.b}`, x + 4, 93, 4.4, { zhirno: true }), ...[0, 1, 2, 3].map((j) => liniya(x + 4, 101.5 + j * 7, x + 88, 101.5 + j * 7, 0.2, '#888'))); });
  let y = 137; k.t.forEach(([q], i) => { const a = abzac(nb(`${i + 3}. ${q}`), 12, y, 186, 4.6); const st = [3, 5, 5][i]; out.push(...a.chasti, ...Array.from({ length: st }, (_, j) => liniya(18, a.niz + 4 + j * 7.4, 198, a.niz + 4 + j * 7.4, 0.2, '#888'))); y = a.niz + 4 + st * 7.4 + 3.5; });
  if (y > 292) throw new Error(`контрольная не помещается: ${y}`); return out;
};
const kontrOtv = () => { let y = 34; const out = zagolovok('Контрольная работа: ответы'); KONTR.forEach((k, v) => { out.push(levo(`Вариант ${v + 1}`, 12, y, 6.2, { zhirno: true })); y += 9; const st = [...k.ch.map((n) => { const c = CHERTEZHI[n]; return `${c.sh.join('; ')}. △${c.a} = △${c.b} по ${NAZV[c.n][1]} признаку.`; }), ...k.t.map((q) => q[1])]; st.forEach((t, i) => { const a = abzac(nb(`${i + 1}. ${t}`), 16, y, 180, 4.8, { zhirno: true, c: OTV }); out.push(...a.chasti); y = a.niz + 5; }); y += 7; }); return out; };

export const NABORY = { treugolniki: nabor('priznaki-ravenstva-treugolnikov', [
  { id: 'tablica', n: 'Признаки равенства треугольников', alt: 'Три признака с чертежами и формулировками', t: 'Три признака на одном листе', listy: lst(priznaki(false)) },
  { id: 'tablica-chb', n: 'Признаки равенства чёрно-белые', alt: 'Те же три признака для чёрно-белого принтера', t: 'Три признака, чёрно-белый лист', listy: lst(priznaki(true)) },
  { id: 'pryamougolnye', n: 'Признаки равенства прямоугольных', alt: 'Пять признаков для прямоугольных треугольников с чертежами', t: 'Прямоугольные треугольники: пять признаков', listy: lst(pryam) },
  { id: 'pamyatka', n: 'Равенство треугольников: памятка', alt: 'Как доказать равенство и где искать третье условие', t: 'Памятка: как доказать равенство', listy: lst(pam) },
  { id: 'kartochki', n: 'Карточки с чертежами', alt: 'Двенадцать чертежей для сортировки и лист с ответами', t: 'Карточки: разложи по признакам', listy: lst(kartochki(false), kartochki(true)) },
  { id: 'pary', n: 'По какому признаку равны', alt: 'Десять пар треугольников с отметками и ответами', t: 'Определи признак: 10 чертежей', listy: lst(pary(false), pary(true)) },
  { id: 'chertezhi-1', n: 'Готовые чертежи: часть 1', alt: 'Шесть задач на готовых чертежах с доказательствами', t: 'Задачи на готовых чертежах, часть 1', listy: gotovye('Готовые чертежи, часть 1', CHERTEZHI.slice(0, 6)) },
  { id: 'chertezhi-2', n: 'Готовые чертежи: часть 2', alt: 'Ещё шесть задач на готовых чертежах с доказательствами', t: 'Задачи на готовых чертежах, часть 2', listy: gotovye('Готовые чертежи, часть 2', CHERTEZHI.slice(6)) },
  { id: 'propuski', n: 'Докажи: вставь пропуски', alt: 'Четыре доказательства с пропусками и ответами', t: 'Доказательства с пропусками', listy: lst(propuski(false), propuski(true)) },
  { id: 'kontrolnaya', n: 'Контрольная: признаки равенства', alt: 'Два варианта по пять заданий и лист с ответами', t: 'Контрольная или самостоятельная, 2 варианта', listy: lst(kontr(0), kontr(1), kontrOtv) },
  { id: 'zadachi', n: 'Задачи на признаки равенства', alt: 'Семь задач на вычисление и доказательство с решениями', t: 'Семь задач с решениями', listy: lst(...[false, true].map((otvety) => () => zadaniya('Задачи на признаки равенства', 'Сделай чертёж в тетради, решение запиши на строчках', ZADACHI, { otvety, strok: 3, shag: 8 }))) },
], [0, 4, 2, '#1565c0'], ['Признаки', 'равенства треугольников', tekst(vSvg(chertezh(para(['AB', 'AC', 'A'], { shag: 46 }), { x: 18, y: 28, size: 7, lw: 0.9 }).flatMap((q) => (q.t === '1' ? [] : [q]))))]) };
