// Снежинки из бумаги: «сложи и вырежи», целиком, готовые по контуру, гирлянда, объёмные. Узоры — scripts/risunki/snezhinki.json, геометрия — site/js/snezhinka.js.
// node scripts/make-snezhinki.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую>]
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { listSlozhi, put, snezhinka, R, GOLUBOY, SINIY } from '../site/js/snezhinka.js';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';

const DIR = 'site/shablony/snezhinki-iz-bumagi/';
const UZORY = JSON.parse(readFileSync('scripts/risunki/snezhinki.json', 'utf8'));
const f = (v) => Number(v.toFixed(2));
const po = (id) => UZORY.find((s) => s.id === id) ?? (() => { throw new Error(`нет узора ${id}`); })();
const risuy = (list) => list.map((q) => `<path d="${q.d}" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${q.w}" stroke-linejoin="round" stroke-linecap="round"${q.dash ? ` stroke-dasharray="${q.dash.join(' ')}"` : ''}` : ''}/>`).join('');
const nadpisi = (list) => list.map((q) => text(q.t, q.x, q.y, q.size, q.cls ?? 's')).join('');
/** Снежинка целиком: луч вверх, центр в (x, y), радиус r. */
const celaya = (u, x, y, r, o = {}) => {
  const s = snezhinka(u);
  const k = r / R;
  const m = (p) => put(p.map(([a, b]) => [x + b * k, y + a * k]));
  const { fill = '#fff', dyry = 'none', stroke, w = 0.4 } = o;
  const obvod = stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"` : '';
  return dyry === 'none' ? `<path fill-rule="evenodd" fill="${fill}"${obvod} d="${m(s.vneshniy)}${s.dyry.map(m).join('')}"/>` : `<path fill="${fill}"${obvod} d="${m(s.vneshniy)}"/><path fill="${dyry}"${obvod} d="${s.dyry.map(m).join('')}"/>`;
};
const krug = (x, y, r, fill, stroke = 'none', w = 0.4, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${extra}/>`;

/* ---------- Листы ---------- */
const slozhi = ({ name, u }) => { const l = listSlozhi(u); return sheet(P, risuy(l.risunok) + nadpisi(l.nadpisi) + text(`Снежинка «${name}»`, 14, 208.5, 5.4, 'b l')); };
const celikom = ({ name, u }) => sheet(P, celaya(u, 105, 118, 96, { dyry: GOLUBOY, stroke: '#333', w: 0.45 }) + text(`Снежинка «${name}»`, 105, 236, 7) + text('Вырежьте закрашенные места, потом внешний край. Или раскрасьте.', 105, 246, 4.6, 's'));
const MESTA6 = [0, 1, 2].flatMap((j) => [0, 1].map((i) => [55.5 + i * 99, 51 + j * 94]));
/** Шесть готовых на листе: вырезать только по внешнему краю, узор уже напечатан. */
const shest = (ids, cvet) => sheet(P, ids.map((id, i) => celaya(po(id).u, ...MESTA6[i], 45.5, cvet ? { fill: '#e6f1fb', dyry: '#5b9bd5', stroke: SINIY, w: 0.5 } : { fill: '#fff', dyry: '#fff', stroke: '#222', w: 0.55 })).join(''));
const KRUGI = [['#2f6db5', '#fff'], ['#6fb1e4', '#fff'], ['#1d3f77', '#dcecfb']];
const girlyanda = (ids, cvet) => sheet(P, ids.map((id, i) => { const [x, y] = MESTA6[i]; const [fon, sneg] = KRUGI[i % 3]; return krug(x, y, 45, cvet ? fon : '#fff', cvet ? fon : '#222', 0.5) + celaya(po(id).u, x, y + 1, 37, cvet ? { fill: sneg } : { fill: '#fff', dyry: '#fff', stroke: '#222', w: 0.45 }) + krug(x, y - 41, 1.5, '#fff', cvet ? '#fff' : '#222', 0.4); }).join(''));
/** Двенадцать маленьких: на открытку, подарок и для аппликации. */
const dvenadcat = (ids, cvet) => sheet(P, ids.map((id, i) => celaya(po(id).u, 38 + (i % 3) * 67, 39 + Math.floor(i / 3) * 70, 32, cvet ? { fill: '#d5e8f8', dyry: '#4d8fcf', stroke: SINIY, w: 0.4 } : { fill: '#fff', dyry: '#fff', stroke: '#222', w: 0.45 })).join(''));

/* ---------- Объёмная из шести квадратов ---------- */
const OBYOM = { storona: 90, nadrezy: 3, peremychka: 5 };
/** Квадрат с надрезами: вложенные уголки, у двух углов остаётся перемычка. Сгиб — по другой диагонали. */
const kvadrat = (x, y, { a, n = OBYOM.nadrezy, g = OBYOM.peremychka, cveta }) => {
  const h = (k) => (a / 2) * (k / (n + 1));
  const [cx, cy] = [x + a / 2, y + a / 2];
  const poloski = cveta ? Array.from({ length: n + 1 }, (_, i) => n + 1 - i).map((k) => `<rect x="${f(cx - h(k))}" y="${f(cy - h(k))}" width="${f(2 * h(k))}" height="${f(2 * h(k))}" fill="${cveta[(k - 1) % cveta.length]}"/>`).join('') : '';
  const nadrez = Array.from({ length: n }, (_, i) => h(i + 1)).map((d) => `M${f(cx - d)} ${f(cy + d - g)}V${f(cy - d)}H${f(cx + d - g)}M${f(cx + d)} ${f(cy - d + g)}V${f(cy + d)}H${f(cx - d + g)}`).join('');
  return `${poloski}<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="none" stroke="#222" stroke-width=".5"/><path d="${nadrez}" fill="none" stroke="#222" stroke-width=".5"/><path d="M${x} ${y}L${x + a} ${y + a}" stroke="#2f6db5" stroke-width=".35" stroke-dasharray="3 2" fill="none"/>`;
};
const CVETA3D = [['#e4f1fc', '#bcdcf5', '#8cc2ec', '#5b9bd5'], ['#5b9bd5', '#8cc2ec', '#bcdcf5', '#e4f1fc']];
const obyomnaya = (cveta) => sheet(P, [0, 1, 2].flatMap((j) => [0, 1].map((i) => kvadrat(12 + i * 96, 8 + j * 93, { a: OBYOM.storona, cveta: cveta?.[(i + j) % 2] }))).join(''));
const malenkie3d = (cveta) => sheet(P, Array.from({ length: 12 }, (_, q) => kvadrat(12 + (q % 3) * 64, 10 + Math.floor(q / 3) * 68, { a: 58, n: 3, g: 4, cveta: cveta?.[q % 2] })).join(''));
/** Две одинаковые снежинки с прорезями: вставляются одна в другую. */
const sProrezyu = ({ u }) => sheet(P, [[105, 74, 1], [105, 216, -1]].map(([x, y, storona]) => celaya(u, x, y, 66, { fill: '#e6f1fb', dyry: '#5b9bd5', stroke: SINIY, w: 0.5 }) + `<path d="M${x - 0.35} ${y}V${y - 66 * storona}M${x + 0.35} ${y}V${y - 66 * storona}" stroke="#b30062" stroke-width=".45" fill="none"/>`).join('') + text('Прорежьте по красной линии до середины и вставьте одну снежинку в другую.', 105, 148, 4.4, 's'));

/* ---------- Пространство: рисуем поверхности с тенью ---------- */
const povorot3 = ([x, y, z], { yaw = 0, pitch = 0 }) => { const [a, b] = [yaw, pitch].map((g) => (g * Math.PI) / 180); const [X, Z] = [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]; return [X, y * Math.cos(b) - Z * Math.sin(b), y * Math.sin(b) + Z * Math.cos(b)]; };
const smesh = (c, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;
/** quads: { p: четыре точки, c: цвет лица, d: цвет изнанки } → svg-многоугольники от дальних к ближним. */
const obyom = (quads, vid) => quads.map(({ p, c, d = c }) => {
  const q = p.map((t) => povorot3(t, vid));
  const [u, v] = [1, 3].map((i) => q[i].map((t, j) => t - q[0][j]));
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const len = Math.hypot(...n) || 1;
  const svet = Math.abs((n[0] * -0.35 + n[1] * -0.5 + n[2] * 0.79) / len);
  return { z: q.reduce((s, t) => s + t[2], 0) / 4, svg: `<path d="${put(q.map((t) => t.slice(0, 2)))}" fill="${smesh(n[2] > 0 ? c : d, 0.72 + 0.28 * svet)}" stroke="${smesh(n[2] > 0 ? c : d, 0.72 + 0.28 * svet)}" stroke-width=".25"/>` };
}).sort((a, b) => a.z - b.z).map((q) => q.svg).join('');
/** Квадрат с надрезами, свёрнутый в трубочки: ось — вдоль x, полоски по очереди вперёд и назад. gotovo — сколько трубочек уже свёрнуто. */
const zveno = (a, cveta, gotovo = 4) => {
  const D = a / Math.SQRT2;
  const n = cveta.length;
  const out = [];
  for (let k = 1; k <= n; k++) {
    const [c0, c1] = [(D * (k - 1)) / n, (D * k) / n];
    const storona = k % 2 ? 1 : -1;
    const rho = c1 / Math.PI;
    const tochka = (s, t) => { if (k > gotovo) return [t, s, 0]; const w = (Math.PI * s) / c1; return [t, rho * Math.sin(w), storona * rho * (1 - Math.cos(w)) - storona * 0.6]; };
    const N = 26;
    for (let i = 0; i < N; i++) for (const znak of [1, -1]) {
      const [t0, t1] = [-c1 + (2 * c1 * i) / N, -c1 + (2 * c1 * (i + 1)) / N];
      const ot = (t) => Math.max(0, c0 - Math.abs(t));
      const do_ = (t) => c1 - Math.abs(t);
      const M = 8;
      for (let j = 0; j < M; j++) {
        const s = (t, q) => znak * (ot(t) + (do_(t) - ot(t)) * q);
        const p = [tochka(s(t0, j / M), t0), tochka(s(t1, j / M), t1), tochka(s(t1, (j + 1) / M), t1), tochka(s(t0, (j + 1) / M), t0)];
        out.push({ p: znak > 0 ? p : p.reverse(), c: cveta[k - 1], d: '#ffffff' });
      }
    }
  }
  return out;
};
const snezhinka3d = (a, cveta, vid) => {
  const D = a / Math.SQRT2;
  const quads = Array.from({ length: 6 }, (_, i) => { const g = (i * 60 + 30) * (Math.PI / 180); return zveno(a, cveta).map((q) => ({ ...q, p: q.p.map(([x, y, z]) => { const r = x + D * 1.0; return [r * Math.cos(g) - y * Math.sin(g), r * Math.sin(g) + y * Math.cos(g), z]; }) })); }).flat();
  return obyom(quads, vid);
};

/* ---------- Шаги ---------- */
const nozhnicy = (x, y, a, k = 1) => { const p = (d, fill) => `<path d="${d}" fill="${fill}" stroke="#222" stroke-width=".9" stroke-linejoin="round"/>`; const u = [-1, 1].map((s) => `<g transform="rotate(${s * -24} -12 ${s * 9})"><ellipse cx="-12" cy="${s * 9}" rx="9" ry="6.4" fill="none" stroke="#222" stroke-width="4.8"/><ellipse cx="-12" cy="${s * 9}" rx="9" ry="6.4" fill="none" stroke="#e8415a" stroke-width="3"/></g>`).join(''); return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${p('M-2 -6L30 -1.4Q32 0 30 .6L-2 4Z', '#d5dbe3')}${p('M-2 6L30 1.4Q32 0 30 -.6L-2 -4Z', '#eef2f6')}${u}<circle cx="4" r="1.7" fill="#8f98a5"/></g>`; };
const strelka = (d) => `<path d="${d}" fill="none" stroke="#e8415a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Клин с узором: вершина в (x, y), ось луча вниз. */
const klin = (u, x, y, r, { vyrezan = false } = {}) => {
  const { klin: s } = snezhinka(u);
  const k = r / R;
  const m = (p) => p.map(([a, b]) => [x + b * k, y + a * k]);
  const sektor = `M${x} ${y}V${y + r}A${r} ${r} 0 0 0 ${f(x + r / 2)} ${f(y + r * Math.cos(Math.PI / 6))}Z`;
  return (vyrezan ? '' : `<path d="${sektor}" fill="${GOLUBOY}" stroke="#222" stroke-width=".8" stroke-linejoin="round"/>`) + `<path d="${put(m(s.kray))}" fill="#fff" stroke="#222" stroke-width="${vyrezan ? 0.9 : 0.55}" stroke-linejoin="round"/>` + s.prorezi.map((p) => `<path d="${put(m(p))}" fill="${vyrezan ? '#dfeaf6' : GOLUBOY}" stroke="#222" stroke-width="${vyrezan ? 0.7 : 0.45}" stroke-linejoin="round"/>`).join('');
};
const sektor = (x, y, r, a0, a1, fill, extra = '') => { const t = (a) => `${f(x + r * Math.cos((a * Math.PI) / 180))} ${f(y + r * Math.sin((a * Math.PI) / 180))}`; return `<path d="M${x} ${y}L${t(a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${t(a1)}Z" fill="${fill}" stroke="#222" stroke-width=".9" stroke-linejoin="round"${extra}/>`; };
const PRIZRAK = ' stroke-dasharray="2.4 2" opacity=".45"';
const SHAG_U = () => po('hrustal').u;
const SHAGI = () => {
  const u = SHAG_U();
  const punktir = (x, y, r, list) => list.map((a) => `<path d="M${x} ${y}L${f(x + r * Math.cos((a * Math.PI) / 180))} ${f(y + r * Math.sin((a * Math.PI) / 180))}" stroke="${SINIY}" stroke-width=".7" stroke-dasharray="2.6 1.8"/>`).join('');
  return [
    krug(48, 48, 40, '#fff', '#222', 0.9) + klin(u, 48, 48, 40) + punktir(48, 48, 40, [0, 180, 60, 120, 90]) + nozhnicy(80, 90, 232, 0.62),
    sektor(50, 47, 43, 180, 360, '#f4f8fc', PRIZRAK) + sektor(50, 47, 43, 0, 180, '#fff') + klin(u, 50, 47, 43) + punktir(50, 47, 43, [60, 120, 90]) + strelka('M50 14Q74 22 76 41M71 36L76 42L81 35'),
    `<g transform="translate(0 8)">${sektor(50, 14, 47, 0, 60, '#f4f8fc', PRIZRAK)}${sektor(50, 14, 47, 120, 180, '#f4f8fc', PRIZRAK)}${sektor(50, 14, 62, 60, 120, '#fff')}${klin(u, 50, 14, 62)}${punktir(50, 14, 62, [90])}${strelka('M90 24Q88 46 76 52M83 47L75 52L82 57')}${strelka('M10 24Q12 46 24 52M17 47L25 52L18 57')}</g>`,
    sektor(44, 8, 82, 90, 120, '#f4f8fc', PRIZRAK) + klin(u, 44, 8, 82) + strelka('M14 58Q20 76 38 72M31 66L39 72L32 78'),
    klin(u, 26, 8, 84, { vyrezan: true }) + nozhnicy(84, 52, 172, 0.72) + [[70, 78, 20], [82, 88, -14], [62, 92, 40]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-5 -3L4 -4L6 3L-2 4Z" fill="${GOLUBOY}" stroke="#222" stroke-width=".6"/>`).join(''),
    `<rect width="100" height="100" fill="${SINIY}"/>` + celaya(u, 50, 50, 45, { fill: '#fff' }),
  ];
};
const SHAGI3D = () => {
  const cv = CVETA3D[0];
  const v = { yaw: -24, pitch: 18 };
  const q = (inner, k = 1, x = 50, y = 50, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${inner}</g>`;
  const a = 60;
  const tr = `M-30 -30L30 30H-30Z`;
  const l = [1, 2, 3].map((k) => { const d = (30 * k) / 4; return `M${-d} ${-d}V${d - 4}M${d} ${d}H${-d + 4}`; }).join('');
  return [
    q(kvadrat(-30, -30, { a, cveta: cv, g: 4 }), 1.35) + nozhnicy(88, 92, 226, 0.6),
    q(`<path d="${tr}" fill="${cv[2]}" stroke="#222" stroke-width=".7" stroke-linejoin="round"/><path d="${l}" stroke="#222" stroke-width=".7" fill="none"/>`, 1.45, 46, 50) + nozhnicy(92, 34, 152, 0.62),
    q(obyom(zveno(a, cv, 1), { yaw: -12, pitch: -14 }), 1.12, 50, 50, -45),
    q(obyom(zveno(a, cv, 2), { yaw: -12, pitch: -14 }), 1.12, 50, 50, -45),
    q(obyom(zveno(a, cv, 4), { yaw: -8, pitch: -30 }), 1.12, 50, 50, -45),
    `<rect width="100" height="100" fill="#2f6db5"/>` + q(snezhinka3d(a, cv, v), 0.52),
  ];
};

/* ---------- Список ---------- */
const GRUPPY = ['prostye', 'krasivye', 'azhurnye', 'serdca', 'zvyozdy', 'elochki'];
const CELIKOM = ['moroznaya-vetochka', 'hrustal', 'metelitsa', 'korona', 'zvezda', 'pushinka', 'snezhnaya-koroleva', 'uzor-na-okne', 'serdechki-na-luchah', 'zvyozdy-na-luchah', 'elochki-na-luchah', 'romashka'];
const PO6 = [['pushinka', 'moroznaya-vetochka', 'zvezda', 'romashka', 'iney', 'ldinka'], ['serdechki-na-luchah', 'elochki-na-luchah', 'zvyozdy-na-luchah', 'taezhnaya', 'lunnaya', 'morozko'], ['lepestki', 'rombiki', 'solnyshko', 'zvyozdochki', 'kapelki', 'listiki']];
const KRUGI6 = [['hrustal', 'zvezda', 'metelitsa', 'romashka', 'iskorka', 'korona'], ['vetochki', 'serdechki', 'polyarnaya-zvezda', 'elochki-na-luchah', 'kruzhevo', 'zvyozdy-na-luchah'], ['snezhnaya-koroleva', 'liliya', 'uzor-na-okne', 'horovod-elochek', 'zhemchuzhina', 'zvezdopad']];
const PO12 = [['pushinka', 'zvezda', 'moroznaya-vetochka', 'romashka', 'ldinka', 'rombiki', 'morozko', 'iney', 'metelitsa', 'lepestki', 'taezhnaya', 'iskorka'], ['serdechki-na-luchah', 'zvyozdy-na-luchah', 'elochki-na-luchah', 'solnyshko', 'zvezda-v-zvezde', 'kapelki', 'zvyozdochki', 'lunnaya', 'listiki', 'salfetka', 'fonariki', 'metel']];
const GOL = '#eaf3fb';
const naGolubom = (inner) => `<rect width="100" height="100" fill="${SINIY}"/>${inner}`;
const listikom = (list) => `<rect width="100" height="100" fill="${GOL}"/><svg x="18" y="4" width="64" height="92" viewBox="0 0 210 297">${list.replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg>`;
/** [раздел, имя файла, листы, картинка, подпись, описание] */
const SPISOK = [
  ...UZORY.map((s) => [s.gruppa, `snezhinka-${s.id}`, () => [slozhi(s)], () => naGolubom(celaya(s.u, 50, 50, 46)), s.name, `Снежинка из бумаги «${s.name}»: шаблон для вырезания`]),
  ...CELIKOM.map(po).map((s) => ['celikom', `snezhinka-${s.id}-celikom`, () => [celikom(s)], () => `<rect width="100" height="100" fill="#fff"/>${celaya(s.u, 50, 50, 46, { dyry: GOLUBOY, stroke: '#333', w: 0.5 })}`, `${s.name}, целиком`, `Снежинка «${s.name}» целиком: трафарет и раскраска`]),
  ...PO6.flatMap((ids, i) => [true, false].map((c) => [c ? 'gotovye' : 'raskraska', `snezhinka-gotovye-${i + 1}${c ? '' : '-raskraska'}`, () => [shest(ids, c)], () => listikom(shest(ids, c)), `Шесть на листе, ${i + 1}${c ? '' : ', раскраска'}`, `Шесть готовых снежинок на листе${c ? '' : ', раскраска'}: вырезать по контуру`])),
  ...PO12.flatMap((ids, i) => [true, false].map((c) => [c ? 'gotovye' : 'raskraska', `snezhinka-malenkie-${i + 1}${c ? '' : '-raskraska'}`, () => [dvenadcat(ids, c)], () => listikom(dvenadcat(ids, c)), `Двенадцать маленьких, ${i + 1}${c ? '' : ', раскраска'}`, `Двенадцать маленьких снежинок на листе${c ? '' : ', раскраска'}`])),
  ...KRUGI6.flatMap((ids, i) => [true, false].map((c) => [c ? 'girlyanda' : 'raskraska', `snezhinka-girlyanda-${i + 1}${c ? '' : '-raskraska'}`, () => [girlyanda(ids, c)], () => listikom(girlyanda(ids, c)), `Гирлянда, ${i + 1}${c ? '' : ', раскраска'}`, `Гирлянда со снежинками${c ? '' : ', раскраска'}: шесть кружков на листе`])),
  ['obyomnye', 'snezhinka-obyomnaya', () => [obyomnaya()], () => naGolubom(`<g transform="translate(50 50) scale(.52)">${snezhinka3d(60, ['#ffffff', '#ffffff', '#ffffff', '#ffffff'], { yaw: -24, pitch: 18 })}</g>`), 'Объёмная, белая', 'Объёмная снежинка из шести квадратов: шаблон'],
  ['obyomnye', 'snezhinka-obyomnaya-golubaya', () => [obyomnaya(CVETA3D)], () => `<rect width="100" height="100" fill="${GOL}"/><g transform="translate(50 50) scale(.52)">${snezhinka3d(60, CVETA3D[1], { yaw: -24, pitch: 18 })}</g>`, 'Объёмная, голубая', 'Объёмная голубая снежинка из шести квадратов: шаблон'],
  ['obyomnye', 'snezhinka-obyomnaya-dve-malenkie', () => [malenkie3d(CVETA3D)], () => `<rect width="100" height="100" fill="${GOL}"/>${[[31, 34], [69, 66]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(.34)">${snezhinka3d(60, CVETA3D[i], { yaw: i ? 20 : -24, pitch: 18 })}</g>`).join('')}`, 'Две маленькие объёмные', 'Две маленькие объёмные снежинки на одном листе: шаблон'],
  ...['pushinka', 'zvyozdy-na-luchah', 'moroznaya-vetochka'].map(po).map((s) => ['obyomnye', `snezhinka-iz-dvuh-${s.id}`, () => [sProrezyu(s)], () => `<rect width="100" height="100" fill="${GOL}"/>${vProrez(s.u)}`, `Из двух: ${s.name.toLowerCase()}`, `Объёмная снежинка из двух с прорезями «${s.name}»: шаблон`]),
];
/** Две снежинки, вставленные крест-накрест. */
function vProrez(u) {
  const pol = (levo, k, svet) => `<g transform="translate(50 50) matrix(${k} ${levo * 0.12} 0 1 0 0)">${celaya(u, 0, 0, 44, { fill: svet, dyry: '#5b9bd5', stroke: SINIY, w: 0.7 })}</g>`;
  return `${pol(1, 0.86, '#e6f1fb')}<g transform="translate(50 50) matrix(.46 -.2 0 1 0 0)">${celaya(u, 0, 0, 44, { fill: '#c9e0f5', dyry: '#3f7fc0', stroke: SINIY, w: 0.7 })}</g><clipPath id="p"><rect x="50" width="50" height="100"/></clipPath><g clip-path="url(#p)" opacity="0">${pol(1, 0.86, '#fff')}</g>`;
}
const SCENA = () => {
  const visit = (id, x, y, r, ot = 0) => `<path d="M${x} ${ot}V${y - r}" stroke="#fff" stroke-width=".7" opacity=".7"/>` + `<g opacity=".28" transform="translate(5 7)">${celaya(po(id).u, x, y, r, { fill: '#0b2a55' })}</g>` + celaya(po(id).u, x, y, r);
  const u = po('hrustal').u;
  return `<rect width="540" height="360" fill="#3c7cc4"/><rect width="540" height="360" fill="url(#g)"/><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#2a62a8"/><stop offset="1" stop-color="#7db6e8"/></linearGradient></defs>${visit('korona', 78, 96, 66)}${visit('elochki-na-luchah', 208, 74, 52)}${visit('metelitsa', 338, 104, 74)}${visit('serdechnoe-kruzhevo', 468, 76, 56)}${visit('zvyozdy-na-luchah', 208, 196, 46, 126)}${visit('zvezda', 468, 208, 50, 132)}
  <path d="M0 330Q140 306 290 326T540 316V360H0Z" fill="#fff"/><path d="M0 346Q160 328 320 342T540 334V360H0Z" fill="#e4effa"/>
  <g transform="translate(70 192) rotate(-14)">${klin(u, 0, 0, 138)}</g>${nozhnicy(176, 304, 198, 1.5)}<g opacity=".28" transform="translate(5 7)">${celaya(u, 340, 252, 70, { fill: '#0b2a55' })}</g>${celaya(u, 340, 252, 70)}`;
};

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const chto = (process.argv[4] ?? '').split(',');
  const kv = (svg, s = 300) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const out = chto.flatMap((k) => (k === 'shagi' ? SHAGI().map((s) => kv(s)) : k === 'shagi3d' ? SHAGI3D().map((s) => kv(s)) : k === 'scena' ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`] : k.startsWith('=') ? SPISOK.filter((x) => x[1].includes(k.slice(1))).map((x) => kv(x[3](), 220)) : SPISOK.filter((x) => x[1] === `snezhinka-${k}`).flatMap((x) => [...x[2]().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="620" height="877"')), kv(x[3](), 240)])));
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${out.join('')}`);
  await pg.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [gruppa, id, listy, kartinka, label, alt] of SPISOK) {
  (cards[gruppa] ??= []).push(card(id, label, alt));
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartinka()); });
}
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}snezhinki-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') {
  SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s)));
  SHAGI3D().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-obyom-${i + 1}.webp`, s)));
}
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])), GRUPPY.length);
