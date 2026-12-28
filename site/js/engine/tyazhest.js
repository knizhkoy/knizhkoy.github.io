// Сила тяжести и вес: F = mg, вес в лифте, g на высоте и на других планетах, чертёж сил, задания тренажёра.
import { chislo } from './parallelogramm.js';
import { KR, okr, SI2, strela, ZE } from './nyuton.js';

export { okr };
const zn = (n) => (Math.abs(Number(Number(n).toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const ravno = (n, e = '') => `${zn(n)} ${okr(n)}${e ? ` ${e}` : ''}`;
export const MM = { кг: 1, г: 1e-3, т: 1000 }; export const FF = { Н: 1, кН: 1000 }; export const HH = { км: 1000, м: 1 }; export const R_ZEMLI = 6371;
/** Ускорение свободного падения у поверхности, Н/кг. */
export const PLANETY = [['Земля', 9.8], ['Луна', 1.6], ['Меркурий', 3.7], ['Венера', 8.9], ['Марс', 3.7], ['Юпитер', 23.1], ['Сатурн', 9], ['Уран', 8.7], ['Нептун', 11]];
export const edF = (q) => (Math.abs(q) >= 1e6 ? `${okr(q / 1e6)} МН` : Math.abs(q) >= 1e4 ? `${okr(q / 1e3)} кН` : `${okr(q)} Н`); const Fr = (q) => `${ravno(q, 'Н')}${Math.abs(q) >= 1e4 ? ` = ${edF(q)}` : ''}`;
const vSI = (q, E, s, im, S) => { const n = q[0] * E[q[1]]; if (E[q[1]] !== 1) S.push(`${im} = ${okr(q[0])} ${q[1]} ${ravno(n, s)}`); return n; };

/** F = mg: из массы, силы и g известны ровно два. */
export function tyazh({ m, F, g }) {
  if ([m, F, g].filter(Boolean).length !== 2) throw new Error(g ? 'Впишите что-то одно: массу или силу тяжести.' : 'Чтобы найти g, впишите и массу, и силу тяжести.'); const S = [];
  if (!F) { const M = vSI(m, MM, 'кг', 'm', S); const n = M * g; S.push(`F_{тяж} = m · g = ${okr(M)} · ${okr(g)} ${Fr(n)}`); return { chto: 'F', m: M, g, F: n, shagi: S }; }
  const f = vSI(F, FF, 'Н', 'F_{тяж}', S); if (!m) { const n = f / g; S.push(`m = F_{тяж} : g = ${okr(f)} : ${okr(g)} ${ravno(n, 'кг')}`); return { chto: 'm', m: n, g, F: f, shagi: S }; }
  const M = vSI(m, MM, 'кг', 'm', S); const n = f / M; S.push(`g = F_{тяж} : m = ${okr(f)} : ${okr(M)} ${ravno(n, 'Н/кг')}`); return { chto: 'g', m: M, g: n, F: f, shagi: S };
}
/** Вес тела: kuda – куда направлено ускорение: '0', 'vverh', 'vniz'. */
export function ves({ m, a = 0, kuda = '0', g }) {
  if (!m) throw new Error('Впишите массу тела.'); const S = []; const M = vSI(m, MM, 'кг', 'm', S); const mg = M * g; S.push(`Сила тяжести: F_{тяж} = m · g = ${okr(M)} · ${okr(g)} ${Fr(mg)}`);
  if (kuda === '0' || !a) { S.push('Ускорения нет: тело покоится или движется равномерно.', `Вес равен силе тяжести: P ${Fr(mg)}`); return { P: mg, mg, n: 1, shagi: S }; }
  if (kuda === 'vverh') { const P = M * (g + a); S.push('Ускорение направлено вверх: вес больше силы тяжести.', `P = m · (g + a) = ${okr(M)} · (${okr(g)} + ${okr(a)}) ${Fr(P)}`, `Перегрузка: n = P : F_{тяж} ${ravno(P / mg)}`); return { P, mg, n: P / mg, shagi: S }; }
  if (a > g + 1e-9) throw new Error(`Ускорение вниз больше g = ${okr(g)}: тело оторвётся от опоры, веса не будет.`); if (Math.abs(a - g) < 1e-9) { S.push('Ускорение вниз равно g: тело свободно падает.', 'P = m · (g − a) = 0. Это невесомость.'); return { P: 0, mg, n: 0, shagi: S }; }
  const P = M * (g - a); S.push('Ускорение направлено вниз: вес меньше силы тяжести.', `P = m · (g − a) = ${okr(M)} · (${okr(g)} − ${okr(a)}) ${Fr(P)}`); return { P, mg, n: P / mg, shagi: S };
}
/** g на высоте h над Землёй; масса по желанию. */
export function naVysote({ h, m }) {
  if (!h) throw new Error('Впишите высоту.'); const S = []; const km = (h[0] * HH[h[1]]) / 1000; if (h[1] === 'м') S.push(`h = ${okr(h[0])} м ${ravno(km, 'км')}`); const k = R_ZEMLI / (R_ZEMLI + km); const g = 9.8 * k * k;
  S.push(`g_{h} = g · (R : (R + h))^{2} = 9,8 · (6371 : ${okr1(R_ZEMLI + km)})^{2} ≈ ${okr3(g)} Н/кг`); const o = { g, k: k * k, F: null, shagi: S }; if (m) { const M = vSI(m, MM, 'кг', 'm', S); o.F = M * g; S.push(`F_{тяж} = m · g_{h} = ${okr(M)} · ${okr3(g)} ≈ ${okr3(o.F)} Н`); } S.push(`Это ${okr3(k * k * 100)} % силы тяжести у поверхности.`); return o;
}
const okr1 = (n) => String(Number(n.toFixed(1))).replace('.', ','); const okr3 = (n) => String(Number(n.toPrecision(3))).replace('.', ',').replace(/e\+?/, ' · 10^');
/** Сила тяжести на планетах: [имя, g, F]. */
export const naPlanetah = (M) => PLANETY.map(([n, g]) => [n, g, M * g]);

/* ---------- Чертёж: тело на опоре, на нити и в падении ---------- */
const lin = (x1, y1, x2, y2, lw = 0.4, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw }); const T = (t, x, y, size, c = '#222') => ({ t, x, y, size, c });
const krug = (x, y, r, f) => { const q = r * 0.5523; return { d: `M${x - r} ${y}C${x - r} ${y - q} ${x - q} ${y - r} ${x} ${y - r}C${x + q} ${y - r} ${x + r} ${y - q} ${x + r} ${y}C${x + r} ${y + q} ${x + q} ${y + r} ${x} ${y + r}C${x - q} ${y + r} ${x - r} ${y + q} ${x - r} ${y}Z`, m: [0, 0, 1], fill: f, stroke: '#222', lw: 0.4 }; }; const kor = (x, y, w, h, f) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill: f, stroke: '#222', lw: 0.4 });
export function risTela(x, y, { otv = true } = {}) {
  const s = (a) => (otv ? a : []); const [A, B, C] = [x + 29, x + 87, x + 145];
  return [kor(A - 24, y + 42, 48, 3, '#d9b98a'), kor(A - 21, y + 45, 3, 26, '#d9b98a'), kor(A + 18, y + 45, 3, 26, '#d9b98a'), kor(A - 13, y + 24, 26, 18, '#ffe08a'), krug(A - 4, y + 33, 0.7, '#222'), ...s([...strela(A - 4, y + 33, A - 4, y + 57, KR, 1.2), T('mg', A - 10, y + 57, 4.6, KR), ...strela(A + 6, y + 42, A + 6, y + 66, SI2, 1.2), T('P', A + 11, y + 65, 4.6, SI2), ...strela(A + 1, y + 42, A + 1, y + 18, ZE, 1.2), T('N', A + 6.5, y + 20, 4.6, ZE)]),
    lin(B - 18, y + 4, B + 18, y + 4, 0.6), ...[-16, -8, 0, 8, 16].map((d) => lin(B + d - 2, y + 4, B + d + 2, y)), lin(B, y + 4, B, y + 34), krug(B, y + 43, 9, '#cfe6f8'), krug(B, y + 43, 0.7, '#222'), ...s([...strela(B - 2, y + 43, B - 2, y + 67, KR, 1.2), T('mg', B - 8, y + 66, 4.6, KR), ...strela(B + 3, y + 34, B + 3, y + 58, SI2, 1.2), T('P', B + 13, y + 58, 4.6, SI2), ...strela(B, y + 34, B, y + 10, ZE, 1.2), T('T', B + 5, y + 15, 4.6, ZE)]),
    krug(C, y + 30, 9, '#f6c9c0'), krug(C, y + 30, 0.7, '#222'), ...[-6, 0, 6].map((d) => lin(C + d, y + 6, C + d, y + 16, 0.4, '#999')), lin(C - 24, y + 71, C + 24, y + 71, 0.6), ...s([...strela(C, y + 30, C, y + 54, KR, 1.2), T('mg', C - 7, y + 53, 4.6, KR), T('P = 0', C + 13, y + 53, 4.6, SI2)]),
    T('на опоре', A, y + 79, 4.4), T('на нити', B, y + 79, 4.4), T('свободно падает', C, y + 79, 4.4)];
}
export const svgTela = () => `<svg viewBox="0 -2 174 84" role="img" aria-label="Сила тяжести, вес и реакция опоры: тело на столе, на нити и в свободном падении" style="display:block;width:100%;max-width:600px;margin:8px auto">${risTela(0, 0).map((e) => (e.t ? `<text x="${e.x}" y="${e.y}" font-size="${e.size}" text-anchor="middle" fill="${e.c}">${e.t}</text>` : `<path d="${e.d}" fill="${e.fill ?? 'none'}"${e.stroke ? ` stroke="${e.stroke}" stroke-width="${e.lw}"` : ''}/>`)).join('')}</svg>`;

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Сила тяжести направлена вертикально вниз.', true, 'К центру Земли.'], ['Вес тела измеряют в килограммах.', false, 'Вес – это сила, её измеряют в ньютонах.'], ['Сила тяжести приложена к самому телу.', true, 'А вес приложен к опоре или подвесу.'], ['Вес приложен к самому телу.', false, 'Он приложен к опоре или подвесу.'],
  ['На Луне масса тела такая же, как на Земле.', true, 'Меняется сила тяжести, а не масса.'], ['На Луне сила тяжести примерно в 6 раз меньше.', true, 'g на Луне 1,6 Н/кг, на Земле 9,8 Н/кг.'], ['В свободном падении вес тела равен нулю.', true, 'Тело не давит на опору и не растягивает подвес.'], ['На космонавта на орбите сила тяжести не действует.', false, 'Действует: она и удерживает станцию на орбите.'],
  ['Лифт едет вверх с постоянной скоростью: вес больше силы тяжести.', false, 'Ускорения нет, значит, P = m · g.'], ['Когда лифт начинает подниматься, вес увеличивается.', true, 'P = m · (g + a).'], ['Чем больше масса тела, тем больше сила тяжести.', true, 'F = m · g.'], ['Без воздуха тяжёлое тело падает быстрее лёгкого.', false, 'Ускорение у всех тел одинаковое – g.'],
  ['На высокой горе сила тяжести чуть меньше, чем у моря.', true, 'Чем дальше от центра Земли, тем меньше g.'], ['На полюсе g немного больше, чем на экваторе.', true, 'Около 9,83 против 9,78 Н/кг.'], ['Вес и сила тяжести – одна и та же сила.', false, 'Они приложены к разным телам.'], ['Силу тяжести можно измерить динамометром.', true, 'Тело должно висеть неподвижно: тогда вес равен силе тяжести.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'найти силу тяжести'], ['2', 'найти массу'], ['3', 'вес в лифте'], ['4', 'на других планетах'], ['5', 'верно – неверно']];
const otv = (n, e) => ({ verno: (t) => { const s = String(t).replace(/^[^=]*=/, '').replace(/\s*(Н\/кг|кН|Н|кг|г|м\/с²)\s*$/i, ''); const q = chislo(s); return q !== null && !Number.isNaN(q) && Math.abs(q - n) <= Math.max(Math.abs(n) * 0.006, 1e-9); }, otvet: `${okr(n)} ${e}` });
export function zadachaTy(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 5); const m = vz([0.2, 0.5, 1.5, 2, 3, 4, 6, 12, 25, 40, 70]); const ch = (n) => Number(n.toPrecision(8));
  if (vid === 1) { if (rnd() < 0.5) { const g = vz([100, 200, 250, 400, 600, 800]); return { vopros: `Масса тела ${g} г. Найдите силу тяжести в ньютонах, g = 10 Н/кг.`, ...otv(ch(g / 100), 'Н'), razbor: [`m = ${g} г = ${okr(g / 1000)} кг`, `F_{тяж} = m · g = ${okr(g / 1000)} · 10 = ${okr(g / 100)} Н`] }; } return { vopros: `Масса тела ${okr(m)} кг. Найдите силу тяжести в ньютонах, g = 10 Н/кг.`, ...otv(ch(m * 10), 'Н'), razbor: [`F_{тяж} = m · g = ${okr(m)} · 10 = ${okr(m * 10)} Н`] }; }
  if (vid === 2) return { vopros: `На тело действует сила тяжести ${okr(m * 10)} Н. Найдите массу в килограммах, g = 10 Н/кг.`, ...otv(m, 'кг'), razbor: [`m = F_{тяж} : g = ${okr(m * 10)} : 10 = ${okr(m)} кг`] };
  if (vid === 3) { const M = vz([20, 40, 50, 60, 70, 80]); const a = vz([0.5, 1, 1.5, 2]); const t = ot(1, 3); if (t === 3) return { vopros: `Лифт едет вверх с постоянной скоростью. Масса пассажира ${M} кг. Найдите вес в ньютонах, g = 10 м/с².`, ...otv(M * 10, 'Н'), razbor: ['Скорость постоянная, ускорения нет.', `P = m · g = ${M} · 10 = ${okr(M * 10)} Н`] }; const v = t === 1; const P = ch(M * (v ? 10 + a : 10 - a)); return { vopros: `Ускорение лифта ${okr(a)} м/с² направлено ${v ? 'вверх' : 'вниз'}. Масса пассажира ${M} кг. Найдите вес в ньютонах, g = 10 м/с².`, ...otv(P, 'Н'), razbor: [`P = m · (g ${v ? '+' : '−'} a) = ${M} · (10 ${v ? '+' : '−'} ${okr(a)}) = ${okr(P)} Н`] }; }
  if (vid === 4) { const [n, g] = vz([['Луне', 1.6], ['Марсе', 3.7], ['Венере', 8.9], ['Нептуне', 11], ['Сатурне', 9]]); const M = vz([2, 5, 10, 20, 50]); return { vopros: `На ${n} g = ${okr(g)} Н/кг. Какая там сила тяжести действует на тело массой ${M} кг? Ответ в ньютонах.`, ...otv(ch(M * g), 'Н'), razbor: [`F_{тяж} = m · g = ${M} · ${okr(g)} = ${okr(M * g)} Н`] }; }
  const [t, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${t}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
