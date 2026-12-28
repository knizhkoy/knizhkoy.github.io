// Средняя скорость: путь из участков, половины пути и времени, туда и обратно, неизвестная скорость участка, задания тренажёра.
import { chislo } from './parallelogramm.js';
import { okr } from './nyuton.js';

export { okr };
const zn = (n) => (Math.abs(Number(Number(n).toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const ravno = (n, e = '') => `${zn(n)} ${okr(n)}${e ? ` ${e}` : ''}`; const ch = (n) => Number(n.toPrecision(10));
/** Наборы единиц: скорость, путь, время и множитель перевода в м/с. */
export const NAB = { 'км/ч': { v: 'км/ч', s: 'км', t: 'ч', k: 1 / 3.6 }, 'м/с': { v: 'м/с', s: 'м', t: 'с', k: 1 }, 'м/мин': { v: 'м/мин', s: 'м', t: 'мин', k: 1 / 60 } };
export const vremya = (t, e) => { if (e !== 'ч') return ''; const m = Math.round(t * 60); return Math.abs(m / 60 - t) < 1e-9 && m % 60 ? ` = ${m >= 60 ? `${Math.floor(m / 60)} ч ` : ''}${m % 60} мин` : ''; };
const drugie = (v, nab) => { const m = v * NAB[nab].k; return nab === 'м/с' ? `${okr(v)} м/с ${ravno(v * 3.6, 'км/ч')}` : `${okr(v)} ${nab} ${ravno(m, 'м/с')}`; };
/** Участки: у каждого заданы две величины из трёх (s, v, t), остановка – скорость 0 и время. */
export function uchastki(A, nab = 'км/ч') {
  const e = NAB[nab]; const S = []; const L = A.filter((q) => q.s !== undefined || q.v !== undefined || q.t !== undefined); if (L.length < 1) throw new Error('Впишите хотя бы один участок: путь и время или скорость.');
  const U = L.map((q, i) => {
    const n = `Участок ${i + 1}`; let { s, v, t } = q; const k = [s, v, t].filter((x) => x !== undefined).length;
    if (v === 0 || s === 0) { if (!t) throw new Error(`${n}: для остановки впишите время.`); S.push(`${n}: остановка ${okr(t)} ${e.t}, путь 0`); return { s: 0, v: 0, t }; }
    if (k < 2) throw new Error(`${n}: впишите две величины из трёх. Для остановки – скорость 0 и время.`); if (t === 0) throw new Error(`${n}: время должно быть больше нуля.`);
    if (t === undefined) { t = s / v; S.push(`${n}: t = s : v = ${okr(s)} : ${okr(v)} ${ravno(t, e.t)}${vremya(t, e.t)}`); } else if (s === undefined) { s = v * t; S.push(`${n}: s = v · t = ${okr(v)} · ${okr(t)} ${ravno(s, e.s)}`); } else { const w = s / t; if (v !== undefined && Math.abs(w - v) > Math.abs(w) * 0.005) throw new Error(`${n}: числа не сходятся, ${okr(s)} : ${okr(t)} – это ${okr(w)} ${nab}. Оставьте две величины.`); v = w; }
    return { s, v, t };
  });
  const s = U.reduce((a, q) => a + q.s, 0); const t = U.reduce((a, q) => a + q.t, 0); if (!Number.isFinite(t) || !Number.isFinite(s)) throw new Error('Числа слишком большие.'); const v = s / t; const sm = (k) => U.map((q) => okr(q[k])).join(' + ');
  if (U.length > 1) S.push(`Весь путь: ${sm('s')} ${ravno(s, e.s)}`, `Всё время: ${sm('t')} ${ravno(t, e.t)}${vremya(t, e.t)}`); S.push(`v_{ср} = ${okr(s)} : ${okr(t)} ${ravno(v, nab)}`, drugie(v, nab)); const VV = U.filter((q) => q.v > 0); const ar = VV.reduce((a, q) => a + q.v, 0) / (VV.length || 1); return { U, s, t, v, nab, shagi: S, ar: VV.length > 1 && Math.abs(ar - v) > v * 1e-6 ? ar : null };
}
export const VIDY = [['put', 'две половины пути'], ['vremya', 'две половины времени'], ['tuda', 'туда и обратно']];
/** Половины пути (и туда-обратно): 2ab : (a + b); половины времени: среднее двух скоростей. */
export function poloviny({ vid, v1, v2, nab = 'км/ч' }) {
  if (vid === 'vremya') { const v = (v1 + v2) / 2; return { v, shagi: ['Времени на обе части ушло поровну: скорости можно просто усреднить.', `v_{ср} = (v_{1} + v_{2}) : 2 = (${okr(v1)} + ${okr(v2)}) : 2 ${ravno(v, nab)}`, drugie(v, nab)] }; }
  const v = (2 * v1 * v2) / (v1 + v2); return { v, shagi: [vid === 'tuda' ? 'Туда и обратно путь одинаковый: s и s.' : 'Половины пути равны: s и s.', 'Всё время t = s : v_{1} + s : v_{2}, весь путь 2 · s', `v_{ср} = 2 · v_{1} · v_{2} : (v_{1} + v_{2}) = 2 · ${okr(v1)} · ${okr(v2)} : (${okr(v1)} + ${okr(v2)}) ${ravno(v, nab)}`, drugie(v, nab)] };
}
/** Обратная задача: известны средняя скорость и первая, найти вторую. */
export function vtoraya({ vid, vs, v1, nab = 'км/ч' }) {
  if (vid === 'vremya') { const v = 2 * vs - v1; if (v < 0) throw new Error('Так не бывает: первая скорость больше удвоенной средней.'); return { v, shagi: [`v_{2} = 2 · v_{ср} − v_{1} = 2 · ${okr(vs)} − ${okr(v1)} ${ravno(v, nab)}`, `Проверка: (${okr(v1)} + ${okr(v)}) : 2 ${ravno((v1 + v) / 2, nab)}`] }; }
  const z = 2 * v1 - vs; if (z <= 0) throw new Error('Так не бывает: всё время уже ушло на первую половину. Средняя скорость должна быть меньше удвоенной первой.'); const v = (vs * v1) / z; return { v, shagi: ['Из v_{ср} = 2 · v_{1} · v_{2} : (v_{1} + v_{2}) выражаем v_{2} = v_{ср} · v_{1} : (2 · v_{1} − v_{ср})', `v_{2} = ${okr(vs)} · ${okr(v1)} : (2 · ${okr(v1)} − ${okr(vs)}) ${ravno(v, nab)}`] };
}
/** График: ширина столбика – время, высота – скорость, пунктир – средняя скорость. */
export function svgVt(r) {
  if (r.U.length < 2) return ''; const W = 200; const H = 74; const M = Math.max(...r.U.map((q) => q.v), r.v); if (!(M > 0)) return ''; const f = (n) => +n.toFixed(2); const X = (t) => 18 + (t / r.t) * (W - 26); const Y = (v) => H - 12 - (v / M) * (H - 30); let t = 0; const e = NAB[r.nab]; const C = ['#cfe3f7', '#ffe9b0', '#d7ecd0', '#f6d5dc', '#e3d9f2'];
  const b = r.U.map((q, i) => { const a = X(t); t += q.t; const c = X(t); const sh = c - a; return `${q.v ? `<rect x="${f(a)}" y="${f(Y(q.v))}" width="${f(sh)}" height="${f(H - 12 - Y(q.v))}" fill="${C[i % 5]}" stroke="#222" stroke-width="0.5"/>` : ''}${sh > 15 ? `<text x="${f((a + c) / 2)}" y="${f(q.v ? Y(q.v) - 2 : H - 14)}" font-size="6" text-anchor="middle" fill="#222">${q.v ? okr(q.v) : 'стоит'}</text><text x="${f((a + c) / 2)}" y="${H - 4}" font-size="5.6" text-anchor="middle" fill="#555">${okr(q.t)} ${e.t}</text>` : ''}`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="График скорости по участкам, пунктир – средняя скорость" style="display:block;width:100%;max-width:560px;margin:8px auto">${b}<path d="M18 4V${H - 12}H${W - 4}" fill="none" stroke="#222" stroke-width="0.8"/><path d="M18 ${f(Y(r.v))}H${W - 6}" stroke="#b30062" stroke-width="1" stroke-dasharray="4 2.4" fill="none"/><text x="16" y="${f(Y(r.v) + 2)}" font-size="6" text-anchor="end" fill="#b30062" font-weight="bold">${okr(Number(r.v.toPrecision(3)))}</text></svg>`;
}

/* ---------- Задания ---------- */
export const UTVERZHDENIYA = [
  ['Средняя скорость – это весь путь, делённый на всё время.', true, 'v_{ср} = s : t.'], ['Среднюю скорость всегда находят как среднее арифметическое скоростей.', false, 'Только если время на участках одинаковое.'], ['Время остановки входит во всё время.', true, 'Путь на остановке 0, а время идёт.'], ['Если стоянку не считать, средняя скорость получится меньше.', false, 'Больше: времени станет меньше.'],
  ['Средняя скорость не больше самой большой скорости в пути.', true, 'Она лежит между наименьшей и наибольшей.'], ['Туда ехали 60 км/ч, обратно 40 км/ч. Средняя скорость 50 км/ч.', false, '2 · 60 · 40 : 100 = 48 км/ч.'], ['Час ехали 60 км/ч и час 40 км/ч. Средняя скорость 50 км/ч.', true, 'Время одинаковое, скорости усредняем.'], ['При равномерном движении средняя скорость равна скорости тела.', true, 'Скорость всё время одна и та же.'],
  ['Проехали 90 км за 1,5 ч. Средняя скорость 60 км/ч.', true, '90 : 1,5 = 60.'], ['36 км/ч – это 10 м/с.', true, '36 : 3,6 = 10.'], ['Чтобы перевести м/с в км/ч, делят на 3,6.', false, 'Умножают на 3,6.'], ['Полпути ехали 30 км/ч, полпути 60 км/ч. Средняя скорость 40 км/ч.', true, '2 · 30 · 60 : 90 = 40.'],
  ['На медленной половине пути проводят больше времени, чем на быстрой.', true, 'Поэтому средняя ближе к меньшей скорости.'], ['Остановка не меняет среднюю скорость на всём пути.', false, 'Уменьшает: путь тот же, времени больше.'], ['30 минут – это 0,3 часа.', false, '30 : 60 = 0,5 часа.'], ['Стрелка спидометра показывает среднюю скорость поездки.', false, 'Она показывает скорость в данный момент.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'путь и время'], ['2', 'два участка'], ['3', 'с остановкой'], ['4', 'половины пути, туда и обратно'], ['5', 'найти скорость на участке'], ['6', 'верно – неверно']];
const otv = (n, e) => ({ verno: (t) => { const v = chislo(String(t).replace(/^[^=]*=/, '').replace(/\s*(км\/ч|м\/с|м\/мин|км|ч|м|с)\s*$/i, '')); return v !== null && !Number.isNaN(v) && Math.abs(v - n) <= Math.max(Math.abs(n) * 0.006, 1e-9); }, otvet: `${okr(n)} ${e}` });
export const PARY = [[60, 40], [30, 60], [12, 6], [20, 30], [90, 45], [60, 90], [15, 10], [80, 120], [70, 30], [12, 4], [40, 24], [75, 50]];
const UCH = [[60, 2, 80, 2], [70, 1, 100, 2], [90, 3, 50, 1], [50, 2, 80, 1], [40, 1, 70, 2], [80, 3, 60, 2], [55, 2, 100, 1], [95, 2, 65, 1], [40, 3, 80, 1], [66, 1, 90, 3], [45, 1, 60, 2], [100, 1, 64, 2]];
const STOY = [[12, 0.75, 0.25, 12], [30, 1.5, 0.5, 15], [24, 1.5, 0.5, 12], [45, 2.5, 0.5, 15], [100, 1.5, 0.5, 50], [210, 2.75, 0.25, 70], [180, 2.5, 0.5, 60], [8, 1.5, 0.5, 4]];
export function zadachaSr(vid = 0, rnd = Math.random) {
  const ot = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (A) => A[ot(0, A.length - 1)]; vid = Number(vid) || ot(1, 6);
  if (vid === 1) { const v = vz([40, 50, 60, 64, 70, 80, 90]); const t = vz([0.5, 1.5, 2, 2.5, 3, 4]); return { vopros: `Автобус проехал ${okr(v * t)} км за ${okr(t)} ч. Найдите среднюю скорость в км/ч.`, ...otv(v, 'км/ч'), razbor: uchastki([{ s: v * t, t }]).shagi }; }
  if (vid === 2) { const [a, t1, b, t2] = vz(UCH); const r = uchastki([{ v: a, t: t1 }, { v: b, t: t2 }]); return { vopros: `Машина ехала ${t1} ч со скоростью ${a} км/ч и ${t2} ч со скоростью ${b} км/ч. Найдите среднюю скорость в км/ч.`, ...otv(ch(r.v), 'км/ч'), razbor: r.shagi }; }
  if (vid === 3) { const [s, t1, st, v] = vz(STOY); return { vopros: `Путь ${s} км прошли за ${okr(t1)} ч движения и ещё ${okr(st * 60)} мин стояли. Найдите среднюю скорость на всём пути в км/ч.`, ...otv(v, 'км/ч'), razbor: uchastki([{ s, t: t1 }, { v: 0, t: st }]).shagi }; }
  if (vid === 4) { const [a, b] = vz(PARY); const k = vz(['put', 'tuda', 'vremya']); const r = poloviny({ vid: k, v1: a, v2: b }); return { vopros: `${{ put: `Первую половину пути ехали со скоростью ${a} км/ч, вторую – ${b} км/ч.`, tuda: `Туда ехали со скоростью ${a} км/ч, обратно по той же дороге – ${b} км/ч.`, vremya: `Половину времени ехали со скоростью ${a} км/ч, вторую половину времени – ${b} км/ч.` }[k]} Найдите среднюю скорость в км/ч.`, ...otv(ch(r.v), 'км/ч'), razbor: r.shagi }; }
  if (vid === 5) { const [a, b] = vz(PARY); const k = vz(['put', 'vremya']); const vs = ch(poloviny({ vid: k, v1: a, v2: b }).v); return { vopros: `Средняя скорость ${okr(vs)} км/ч. ${k === 'put' ? 'Первую половину пути' : 'Первую половину времени'} ехали со скоростью ${a} км/ч. С какой скоростью ехали вторую половину?`, ...otv(b, 'км/ч'), razbor: vtoraya({ vid: k, vs, v1: a }).shagi }; }
  const [q, da, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение: «${q}»`, verno: (s) => (da ? /^\s*(да|верно|\+)/i : /^\s*(нет|неверно|не верно|[-–−])/i).test(s), otvet: da ? 'да' : 'нет', razbor: [p] };
}
