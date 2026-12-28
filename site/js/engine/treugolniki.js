// Равенство треугольников: что дано → какой признак, чертёж с отметками, задачи на готовых чертежах.
const TUSH = '#222222'; const SH = '#b30062'; const DU = '#1565c0'; const r = (n) => Math.round(n * 100) / 100;
export const STORONY = ['AB', 'BC', 'AC']; export const UGLY = ['A', 'B', 'C'];
const MEZHDU = { A: ['AB', 'AC'], B: ['AB', 'BC'], C: ['BC', 'AC'] }; const PRI = { AB: ['A', 'B'], BC: ['B', 'C'], AC: ['A', 'C'] };
export const NAZV = { 1: ['первый', 'первому', 'по двум сторонам и углу между ними'], 2: ['второй', 'второму', 'по стороне и двум прилежащим к ней углам'], 3: ['третий', 'третьему', 'по трём сторонам'] };
const s1 = (k) => `${k} = ${k[0]}₁${k[1]}₁`; const u1 = (k) => `∠${k} = ∠${k}₁`; export const ravenstvo = (k) => (k.length === 2 ? s1(k) : u1(k));
/** dano – список равных элементов: ['AB', 'AC', 'A'] → { nomer: 0–3, itog, pochemu }. */
export function priznak(dano) {
  const est = new Set(dano); const st = STORONY.filter((k) => est.has(k)); const ug = UGLY.filter((k) => est.has(k)); const da = (nomer, chem, dop = '') => ({ nomer, chem, itog: `Треугольники равны ${NAZV[nomer][2]}. Это ${NAZV[nomer][0]} признак.`, pochemu: `${chem.map(ravenstvo).join(', ')}.${dop}` });
  if (st.length === 3) return da(3, st);
  for (const u of ug) if (MEZHDU[u].every((k) => est.has(k))) return da(1, [...MEZHDU[u], u]);
  for (const s of st) if (PRI[s].every((k) => est.has(k))) return da(2, [s, ...PRI[s]]);
  if (st.length && ug.length === 2) { const t = UGLY.find((k) => !est.has(k)); return da(2, [st[0], ...ug], ` Сумма углов треугольника 180°, поэтому и третьи углы равны: ${u1(t)}. Теперь известны оба угла при стороне ${st[0]}.`); }
  const net = (itog, pochemu) => ({ nomer: 0, chem: [], itog, pochemu });
  if (ug.length === 3) return net('Равенство не доказано: известны только углы.', 'Углы одинаковые, а размер может быть разным. Такие треугольники называют подобными. Нужна хотя бы одна сторона.');
  if (st.length === 2 && ug.length === 1) return net('Равенство не доказано: угол не между этими сторонами.', `Стороны ${st.join(' и ')} образуют угол ${UGLY.find((u) => MEZHDU[u].every((k) => est.has(k)))}, а известен угол ${ug[0]}. По таким данным иногда можно построить два разных треугольника.`);
  return net('Пока данных мало.', 'Для равенства нужны три элемента, и хотя бы один из них – сторона.');
}

// ---------- чертёж: точки в миллиметрах, части листа { d, m, stroke, lw } и { t, x, y, size }
const minus = (a, b) => [a[0] - b[0], a[1] - b[1]]; const dl = (v) => Math.hypot(v[0], v[1]) || 1; const ed = (v) => [v[0] / dl(v), v[1] / dl(v)];
/** f: { t: { A: [x, y] }, otr: [['A','B'], …], sh: [['A','B',1], …], du: [['B','A','C',1], …], pr: [['A','B','C'], …], bukvy: { O: [dx, dy] }, fon: [['A','B','C','#fff']] } */
export function chertezh(f, { x = 0, y = 0, k = 1, size = 5, lw = 0.55, cvet = true } = {}) {
  const T = Object.fromEntries(Object.entries(f.t).map(([n, p]) => [n, [x + p[0] * k, y + p[1] * k]])); const out = []; const put = (d, o) => out.push({ d, m: [0, 0, 1], ...o });
  for (const [a, b, c, cv] of f.fon ?? []) if (cvet) put(`M${[a, b, c].map((n) => T[n].map(r).join(' ')).join('L')}Z`, { fill: cv });
  for (const [a, b] of f.otr) put(`M${T[a].map(r).join(' ')}L${T[b].map(r).join(' ')}`, { stroke: TUSH, lw });
  for (const [a, b, n] of f.sh ?? []) { const v = ed(minus(T[b], T[a])); const p = [-v[1], v[0]]; const m = [(T[a][0] + T[b][0]) / 2, (T[a][1] + T[b][1]) / 2]; for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * 1.7; const c = [m[0] + v[0] * q, m[1] + v[1] * q]; put(`M${r(c[0] - p[0] * 2.1)} ${r(c[1] - p[1] * 2.1)}L${r(c[0] + p[0] * 2.1)} ${r(c[1] + p[1] * 2.1)}`, { stroke: cvet ? SH : TUSH, lw: 0.6 }); } }
  for (const [a, o, b, n] of f.du ?? []) { const u = ed(minus(T[a], T[o])); const v = ed(minus(T[b], T[o])); const sw = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0; for (let i = 0; i < n; i++) { const R = 5.2 + i * 1.5; put(`M${r(T[o][0] + u[0] * R)} ${r(T[o][1] + u[1] * R)}A${R} ${R} 0 0 ${sw} ${r(T[o][0] + v[0] * R)} ${r(T[o][1] + v[1] * R)}`, { stroke: cvet ? DU : TUSH, lw: 0.5 }); } }
  for (const [a, o, b] of f.pr ?? []) { const u = ed(minus(T[a], T[o])); const v = ed(minus(T[b], T[o])); const R = 3.4; const q = (i, j) => `${r(T[o][0] + u[0] * i + v[0] * j)} ${r(T[o][1] + u[1] * i + v[1] * j)}`; put(`M${q(R, 0)}L${q(R, R)}L${q(0, R)}`, { stroke: cvet ? DU : TUSH, lw: 0.5 }); }
  for (const [n, p] of Object.entries(T)) {
    if (f.bezBukv?.includes(n)) continue; const sos = f.otr.filter((o) => o.includes(n)).map((o) => ed(minus(T[o[0] === n ? o[1] : o[0]], p))); const s = sos.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]); const v = f.bukvy?.[n] ?? (dl(s) > 0.2 ? ed([-s[0], -s[1]]) : [0, 1]);
    const X = p[0] + v[0] * size * 0.85; const Y = p[1] + v[1] * size * 0.85 + size * 0.36; out.push({ t: n[0], x: X - (n[1] ? size * 0.16 : 0), y: Y, size }); if (n[1]) out.push({ t: n[1], x: X + size * 0.33, y: Y + size * 0.16, size: size * 0.62 });
  }
  return out;
}
/** Два треугольника с отметками равных элементов: vid – «ryadom», «zerkalo» или «poverot»; fig – форма. */
export const FORMY = [[[0, 30], [12, 0], [38, 30]], [[0, 30], [26, 2], [36, 30]], [[2, 30], [0, 3], [36, 30]], [[0, 24], [20, 0], [40, 24]]];
export function para(dano, { vid = 'ryadom', fig = 0, shag = 52, malyy = priznak(dano).nomer === 0 && UGLY.every((u) => dano.includes(u)), svoy = null } = {}) {
  const P = svoy ?? FORMY[fig]; const xs = P.map((p) => p[0]); const ys = P.map((p) => p[1]); const cx = Math.min(...xs) + Math.max(...xs); const cy = Math.min(...ys) + Math.max(...ys);
  const q = P.map(([a, b]) => (vid === 'zerkalo' ? [cx - a, b] : vid === 'poverot' ? [cx - a, cy - b] : [a, b])).map(([a, b]) => (malyy ? [a * 0.62 + 4, Math.max(...ys) - (Math.max(...ys) - b) * 0.62] : [a, b]));
  const t = {}; UGLY.forEach((n, i) => { t[n] = P[i]; t[`${n}1`] = [q[i][0] + shag, q[i][1]]; }); const otr = [...STORONY.map((s) => [s[0], s[1]]), ...STORONY.map((s) => [`${s[0]}1`, `${s[1]}1`])];
  const sh = []; const du = []; let n = 0; for (const s of STORONY) if (dano.includes(s)) { n++; sh.push([s[0], s[1], n], [`${s[0]}1`, `${s[1]}1`, n]); } n = 0;
  for (const u of UGLY) if (dano.includes(u)) { n++; const [a, b] = UGLY.filter((k) => k !== u); du.push([a, u, b, n], [`${a}1`, `${u}1`, `${b}1`, n]); }
  return { t, otr, sh, du, fon: [['A', 'B', 'C', '#fff3c9'], ['A1', 'B1', 'C1', '#e2eefc']] };
}

// ---------- задачи на готовых чертежах
const ZM = { A: [0, 20], B: [26, 0], C: [58, 20], D: [26, 40] }; const KR = { A: [0, 0], B: [8, 34], C: [54, 34], D: [46, 0], O: [27, 17] }; const PA = { A: [0, 32], B: [12, 0], C: [58, 0], D: [46, 32] }; const RB = { A: [0, 36], B: [25, 0], C: [50, 36], D: [25, 36] };
const zmey = (o) => ({ t: ZM, otr: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']], fon: [['A', 'B', 'C', '#fff3c9'], ['A', 'D', 'C', '#e2eefc']], bukvy: { A: [-1, 0], C: [1, 0] }, ...o }); const krest = (o) => ({ t: KR, otr: [['A', 'C'], ['B', 'D'], ['A', 'B'], ['C', 'D']], fon: [['A', 'O', 'B', '#fff3c9'], ['C', 'O', 'D', '#e2eefc']], bukvy: { O: [0, -1.15] }, ...o });
const parall = (o) => ({ t: PA, otr: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']], fon: [['A', 'B', 'C', '#fff3c9'], ['A', 'D', 'C', '#e2eefc']], ...o }); const ravn = (o) => ({ t: RB, otr: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['B', 'D']], fon: [['A', 'B', 'D', '#fff3c9'], ['C', 'B', 'D', '#e2eefc']], bukvy: { D: [0, 1] }, ...o });
export const CHERTEZHI = [
  { f: zmey({ sh: [['A', 'B', 1], ['A', 'D', 1], ['B', 'C', 2], ['C', 'D', 2]] }), a: 'ABC', b: 'ADC', dano: 'AB = AD, BC = DC', n: 3, sh: ['AB = AD, BC = DC – дано', 'AC – общая сторона'] },
  { f: krest({ sh: [['A', 'O', 1], ['O', 'C', 1], ['B', 'O', 2], ['O', 'D', 2]] }), a: 'AOB', b: 'COD', dano: 'AO = OC, BO = OD', n: 1, sh: ['AO = OC, BO = OD – дано', '∠AOB = ∠COD – вертикальные углы'] },
  { f: krest({ sh: [['A', 'O', 1], ['O', 'C', 1]], du: [['O', 'A', 'B', 1], ['O', 'C', 'D', 1]] }), a: 'AOB', b: 'COD', dano: 'AO = OC, ∠A = ∠C', n: 2, sh: ['AO = OC, ∠A = ∠C – дано', '∠AOB = ∠COD – вертикальные углы'] },
  { f: zmey({ sh: [['A', 'B', 1], ['A', 'D', 1]], du: [['B', 'A', 'C', 1], ['C', 'A', 'D', 1]] }), a: 'ABC', b: 'ADC', dano: 'AB = AD, ∠BAC = ∠DAC', n: 1, sh: ['AB = AD, ∠BAC = ∠DAC – дано', 'AC – общая сторона'] },
  { f: zmey({ du: [['B', 'A', 'C', 1], ['C', 'A', 'D', 1], ['B', 'C', 'A', 2], ['A', 'C', 'D', 2]] }), a: 'ABC', b: 'ADC', dano: '∠BAC = ∠DAC, ∠BCA = ∠DCA', n: 2, sh: ['∠BAC = ∠DAC, ∠BCA = ∠DCA – дано', 'AC – общая сторона'] },
  { f: parall({ sh: [['A', 'B', 1], ['C', 'D', 1], ['B', 'C', 2], ['A', 'D', 2]] }), a: 'ABC', b: 'CDA', dano: 'AB = CD, BC = AD', n: 3, sh: ['AB = CD, BC = AD – дано', 'AC – общая сторона'] },
  { f: ravn({ sh: [['A', 'B', 1], ['B', 'C', 1], ['A', 'D', 2], ['D', 'C', 2]] }), a: 'ABD', b: 'CBD', dano: 'AB = BC, AD = DC', n: 3, sh: ['AB = BC, AD = DC – дано', 'BD – общая сторона'] },
  { f: ravn({ sh: [['A', 'B', 1], ['B', 'C', 1]], du: [['A', 'B', 'D', 1], ['D', 'B', 'C', 1]] }), a: 'ABD', b: 'CBD', dano: 'AB = BC, ∠ABD = ∠CBD', n: 1, sh: ['AB = BC, ∠ABD = ∠CBD – дано', 'BD – общая сторона'] },
  { f: ravn({ pr: [['B', 'D', 'A'], ['B', 'D', 'C']], sh: [['A', 'D', 1], ['D', 'C', 1]] }), a: 'ABD', b: 'CBD', dano: 'BD ⊥ AC, AD = DC', n: 1, sh: ['AD = DC – дано', '∠ADB = ∠CDB = 90°', 'BD – общая сторона'] },
  { f: ravn({ pr: [['B', 'D', 'A'], ['B', 'D', 'C']], du: [['A', 'B', 'D', 1], ['D', 'B', 'C', 1]] }), a: 'ABD', b: 'CBD', dano: 'BD ⊥ AC, ∠ABD = ∠CBD', n: 2, sh: ['∠ABD = ∠CBD – дано', '∠ADB = ∠CDB = 90°', 'BD – общая сторона'] },
  { f: parall({ sh: [['B', 'C', 1], ['A', 'D', 1]], du: [['B', 'C', 'A', 1], ['D', 'A', 'C', 1]] }), a: 'ABC', b: 'CDA', dano: 'BC = AD, ∠BCA = ∠DAC', n: 1, sh: ['BC = AD, ∠BCA = ∠DAC – дано', 'AC – общая сторона'] },
  { f: parall({ du: [['B', 'A', 'C', 1], ['D', 'C', 'A', 1], ['B', 'C', 'A', 2], ['D', 'A', 'C', 2]] }), a: 'ABC', b: 'CDA', dano: '∠BAC = ∠DCA, ∠BCA = ∠DAC', n: 2, sh: ['∠BAC = ∠DCA, ∠BCA = ∠DAC – дано', 'AC – общая сторона'] },
];
/** Прямоугольные треугольники: [название, отметки, объяснение]. */
const PRYAM = { A: [0, 0], B: [0, 30], C: [38, 30] };
const pryam = (sh, du = []) => { const t = {}; for (const [n, p] of Object.entries(PRYAM)) { t[n] = p; t[`${n}1`] = [p[0] + 54, p[1]]; } const o = ['AB', 'BC', 'AC']; return { t, otr: [...o.map((s) => [s[0], s[1]]), ...o.map((s) => [`${s[0]}1`, `${s[1]}1`])], pr: [['A', 'B', 'C'], ['A1', 'B1', 'C1']], sh: sh.flatMap((s, i) => [[s[0], s[1], i + 1], [`${s[0]}1`, `${s[1]}1`, i + 1]]), du: du.flatMap((u) => { const [a, b] = UGLY.filter((k) => k !== u); return [[a, u, b, 1], [`${a}1`, `${u}1`, `${b}1`, 1]]; }), fon: [['A', 'B', 'C', '#fff3c9'], ['A1', 'B1', 'C1', '#e2eefc']] }; };
export const PRYAMOUGOLNYE = [
  ['По двум катетам', pryam(['AB', 'BC']), 'Прямой угол лежит между катетами, поэтому это первый признак.'],
  ['По катету и прилежащему острому углу', pryam(['BC'], ['C']), 'Второй угол при катете прямой, поэтому это второй признак.'],
  ['По катету и противолежащему острому углу', pryam(['AB'], ['C']), 'Острые углы в сумме дают 90°, значит, равны и вторые острые углы. Дальше второй признак.'],
  ['По гипотенузе и острому углу', pryam(['AC'], ['A']), 'Вторые острые углы тоже равны, и работает второй признак.'],
  ['По гипотенузе и катету', pryam(['AC', 'AB']), 'Вторые катеты равны по теореме Пифагора, и работает третий признак.'],
];
/** Ответ ученика: номер признака цифрой, римской цифрой или словом. */
export const nomerOtveta = (t) => { const s = String(t ?? '').trim().toLowerCase().replace(/[іi1l|]/g, 'i'); if (/^(iii|3|трет)/.test(s)) return 3; if (/^(ii|2|втор)/.test(s)) return 2; if (/^(i|перв)/.test(s)) return 1; return /^(0|нет|-|–|не )/.test(s) ? 0 : -1; };
/** Задача: rezhim 1 – готовый чертёж, 2 – пара треугольников с тремя отметками. */
export function zadacha(rnd, rezhim = 1) {
  const vz = (a) => a[Math.floor(rnd() * a.length)];
  if (rezhim === 1) { const c = vz(CHERTEZHI); return { f: c.f, W: 72, H: 56, sdvig: [7, 8], vopros: `По какому признаку равны △${c.a} и △${c.b}?`, dano: c.dano, n: c.n, reshenie: [...c.sh, `△${c.a} = △${c.b} по ${NAZV[c.n][1]} признаку: ${NAZV[c.n][2]}`] }; }
  const v = [...STORONY, ...UGLY]; const dano = []; while (dano.length < 3) { const k = vz(v); if (!dano.includes(k)) dano.push(k); } const p = priznak(dano);
  return { f: para(dano, { vid: vz(['ryadom', 'zerkalo', 'poverot']), fig: vz([0, 1, 2, 3]) }), W: 108, H: 46, sdvig: [7, 7], vopros: 'По какому признаку равны △ABC и △A₁B₁C₁?', dano: v.filter((k) => dano.includes(k)).map(ravenstvo).join(', '), n: p.nomer, reshenie: [p.itog, p.pochemu] };
}
