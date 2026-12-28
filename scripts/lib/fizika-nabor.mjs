// Листы страницы «Формулы по физике»: памятки по классам, приставки и постоянные, «впиши формулу», задачи с ответами.
import { text } from './listy.mjs';
import { levo, T, liniya, pole, listy, OTV, zagolovok, tablica, razbit } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { DOP, EDINICY, FORMULY, POSTOYANNYE, PRISTAVKI, chislom, prosto, strokoy, vid, zadacha } from '../../site/js/engine/fizika.js';

const VERH = '⁰¹²³⁴⁵⁶⁷⁸⁹'; const stepen = (k) => [...k].map((c) => (c === '⁻' ? '−' : VERH.indexOf(c))).join('');
/** Строка с подстрочными буквами и степенями десятки: части и ширина. */
function pish(t, x, y, s, o) {
  const out = []; let q = x; const zh = !!o.zhirno;
  for (const k of String(t).split(/(_(?:[а-яёА-ЯЁ]+|\d)|(?<=10)[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)) {
    if (!k) continue; const v = /^[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(k);
    if (k[0] === '_' || v) { const e = v ? stepen(k) : k.slice(1); out.push(levo(e, q + s * 0.02, y + s * (v ? -0.34 : 0.2), s * 0.62, o)); q += shirina(e, s * 0.62, zh) + s * 0.05; continue; }
    const n = k.length - k.trimStart().length; if (k.trim()) out.push(levo(k.trim(), q + shirina(' '.repeat(n), s, zh), y, s, o)); q += shirina(k, s, zh);
  }
  return { out, w: q - x };
}
/** Готовую надпись с индексом или степенью десятки разбить на части. */
const znaki = (e) => { if (!e.t || !/_|10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(e.t)) return [e]; const o = { ...(e.sleva && !e.zhirno ? {} : { zhirno: true }), ...(e.c ? { c: e.c } : {}) }; return pish(e.t, e.sleva ? e.x : e.x - pish(e.t, 0, 0, e.size, o).w / 2, e.y, e.size, o).out; };
/** Вернуть индексы в строку, где они уже напечатаны обычными буквами. */
const podpisi = (F, s) => Object.keys(F.bukvy).filter((c) => /_[а-яА-Я]/.test(c)).reduce((r, c) => r.split(prosto(c)).join(c), s);
/** Формула с настоящей дробью и корнем. v – вид из движка, b – левая буква. */
function formula(b, v, x, y, s, o = { zhirno: true }) {
  const out = []; let q = x; const tx = (t) => { const r = pish(t, q, y, s, o); out.push(...r.out); q += r.w; };
  const dr = (c, z) => {
    if (!z) return tx(c); const m = s * 0.94; const a = pish(c, 0, 0, m, o).w; const d = pish(z, 0, 0, m, o).w; const w = Math.max(a, d) + s * 0.3;
    out.push(...pish(c, q + (w - a) / 2, y - s * 0.6, m, o).out, liniya(q, y - s * 0.3, q + w, y - s * 0.3, s * 0.075), ...pish(z, q + (w - d) / 2, y + s * 0.62, m, o).out); q += w + s * 0.08;
  };
  tx(`${b} = `); if (v.pered) tx(v.pered);
  if (v.koren) { const verh = y - s * (v.znam ? 1.5 : 0.95); const niz = y + s * (v.znam ? 0.78 : 0.12); const x0 = q; q += s * 0.62; dr(v.chis, v.znam); out.push({ d: `M${x0} ${y - s * 0.25}L${x0 + s * 0.14} ${y - s * 0.36}L${x0 + s * 0.3} ${niz}L${x0 + s * 0.52} ${verh}L${q} ${verh}`, m: [0, 0, 1], fill: 'none', stroke: '#222', lw: s * 0.075 }); } else if (v.chis) dr(v.chis, v.znam);
  if (v.posle) tx(v.posle); if (v.chis2) dr(v.chis2, v.znam2);
  return { out, w: q - x };
}
/** Формула посередине строки таблицы высотой h с центром c. */
const vmestit = (b, v, x, c, w, h) => { let s = Math.min(6.6, h * (v.koren && v.znam ? 0.38 : 0.46)); s *= Math.min(1, w / formula(b, v, 0, 0, s).w); return formula(b, v, x, c + s * (v.znam ? (v.koren ? 0.36 : 0.28) : 0.3), s).out; };
const klassy = (a) => FORMULY.filter((q) => a.includes(q.klass)).flatMap((q) => [q, ...DOP.filter((d) => d.posle === q.id)]);
const CV = ['#fff3c9', '#e2eefc', '#e8f6e4', '#fbe3ef', '#efe9fb', '#fde9d6'];
/** Памятка: название, формула, обозначения. pusto – вместо формулы строчка для ответа. */
const pamyatka = (nazv, a, pusto = false, chb = false) => () => {
  const out = [...zagolovok(pusto ? `Впиши формулу: ${nazv}` : `Формулы по физике, ${nazv}`, pusto ? 'Запиши формулу и подпиши, что означает каждая буква.' : '')]; const F = klassy(a); const y0 = pusto ? 31 : 27; const h = (282 - y0) / F.length; let y = y0; const temy = [...new Set(F.map((q) => q.tema).filter(Boolean))]; let cv = 0;
  for (const q of F) {
    if (q.tema) cv = temy.indexOf(q.tema); out.push(pole(12, y, 186, h, chb || pusto ? '#fff' : CV[cv % CV.length])); const c = y + h / 2;
    const im = razbit(q.n, 50, 4.6, true); im.forEach((t, i) => out.push(levo(t, 14, c + 1.6 + (i - (im.length - 1) / 2) * 5.4, 4.6, { zhirno: true })));
    if (pusto) out.push(liniya(68, c + 3.6, 122, c + 3.6, 0.3, '#777'), liniya(127, c + 3.6, 196, c + 3.6, 0.3, '#777')); else if (q.levo) {
      const v = vid(q); out.push(...vmestit(q.levo, v, 67, c, 55, h));
      const b = Object.entries(q.bukvy).map(([k, o]) => `${k} – ${o.im}${o.ed ? `, ${o.ed}` : ''}`); let s = 3.7; let st; do { st = razbit(b.join('; '), 71, s); s -= 0.1; } while (st.length * s * 1.32 > h - 1.6 && s > 2.9); s += 0.1; st.forEach((t, i) => out.push(...pish(t, 125, c + s * 0.36 + (i - (st.length - 1) / 2) * s * 1.3, s, {}).out));
    } else if (q.f) { out.push(...vmestit(q.f.b, q.f, 67, c, 55, h), levo(q.st[0], 125, c + 1.4, 3.7)); } else { const s = Math.min(4.6, (h - 1.5) / q.st.length / 1.22); q.st.forEach((t, i) => out.push(levo(t, 67, c + s * 0.36 + (i - (q.st.length - 1) / 2) * s * 1.2, s, { zhirno: true }))); }
    y += h;
  }
  y = y0; for (let i = 0; i <= F.length; i++) { out.push(liniya(12, y, 198, y, i && i < F.length ? 0.25 : 0.5)); y += h; } for (const x of [12, 65.5, 123.5, 198]) if (!(x > 60 && x < 130) || !F.some((q) => !q.levo && !q.f) || x < 70) out.push(liniya(x, y0, x, 282, x === 12 || x === 198 ? 0.5 : 0.25));
  return out;
};
const edinicy = () => {
  const out = [...zagolovok('Приставки, единицы и постоянные')]; const o = { size: 4.6, levyy: [1], shapka: 8 };
  const a = tablica(12, 28, [22, 34, 40, 24], 7.4, [['знак', 'приставка', 'множитель', 'степень'], ...PRISTAVKI], o); out.push(...a.chasti);
  out.push(...[['1 км = 1000 м'], ['1 кг = 1000 г'], ['1 т = 1000 кг'], ['1 ч = 3600 с'], ['1 км/ч = 1/3,6 м/с'], ['1 г/см³ = 1000 кг/м³'], ['1 л = 0,001 м³'], ['1 см² = 0,0001 м²'], ['1 кВт·ч = 3 600 000 Дж']].map(([t], i) => levo(t, 140, 34 + i * 8.4, 4.8, { zhirno: true })));
  let y = a.niz + 13; out.push(levo('Основные единицы', 12, y, 6, { zhirno: true, c: OTV })); y += 4;
  const ed = [['Сила', 'ньютон', '1 Н = 1 кг·м/с²'], ['Давление', 'паскаль', '1 Па = 1 Н/м²'], ['Работа, энергия, теплота', 'джоуль', '1 Дж = 1 Н·м'], ['Мощность', 'ватт', '1 Вт = 1 Дж/с'], ['Заряд', 'кулон', '1 Кл = 1 А·с'], ['Напряжение', 'вольт', '1 В = 1 Дж/Кл'], ['Сопротивление', 'ом', '1 Ом = 1 В/А'], ['Частота', 'герц', '1 Гц = 1/с'], ['Магнитная индукция', 'тесла', '1 Тл = 1 Н/(А·м)']];
  const b = tablica(12, y, [74, 46, 66], 7.2, [['величина', 'единица', 'что это значит'], ...ed], { ...o, levyy: [0] }); out.push(...b.chasti); y = b.niz + 13;
  out.push(levo('Постоянные', 12, y, 6, { zhirno: true, c: OTV })); const c = tablica(12, y + 4, [18, 90, 78], 7, [['', 'что это', 'значение'], ...POSTOYANNYE.map(([k, n, v]) => [k, n, v])], { ...o, levyy: [1] }); out.push(...c.chasti);
  if (c.niz > 284) throw new Error(`лист единиц не помещается: ${c.niz}`); return out.flatMap(znaki);
};
const posev = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
function zadachi(klass) {
  const rnd = posev(klass * 1009); const Z = []; let kr = 0;
  while (Z.length < 10 && kr++ < 4000) { const q = zadacha(rnd, klass); if (Z.some((w) => w.F.id === q.F.id && (klass < 8 || w.b === q.b)) || (q.b === q.F.levo) !== (Z.length % 2 === 0) || !/^[^·]*$/.test(q.otvet.replace(/кг·м\/с|Н·м|Дж\/\(кг·°C\)/, '')) || String(q.y).replace(/\D/g, '').length > 5) continue; Z.push(q); }
  if (Z.length < 10) throw new Error(`задач ${klass}: ${Z.length}`);
  const n = `Задачи на формулы, ${klass} класс`;
  const list = (o) => [...zagolovok(o ? `${n}: ответы` : n, o ? '' : 'Запиши формулу, вырази нужную величину и посчитай. g = 10 Н/кг.'), ...Z.flatMap((q, i) => {
    const y = 34 + i * 25; const st = [...pish(podpisi(q.F, `${i + 1}. ${q.F.n}. Дано: ${q.tekst}.`), 12, y + 5, 4.5, { zhirno: true }).out, ...pish(podpisi(q.F, `Что найти: ${q.chto}${q.ed ? `, ${q.ed}` : ''}.`), 18, y + 11.4, 4.5, {}).out];
    return [...st, ...(o ? pish(podpisi(q.F, `${prosto(q.b)} = ${strokoy(q.F, q.b)};   ${q.otvet}`), 18, y + 19, 4.9, { zhirno: true, c: OTV }).out : [liniya(18, y + 20.4, 198, y + 20.4, 0.25, '#888')])];
  })]; return listy(() => list(false), () => list(true));
}
if (chislom(EDINICY['м/с']['км/ч'] * 36) !== '10') throw new Error('перевод единиц');
export const NABORY = { fizika: nabor('formuly-po-fizike', [
  { id: '7-klass', n: 'Формулы по физике, 7 класс', alt: 'Скорость, плотность, силы, давление, работа и энергия', t: 'Памятка: формулы за 7 класс', listy: listy(pamyatka('7 класс', [7])) },
  { id: '8-klass', n: 'Формулы по физике, 8 класс', alt: 'Теплота, электричество и оптическая сила линзы', t: 'Памятка: формулы за 8 класс', listy: listy(pamyatka('8 класс', [8])) },
  { id: '9-klass', n: 'Формулы по физике, 9 класс', alt: 'Движение, законы Ньютона, импульс, колебания и волны', t: 'Памятка: формулы за 9 класс', listy: listy(pamyatka('9 класс', [9])) },
  { id: '10-11-klass', n: 'Формулы по физике, 10–11 класс', alt: 'Законы Кулона и Ома, газы, магнитное поле, энергия фотона', t: 'Памятка: формулы за 10–11 класс', listy: listy(pamyatka('10–11 класс', [10, 11])) },
  { id: 'edinicy', n: 'Единицы, приставки и постоянные', alt: 'Перевод единиц, приставки от нано до гига, физические постоянные', t: 'Единицы измерения и приставки', listy: listy(edinicy) },
  { id: 'vpishi-7', n: 'Впиши формулу, 7 класс', alt: 'Названия даны, формулы пишут по памяти, на второй странице ответы', t: 'Впиши формулы за 7 класс', listy: listy(pamyatka('7 класс', [7], true), pamyatka('7 класс', [7], false, true)) },
  { id: 'vpishi-8', n: 'Впиши формулу, 8 класс', alt: 'Проверка формул за 8 класс и лист с ответами', t: 'Впиши формулы за 8 класс', listy: listy(pamyatka('8 класс', [8], true), pamyatka('8 класс', [8], false, true)) },
  { id: 'vpishi-9', n: 'Впиши формулу, 9 класс', alt: 'Проверка формул за 9 класс и лист с ответами', t: 'Впиши формулы за 9 класс', listy: listy(pamyatka('9 класс', [9], true), pamyatka('9 класс', [9], false, true)) },
  { id: 'zadachi-7', n: 'Задачи на формулы, 7 класс', alt: 'Десять коротких задач на вычисление и ответы', t: 'Десять задач за 7 класс', listy: zadachi(7) },
  { id: 'zadachi-8', n: 'Задачи на формулы, 8 класс', alt: 'Теплота и электричество, ответы на второй странице', t: 'Десять задач за 8 класс', listy: zadachi(8) },
  { id: 'zadachi-9', n: 'Задачи на формулы, 9 класс', alt: 'Сила, импульс, волны и ответы', t: 'Десять задач за 9 класс', listy: zadachi(9) },
], [0, 1, 4, '#1d3f72'], ['Формулы', 'по физике', text('v = S / t', 60, 45, 13, 'b') + text('F = m · a', 60, 66, 13, 'b')]) };
if (T.length < 4) throw new Error('части листа');
