// «Сила трения»: горизонтальная поверхность, наклонная плоскость, работа силы трения, чертежи с силами, задачи.
import { chislo } from './parallelogramm.js';
export { chislo };

const okr = (n) => Math.round(n * 1e9) / 1e9; const RAD = Math.PI / 180;
/** До сотых; маленькие числа – до тысячных: 0,035. */
export const ch = (n) => { const m = Math.abs(n) < 0.1 ? 1000 : 100; return String(Math.round(okr(n) * m) / m).replace('.', ',').replace('-', '−'); };
const e = (n) => `${Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? '=' : '≈'} ${ch(n)}`;

/** Величины: [название, знак, единица]. */
export const VEL = { m: ['Масса тела', 'm', 'кг'], N: ['Сила реакции опоры', 'N', 'Н'], mu: ['Коэффициент трения', 'μ', ''], F: ['Сила трения скольжения', 'F_{тр}', 'Н'], T: ['Сила тяги', 'F_{тяги}', 'Н'], s: ['Путь', 's', 'м'], f: ['Сила трения сейчас', 'F_{тр}', 'Н'], a: ['Ускорение', 'a', 'м/с²'], A: ['Работа силы трения', 'A', 'Дж'], P: ['Сила тяжести', 'mg', 'Н'], l: ['Вдоль плоскости тянет', 'mg · sin α', 'Н'] };
export const VVOD = ['m', 'N', 'mu', 'F', 'T', 's']; export const VVODN = ['al', 'mu', 'm'];
const NE = 'Числа не сходятся: на горизонтальной поверхности N = mg, а Fтр = μN.';
const bolshe = (K, imena) => { for (const [k, n] of Object.entries(imena)) if (K[k] !== undefined && K[k] !== null && !(K[k] > 0)) throw new Error(`${n}: нужно число больше нуля.`); };

/** Горизонтальная поверхность. d – известное, g – 10 или 9,8, rovno – тело движется равномерно. */
export function reshitG(d, g = 10, rovno = false) {
  const K = {}; for (const k of VVOD) if (d[k] !== null && d[k] !== undefined) K[k] = d[k]; const dano = Object.keys(K); if (!dano.length) throw new Error('Впишите хотя бы два числа, например массу и коэффициент трения.');
  bolshe(K, Object.fromEntries(VVOD.map((k) => [k, VEL[k][0]]))); const shagi = []; const nashli = [];
  const PR = [
    ['N', 'm', () => [K.m * g, `N = mg = ${ch(K.m)} · ${ch(g)}`]], ...(rovno ? [['F', 'T', () => [K.T, 'Тело движется равномерно, поэтому F_{тр} = F_{тяги}']], ['T', 'F', () => [K.F, 'Тело движется равномерно, поэтому F_{тяги} = F_{тр}']]] : []),
    ['F', 'mu N', () => [K.mu * K.N, `F_{тр} = μN = ${ch(K.mu)} · ${ch(K.N)}`]], ['mu', 'F N', () => [K.F / K.N, `μ = F_{тр} : N = ${ch(K.F)} : ${ch(K.N)}`]], ['N', 'F mu', () => [K.F / K.mu, `N = F_{тр} : μ = ${ch(K.F)} : ${ch(K.mu)}`]], ['m', 'N', () => [K.N / g, `m = N : g = ${ch(K.N)} : ${ch(g)}`]]];
  for (let bylo = -1; bylo !== nashli.length;) { bylo = nashli.length; for (const [k, nado, f] of PR) if (K[k] === undefined && nado.split(' ').every((n) => K[n] !== undefined)) { const [z, t] = f(); K[k] = okr(z); nashli.push(k); shagi.push(`${t} ${e(z)}${VEL[k][2] ? ` ${VEL[k][2]}` : ''}`); } }
  const blizko = (x, y) => Math.abs(x - y) <= Math.max(0.011 * Math.max(Math.abs(x), Math.abs(y)), 1e-6);
  if (K.m !== undefined && K.N !== undefined && !blizko(K.N, K.m * g)) throw new Error(NE); if (K.mu !== undefined && K.N !== undefined && K.F !== undefined && !blizko(K.F, K.mu * K.N)) throw new Error(NE); if (rovno && K.T !== undefined && K.F !== undefined && !blizko(K.T, K.F)) throw new Error('При равномерном движении сила тяги равна силе трения. Проверьте числа.');
  let vyvod = ''; let stoit = false;
  if (K.F !== undefined && K.T !== undefined && !rovno) {
    if (K.T < K.F - 1e-9) { stoit = true; K.f = K.T; nashli.push('f'); shagi.push(`${ch(K.T)} Н < ${ch(K.F)} Н: тяга меньше силы трения скольжения, тело стоит`, `Сила трения покоя равна силе тяги: ${ch(K.T)} Н`); vyvod = `Тело стоит на месте. Сила трения покоя равна силе тяги, ${ch(K.T)} Н.`; }
    else if (K.T - K.F < 1e-9) vyvod = 'Сила тяги равна силе трения скольжения: если тело уже движется, оно движется равномерно.';
    else if (K.m !== undefined) { K.a = okr((K.T - K.F) / K.m); nashli.push('a'); shagi.push(`a = (F_{тяги} − F_{тр}) : m = (${ch(K.T)} − ${ch(K.F)}) : ${ch(K.m)} ${e(K.a)} м/с²`); vyvod = 'Сила тяги больше силы трения: тело разгоняется.'; }
  }
  if (K.s !== undefined && K.F !== undefined) { K.A = stoit ? 0 : okr(-K.F * K.s); nashli.push('A'); shagi.push(stoit ? 'Тело не движется, поэтому работа силы трения равна нулю' : `A = −F_{тр} · s = −${ch(K.F)} · ${ch(K.s)} ${e(K.A)} Дж`); }
  if (!nashli.length) throw new Error('Добавьте ещё одно число: массу, силу реакции опоры, силу трения или коэффициент.');
  return { K, shagi, nashli, vyvod, stoit, rovno };
}

/** Наклонная плоскость: al – угол в градусах, mu, m (можно без массы). */
export function reshitN(d, g = 10) {
  const { al, mu, m } = d; if (al === null || al === undefined || mu === null || mu === undefined) throw new Error('Для наклонной плоскости впишите угол и коэффициент трения.'); if (!(al > 0 && al < 90)) throw new Error('Угол наклона должен быть больше 0° и меньше 90°.'); bolshe({ mu, m: m ?? undefined }, { mu: 'Коэффициент трения', m: 'Масса тела' });
  const [si, co] = [okr(Math.sin(al * RAD)), okr(Math.cos(al * RAD))]; const tg = okr(si / co); const stoit = tg <= mu + 1e-9; const K = { al, mu, tg }; const nashli = []; const shagi = [`Сравниваем tg α с μ: tg ${ch(al)}° ${e(tg)}, это ${stoit ? 'не больше' : 'больше'}, чем ${ch(mu)}`];
  if (m) { K.m = m; K.P = okr(m * g); K.N = okr(K.P * co); K.F = okr(mu * K.N); K.l = okr(K.P * si); K.f = stoit ? K.l : K.F; nashli.push('P', 'N', 'F', 'l', 'f'); shagi.push(`mg = ${ch(m)} · ${ch(g)} ${e(K.P)} Н`, `N = mg · cos α = ${ch(K.P)} · ${ch(co)} ${e(K.N)} Н`, `Сила трения скольжения: μN = ${ch(mu)} · ${ch(K.N)} ${e(K.F)} Н`, `Вдоль плоскости вниз: mg · sin α = ${ch(K.P)} · ${ch(si)} ${e(K.l)} Н`, stoit ? `Тело стоит, поэтому сила трения покоя равна ${ch(K.l)} Н` : `Тело скользит, сила трения равна ${ch(K.F)} Н`); }
  if (!stoit) { K.a = okr(g * (si - mu * co)); nashli.push('a'); shagi.push(`a = g · (sin α − μ · cos α) = ${ch(g)} · (${ch(si)} − ${ch(mu)} · ${ch(co)}) ${e(K.a)} м/с²`); }
  return { K, shagi, nashli, stoit, vyvod: stoit ? 'Тело стоит на наклонной плоскости: трение его удерживает.' : 'Тело соскальзывает вниз с ускорением.' };
}

/* ---------- Чертежи: поле 100 × 56 ---------- */
const CV = { N: '#1565c0', P: '#2e7d32', F: '#b30062', T: '#b45309', v: '#555555' };
/** Стрелка силы: из точки (x1, y1) в (x2, y2), подпись [буква, индекс] у конца со сдвигом (dx, dy). */
function strelka(S, x1, y1, x2, y2, c, t, dx = 2, dy = 0, lw = 0.7) {
  const l = Math.hypot(x2 - x1, y2 - y1); const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l]; const [bx, by] = [x2 - ux * 3.2, y2 - uy * 3.2]; const p = ([x, y]) => S.p(x, y).join(' ');
  S.o.push({ d: `M${p([x1, y1])}L${p([bx, by])}`, m: [0, 0, 1], stroke: c, lw: lw * S.k }, { d: `M${p([x2, y2])}L${p([bx - uy * 1.35, by + ux * 1.35])}L${p([bx + uy * 1.35, by - ux * 1.35])}Z`, m: [0, 0, 1], fill: c });
  if (t) { const [X, Y] = S.p(x2 + dx, y2 + dy); const z = S.size; S.o.push({ t: t[0], x: X, y: Y, size: z, c, sleva: true, zhirno: true }); if (t[1]) S.o.push({ t: t[1], x: X + t[0].length * z * 0.62, y: Y + z * 0.22, size: z * 0.66, c, sleva: true, zhirno: true }); }
}
const novyy = ({ x = 0, y = 0, k = 1, size = 5, cvet = true }) => ({ o: [], k, size, p: (a, b) => [Math.round((x + a * k) * 100) / 100, Math.round((y + b * k) * 100) / 100], c: (n) => (cvet ? CV[n] : '#222222') });
const mnogo = (S, T, o) => S.o.push({ d: `M${T.map((q) => S.p(...q).join(' ')).join('L')}${o.fill ? 'Z' : ''}`, m: [0, 0, 1], ...o, ...(o.lw ? { lw: o.lw * S.k } : {}) });
/** Брусок на столе. sily: какие стрелки рисовать; pod – свои подписи { T: ['20 Н'] }; stoit – без скорости. */
export function risG({ sily = 'NPFT', stoit = false, pod = {}, vid = 'brusok' } = {}, m = {}) {
  const S = novyy(m); const t = (n, d) => (pod[n] === undefined ? d : pod[n]); mnogo(S, [[4, 40], [96, 40]], { stroke: '#222222', lw: 0.7 }); for (let x = 6; x < 96; x += 5) mnogo(S, [[x, 40], [x - 3, 43]], { stroke: '#888888', lw: 0.35 });
  if (vid === 'koleso') { const [cx, cy, r] = [47, 29, 11]; const q = (a, b) => S.p(a, b).join(' '); S.o.push({ d: `M${q(cx - r, cy)}A${r * S.k} ${r * S.k} 0 1 0 ${q(cx + r, cy)}A${r * S.k} ${r * S.k} 0 1 0 ${q(cx - r, cy)}Z`, m: [0, 0, 1], fill: '#fff3c9', stroke: '#222222', lw: 0.7 * S.k }); } else mnogo(S, [[33, 22], [61, 22], [61, 40], [33, 40]], { fill: '#fff3c9', stroke: '#222222', lw: 0.7 });
  if (sily.includes('N')) strelka(S, 47, 31, 47, 7, S.c('N'), t('N', ['N']), 2, 3.4); if (sily.includes('P')) strelka(S, 47, 31, 47, 54, S.c('P'), t('P', ['mg']), 2.4, 0.4);
  if (sily.includes('F')) strelka(S, 33, 38.4, 11, 38.4, S.c('F'), t('F', ['F', 'тр']), -1, -2.6); if (sily.includes('T')) strelka(S, 61, 31, 86, 31, S.c('T'), t('T', ['F', 'тяги']), -9, -2.8);
  if (!stoit && sily.includes('v')) strelka(S, 66, 14, 82, 14, S.c('v'), t('v', ['v']), 1.6, 1.6, 0.45); return S.o;
}
/** Тело на наклонной плоскости с углом al (рисуется 15–45°). */
export function risN({ al = 30, sily = 'NPF', pod = {} } = {}, m = {}) {
  const S = novyy(m); const u = Math.max(15, Math.min(45, al)) * RAD; const [si, co] = [Math.sin(u), Math.cos(u)]; const h = Math.min(48, 84 * Math.tan(u)); const L = h / Math.tan(u); const x0 = 8; const yn = 54; const T = [[x0, yn], [x0 + L, yn], [x0 + L, yn - h]]; mnogo(S, T, { fill: '#eef5fd', stroke: '#222222', lw: 0.7 });
  const s = (L / co) * 0.56; const c0 = [x0 + s * co, yn - s * si]; const P = (a, b) => [c0[0] + a * co - b * si, c0[1] - a * si - b * co]; mnogo(S, [P(-8, 0), P(8, 0), P(8, 10), P(-8, 10)], { fill: '#fff3c9', stroke: '#222222', lw: 0.7 }); const o = P(0, 5); const t = (n, d) => (pod[n] === undefined ? d : pod[n]); const z = S.size / S.k; const sh = (q) => String(q).length * 0.56 * z;
  if (sily.includes('N')) { const q = P(0, 25); const n = t('N', ['N']); strelka(S, ...o, ...q, S.c('N'), n, -sh(n[0]) - 1.2, 2.4); } if (sily.includes('P')) strelka(S, ...o, o[0], o[1] + Math.min(21, yn - o[1] - 3), S.c('P'), t('P', ['mg']), 2, 0); if (sily.includes('F')) { const q = P(27, 1.2); strelka(S, ...P(8, 1.2), ...q, S.c('F'), t('F', ['F', 'тр']), pod.F ? -sh(pod.F[0]) - 2 : -9, -2.4); }
  const ug = t('al', 'α'); const [X, Y] = S.p(x0 + (0.72 * z + 1.6) / Math.tan(u) + sh(ug) / 2, yn - 1.4); S.o.push({ t: ug, x: X, y: Y, size: S.size, c: '#222222' }); return S.o;
}

/* ---------- Таблица коэффициентов ---------- */
export const KOEF = [['сталь (коньки) по льду', '0,02–0,03'], ['лёд по льду', '0,03'], ['фторопласт по фторопласту', '0,05'], ['сталь по стали', '0,15–0,2'], ['чугун по чугуну', '0,16'], ['шины по гладкому льду', '0,15–0,2'], ['бронза по бронзе', '0,2'], ['уголь по меди', '0,25'], ['дерево по дереву', '0,2–0,5'], ['шины по мокрому асфальту', '0,35–0,45'], ['шины по сухому асфальту', '0,5–0,8']];

export const UTVERZHDENIYA = [
  ['Сила трения скольжения направлена против движения тела.', 1, 'Она мешает скольжению.'], ['Сила трения скольжения зависит от площади соприкосновения.', 0, 'Брусок на широкой и на узкой грани тянут с одной силой.'], ['Чем сильнее тело прижато к опоре, тем больше трение скольжения.', 1, 'Fтр = μN.'], ['Коэффициент трения измеряют в ньютонах.', 0, 'У него нет единицы измерения.'], ['Если тянуть шкаф с силой 100 Н, а он стоит, сила трения равна 100 Н.', 1, 'Трение покоя равно приложенной силе.'],
  ['Трение качения обычно меньше трения скольжения.', 1, 'Поэтому тяжёлое возят на колёсах.'], ['Смазка увеличивает трение.', 0, 'Она разделяет поверхности, и трение уменьшается.'], ['Без трения человек не смог бы идти.', 1, 'Ноги скользили бы, как на льду.'], ['Сила трения бывает только вредной.', 0, 'Она помогает тормозить, ходить и держать предметы.'], ['При равномерном движении по столу сила тяги равна силе трения.', 1, 'Силы уравновешены.'],
  ['Работа силы трения скольжения отрицательна, если опора неподвижна.', 1, 'Сила направлена против движения.'], ['На горизонтальной поверхности N = mg.', 1, 'Если других вертикальных сил нет.'], ['На наклонной плоскости N тоже всегда равна mg.', 0, 'Там N = mg · cos α.'], ['Если массу бруска увеличить вдвое, трение скольжения вырастет вдвое.', 1, 'Fтр = μmg.'], ['Коэффициент трения зависит от массы тела.', 0, 'Он зависит от материалов и обработки поверхностей.'],
  ['Песком посыпают лёд, чтобы увеличить трение.', 1, 'Подошвы меньше скользят.'], ['Подшипник заменяет трение скольжения трением качения.', 1, 'Шарики катятся между кольцами.'], ['Сила трения покоя всегда равна μN.', 0, 'Это её наибольшее значение, она бывает и меньше.'], ['Коэффициент трения скольжения находят как Fтр : N.', 1, 'Это следует из формулы.'], ['Сила трения приложена к опоре, а не к телу.', 0, 'На тело и на опору действуют две равные силы трения, каждая на своё тело.'],
];

export const ZADANIYA = [['0', 'все подряд'], ['1', 'найти силу трения'], ['2', 'найти коэффициент'], ['3', 'найти массу или N'], ['4', 'равномерное движение'], ['5', 'стоит или скользит'], ['6', 'работа силы трения'], ['7', 'ускорение'], ['8', 'верно или неверно']];
/** Задача для тренажёра. g = 10 Н/кг. */
export function zadachaT(vid = 0, rnd = Math.random) {
  const sl = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (m) => m[Math.floor(rnd() * m.length)]; const v = Number(vid) || sl(1, 8);
  const otv = (z, ed) => ({ verno: (t) => { const s = String(t).trim().replace(/[−–]/g, '-'); const n = chislo(s.replace(/^-/, '').replace(/[a-zа-яё/²·%\s]+$/i, '')); return n !== null && !Number.isNaN(n) && Math.abs((s.startsWith('-') ? -n : n) - z) < 0.0051; }, otvet: `${ch(z)}${ed ? ` ${ed}` : ''}` });
  const mu = vz([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]); const m = vz([2, 4, 6, 8, 10, 12, 20, 40]); const N = m * 10; const F = okr(mu * N); const TELO = vz(['Ящик', 'Брусок', 'Груз', 'Сундук', 'Мешок']);
  if (v === 1) return { vopros: `${TELO} массой ${m} кг скользит по полу. Коэффициент трения ${ch(mu)}, g = 10 Н/кг. Найдите силу трения.`, ...otv(F, 'Н'), razbor: [`N = mg = ${m} · 10 = ${N} Н`, `F_{тр} = μN = ${ch(mu)} · ${N} = ${ch(F)} Н`], ris: { P: ['mg'], F: ['?'] } };
  if (v === 2) return { vopros: `${TELO} массой ${m} кг скользит по полу, сила трения ${ch(F)} Н. Найдите коэффициент трения, g = 10 Н/кг.`, ...otv(mu, ''), razbor: [`N = mg = ${m} · 10 = ${N} Н`, `μ = F_{тр} : N = ${ch(F)} : ${N} = ${ch(mu)}`], ris: { F: [`${ch(F)} Н`] } };
  if (v === 3) return rnd() < 0.5 ? { vopros: `Сила трения скольжения ${ch(F)} Н, коэффициент трения ${ch(mu)}, поверхность горизонтальная. Найдите массу тела, g = 10 Н/кг.`, ...otv(m, 'кг'), razbor: [`N = F_{тр} : μ = ${ch(F)} : ${ch(mu)} = ${N} Н`, `m = N : g = ${N} : 10 = ${m} кг`], ris: { F: [`${ch(F)} Н`] } } : { vopros: `Сила трения скольжения ${ch(F)} Н, коэффициент трения ${ch(mu)}. С какой силой тело прижато к опоре?`, ...otv(N, 'Н'), razbor: [`N = F_{тр} : μ = ${ch(F)} : ${ch(mu)} = ${N} Н`], ris: { F: [`${ch(F)} Н`], N: ['N = ?'] } };
  if (v === 4) return rnd() < 0.5 ? { vopros: `${TELO} массой ${m} кг тянут по полу равномерно, динамометр показывает ${ch(F)} Н. Найдите коэффициент трения, g = 10 Н/кг.`, ...otv(mu, ''), razbor: ['Движение равномерное: F_{тр} = F_{тяги}', `μ = ${ch(F)} : ${N} = ${ch(mu)}`], ris: { T: [`${ch(F)} Н`] } } : { vopros: `С какой силой надо тянуть по полу тело массой ${m} кг, чтобы оно двигалось равномерно? Коэффициент трения ${ch(mu)}, g = 10 Н/кг.`, ...otv(F, 'Н'), razbor: [`F_{тр} = μmg = ${ch(mu)} · ${m} · 10 = ${ch(F)} Н`, `Движение равномерное, поэтому тянуть надо с силой ${ch(F)} Н`], ris: { T: ['?'] } };
  if (v === 5) { const T = okr(F * vz([0.25, 0.5, 0.75, 1.5, 2])); const st = T < F; return { vopros: `Тело массой ${m} кг стоит на полу. Его тянут с силой ${ch(T)} Н, коэффициент трения ${ch(mu)}, g = 10 Н/кг. Чему равна сила трения?`, ...otv(st ? T : F, 'Н'), razbor: [`Сила трения скольжения: μmg = ${ch(F)} Н`, st ? `${ch(T)} Н меньше, тело стоит: сила трения покоя равна силе тяги, ${ch(T)} Н` : `${ch(T)} Н больше, тело скользит: сила трения ${ch(F)} Н`], ris: { T: [`${ch(T)} Н`], F: ['?'] } }; }
  if (v === 6) { const s = sl(2, 20); const A = okr(-F * s); return { vopros: `Тело переместили по полу на ${s} м, сила трения ${ch(F)} Н. Найдите работу силы трения в джоулях.`, ...otv(A, 'Дж'), razbor: ['Сила трения направлена против движения, работа отрицательная', `A = −F_{тр} · s = −${ch(F)} · ${s} = ${ch(A)} Дж`], ris: { F: [`${ch(F)} Н`] } }; }
  if (v === 7) { const a = vz([0.5, 1, 1.5, 2, 2.5, 3]); const T = okr(F + m * a); return { vopros: `Тело массой ${m} кг тянут по полу с силой ${ch(T)} Н. Сила трения ${ch(F)} Н. Найдите ускорение.`, ...otv(a, 'м/с²'), razbor: [`Равнодействующая: ${ch(T)} − ${ch(F)} = ${ch(T - F)} Н`, `a = ${ch(T - F)} : ${m} = ${ch(a)} м/с²`], ris: { T: [`${ch(T)} Н`], F: [`${ch(F)} Н`] } }; }
  const [t, d, p] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение? ${t}`, verno: (q) => (d ? /^\s*(да|верно|\+|1)\s*$/i : /^\s*(нет|неверно|не верно|[-−–]|0)\s*$/i).test(q), otvet: d ? 'да' : 'нет', razbor: [p] };
}
