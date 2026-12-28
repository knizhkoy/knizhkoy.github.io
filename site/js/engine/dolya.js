// Массовая доля: вещество в растворе, смешивание, разбавление и выпаривание, элемент в веществе, квадрат из 100 клеток, задания тренажёра.
import { chislo } from './parallelogramm.js';
import { okr } from './nyuton.js';
import { formula } from './mendeleev.js';

export { okr };
export const MV = { г: 1, кг: 1000, мг: 1e-3 }; export const MA = { г: 1, мл: 1, кг: 1000, л: 1000 }; export const MR = { г: 1, кг: 1000, мл: null };
/** Доля в процентах с двумя знаками. */
export const pr2 = (n, k = 2) => `${String(Number(n.toFixed(k))).replace('.', ',')} %`;
const zn = (n) => (Math.abs(Number(n.toFixed(2)) - n) < 1e-9 ? '=' : '≈'); const zg = (n) => (Math.abs(Number(n.toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const dol = (n) => `${zn(n)} ${pr2(n)}`; const gr = (n) => `${zg(n)} ${okr(n)} г`;
/** H2SO4 → H_{2}SO_{4} */
export const him = (t) => t.replace(/([\p{L})\]])(\d+)/gu, '$1_{$2}');
const vG = (q, E, im, S) => { const n = q[0] * E[q[1]]; if (q[1] === 'мл') S.push(`1 мл воды весит 1 г, значит, ${im} = ${okr(n)} г`); else if (q[1] !== 'г') S.push(`${im} = ${okr(q[0])} ${q[1]} = ${okr(n)} г`); return n; };
const V = 'm_{в-ва}'; const A = 'm_{воды}'; const R = 'm_{р-ра}'; const proc = (w, im = 'Массовая доля') => { if (!(w > 0 && w < 100)) throw new Error(`${im} должна быть больше 0 и меньше 100 %.`); };

/** Раствор: v – вещество, a – вода, r – раствор ([число, единица]), w – доля в процентах, ro – плотность, г/мл. Известны ровно два. */
export function rastvor({ v, a, r, w, ro }) {
  if ([v, a, r, w].filter((q) => q !== undefined).length !== 2) throw new Error('Впишите любые два поля, остальные оставьте пустыми.'); const S = []; if (w !== undefined) proc(w); let m = v && vG(v, MV, V, S); let b = a && vG(a, MA, A, S); let c;
  if (r) { if (r[1] === 'мл') { if (!ro) throw new Error('Раствор дан в миллилитрах: впишите его плотность.'); c = r[0] * ro; S.push(`${R} = V · ρ = ${okr(r[0])} · ${okr(ro)} ${gr(c)}`); } else c = vG(r, MR, R, S); }
  if ((m && c && m >= c) || (b && c && b >= c)) throw new Error('Масса раствора должна быть больше массы одной его части.');
  if (w === undefined) {
    if (!c) { c = m + b; S.push(`${R} = ${V} + ${A} = ${okr(m)} + ${okr(b)} ${gr(c)}`); } else if (!m) { m = c - b; S.push(`${V} = ${R} − ${A} = ${okr(c)} − ${okr(b)} ${gr(m)}`); } else b = c - m;
    w = (m / c) * 100; S.push(`ω = ${V} : ${R} · 100 % = ${okr(m)} : ${okr(c)} · 100 % ${dol(w)}`); return { v: m, a: b, r: c, w, shagi: S };
  }
  if (c) { m = (c * w) / 100; S.push(`${V} = ${R} · ω : 100 % = ${okr(c)} · ${okr(w)} : 100 ${gr(m)}`); b = c - m; S.push(`${A} = ${R} − ${V} = ${okr(c)} − ${okr(m)} ${gr(b)}`); } else if (m) { c = (m / w) * 100; S.push(`${R} = ${V} : ω · 100 % = ${okr(m)} : ${okr(w)} · 100 ${gr(c)}`); b = c - m; S.push(`${A} = ${R} − ${V} = ${okr(c)} − ${okr(m)} ${gr(b)}`); } else { c = (b / (100 - w)) * 100; S.push(`Доля воды: 100 % − ${okr(w)} % = ${okr(100 - w)} %`, `${R} = ${A} : ${okr(100 - w)} % · 100 % ${gr(c)}`); m = c - b; S.push(`${V} = ${R} − ${A} = ${okr(c)} − ${okr(b)} ${gr(m)}`); }
  return { v: m, a: b, r: c, w, shagi: S };
}

export const OPS = [['smesh', 'смешать с другим раствором'], ['voda', 'добавить воду'], ['sol', 'добавить само вещество'], ['upar', 'выпарить воду'], ['do', 'получить нужную долю']];
/** Действия с раствором массой m1 (г) и долей w1 (%); m2 – масса добавки, w2 – доля второго раствора, w – нужная доля. */
export function deystvie({ op, m1, w1, m2, w2, w }) {
  if (!m1) throw new Error('Впишите массу раствора.'); if (w1 === undefined) throw new Error('Впишите массовую долю в растворе.'); proc(w1); const S = []; const v1 = (m1 * w1) / 100; S.push(`Вещества в растворе: ${okr(m1)} · ${okr(w1)} : 100 ${gr(v1)}`); const itog = (v, m, t) => { const q = (v / m) * 100; S.push(t, `ω = ${okr(v)} : ${okr(m)} · 100 % ${dol(q)}`); return { v, m, w: q, shagi: S }; };
  if (op === 'do') {
    if (w === undefined) throw new Error('Впишите долю, которую нужно получить.'); proc(w); if (Math.abs(w - w1) < 1e-9) throw new Error('Доля уже такая, менять ничего не нужно.');
    if (w < w1) { const m = (v1 / w) * 100; S.push('Доля должна уменьшиться: добавим воду, вещества останется столько же.', `Нового раствора: ${okr(v1)} : ${okr(w)} · 100 ${gr(m)}`, `Воды добавить: ${okr(m)} − ${okr(m1)} ${gr(m - m1)}`); return { v: v1, m, w, x: m - m1, chto: 'воды', shagi: S }; }
    const x = (m1 * (w - w1)) / (100 - w); const u = m1 - (v1 / w) * 100; S.push('Доля должна вырасти: добавим вещество, масса x.', `(${okr(v1)} + x) : (${okr(m1)} + x) = ${okr(w / 100)}`, `x = (${okr(m1)} · ${okr(w / 100)} − ${okr(v1)}) : (1 − ${okr(w / 100)}) ${gr(x)}`, `Другой способ – выпарить воду: ${okr(m1)} − ${okr(v1)} : ${okr(w)} · 100 ${gr(u)}`); return { v: v1 + x, m: m1 + x, w, x, u, chto: 'вещества', shagi: S };
  }
  if (!m2) throw new Error({ smesh: 'Впишите массу второго раствора.', voda: 'Впишите массу воды.', sol: 'Впишите массу вещества.', upar: 'Впишите массу выпаренной воды.' }[op]);
  if (op === 'smesh') { if (w2 === undefined) throw new Error('Впишите долю во втором растворе.'); proc(w2); const v2 = (m2 * w2) / 100; S.push(`Во втором растворе: ${okr(m2)} · ${okr(w2)} : 100 ${gr(v2)}`, `Всего вещества: ${okr(v1)} + ${okr(v2)} ${gr(v1 + v2)}`); return itog(v1 + v2, m1 + m2, `Нового раствора: ${okr(m1)} + ${okr(m2)} ${gr(m1 + m2)}`); }
  if (op === 'voda') { S.push('Воду добавили, вещества столько же.'); return itog(v1, m1 + m2, `Нового раствора: ${okr(m1)} + ${okr(m2)} ${gr(m1 + m2)}`); }
  if (op === 'sol') { S.push(`Всего вещества: ${okr(v1)} + ${okr(m2)} ${gr(v1 + m2)}`); return itog(v1 + m2, m1 + m2, `Раствор тоже стал тяжелее: ${okr(m1)} + ${okr(m2)} ${gr(m1 + m2)}`); }
  if (m2 >= m1 - v1) throw new Error(`В растворе всего ${okr(m1 - v1)} г воды, столько выпарить нельзя.`); S.push('Вода улетела, вещества столько же.'); return itog(v1, m1 - m2, `Осталось раствора: ${okr(m1)} − ${okr(m2)} ${gr(m1 - m2)}`);
}

/** Школьная относительная атомная масса: целое число, у хлора 35,5. */
const Ar = (s, m) => (s === 'Cl' ? 35.5 : Math.round(Number(String(m).replace(',', '.'))));
/** Массовые доли элементов в веществе; m – масса образца в граммах, по желанию. */
export function element(f, m) {
  if (!String(f ?? '').trim()) throw new Error('Впишите формулу, например H2SO4.'); const q = formula(f); const D = q.atoms.map((a) => ({ s: a.symbol, name: a.name, n: Number(a.count), A: Ar(a.symbol, a.mass) })); const Mr = D.reduce((t, d) => t + d.n * d.A, 0); const F = him(q.formula); const pro = (d) => (d.n > 1 ? `${d.n} · ${okr(d.A)}` : okr(d.A));
  for (const d of D) { d.w = ((d.n * d.A) / Mr) * 100; d.shag = `ω(${d.s}) = ${pro(d)} : ${okr(Mr)} · 100 % ${dol(d.w)}`; if (m) d.m = (m * d.w) / 100; }
  const osn = [`Относительные атомные массы: ${D.map((d) => `A_{r}(${d.s}) = ${okr(d.A)}`).join('; ')}`, `M_{r}(${F}) = ${D.map(pro).join(' + ')} = ${okr(Mr)}`]; return { F, Mr, D, osn, shagi: [...osn, ...D.map((d) => d.shag), ...(m ? D.map((d) => `m(${d.s}) = ${okr(m)} г · ${okr(d.n * d.A)} : ${okr(Mr)} ${gr(d.m)}`) : [])] };
}
export const VESHESTVA = [['H2O', 'вода'], ['CO2', 'углекислый газ'], ['NaCl', 'поваренная соль'], ['NaHCO3', 'пищевая сода'], ['CaCO3', 'мел, мрамор'], ['H2SO4', 'серная кислота'], ['NaOH', 'гидроксид натрия'], ['Fe2O3', 'оксид железа(III)'], ['Al2O3', 'оксид алюминия'], ['SiO2', 'кварц, песок'], ['CuSO4·5H2O', 'медный купорос'], ['C6H12O6', 'глюкоза']];
export const doli = (f) => element(f).D.map((d) => `${d.s} – ${pr2(d.w, 1)}`).join(', ');

/* ---------- Квадрат из 100 клеток: раствор, в нём доля вещества ---------- */
const put = (d, f, c, lw) => ({ d, m: [0, 0, 1], ...(f ? { fill: f } : {}), ...(c ? { stroke: c, lw } : {}) });
export function risSotnya(x, y, k, w, { voda = '#e6f2fb', f = '#f3a64c' } = {}) {
  const n = Math.floor(w / 10 + 1e-9); const o = w - n * 10; const z = 10 * k; const L = []; for (let i = 1; i < 10; i += 1) L.push(`M${x + i * k} ${y}v${z}M${x} ${y + i * k}h${z}`);
  return [put(`M${x} ${y}h${z}v${z}h${-z}Z`, voda), ...(n ? [put(`M${x} ${y}h${z}v${n * k}h${-z}Z`, f)] : []), ...(o > 1e-9 ? [put(`M${x} ${y + n * k}h${o * k}v${k}h${-o * k}Z`, f)] : []), put(L.join(''), null, '#7d97ab', 0.2), put(`M${x} ${y}h${z}v${z}h${-z}Z`, null, '#33475b', 0.5)];
}
export const svgSotnya = (w, sh = 220) => `<svg viewBox="-1 -1 62 62" role="img" aria-label="Квадрат из 100 клеток: закрашено ${pr2(w)}" style="display:block;width:100%;max-width:${sh}px;margin:8px 0">${risSotnya(0, 0, 6, w).map((e) => `<path d="${e.d}" fill="${e.fill ?? 'none'}"${e.stroke ? ` stroke="${e.stroke}" stroke-width="${e.lw}"` : ''}/>`).join('')}</svg>`;

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Массовая доля показывает, какую часть раствора составляет вещество.', true, 'Массу вещества делят на массу раствора.'], ['Массовую долю считают от массы воды.', false, 'От массы всего раствора: вода вместе с веществом.'], ['Массовая доля не бывает больше 100 %.', true, 'Часть не может быть больше целого.'], ['В 100 г раствора с долей соли 5 % содержится 5 г соли.', true, 'И ещё 95 г воды.'],
  ['5 г соли и 100 г воды дают раствор с долей 5 %.', false, 'Раствора 105 г, доля около 4,8 %.'], ['Если добавить воду, массовая доля соли уменьшится.', true, 'Соли столько же, а раствора больше.'], ['Если добавить воду, масса соли в растворе уменьшится.', false, 'Масса соли та же, меняется только доля.'], ['Если выпарить часть воды, доля соли вырастет.', true, 'Соли столько же, а раствора меньше.'],
  ['Сумма массовых долей всех элементов в веществе равна 100 %.', true, 'Элементы вместе составляют всё вещество.'], ['В воде по массе больше водорода, чем кислорода.', false, 'Кислорода 16 : 18, это около 89 %.'], ['Доля 0,2 и 20 % – одно и то же.', true, 'Долю умножили на 100 %.'], ['Смешали растворы 10 % и 20 %: всегда получится 15 %.', false, 'Только если массы растворов равны.'],
  ['Смешали растворы 10 % и 30 %: доля будет между 10 и 30 %.', true, 'Ближе к той доле, чьего раствора больше.'], ['1 мл воды весит примерно 1 г.', true, 'Плотность воды 1 г/мл.'], ['100 мл любого раствора весят 100 г.', false, 'Нужна плотность раствора: m = ρ · V.'], ['Насыщенный раствор всегда концентрированный.', false, 'Гипса в насыщенном растворе всего около 0,2 %.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'доля вещества в растворе'], ['2', 'масса вещества, воды, раствора'], ['3', 'смешать, разбавить, выпарить'], ['4', 'доля элемента в веществе'], ['5', 'верно – неверно']];
const otv = (n, e, dop = 0) => ({ verno: (t) => { const s = String(t).replace(/^[^=]*=/, '').replace(/\s*(%|мл|г)\s*$/i, ''); const q = chislo(s); return q !== null && !Number.isNaN(q) && Math.abs(q - n) <= Math.max(Math.abs(n) * 0.006, dop); }, otvet: e === '%' ? pr2(n, 1) : `${okr(n)} ${e}` });
const RP = { H: 'водорода', O: 'кислорода', C: 'углерода', N: 'азота', S: 'серы', Ca: 'кальция', Fe: 'железа', Na: 'натрия', Cl: 'хлора', Cu: 'меди', Al: 'алюминия', Mg: 'магния', K: 'калия', P: 'фосфора', Si: 'кремния' }; const DLYA = ['H2O', 'CO2', 'SO2', 'SO3', 'CaCO3', 'H2SO4', 'NaOH', 'Fe2O3', 'Al2O3', 'CuO', 'MgO', 'SiO2', 'NaCl', 'KNO3', 'H3PO4', 'NH3', 'CH4', 'P2O5'];
export function zadachaMd(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (Q) => Q[ot(0, Q.length - 1)]; vid = Number(vid) || ot(1, 5); const ch = (n) => Number(n.toPrecision(8)); const r = vz([50, 100, 150, 200, 250, 300, 400, 500]); const w = vz([2, 4, 5, 6, 8, 10, 12, 15, 20, 25]); const v = ch((r * w) / 100); const che = vz(['соли', 'сахара', 'соды']);
  if (vid === 1) { if (rnd() < 0.6) return { vopros: `В ${okr(r - v)} г воды растворили ${okr(v)} г ${che}. Найдите массовую долю в процентах.`, ...otv(w, '%'), razbor: rastvor({ v: [v, 'г'], a: [ch(r - v), 'г'] }).shagi }; return { vopros: `В ${r} г раствора содержится ${okr(v)} г ${che}. Найдите массовую долю в процентах.`, ...otv(w, '%'), razbor: rastvor({ v: [v, 'г'], r: [r, 'г'] }).shagi }; }
  if (vid === 2) { const t = ot(1, 3); if (t === 1) return { vopros: `Сколько граммов ${che} в ${r} г раствора с массовой долей ${w} %?`, ...otv(v, 'г'), razbor: rastvor({ r: [r, 'г'], w }).shagi.slice(0, 1) }; if (t === 2) return { vopros: `Сколько граммов воды нужно, чтобы приготовить ${r} г раствора с массовой долей ${che} ${w} %?`, ...otv(ch(r - v), 'г'), razbor: rastvor({ r: [r, 'г'], w }).shagi }; return { vopros: `В растворе ${okr(v)} г ${che}, это ${w} %. Найдите массу раствора в граммах.`, ...otv(r, 'г'), razbor: rastvor({ v: [v, 'г'], w }).shagi.slice(0, 1) }; }
  if (vid === 3) {
    const m1 = vz([100, 150, 200, 300, 400]); const w1 = vz([10, 15, 20, 30]); const op = vz(['voda', 'sol', 'smesh', 'upar', 'do']); const m2 = op === 'sol' ? vz([10, 20, 25]) : op === 'upar' ? vz([20, 40, 50]) : vz([50, 100, 200]); const nach = `${{ do: 'Есть', smesh: 'Смешали', upar: 'Из', voda: 'К', sol: 'К' }[op]} ${m1} г раствора с долей соли ${w1} %`;
    if (op === 'do') { const q = vz([2, 4, 5, 8]); const o = deystvie({ op, m1, w1, w: q }); return { vopros: `${nach}. Сколько граммов воды добавить, чтобы доля стала ${q} %?`, ...otv(ch(o.x), 'г'), razbor: o.shagi }; }
    const w2 = vz([5, 25, 40]); const o = deystvie({ op, m1, w1, m2, w2 }); const kon = { voda: ` добавили ${m2} г воды`, sol: ` добавили ${m2} г соли`, smesh: ` и ${m2} г раствора с долей ${w2} %`, upar: ` выпарили ${m2} г воды` }[op]; return { vopros: `${nach}${kon}. Найдите новую долю соли в процентах, округлите до десятых.`, ...otv(ch(o.w), '%', 0.06), razbor: o.shagi };
  }
  if (vid === 4) { const f = vz(DLYA); const e = element(f); const d = vz(e.D); return { vopros: `Найдите массовую долю ${RP[d.s]} в веществе ${e.F}. Ответ в процентах.`, ...otv(ch(d.w), '%', 0.5), razbor: [...e.osn, d.shag] }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
