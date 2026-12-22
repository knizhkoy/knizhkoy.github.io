// Семейное древо: где стоят рамки, ветки, листья и подписи (мм, лист 210 × 297).
// Расчёт один на всех: предпросмотр на странице, PDF с именами и фото и готовые пустые листы.
import { wrap } from '../gramota-tekst.js';

export const KTO = {
  ru: { ya: 'Я', papa: 'Папа', mama: 'Мама', ded: 'Дедушка', bab: 'Бабушка', praded: 'Прадедушка', prabab: 'Прабабушка', brat: 'Брат', sestra: 'Сестра', otchim: 'Отчим', machekha: 'Мачеха' },
  en: { ya: 'Me', papa: 'Father', mama: 'Mother', ded: 'Grandfather', bab: 'Grandmother', praded: 'Great-grandfather', prabab: 'Great-grandmother', brat: 'Brother', sestra: 'Sister', otchim: 'Stepfather', machekha: 'Stepmother' },
};
export const NAZVANIE = { ru: 'Семейное древо', en: 'My Family Tree' };
/** Больше шести детей в ряд на лист не помещается. */
export const DETEY = 6;

/** Кто на листе: pok — поколение (0 — дети), ot — чей это родитель, bok — сторона папы или мамы. */
export function sostav(bolshe = false) {
  const lyudi = [{ id: 'ya', kto: 'ya', pok: 0 }];
  for (const [bok, rod] of [['p', 'papa'], ['m', 'mama']]) {
    lyudi.push({ id: rod, kto: rod, pok: 1, bok, ot: 'ya' });
    for (const s of ['ded', 'bab']) {
      lyudi.push({ id: `${s}-${bok}`, kto: s, pok: 2, bok, ot: rod });
      if (bolshe) for (const p of ['praded', 'prabab']) lyudi.push({ id: `${p}-${s}-${bok}`, kto: p, pok: 3, bok, ot: `${s}-${bok}` });
    }
  }
  return lyudi;
}
/** Добавить брата, сестру, отчима или мачеху. */
export const eshche = (kto, id) => (kto === 'otchim' ? { id, kto, pok: 1, bok: 'm', para: 'mama' } : kto === 'machekha' ? { id, kto, pok: 1, bok: 'p', para: 'papa' } : { id, kto, pok: 0 });

export const STILI = {
  leto: { krona: '#d9efbd', kray: '#6fa94d', list: '#9ccf76', plod: '#ee5a52', stvol: '#b98553', kora: '#7c502b', trava: '#c3e59f', ramka: '#7c502b', ya: '#e8484f', kto: '#8a5a2e' },
  osen: { krona: '#ffe7b5', kray: '#d98f2f', list: '#f6ab45', plod: '#d9482f', stvol: '#a8744a', kora: '#6e4627', trava: '#e3d792', ramka: '#8a4f24', ya: '#d9482f', kto: '#8a4f24' },
  vesna: { krona: '#ffe6ee', kray: '#dd86a5', list: '#a9d98a', plod: '#ff9dbb', stvol: '#b98a68', kora: '#80583a', trava: '#c9eaa8', ramka: '#a5506f', ya: '#e0457b', kto: '#a5506f' },
  raskraska: { krona: '#ffffff', kray: '#222222', list: '#ffffff', plod: '#ffffff', stvol: '#ffffff', kora: '#222222', trava: '#ffffff', ramka: '#222222', ya: '#222222', kto: '#222222' },
  shema: { ramka: '#3d5a80', ya: '#d1495b', kto: '#3d5a80' },
};

/* ---------- Фигуры ---------- */
const f = (n) => Math.round(n * 100) / 100;
const lomanaya = (p, z = 'Z') => p.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('') + z;
const krug = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
const plashka = (x, y, w, h, r) => `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
/** Точки кривой с четырьмя опорами. */
const kriv = ([a, b, c, d], n = 18) => Array.from({ length: n + 1 }, (_, i) => { const [t, q] = [i / n, 1 - i / n]; return [0, 1].map((k) => q ** 3 * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t ** 3 * d[k]); });
/** Ветка вдоль точек: у начала шире (w1), к концу уже (w2). */
function vetka(os, w1, w2) {
  const kray = os.map(([x, y], i) => {
    const [a, b] = [os[Math.max(0, i - 1)], os[Math.min(os.length - 1, i + 1)]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = (w1 + ((w2 - w1) * i) / (os.length - 1)) / 2;
    const [nx, ny] = [(-(b[1] - a[1]) / L) * w, ((b[0] - a[0]) / L) * w];
    return [[x + nx, y + ny], [x - nx, y - ny]];
  });
  return lomanaya([...kray.map((k) => k[0]), ...kray.map((k) => k[1]).reverse()]);
}
/** Ветка снизу вверх: выходит прямо и приходит прямо. */
const vverh = (x1, y1, x2, y2) => kriv([[x1, y1], [x1, y1 + (y2 - y1) * 0.62], [x2, y2 - (y2 - y1) * 0.55], [x2, y2]]);

/** Крона: скруглённый прямоугольник с «кудрями» по краю. */
function krona(y1, y2) {
  const [cx, cy, a, b] = [105, (y1 + y2) / 2, 94, (y2 - y1) / 2 - 5];
  const p = Array.from({ length: 360 }, (_, i) => { const t = (i / 180) * Math.PI; const s = (v) => Math.sign(v) * Math.abs(v) ** (2 / 2.9); return [cx + a * s(Math.cos(t)), cy + b * s(Math.sin(t))]; });
  const put = [0];
  p.forEach((q, i) => { const n = p[(i + 1) % 360]; put.push(put[i] + Math.hypot(n[0] - q[0], n[1] - q[1])); });
  const kol = Math.round(put[360] / 27);
  return p.map(([x, y], i) => {
    const [m, n] = [p[(i + 359) % 360], p[(i + 1) % 360]];
    const L = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
    const u = ((put[i] / put[360]) * kol) % 1;
    const h = 6 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
    return [x + ((n[1] - m[1]) / L) * h, y - ((n[0] - m[0]) / L) * h];
  });
}
const vnutri = (p, x, y) => { let ok = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) ok = !ok; return ok; };
const povernut = (p, x, y, a) => p.map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
const LISTOK = [...kriv([[-4, 0], [-2, -3.1], [1.6, -2.7], [4.4, 0]], 7), ...kriv([[4.4, 0], [1.6, 2.7], [-2, 3.1], [-4, 0]], 7).slice(1, -1)];

/* ---------- Где стоят рамки ---------- */
/** Середина и радиус по поколениям, ширина подписи и сколько ей места вниз; буквы: «кто это» и имя. */
const RYADY = {
  7: { r: [[214, 25, 56, 36], [134, 23, 52, 33], [60, 19.5, 45, 33]], kto: 4, imya: 5, vys: 18, krona: [29, 176] },
  15: { r: [[234, 19, 50, 28], [176, 17, 50, 24], [124, 14, 44, 23], [80, 12, 36, 20], [38, 12, 36, 20]], kto: 3.4, imya: 4.1, vys: 13.5, krona: [20, 212] },
};

function rasstavit(lyudi) {
  const setka = RYADY[lyudi.some((q) => q.pok === 3) ? 15 : 7];
  const est = new Map(lyudi.map((q) => [q.id, q]));
  const mesto = {};
  const deti = lyudi.filter((q) => q.pok === 0);
  // Ребёнок, с которого начинается древо, стоит посередине
  const ya = deti.findIndex((q) => q.id === 'ya');
  if (ya >= 0) deti.splice(Math.floor((deti.length - 1) / 2), 0, ...deti.splice(ya, 1));
  const shag = [0, 60, 64, 62, 48, 39, 33][deti.length] ?? 33;
  const [cy0, r0, w0, vniz0] = setka.r[0];
  deti.forEach((q, i) => (mesto[q.id] = { x: 105 + (i - (deti.length - 1) / 2) * shag, y: cy0, r: Math.min(r0, shag / 2 - 2.5), w: Math.min(w0, shag - 3), vniz: vniz0 }));
  // Папина сторона слева, мамина справа; если одной стороны нет, другая встаёт посередине
  const storony = ['p', 'm'].map((bok) => lyudi.filter((q) => q.pok > 0 && q.bok === bok));
  storony.forEach((svoi, i) => {
    if (!svoi.length) return;
    const odna = !storony[1 - i].length;
    const [c, d] = odna ? [105, 36] : [i ? 153 : 57, 24];
    const naruzhu = i ? 1 : -1;
    const roditeli = svoi.filter((q) => q.pok === 1).sort((a, b) => (a.para ? 1 : 0) - (b.para ? 1 : 0));
    roditeli.forEach((q, k) => { const [y, r, w, vniz] = setka.r[1]; const dva = roditeli.length > 1; mesto[q.id] = { x: c + (dva ? (k ? d : -d) * naruzhu : 0), y, r: dva ? Math.min(r, d - 3) : r, w: dva ? Math.min(w, d * 2 - 3) : w, vniz }; });
    const dedy = svoi.filter((q) => q.pok === 2);
    // Место дедушки или бабушки остаётся за прабабушками, даже если саму рамку убрали
    const stolby = [...new Set(svoi.filter((q) => q.pok >= 2).map((q) => (q.pok === 2 ? q.id : q.ot)))];
    const gde = Object.fromEntries(stolby.map((id, k) => [id, c + (k - (stolby.length - 1) / 2) * 2 * d]));
    dedy.forEach((q) => { const [y, r, w, vniz] = setka.r[2]; mesto[q.id] = { x: gde[q.id], y, r, w, vniz }; });
    for (const id of stolby) {
      const pra = svoi.filter((q) => q.pok === 3 && q.ot === id);
      const kuda = gde[id] < 105 ? -1 : 1;
      pra.forEach((q, k) => { const [y, r, w, vniz] = setka.r[3 + k]; mesto[q.id] = { x: gde[id] + (pra.length > 1 ? (k ? -5 : 5) * kuda : 0), y, r, w, vniz, obhod: k ? kuda : 0 }; });
    }
  });
  return { setka, est, mesto };
}

/**
 * Весь лист списком фигур по порядку: { d, fill, stroke, lw, dash } — контур, { t, x, y, size, bold, color } — надпись,
 * { foto, x, y, r } — место снимка. ramki — где чья рамка, чтобы нажимать на неё в предпросмотре.
 */
export function drevo({ lyudi, stil = 'leto', foto = true, nazvanie = NAZVANIE.ru, ramok = true }) {
  const c = STILI[stil];
  const { setka, est, mesto } = rasstavit(lyudi);
  const chto = [];
  const ramki = [];
  // Подписи считаем заранее: от их высоты зависит, где листьям нельзя
  for (const q of lyudi) {
    const m = mesto[q.id];
    const uzko = Math.min(1, m.w / 36);
    const gody = q.gody?.trim();
    let k;
    let imya;
    let h;
    // Имя с девичьей фамилией и годами длинное: уменьшаем буквы, пока подпись не встанет над следующей рамкой
    for (let z = 1; ; z -= 0.05) {
      k = setka.kto * Math.max(0.82, uzko) * Math.max(0.85, z);
      imya = q.imya?.trim() ? wrap(q.imya, setka.imya * Math.max(0.8, uzko) * z, m.w - 4, 4, true) : null;
      h = Math.max(foto ? setka.vys : setka.vys * 1.45, 1.4 + (q.podpis ? k * 1.2 : 0) + (imya ? imya.lines.length * imya.size * 1.08 : 0) + (gody ? k * 1.05 : 0) + 1.5);
      if (h <= m.vniz * (foto ? 1 : 1.4) || z < 0.65) break;
    }
    const y = foto ? m.y + m.r - 3 : m.y - h / 2;
    ramki.push({ id: q.id, x: m.x, y: m.y, r: foto ? m.r : 0, pole: [m.x - m.w / 2, y, m.w, h], k, imya, gody, q });
  }
  const shema = stil === 'shema';
  /* Ветки: от ребёнка к родителям, у прабабушек вторая ветка обходит нижнюю рамку */
  const vetki = [];
  const nizRoditeley = Math.max(...ramki.filter((a) => a.q.pok === 1).map((a) => a.pole[1] + a.pole[3]), setka.r[1][0] + 10);
  const razvilka = nizRoditeley + 11;
  const tolsh = setka === RYADY[7] ? [11, 7.5, 5] : [10, 6.5, 4, 3];
  const verhnie = Math.max(...lyudi.map((q) => q.pok));
  for (const q of lyudi) {
    const m = mesto[q.id];
    if (q.pok === 0) { if (Math.abs(m.x - 105) > 1) { const verh = m.y - (foto ? m.r : 12) - 9; vetki.push([kriv([[105, verh + 16], [105, verh], [m.x, verh - 7], [m.x, m.y]]), 6, 3.6]); } continue; }
    const para = q.para && mesto[q.para];
    if (para) { vetki.push([[[para.x, para.y], [(para.x + m.x) / 2, para.y - 1.5], [m.x, m.y]], tolsh[1], tolsh[1] - 1.5]); continue; }
    const ot = q.pok > 1 && est.has(q.ot) ? mesto[q.ot] : { x: 105, y: razvilka + 12 };
    const [w1, w2] = [tolsh[q.pok - 1] ?? 3, !ramok && q.pok === verhnie ? 0.8 : tolsh[q.pok] ?? 2.6];
    if (m.obhod) { const bok = mesto[q.id].x + m.obhod * -13; vetki.push([[...kriv([[ot.x, ot.y], [ot.x, ot.y - 24], [bok, ot.y - 16], [bok, ot.y - 40]], 12), ...kriv([[bok, ot.y - 41], [bok, ot.y - 58], [m.x, m.y + 26], [m.x, m.y]], 12)], w1, w2]); } else vetki.push([vverh(ot.x, ot.y + 3, m.x, m.y), w1, w2]);
  }
  if (shema) for (const [os] of vetki) chto.push({ d: lomanaya(os, ''), stroke: '#8d9bab', lw: 0.8 });
  if (shema && ramki.some((a) => a.q.pok === 1) && ramki.some((a) => a.q.pok === 0)) chto.push({ d: `M105 ${f(razvilka + 12)}V${f(mesto[ramki.find((a) => a.q.pok === 0).id].y)}`, stroke: '#8d9bab', lw: 0.8 });
  if (!shema) {
    const kr = krona(...setka.krona);
    chto.push({ d: lomanaya(kr), fill: c.krona, stroke: c.kray, lw: 0.9 });
    chto.push({ d: 'M9 283C46 270 76 268 105 268C134 268 164 270 201 283C168 288 42 288 9 283Z', fill: c.trava, stroke: c.kray, lw: 0.7 });
    const stvol = `M78 279C93 275 95 256 96.500 ${f(razvilka + 20)}L98.500 ${f(razvilka - 2)}H111.500L113.500 ${f(razvilka + 20)}C115 256 117 275 132 279C124 280 119 278 115 281C110 278 106 279 103 283C100 279 95 279 91 281C88 279 83 280 78 279Z`;
    const vse = [stvol, ...vetki.map(([os, a, b]) => vetka(os, a, b))];
    // Сначала все контуры, потом заливка: на стыках веток не остаётся линий
    for (const d of vse) chto.push({ d, fill: c.stvol, stroke: c.kora, lw: 1.5 });
    for (const d of vse) chto.push({ d, fill: c.stvol });
    const [yk, dl] = [razvilka + 8, 262 - razvilka];
    for (const [x, a, b] of [[101, 0.05, 0.34], [108.5, 0.2, 0.5], [102.5, 0.5, 0.86], [109.5, 0.66, 0.96]]) chto.push({ d: `M${x} ${f(yk + dl * a)}C${x - 1.6} ${f(yk + dl * (a + (b - a) * 0.35))} ${x + 1.4} ${f(yk + dl * (a + (b - a) * 0.7))} ${x - 0.6} ${f(yk + dl * b)}`, stroke: c.kora, lw: 0.5 });
    /* Листья и яблочки — только на свободных местах */
    let zerno = 7;
    const sl = () => (zerno = (zerno * 16807) % 2147483647) / 2147483647;
    const zanyato = (x, y, z) => (ramok && ramki.some(({ x: a, y: b, r, pole: [p, q, w, h] }) => (r && Math.hypot(x - a, y - b) < r + z) || (x > p - z && x < p + w + z && y > q - z && y < q + h + z))) || vetki.some(([os, w]) => os.some(([a, b]) => Math.hypot(x - a, y - b) < w / 2 + z));
    const bylo = [];
    for (let i = 0; i < 900 && bylo.length < (ramok ? 74 : 120); i++) {
      const [x, y, a] = [8 + sl() * 194, setka.krona[0] + sl() * (setka.krona[1] - setka.krona[0]), sl() * Math.PI * 2];
      if (zanyato(x, y, 5.4) || bylo.some(([u, v]) => Math.hypot(x - u, y - v) < 10.5) || !Array.from({ length: 8 }, (_, k) => [x + 6 * Math.cos(k * 0.785), y + 6 * Math.sin(k * 0.785)]).every(([u, v]) => vnutri(kr, u, v))) continue;
      bylo.push([x, y]);
      if (bylo.length % 5 === 0 && stil === 'vesna') { for (let k = 0; k < 5; k++) chto.push({ d: krug(x + 2.5 * Math.cos(a + k * 1.2566), y + 2.5 * Math.sin(a + k * 1.2566), 1.9), fill: c.plod, stroke: c.kray, lw: 0.4 }); chto.push({ d: krug(x, y, 1.4), fill: '#ffe07a', stroke: c.kray, lw: 0.4 }); } else if (bylo.length % 5 === 0) {
        chto.push({ d: `M${f(x)} ${f(y - 2.4)}C${f(x + 0.2)} ${f(y - 4)} ${f(x + 0.8)} ${f(y - 4.8)} ${f(x + 1.6)} ${f(y - 5.4)}`, stroke: c.kora, lw: 0.6 }, { d: `M${f(x)} ${f(y - 2.5)}C${f(x + 1.6)} ${f(y - 4)} ${f(x + 4)} ${f(y - 3)} ${f(x + 3.7)} ${f(y - 0.2)}C${f(x + 3.4)} ${f(y + 2.4)} ${f(x + 1.4)} ${f(y + 3.8)} ${f(x)} ${f(y + 3.1)}C${f(x - 1.4)} ${f(y + 3.8)} ${f(x - 3.4)} ${f(y + 2.4)} ${f(x - 3.7)} ${f(y - 0.2)}C${f(x - 4)} ${f(y - 3)} ${f(x - 1.6)} ${f(y - 4)} ${f(x)} ${f(y - 2.5)}Z`, fill: c.plod, stroke: c.kora, lw: 0.5 });
      } else {
        const [[x1, y1], [x2, y2]] = povernut([[-5.4, 0], [2.4, 0]], x, y, a);
        chto.push({ d: lomanaya(povernut(LISTOK, x, y, a)), fill: c.list, stroke: c.kray, lw: 0.5 }, { d: `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, stroke: c.kray, lw: 0.4 });
      }
    }
    /* Трава и цветы */
    for (const x of [24, 39, 58, 72, 139, 152, 170, 187]) { const y = 279 - 9 * (1 - ((x - 105) / 96) ** 2); if (zanyato(x, y - 4, 2)) continue; chto.push({ d: `M${x - 2.4} ${f(y - 4)}Q${x - 0.6} ${f(y - 2)} ${x} ${f(y + 1)}Q${x} ${f(y - 4)} ${x + 0.6} ${f(y - 6)}M${x} ${f(y + 1)}Q${x + 1} ${f(y - 2)} ${x + 3} ${f(y - 3.6)}`, stroke: c.kray, lw: 0.6 }); }
    for (const [x, v] of [[31, 6], [48, 7], [162, 7], [179, 6]]) { const y = 277 - 9 * (1 - ((x - 105) / 96) ** 2) - v; if (zanyato(x, y, 4)) continue; chto.push({ d: `M${x} ${f(y + v + 3)}V${f(y)}`, stroke: c.kray, lw: 0.6 }); for (let k = 0; k < 5; k++) chto.push({ d: krug(x + 1.9 * Math.cos(k * 1.2566 - 1.57), y + 1.9 * Math.sin(k * 1.2566 - 1.57), 1.35), fill: c.plod, stroke: c.kora, lw: 0.35 }); chto.push({ d: krug(x, y, 1), fill: stil === 'raskraska' ? '#ffffff' : '#ffe07a', stroke: c.kora, lw: 0.35 }); }
  }
  /* Рамки и подписи */
  if (ramok) for (const { id, x, y, r, pole: [px, py, w, h], k, imya, gody, q } of ramki) {
    const cvet = id === 'ya' ? c.ya : c.ramka;
    if (r) chto.push({ d: krug(x, y, r), fill: '#ffffff' }, { foto: id, x, y, r }, { d: krug(x, y, r), stroke: cvet, lw: 1.3 });
    chto.push({ d: plashka(px, py, w, h, 3), fill: '#ffffff', stroke: cvet, lw: 0.7 });
    let y0 = py + 1.4;
    if (q.podpis) { y0 += k; chto.push({ t: q.podpis, x, y: y0, size: Math.min(k, (w - 3) / (0.53 * q.podpis.length)), color: c.kto }); y0 += k * 0.2; }
    if (imya) for (const t of imya.lines) { y0 += imya.size * 1.08; chto.push({ t, x, y: y0 - imya.size * 0.12, size: imya.size, bold: true, color: '#222222' }); } else chto.push({ d: `M${f(px + 4)} ${f(py + h - (gody ? k + 3 : 3.2))}H${f(px + w - 4)}`, stroke: stil === 'raskraska' ? '#777777' : '#b9a78f', lw: 0.35 });
    if (gody) chto.push({ t: gody, x, y: py + h - 1.9, size: Math.min(k, (w - 3) / (0.53 * gody.length)), color: '#5b5b5b' });
  }
  if (nazvanie.trim()) { const z = wrap(nazvanie, setka === RYADY[7] ? 11 : 9, 186, 1, true); chto.push({ t: z.lines.join(' '), x: 105, y: setka === RYADY[7] ? 19 : 14.5, size: z.size, bold: true, color: stil === 'raskraska' ? '#222222' : c.kto }); }
  return { chto, ramki: ramki.map(({ id, x, y, r, pole }) => ({ id, x, y, r, pole })) };
}

const xml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Те же фигуры разметкой SVG. foto(id) — ссылка на квадратный снимок или пусто. */
export const vSvg = (chto, foto = () => '') => chto.map((q, i) => {
  if (q.t) return `<text x="${f(q.x)}" y="${f(q.y)}" font-size="${f(q.size)}" font-weight="${q.bold ? 700 : 400}" text-anchor="middle" style="fill:${q.color}">${xml(q.t)}</text>`;
  if (q.foto) { const u = foto(q.foto); return u ? `<clipPath id="foto-${i}"><circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(q.r)}"/></clipPath><image href="${xml(u)}" x="${f(q.x - q.r)}" y="${f(q.y - q.r)}" width="${f(q.r * 2)}" height="${f(q.r * 2)}" clip-path="url(#foto-${i})" preserveAspectRatio="xMidYMid slice"/>` : ''; }
  return `<path d="${q.d}" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${q.lw}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
}).join('');
