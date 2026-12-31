// Движок страницы «Формулы площадей»: 10 фигур, перевод единиц, площадь комнаты, формула Пика, чертежи SVG.
import { chislom, delit, desyatichnaya, drob, esc, korenDrobi, korenSlovom, minus, okrugl, plus, ravno, sravnit, tochno, umn } from './schet.js';
import { chertyozh, DRUGIE, geron, otvet, priblizhenno, sinus, TRAPECIYA, TREUGOLNIK } from './ploshchad.js';

const D = (a, b = 1) => drob(BigInt(a), BigInt(b));
const DVA = D(2);
const POL = D(1, 2);
const kv = (x) => umn(x, x);
const PI_CHISLO = Math.PI;
const s2 = (x) => desyatichnaya(x) ?? tochno(x);
const polozhitelnye = (...x) => (x.some((q) => q[0] <= 0n) ? 'Все размеры должны быть больше нуля.' : '');
const ugolPlokh = (u) => (u[0] <= 0n || sravnit(u, D(180)) >= 0 ? 'Угол должен быть больше 0° и меньше 180°.' : '');
const sk = (x) => (/[/−]/.test(s2(x)) ? `(${s2(x)})` : s2(x));
const n1 = (v) => v.toFixed(1);

/** Единицы площади: множитель в квадратных метрах. */
export const EDINICY_PLOSHCHADI = [
  ['mm2', 'мм²', 'квадратный миллиметр', D(1, 1000000)],
  ['cm2', 'см²', 'квадратный сантиметр', D(1, 10000)],
  ['dm2', 'дм²', 'квадратный дециметр', D(1, 100)],
  ['m2', 'м²', 'квадратный метр', D(1, 1)],
  ['a', 'а', 'ар (сотка)', D(100, 1)],
  ['ga', 'га', 'гектар', D(10000, 1)],
  ['km2', 'км²', 'квадратный километр', D(1000000, 1)],
];
const ED_MAP = Object.fromEntries(EDINICY_PLOSHCHADI.map(([k, z, n, m]) => [k, { k, z, n, m }]));

/** Точный перевод единиц площади: znach – дробь. */
export function perevestiPloshchad(znach, iz, v) {
  if (!znach || znach[0] < 0n) return { oshibka: 'Площадь не может быть отрицательной. Введите число от нуля и больше.' };
  const A = ED_MAP[iz];
  const B = ED_MAP[v];
  if (!A || !B) return { oshibka: 'Выберите единицы измерения из списка.' };
  const vMetrah = umn(znach, A.m);
  const res = delit(vMetrah, B.m);
  const mnozh = delit(A.m, B.m);
  const itog = formatMalyy(res);
  const vse = EDINICY_PLOSHCHADI.map(([k, z, n, m]) => {
    const q = delit(vMetrah, m);
    return { k, z, n, znach: q, tekst: formatMalyy(q) };
  });
  const op = sravnit(mnozh, D(1)) >= 0 ? `· ${s2(mnozh)}` : `: ${s2(delit(D(1), mnozh))}`;
  const shagi = iz === v
    ? [`Единицы одинаковые: ${s2(znach)} ${A.z} = ${itog} ${B.z}`]
    : [`1 ${A.z} = ${formatMalyy(mnozh)} ${B.z}`, `${s2(znach)} ${A.z} = ${s2(znach)} ${op} = ${itog} ${B.z}`];
  return { znach, iz, v, res, itog, stroka: `${itog} ${B.z}`, shagi, vse };
}

function formatMalyy(x) {
  if (x[0] === 0n) return '0';
  const d = desyatichnaya(x);
  if (d && (d.split(',')[1]?.length ?? 0) <= 10) return d;
  return tochno(x);
}

/** Приближённый ответ для выражений с π, sin, tg. */
function pribl(val, formulaText, shagi, risunokSvg = '') {
  const znak = Math.abs(val - Math.round(val * 100) / 100) < 1e-9 ? '=' : '≈';
  const t = okrugl(val, val < 1 && val > 0 ? 4 : 2);
  return { chislo: val, slovom: t, tochnoe: znak === '=', okrugleno: znak === '≈', formula: formulaText, shagi, risunokSvg };
}

/** Простой круг/сектор/кольцо в SVG 320 × 220 без наложения подписей. */
export function risujKrug({ r = '', d = '', C = '', R = '', r2 = '', Dd = '', ugol = 0, dlinaDugi = '', vnutr = 0 } = {}) {
  const cx = 160; const cy = 112; const rad = 84;
  const pt = (deg, k = rad) => [cx + k * Math.cos((deg * Math.PI) / 180), cy - k * Math.sin((deg * Math.PI) / 180)];
  const txt = (s, x, y, c = '#121212', a = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${a}" font-size="16" font-weight="700" fill="${c}">${esc(s)}</text>`;
  const out = [];
  if (ugol && ugol < 360) {
    const p1 = pt(0); const p2 = pt(ugol);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="#fff" stroke="#121212" stroke-width="2" stroke-dasharray="4 4"/>`);
    out.push(`<path d="M${cx} ${cy}L${n1(p1[0])} ${n1(p1[1])}A${rad} ${rad} 0 ${ugol > 180 ? 1 : 0} 0 ${n1(p2[0])} ${n1(p2[1])}Z" fill="#ffe27a" stroke="#121212" stroke-width="2.5" stroke-linejoin="round"/>`);
    const uMid = ugol / 2;
    const pU = pt(uMid, 30);
    if (ugol >= 35) txt(`${Math.round(ugol)}°`, pU[0], pU[1] + 5, '#121212');
    else out.push(txt(`${Math.round(ugol)}°`, cx + 48, cy - 30, '#121212', 'start'));
    if (r) {
      const pr = pt(0, rad * 0.55);
      out.push(txt(r, pr[0], pr[1] + 22, '#b30062'));
    }
    if (dlinaDugi) {
      const pl = pt(uMid, rad + 18);
      out.push(txt(dlinaDugi, pl[0], pl[1] + 5, '#2a5db0'));
    }
  } else if (vnutr) {
    out.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="#ffe27a" stroke="#121212" stroke-width="2.5"/>`);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${n1(rad * vnutr)}" fill="#fff" stroke="#121212" stroke-width="2.2"/>`);
    if (R) {
      const pR = pt(35);
      out.push(`<line x1="${cx}" y1="${cy}" x2="${n1(pR[0])}" y2="${n1(pR[1])}" stroke="#b30062" stroke-width="2.2"/>`);
      out.push(txt(R, pR[0] + 10, pR[1] - 4, '#b30062', 'start'));
    }
    if (r2) {
      const pr = pt(180, rad * vnutr);
      out.push(`<line x1="${cx}" y1="${cy}" x2="${n1(pr[0])}" y2="${n1(pr[1])}" stroke="#2a5db0" stroke-width="2.2"/>`);
      out.push(txt(r2, cx - (rad * vnutr) / 2, cy + 22, '#2a5db0'));
    }
    if (Dd) {
      out.push(`<line x1="${cx - rad}" y1="${cy + 14}" x2="${cx + rad}" y2="${cy + 14}" stroke="#121212" stroke-width="1.6" stroke-dasharray="4 3"/>`);
      out.push(txt(Dd, cx, cy + rad + 20, '#121212'));
    }
  } else {
    out.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="#fff3c9" stroke="#121212" stroke-width="2.5"/>`);
    if (d) {
      out.push(`<line x1="${cx - rad}" y1="${cy}" x2="${cx + rad}" y2="${cy}" stroke="#121212" stroke-width="2.2"/>`);
      out.push(txt(d, cx, cy + 24, '#121212'));
    }
    if (r) {
      const pR = pt(32);
      out.push(`<line x1="${cx}" y1="${cy}" x2="${n1(pR[0])}" y2="${n1(pR[1])}" stroke="#b30062" stroke-width="2.4"/>`);
      out.push(txt(r, cx + 38, cy - 28, '#b30062', 'middle'));
    }
    if (C) out.push(txt(C, cx, cy - rad - 10, '#2a5db0'));
  }
  out.push(`<circle cx="${cx}" cy="${cy}" r="3.5" fill="#121212"/>`);
  return `<svg viewBox="0 0 320 220" role="img" aria-label="Чертёж круга">${out.join('')}</svg>`;
}

/** Чертёж правильного n-угольника в SVG 320 × 220, стоящего на нижней стороне. */
export function risujMnogougolnik(n, { a = '', R = '', r = '' } = {}) {
  const cx = 160; const cy = 110; const rad = 78;
  const k = Math.min(n, 16);
  const start = -Math.PI / 2 + Math.PI / k;
  const pts = Array.from({ length: k }, (_, i) => {
    const u = start + (2 * Math.PI * i) / k;
    return [cx + rad * Math.cos(u), cy - rad * Math.sin(u)];
  });
  const d = `M${pts.map((p) => p.map(n1).join(' ')).join('L')}Z`;
  const txt = (s, x, y, c = '#121212', al = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${al}" font-size="16" font-weight="700" fill="${c}">${esc(s)}</text>`;
  const out = [`<path d="${d}" fill="#fff3c9" stroke="#121212" stroke-width="2.4" stroke-linejoin="round"/>`];
  out.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="#121212"/>`);
  if (a) out.push(txt(a, cx, Math.max(...pts.map((p) => p[1])) + 20, '#121212'));
  if (R) {
    const v = pts[0];
    out.push(`<line x1="${cx}" y1="${cy}" x2="${n1(v[0])}" y2="${n1(v[1])}" stroke="#b30062" stroke-width="2" stroke-dasharray="5 4"/>`);
    out.push(txt(R, (cx + v[0]) / 2 + 12, (cy + v[1]) / 2, '#b30062', 'start'));
  }
  if (r) {
    const p0 = pts[k - 1]; const p1 = pts[0];
    const mx = (p0[0] + p1[0]) / 2; const my = (p0[1] + p1[1]) / 2;
    out.push(`<line x1="${cx}" y1="${cy}" x2="${n1(mx)}" y2="${n1(my)}" stroke="#2a5db0" stroke-width="2" stroke-dasharray="5 4"/>`);
    out.push(txt(r, (cx + mx) / 2, (cy + my) / 2 - 6, '#2a5db0'));
  }
  return `<svg viewBox="0 0 320 220" role="img" aria-label="Правильный ${n}-угольник">${out.join('')}</svg>`;
}

const wrap = (obj, nazv) => {
  const f = {};
  for (const [k, s] of Object.entries(obj)) {
    f[k] = {
      ...s,
      schet: (...args) => {
        const r = s.schet(...args);
        if (r.oshibka) return r;
        const risunokSvg = r.risunok ? chertyozh(...r.risunok, esc) : '';
        return { ...r, risunokSvg, nazv };
      },
    };
  }
  return f;
};

const kvadWays = {
  a: { n: 'сторону', formula: 'S = a²', polya: [['Сторона a', '7']], schet: (a) => {
    const r = DRUGIE.kvad.schet(a);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  d: { n: 'диагональ', formula: 'S = d² : 2', polya: [['Диагональ d', '10']], schet: (d) => {
    const r = DRUGIE.kvadd.schet(d);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  P: { n: 'периметр', formula: 'S = (P : 4)²', polya: [['Периметр P', '24']], schet: (P) => {
    const o = polozhitelnye(P); if (o) return { oshibka: o };
    const a = delit(P, D(4));
    const r = otvet(kv(a));
    return { ...r, shagi: [`Сторона квадрата: a = P : 4 = ${s2(P)} : 4 = ${s2(a)}`, `S = a² = ${sk(a)}² = ${r.slovom}`], risunokSvg: chertyozh([[0, 0], [chislom(a), 0], [chislom(a), chislom(a)], [0, chislom(a)]], { storony: [`a = ${s2(a)}`] }, esc) };
  } },
};

const pryaWays = {
  ab: { n: 'две стороны', formula: 'S = a · b', polya: [['Сторона a', '12'], ['Сторона b', '5']], schet: (a, b) => {
    const r = DRUGIE.prya.schet(a, b);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  ad: { n: 'сторону и диагональ', formula: 'S = a · √(d² − a²)', polya: [['Сторона a', '6'], ['Диагональ d', '10']], schet: (a, d) => {
    const o = polozhitelnye(a, d); if (o) return { oshibka: o };
    if (sravnit(d, a) <= 0) return { oshibka: 'Диагональ прямоугольника должна быть больше его стороны.' };
    const q = minus(kv(d), kv(a));
    const t = korenDrobi(q);
    const b = otvet(t.k, t.m);
    const r = otvet(umn(a, t.k), t.m);
    const x = chislom(a); const y = b.chislo;
    return { ...r, shagi: [`По теореме Пифагора: b = √(d² − a²) = √(${s2(kv(d))} − ${s2(kv(a))}) = √${sk(q)} = ${b.slovom}${priblizhenno(b)}`, `S = a · b = ${s2(a)} · ${b.slovom} = ${r.slovom}${priblizhenno(r)}`], risunokSvg: chertyozh([[0, 0], [x, 0], [x, y], [0, y]], { storony: [s2(a), b.slovom], linii: [[[0, 0], [x, y], `d = ${s2(d)}`]] }, esc) };
  } },
  du: { n: 'диагональ и угол между диагоналями', formula: 'S = d² · sin α : 2', polya: [['Диагональ d', '10'], ['Угол α, °', '30']], schet: (d, u) => {
    const o = polozhitelnye(d) || ugolPlokh(u); if (o) return { oshibka: o };
    const s = sinus(u);
    const r = otvet(umn(umn(kv(d), POL), s.k), s.m);
    return { ...r, ...(s.primerno ? { tochnoe: false, slovom: okrugl(r.chislo, 2), okrugleno: true } : {}), shagi: ['S = d² · sin α : 2', s.zapis, `S = ${s2(kv(d))} · ${s.primerno ? s2(s.k) : `(${korenSlovom(s)})`} : 2 ${s.primerno ? '≈' : '='} ${s.primerno ? okrugl(r.chislo, 2) : r.slovom + priblizhenno(r)}`], risunokSvg: chertyozh([[0, 0], [10, 0], [10, 6], [0, 6]], { linii: [[[0, 0], [10, 6], `d = ${s2(d)}`], [[10, 0], [0, 6], `${s2(u)}°`]] }, esc) };
  } },
};

const parWays = {
  ah: { n: 'основание и высоту', formula: 'S = a · h', polya: [['Основание a', '9'], ['Высота h', '4']], schet: (a, h) => {
    const r = DRUGIE.par.schet(a, h);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  abu: { n: 'две стороны и угол между ними', formula: 'S = a · b · sin α', polya: [['Сторона a', '9'], ['Сторона b', '6'], ['Угол α, °', '60']], schet: (a, b, u) => {
    const r = DRUGIE.paru.schet(a, b, u);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  ddu: { n: 'диагонали и угол между ними', formula: 'S = d₁ · d₂ · sin α : 2', polya: [['Диагональ d₁', '12'], ['Диагональ d₂', '8'], ['Угол α, °', '30']], schet: (d1, d2, u) => {
    const r = TRAPECIYA.dd.schet(d1, d2, u);
    if (r.oshibka) return r;
    const svg = chertyozh([[0, 0], [10, 0], [12.5, 6], [2.5, 6]], { linii: [[[0, 0], [12.5, 6], `d₁ = ${s2(d1)}`], [[10, 0], [2.5, 6], `${s2(u)}°`]] }, esc);
    return { ...r, risunokSvg: svg };
  } },
};

const rombWays = {
  dd: { n: 'две диагонали', formula: 'S = d₁ · d₂ : 2', polya: [['Диагональ d₁', '10'], ['Диагональ d₂', '6']], schet: (d1, d2) => {
    const r = DRUGIE.romb.schet(d1, d2);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  ah: { n: 'сторону и высоту', formula: 'S = a · h', polya: [['Сторона a', '7'], ['Высота h', '6']], schet: (a, h) => {
    const o = polozhitelnye(a, h); if (o) return { oshibka: o };
    if (sravnit(h, a) > 0) return { oshibka: 'Высота ромба не может быть больше его стороны.' };
    const r = DRUGIE.rombh.schet(a, h);
    return r.oshibka ? r : { ...r, risunokSvg: chertyozh(...r.risunok, esc) };
  } },
  au: { n: 'сторону и угол', formula: 'S = a² · sin α', polya: [['Сторона a', '8'], ['Угол α, °', '30']], schet: (a, u) => {
    const o = polozhitelnye(a) || ugolPlokh(u); if (o) return { oshibka: o };
    const s = sinus(u);
    const r = otvet(umn(kv(a), s.k), s.m);
    const f = (chislom(u) * Math.PI) / 180;
    const x = chislom(a);
    const svg = chertyozh([[0, 0], [x, 0], [x + x * Math.cos(f), x * Math.sin(f)], [x * Math.cos(f), x * Math.sin(f)]], { storony: [s2(a), s2(a)], vershiny: [`${s2(u)}°`] }, esc);
    return { ...r, ...(s.primerno ? { tochnoe: false, slovom: okrugl(r.chislo, 2), okrugleno: true } : {}), shagi: ['S = a² · sin α', s.zapis, `S = ${s2(kv(a))} · ${s.primerno ? s2(s.k) : `(${korenSlovom(s)})`} ${s.primerno ? `≈ ${okrugl(r.chislo, 2)}` : `= ${r.slovom}${priblizhenno(r)}`}`], risunokSvg: svg };
  } },
};

const krugWays = {
  r: { n: 'радиус', formula: 'S = π · r²', polya: [['Радиус r', '5']], schet: (r) => {
    const o = polozhitelnye(r); if (o) return { oshibka: o };
    const rv = chislom(r); const val = PI_CHISLO * rv * rv;
    return pribl(val, 'S = π · r²', [`S = π · ${sk(r)}² = ${s2(kv(r))}π`, `При π ≈ 3,1416: S ≈ ${okrugl(val, 2)}`], risujKrug({ r: `r = ${s2(r)}` }));
  } },
  d: { n: 'диаметр', formula: 'S = π · d² : 4', polya: [['Диаметр d', '10']], schet: (d) => {
    const o = polozhitelnye(d); if (o) return { oshibka: o };
    const dv = chislom(d); const val = (PI_CHISLO * dv * dv) / 4;
    return pribl(val, 'S = π · d² : 4', [`r = d : 2 = ${s2(delit(d, DVA))}`, `S = π · ${sk(d)}² : 4 = ${s2(delit(kv(d), D(4)))}π`, `S ≈ ${okrugl(val, 2)}`], risujKrug({ d: `d = ${s2(d)}` }));
  } },
  C: { n: 'длину окружности', formula: 'S = C² : (4π)', polya: [['Длина окружности C', '31,4']], schet: (C) => {
    const o = polozhitelnye(C); if (o) return { oshibka: o };
    const cv = chislom(C); const rVal = cv / (2 * PI_CHISLO); const val = (cv * cv) / (4 * PI_CHISLO);
    return pribl(val, 'S = C² : (4π)', [`r = C : (2π) ≈ ${okrugl(rVal, 2)}`, `S = ${sk(C)}² : (4π) ≈ ${okrugl(val, 2)}`], risujKrug({ C: `C = ${s2(C)}` }));
  } },
};

const sektorWays = {
  ru: { n: 'радиус и угол', formula: 'S = π · r² · n : 360', polya: [['Радиус r', '6'], ['Угол n, °', '60']], schet: (r, u) => {
    const o = polozhitelnye(r); if (o) return { oshibka: o };
    if (u[0] <= 0n || sravnit(u, D(360)) > 0) return { oshibka: 'Угол сектора должен быть больше 0° и не больше 360°.' };
    const rv = chislom(r); const uv = chislom(u); const val = (PI_CHISLO * rv * rv * uv) / 360;
    const koef = delit(umn(kv(r), u), D(360));
    return pribl(val, 'S = π · r² · n : 360', [`S = π · ${s2(kv(r))} · ${s2(u)} : 360 = ${s2(koef)}π`, `S ≈ ${okrugl(val, 2)}`], risujKrug({ r: `r = ${s2(r)}`, ugol: uv }));
  } },
  rl: { n: 'радиус и длину дуги', formula: 'S = r · l : 2', polya: [['Радиус r', '6'], ['Длина дуги l', '5']], schet: (r, l) => {
    const o = polozhitelnye(r, l); if (o) return { oshibka: o };
    const rv = chislom(r); const lv = chislom(l);
    if (lv > 2 * PI_CHISLO * rv + 1e-6) return { oshibka: `Длина дуги не может превышать длину всей окружности (${okrugl(2 * PI_CHISLO * rv, 2)}).` };
    const res = otvet(umn(umn(r, l), POL));
    const ugol = Math.min(360, (lv / rv) * (180 / PI_CHISLO));
    return { ...res, shagi: ['S = r · l : 2', `S = ${s2(r)} · ${s2(l)} : 2 = ${res.slovom}`], risunokSvg: risujKrug({ r: `r = ${s2(r)}`, ugol, dlinaDugi: `l = ${s2(l)}` }) };
  } },
};

const kolcoWays = {
  Rr: { n: 'внешний и внутренний радиусы', formula: 'S = π · (R² − r²)', polya: [['Большой радиус R', '5'], ['Малый радиус r', '3']], schet: (R, r) => {
    const o = polozhitelnye(R, r); if (o) return { oshibka: o };
    if (sravnit(R, r) <= 0) return { oshibka: 'Внешний радиус R должен быть больше внутреннего r.' };
    const diff = minus(kv(R), kv(r));
    const val = PI_CHISLO * chislom(diff);
    return pribl(val, 'S = π · (R² − r²)', [`R² − r² = ${s2(kv(R))} − ${s2(kv(r))} = ${s2(diff)}`, `S = ${s2(diff)}π ≈ ${okrugl(val, 2)}`], risujKrug({ R: `R = ${s2(R)}`, r2: `r = ${s2(r)}`, vnutr: chislom(r) / chislom(R) }));
  } },
  Dd: { n: 'внешний и внутренний диаметры', formula: 'S = π · (D² − d²) : 4', polya: [['Большой диаметр D', '10'], ['Малый диаметр d', '6']], schet: (D1, d1) => {
    const o = polozhitelnye(D1, d1); if (o) return { oshibka: o };
    if (sravnit(D1, d1) <= 0) return { oshibka: 'Внешний диаметр D должен быть больше внутреннего d.' };
    const diff = minus(kv(D1), kv(d1));
    const val = (PI_CHISLO * chislom(diff)) / 4;
    return pribl(val, 'S = π · (D² − d²) : 4', [`D² − d² = ${s2(kv(D1))} − ${s2(kv(d1))} = ${s2(diff)}`, `S = π · ${s2(diff)} : 4 = ${s2(delit(diff, D(4)))}π ≈ ${okrugl(val, 2)}`], risujKrug({ Dd: `D = ${s2(D1)}, d = ${s2(d1)}`, vnutr: chislom(d1) / chislom(D1) }));
  } },
};

const nPlokh = (n) => (n[1] !== 1n || n[0] < 3n || n[0] > 100n ? 'Число сторон n должно быть целым числом от 3 до 100.' : '');
const mnogoWays = {
  na: { n: 'число сторон и сторону', formula: 'S = n · a² : (4 · tg(180° : n))', polya: [['Число сторон n', '6'], ['Сторона a', '4']], schet: (n, a) => {
    const o = nPlokh(n) || polozhitelnye(a); if (o) return { oshibka: o };
    const nv = Number(n[0]); const av = chislom(a);
    const tg = Math.tan(Math.PI / nv);
    const val = (nv * av * av) / (4 * tg);
    return pribl(val, 'S = n · a² : (4 · tg(180° : n))', [`180° : ${nv} = ${okrugl(180 / nv, 2)}°; tg ≈ ${okrugl(tg, 4)}`, `S = ${nv} · ${s2(kv(a))} : (4 · ${okrugl(tg, 4)}) ≈ ${okrugl(val, 2)}`], risujMnogougolnik(nv, { a: `a = ${s2(a)}` }));
  } },
  nR: { n: 'число сторон и радиус описанной окружности', formula: 'S = n · R² · sin(360° : n) : 2', polya: [['Число сторон n', '6'], ['Радиус R', '5']], schet: (n, R) => {
    const o = nPlokh(n) || polozhitelnye(R); if (o) return { oshibka: o };
    const nv = Number(n[0]); const Rv = chislom(R);
    const s = Math.sin((2 * Math.PI) / nv);
    const val = (nv * Rv * Rv * s) / 2;
    return pribl(val, 'S = n · R² · sin(360° : n) : 2', [`360° : ${nv} = ${okrugl(360 / nv, 2)}°; sin ≈ ${okrugl(s, 4)}`, `S = ${nv} · ${s2(kv(R))} · ${okrugl(s, 4)} : 2 ≈ ${okrugl(val, 2)}`], risujMnogougolnik(nv, { R: `R = ${s2(R)}` }));
  } },
  nr: { n: 'число сторон и радиус вписанной окружности', formula: 'S = n · r² · tg(180° : n)', polya: [['Число сторон n', '6'], ['Радиус r', '4']], schet: (n, r) => {
    const o = nPlokh(n) || polozhitelnye(r); if (o) return { oshibka: o };
    const nv = Number(n[0]); const rv = chislom(r);
    const tg = Math.tan(Math.PI / nv);
    const val = nv * rv * rv * tg;
    return pribl(val, 'S = n · r² · tg(180° : n)', [`180° : ${nv} = ${okrugl(180 / nv, 2)}°; tg ≈ ${okrugl(tg, 4)}`, `S = ${nv} · ${s2(kv(r))} · ${okrugl(tg, 4)} ≈ ${okrugl(val, 2)}`], risujMnogougolnik(nv, { r: `r = ${s2(r)}` }));
  } },
};

const { xy: _xy, ...triBase } = TREUGOLNIK;
export const FIGURY = {
  kvadrat: { nazv: 'Квадрат', sposoby: kvadWays },
  pryamougolnik: { nazv: 'Прямоугольник', sposoby: pryaWays },
  parallelogramm: { nazv: 'Параллелограмм', sposoby: parWays },
  romb: { nazv: 'Ромб', sposoby: rombWays },
  treugolnik: { nazv: 'Треугольник', sposoby: wrap(triBase, 'Треугольник') },
  trapeciya: { nazv: 'Трапеция', sposoby: wrap(TRAPECIYA, 'Трапеция') },
  krug: { nazv: 'Круг', sposoby: krugWays },
  sektor: { nazv: 'Сектор круга', sposoby: sektorWays },
  kolco: { nazv: 'Кольцо', sposoby: kolcoWays },
  mnogougolnik: { nazv: 'Правильный многоугольник', sposoby: mnogoWays },
};

/** Площадь комнаты и стен: длина, ширина, высота, окна и двери. */
export function ploshchadKomnaty({ dlina, shirina, vysota, okna = D(0), oknoSh = D(0), oknoV = D(0), dveri = D(0), dverSh = D(0), dverV = D(0) }) {
  const o = polozhitelnye(dlina, shirina, vysota);
  if (o) return { oshibka: 'Длина, ширина и высота комнаты должны быть больше нуля.' };
  if ([okna, oknoSh, oknoV, dveri, dverSh, dverV].some((q) => q[0] < 0n)) return { oshibka: 'Размеры и количество проёмов не могут быть отрицательными.' };
  const pol = umn(dlina, shirina);
  const perim = umn(DVA, plus(dlina, shirina));
  const stenyVse = umn(perim, vysota);
  const plOkon = umn(okna, umn(oknoSh, oknoV));
  const plDverey = umn(dveri, umn(dverSh, dverV));
  const proemy = plus(plOkon, plDverey);
  if (sravnit(proemy, stenyVse) >= 0) return { oshibka: 'Площадь окон и дверей не может быть больше или равна площади всех стен.' };
  const stenyChist = minus(stenyVse, proemy);
  const shagi = [
    `Площадь пола: S пола = ${s2(dlina)} · ${s2(shirina)} = ${s2(pol)} м²`,
    `Периметр комнаты: P = 2 · (${s2(dlina)} + ${s2(shirina)}) = ${s2(perim)} м`,
    `Все стены с проёмами: S стен = ${s2(perim)} · ${s2(vysota)} = ${s2(stenyVse)} м²`,
  ];
  if (plOkon[0] > 0n) shagi.push(`Окна: ${s2(okna)} · ${s2(oknoSh)} · ${s2(oknoV)} = ${s2(plOkon)} м²`);
  if (plDverey[0] > 0n) shagi.push(`Двери: ${s2(dveri)} · ${s2(dverSh)} · ${s2(dverV)} = ${s2(plDverey)} м²`);
  shagi.push(`Стены без окон и дверей: ${s2(stenyVse)} − ${s2(proemy)} = ${s2(stenyChist)} м²`);
  return { pol, perim, stenyVse, plOkon, plDverey, proemy, stenyChist, shagi };
}

/** Формула Пика: S = В + Г : 2 − 1. */
export function formulaPika(vnutri, granica) {
  if (!Number.isInteger(vnutri) || !Number.isInteger(granica)) return { oshibka: 'Количество узлов должно быть целым числом.' };
  if (vnutri < 0 || granica < 3) return { oshibka: 'Внутренних узлов – от 0, на границе – не меньше 3.' };
  const S = drob(BigInt(2 * vnutri + granica - 2), 2n);
  return { vnutri, granica, S, tekst: s2(S), stroka: `${vnutri} + ${granica} : 2 − 1 = ${s2(S)}` };
}

/** Площадь многоугольника по координатам вершин (формула шнурков). */
export function ploshchadPoTochkam(pts) {
  if (!Array.isArray(pts) || pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

export { geron, sinus, chertyozh, D, DVA, POL, s2 };
