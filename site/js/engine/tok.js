// Сила тока: I = q : t, I = U : R, I = P : U, напряжение U = A : q, перевод единиц, шкала амперметра, задания.
import { vSvg } from './list.js';

const RAD = Math.PI / 180; const okr = (n) => Number(Number(n).toPrecision(12));
/** Число по-русски: до трёх знаков после запятой, очень большие и маленькие – со степенью десяти. */
export const ch = (n) => { const a = Math.abs(n); if (a && (a >= 1e7 || a < 1e-4)) { const p = Math.floor(Math.log10(a) + 1e-9); const m = Number((n / 10 ** p).toFixed(2)); return `${String(m).replace('.', ',')} · 10^{${String(p).replace('-', '−')}}`; } const r = a >= 100 ? Number(n.toFixed(1)) : a >= 1 ? Number(n.toFixed(2)) : Number(n.toPrecision(3)); const [c, d] = String(r).split('.'); return `${c.replace(/\B(?=(\d{3})+$)/g, c.length > 4 ? ' ' : '')}${d ? `,${d}` : ''}`.replace('-', '−'); };
const rovno = (n) => { const r = Math.abs(n) >= 100 ? Number(n.toFixed(1)) : Math.abs(n) >= 1 ? Number(n.toFixed(2)) : Number(n.toPrecision(3)); return Math.abs(r - n) < 1e-9 * Math.max(1, Math.abs(n)); }; const zn = (n) => (rovno(n) || Math.abs(n) >= 1e7 ? '=' : '≈');
/** Величины: [название, буква, единица, множители записи]. */
export const VEL = {
  I: ['Сила тока', 'I', 'А', { а: 1, ма: 1e-3, мка: 1e-6, ка: 1e3 }], q: ['Заряд', 'q', 'Кл', { кл: 1, мкл: 1e-3, мккл: 1e-6, 'а·ч': 3600, ач: 3600, мач: 3.6, 'ма·ч': 3.6 }], t: ['Время', 't', 'с', { с: 1, сек: 1, мин: 60, ч: 3600, мс: 1e-3 }],
  U: ['Напряжение', 'U', 'В', { в: 1, мв: 1e-3, кв: 1e3 }], R: ['Сопротивление', 'R', 'Ом', { ом: 1, ком: 1e3, мом: 1e6 }], P: ['Мощность', 'P', 'Вт', { вт: 1, квт: 1e3 }], A: ['Работа тока', 'A', 'Дж', { дж: 1, кдж: 1e3 }],
};
/** Четыре связи одного вида: первая = вторая : третья. */
export const SVYAZI = { z: ['I', 'q', 't'], o: ['I', 'U', 'R'], p: ['I', 'P', 'U'], n: ['U', 'A', 'q'] };
/** «50 мА», «2 мин», «0,5» → { v – в основных единицах, zap – перевод строкой или '' }. Пусто – null. */
export function velichina(k, t) {
  const s = String(t ?? '').trim(); if (!s) return null; const [imya, , ed, M] = VEL[k]; const m = s.replace(/−/g, '-').match(/^(-?\d[\d\s]*(?:[.,]\d+)?)\s*([а-яё·*\s]*)$/i); if (!m) throw new Error(`${imya}: впишите число, можно с единицей, например ${k === 't' ? '5 мин' : k === 'I' ? '200 мА' : `10 ${ed}`}.`);
  const n = Number(m[1].replace(/\s/g, '').replace(',', '.')); const e = m[2].replace(/\s/g, '').replace('*', '·').toLowerCase(); if (e && M[e] === undefined) throw new Error(`${imya}: единица «${m[2].trim()}» сюда не подходит.`); if (!(n > 0)) throw new Error(`${imya}: нужно число больше нуля.`); const v = okr(n * (M[e] ?? 1)); return { v, zap: e && M[e] !== 1 ? `${ch(n)} ${m[2].trim()} = ${ch(v)} ${ed}` : '' };
}
/** Крупная или мелкая единица рядом: 0,05 А (50 мА). */
export const sEd = (k, n) => { const ed = VEL[k][2]; const o = `${ch(n)} ${ed}`; if (k === 't') return n >= 3600 ? `${o} (${ch(n / 3600)} ч)` : n >= 60 ? `${o} (${ch(n / 60)} мин)` : o; if (k === 'R') return n >= 1000 ? `${o} (${ch(n / 1000)} кОм)` : o; if (n >= 1000) return `${o} (${ch(n / 1000)} к${ed})`; if (n < 1 && 'IUq'.includes(k)) return n >= 1e-3 ? `${o} (${ch(n * 1e3)} м${ed})` : `${o} (${ch(n * 1e6)} мк${ed})`; return o; };
export const E = 1.6e-19;
/** Две величины из трёх → третья, шаги решения. */
export function reshit(tip, dano) {
  const S = SVYAZI[tip]; const K = {}; const shagi = []; for (const k of S) { const r = velichina(k, dano[k]); if (r) { K[k] = r.v; if (r.zap) shagi.push(r.zap); } } const net = S.filter((k) => K[k] === undefined); if (net.length > 1) throw new Error('Впишите две величины, третью страница найдёт.'); if (!net.length) throw new Error('Оставьте пустой ту величину, которую нужно найти.');
  const [a, b, c] = S; const [x] = net; const v = okr(x === a ? K[b] / K[c] : x === b ? K[a] * K[c] : K[b] / K[a]); const f = x === a ? `${b} : ${c}` : x === b ? `${a} · ${c}` : `${b} : ${a}`; const chis = f.replace(/[A-Za-z]/g, (k) => ch(K[k])); const ed = VEL[x][2]; shagi.push(`${x} = ${f} = ${chis} ${zn(v)} ${ch(v)} ${ed}`); K[x] = v;
  if (tip === 'z') shagi.push(`Через сечение проводника прошло N = q : e = ${ch(K.q)} : (1,6 · 10^{−19}) ≈ ${ch(K.q / E)} электронов`); return { x, v, K, itog: `${x} ${zn(v)} ${sEd(x, v)}`, shagi };
}
/** Приборы при 230 В: мощность примерная, ток считаем. */
export const PRIBORY = [['светодиодная лампа', 10], ['зарядка телефона', 20], ['ноутбук', 65], ['телевизор', 100], ['холодильник', 150], ['микроволновка', 1200], ['пылесос', 1800], ['утюг', 2000], ['стиральная машина', 2100], ['электрочайник', 2200], ['духовка', 3000]];
/** Ток прибора при 230 В: меньше ампера – до сотых, больше – до десятых. */
export const tokPri = (p) => ch(Number((p / 230).toFixed(p < 230 ? 2 : 1)));

/* ---------- Амперметр ---------- */
/** Шкалы: предел, крупных делений, мелких в каждом, единица. */
export const SHKALY = [[2, 4, 5, 'А'], [1, 5, 4, 'А'], [5, 5, 5, 'А'], [3, 3, 10, 'А'], [10, 5, 4, 'А'], [200, 4, 5, 'мА'], [0.5, 5, 5, 'А'], [50, 5, 5, 'мА']]; export const cena = ([p, k, m]) => okr(p / k / m);
/** Прибор 60 × 46: стрелка на n-м мелком делении. */
export function ampermetr([pred, kr, me, ed], n, { x = 0, y = 0, k = 1 } = {}) {
  const [cx, cy, R] = [x + 30 * k, y + 35 * k, 23 * k]; const N = kr * me; const u = (i) => (152 - (124 * i) / N) * RAD; const P = (i, r) => `${(cx + r * Math.cos(u(i))).toFixed(2)} ${(cy - r * Math.sin(u(i))).toFixed(2)}`; const ln = (d, lw, c = '#222222', ex = {}) => ({ d, m: [0, 0, 1], stroke: c, lw: lw * k, ...ex }); const A = Array.from({ length: N + 1 }, (_, i) => i);
  return [ln(`M${x} ${y}h${60 * k}v${46 * k}h${-60 * k}Z`, 0.5, '#222222', { fill: '#ffffff' }), ln(`M${A.map((i) => P(i, R)).join('L')}`, 0.4), ln(A.filter((i) => i % me).map((i) => `M${P(i, R)}L${P(i, R - 2 * k)}`).join(''), 0.3), ln(A.filter((i) => i % me === 0).map((i) => `M${P(i, R)}L${P(i, R - 3.6 * k)}`).join(''), 0.55), ...Array.from({ length: kr + 1 }, (_, j) => { const w = u(j * me); const r = R + 4.6 * k; return { t: ch((pred * j) / kr), x: cx + r * Math.cos(w), y: cy - r * Math.sin(w) + 1.5 * k, size: 4 * k, c: '#222222', zhirno: true }; }), ln(`M${cx.toFixed(2)} ${cy.toFixed(2)}L${P(n, R - 1 * k)}`, 0.7, '#b30062'), ln(`M${(cx - 1.4 * k).toFixed(2)} ${cy.toFixed(2)}h${2.8 * k}`, 2.4, '#222222'), { t: ed, x: cx, y: cy + 7.4 * k, size: 5.4 * k, c: '#1565c0', zhirno: true }];
}
export const svgA = (S, n, sh = 320) => `<svg viewBox="-1 -1 62 48" role="img" aria-label="Амперметр: шкала до ${ch(S[0])} ${S[3]}, ${S[1] * S[2]} делений, стрелка на делении ${n}" style="display:block;width:100%;max-width:${sh}px;margin:8px auto">${vSvg(ampermetr(S, n))}</svg>`;

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Электрический ток – это упорядоченное движение заряженных частиц.', true, 'Да, это определение.'], ['Силу тока измеряют в вольтах.', false, 'В амперах. В вольтах измеряют напряжение.'], ['Сила тока 1 А означает: за 1 с проходит заряд 1 Кл.', true, 'I = q : t.'], ['Амперметр включают последовательно.', true, 'Через него должен идти весь ток.'],
  ['Амперметр можно подключить прямо к источнику.', false, 'Его сопротивление мало: будет короткое замыкание.'], ['В металлах ток создают электроны.', true, 'Свободные электроны.'], ['За направление тока приняли движение положительных зарядов.', true, 'Во внешней цепи – от «плюса» к «минусу» источника.'], ['В последовательной цепи после лампы ток меньше.', false, 'Он одинаковый во всех местах цепи.'],
  ['100 мА = 0,1 А.', true, '1 А = 1000 мА.'], ['Если напряжение выросло вдвое, а сопротивление прежнее, ток тоже вырос вдвое.', true, 'I = U : R.'], ['Чем больше сопротивление, тем больше ток.', false, 'Наоборот: при том же напряжении ток меньше.'], ['Напряжение измеряют вольтметром.', true, 'Его включают параллельно.'],
  ['Дерево и пластмасса хорошо проводят ток.', false, 'Это изоляторы.'], ['Лампа накаливания светит из-за теплового действия тока.', true, 'Ток нагревает спираль.'], ['Электромагнит работает благодаря химическому действию тока.', false, 'Благодаря магнитному действию.'], ['Чтобы ток шёл долго, нужны источник и замкнутая цепь.', true, 'Без источника ток прекратится.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'заряд и время'], ['2', 'перевод единиц'], ['3', 'напряжение и сопротивление'], ['4', 'мощность и ток'], ['5', 'работа и напряжение'], ['6', 'показания амперметра'], ['7', 'цена деления'], ['8', 'верно – неверно']];
const odno = (n, ed) => ({ verno: (t) => { const m = String(t).replace(/^[^=]*=/, '').replace(/\s/g, '').match(/^(\d+(?:[.,]\d+)?)(\D*)$/); return !!m && Math.abs(Number(m[1].replace(',', '.')) - n) < 1e-9 + n * 1e-6; }, otvet: `${ch(n)} ${ed}` });
export function zadachaTok(vid = 0, rnd = Math.random) {
  const vz = (A) => A[Math.floor(rnd() * A.length)]; const n = Number(vid) || 1 + Math.floor(rnd() * 8); const iz = (tip, d, vopros, x) => { const r = reshit(tip, d); return { vopros, ...odno(r.v, VEL[x][2]), razbor: r.shagi.filter((q) => !q.startsWith('Через сечение')) }; };
  if (n === 1) { const I = vz([0.2, 0.3, 0.5, 1.5, 2, 4]); const t = vz([10, 20, 60, 120]); const q = okr(I * t); return vz([() => iz('z', { q: ch(q), t: ch(t) }, `За ${t} с через проводник прошёл заряд ${ch(q)} Кл. Найдите силу тока в амперах.`, 'I'), () => iz('z', { I: ch(I), t: `${t} с` }, `Сила тока ${ch(I)} А. Какой заряд пройдёт через проводник за ${t} с? Ответ в кулонах.`, 'q'), () => iz('z', { I: ch(I), q: ch(q) }, `Сила тока ${ch(I)} А. За сколько секунд пройдёт заряд ${ch(q)} Кл?`, 't')])(); }
  if (n === 2) { const [a, b, m] = vz([['мА', 'А', 1e-3], ['А', 'мА', 1e3], ['кА', 'А', 1e3], ['мкА', 'мА', 1e-3]]); const v = m < 1 ? vz([50, 200, 350, 1500, 25]) : vz([0.2, 0.05, 1.5, 3, 0.75]); return { vopros: `Переведите: ${ch(v)} ${a} – сколько это ${b}?`, ...odno(okr(v * m), b), razbor: [m < 1 ? `1 ${b} = 1000 ${a}, поэтому делим на 1000` : `1 ${a} = 1000 ${b}, поэтому умножаем на 1000`, `${ch(v)} ${a} = ${ch(okr(v * m))} ${b}`] }; }
  if (n === 3) { const I = vz([0.2, 0.5, 2, 3, 4]); const R = vz([10, 20, 30, 50, 60]); const U = okr(I * R); return rnd() < 0.6 ? iz('o', { U: ch(U), R: ch(R) }, `Напряжение ${ch(U)} В, сопротивление ${R} Ом. Найдите силу тока в амперах.`, 'I') : iz('o', { U: ch(U), I: ch(I) }, `При напряжении ${ch(U)} В сила тока ${ch(I)} А. Найдите сопротивление в омах.`, 'R'); }
  if (n === 4) { const U = vz([12, 24, 36, 220]); const I = vz([0.5, 2, 3, 5, 10]); const P = okr(U * I); return iz('p', { P: ch(P).replace(' ', ''), U: ch(U) }, `Прибор мощностью ${ch(P)} Вт включён в сеть ${U} В. Найдите силу тока в амперах.`, 'I'); }
  if (n === 5) { const U = vz([4, 6, 12, 24]); const q = vz([5, 10, 20, 50]); return rnd() < 0.5 ? iz('n', { A: ch(U * q).replace(' ', ''), q: ch(q) }, `При прохождении заряда ${q} Кл ток совершил работу ${ch(U * q)} Дж. Найдите напряжение в вольтах.`, 'U') : iz('n', { U: ch(U), q: ch(q) }, `Напряжение на лампе ${U} В. Какую работу совершит ток, если пройдёт заряд ${q} Кл? Ответ в джоулях.`, 'A'); }
  if (n === 6 || n === 7) { const S = vz(SHKALY); const c = cena(S); const N = S[1] * S[2]; const d = 1 + Math.floor(rnd() * (N - 1)); const kr = okr(S[0] / S[1]); const cd = `Цена деления: (${ch(kr)} − 0) : ${S[2]} = ${ch(c)} ${S[3]}`; return n === 7 ? { vopros: `Найдите цену деления амперметра (${S[3]}).`, ...odno(c, S[3]), razbor: [`Соседние числа на шкале: 0 и ${ch(kr)}, между ними ${S[2]} ${S[2] < 5 ? 'деления' : 'делений'}`, cd], shkala: S, delenie: d } : { vopros: `Какую силу тока показывает амперметр (${S[3]})?`, ...odno(okr(c * d), S[3]), razbor: [cd, `Стрелка на делении ${d}: ${ch(c)} · ${d} = ${ch(okr(c * d))} ${S[3]}`], shkala: S, delenie: d }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
