// Герб семьи: щит, деление, цвета, знаки, лента с девизом. Части лежат в gerb.json (scripts/lib/gerb.mjs).
// Один и тот же список линий идёт на экран, в картинку и в PDF. Лист А4 стоя, миллиметры; щит описан в поле 120 × 140.
import { spiskom } from './semya.js';
import { shirina } from './shirina.js';

export const [W, H] = [210, 297];
const TUSH = '#222222';
const SER = W / 2;
const r2 = (n) => Math.round(n * 100) / 100;

/* ---------- Контур точками и ножницы ---------- */
/** Команды M L H V C Z; прямые режем помельче, чтобы волна и холм ложились гладко. */
export function tochki(d) {
  const o = [];
  let [x, y] = [0, 0];
  for (const [, c, s] of d.matchAll(/([MLHVC])([^A-Z]*)/g)) {
    const n = s.match(/-?\d*\.?\d+/g).map(Number);
    for (let i = 0; i < n.length; i += c === 'C' ? 6 : c === 'H' || c === 'V' ? 1 : 2) {
      const p = c === 'H' ? [n[i], y] : c === 'V' ? [x, n[i]] : c === 'C' ? n.slice(i + 4, i + 6) : n.slice(i, i + 2);
      const kol = c === 'M' ? 1 : c === 'C' ? 14 : Math.max(1, Math.ceil(Math.hypot(p[0] - x, p[1] - y) / 14));
      for (let j = 1; j <= kol; j++) {
        const [t, w] = [j / kol, 1 - j / kol];
        o.push([0, 1].map((k) => (c === 'C' ? w ** 3 * [x, y][k] + 3 * w * w * t * n[i + k] + 3 * w * t * t * n[i + 2 + k] + t ** 3 * p[k] : w * [x, y][k] + t * p[k])));
      }
      [x, y] = p;
    }
  }
  return o;
}
/** Отрезать всё, где a·x + b·y + c < 0. */
const srez = (poly, [a, b, c]) => poly.flatMap((p, i) => {
  const q = poly[(i + 1) % poly.length];
  const [u, v] = [a * p[0] + b * p[1] + c, a * q[0] + b * q[1] + c];
  const t = u / (u - v);
  return [...(u >= 0 ? [p] : []), ...((u >= 0) !== (v >= 0) ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : [])];
});
const storony = (poly) => poly.map((p, i) => [...p, ...poly[(i + 1) % poly.length]]);
export const vnutri = (poly, x, y) => storony(poly).reduce((da, [x1, y1, x2, y2]) => ((y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) ? !da : da), false);
/** Доли отрезка, где он пересекает край. */
const vstrechi = (krai, x, y, dx, dy) => krai.flatMap(([x1, y1, x2, y2]) => {
  const [ex, ey] = [x2 - x1, y2 - y1];
  const z = dx * ey - dy * ex;
  if (Math.abs(z) < 1e-9) return [];
  const t = ((x1 - x) * ey - (y1 - y) * ex) / z;
  const u = ((x1 - x) * dy - (y1 - y) * dx) / z;
  return u >= 0 && u < 1 ? [t] : [];
});
/** Какие куски прямой лежат внутри щита. */
function otrezki(poly, [x1, y1, x2, y2]) {
  const t = [0, 1, ...vstrechi(storony(poly), x1, y1, x2 - x1, y2 - y1).filter((q) => q > 0 && q < 1)].sort((a, b) => a - b);
  const tochka = (q) => [x1 + (x2 - x1) * q, y1 + (y2 - y1) * q];
  return t.slice(1).map((q, i) => [t[i], q]).filter(([a, b]) => b - a > 1e-6 && vnutri(poly, ...tochka((a + b) / 2))).map(([a, b]) => [tochka(a), tochka(b)]);
}
const put = (t, zamk = true) => `M${t.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L')}${zamk ? 'Z' : ''}`;
const szhat = (poly, k, [x0, y0]) => poly.map(([x, y]) => [x0 + (x - x0) * k, y0 + (y - y0) * k]);

/* ---------- Куда встанет знак ---------- */
const OKRUG = 0.55; // между прямоугольником и овалом: углы у знаков почти всегда пустые
const OBVOD = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; const s = (v) => Math.sign(v) * Math.abs(v) ** OKRUG; return [s(Math.cos(a)) / 2, s(Math.sin(a)) / 2]; });
/** Углы, которые смотрят внутрь поля: вырез немецкого щита, ложбинка сердца. */
function vystupy(vse) {
  const poly = vse.filter((p, i) => { const q = vse.at(i - 1); return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; }); // у сердца начало и конец контура в одной точке
  const ugol = (i) => { const [a, p, b] = [poly.at(i - 1), poly[i], poly[(i + 1) % poly.length]]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]); };
  const storona = Math.sign(poly.reduce((s, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return s + x * y2 - x2 * y; }, 0));
  return poly.filter((_, i) => ugol(i) * storona < -1e-9);
}
/** Самое просторное место для знака w × h: сначала крупной сеткой, потом всё точнее. */
export function mesto(poly, krai, w, h, meshaet) {
  const [xs, ys] = [0, 1].map((i) => poly.map((p) => p[i]));
  const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let luchshee = [-1, (x1 + x2) / 2, (y1 + y2) / 2];
  const ugly = [...vystupy(poly), ...(meshaet ?? [])];
  const [x0, y0] = [luchshee[1], luchshee[2]];
  const proba = (x, y) => {
    if (!vnutri(poly, x, y) || (meshaet && vnutri(meshaet, x, y))) return;
    let k = Infinity;
    for (const [a, b] of OBVOD) for (const t of vstrechi(krai, x, y, a * w, b * h)) if (t > -1e-6 && t < k) k = t; // точка на самом краю не годится: там t — ноль
    for (const [px, py] of ugly) k = Math.min(k, (Math.abs((2 * (px - x)) / w) ** (2 / OKRUG) + Math.abs((2 * (py - y)) / h) ** (2 / OKRUG)) ** (OKRUG / 2));
    const ochki = k * (1 - 0.0016 * Math.hypot(x - x0, y - y0)); // при равных местах ближе к середине
    if (ochki > luchshee[0]) luchshee = [ochki, x, y, k];
  };
  const kol = 5;
  for (let i = -kol; i <= kol; i++) for (let j = -kol; j <= kol; j++) proba(x0 + (i * (x2 - x1)) / (2 * kol + 1), y0 + (j * (y2 - y1)) / (2 * kol + 1));
  for (let shag = Math.max(x2 - x1, y2 - y1) / 22; shag > 0.4; shag /= 2) { const [, x, y] = luchshee; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) proba(x + i * shag, y + j * shag); }
  return { x: luchshee[1], y: luchshee[2], k: luchshee[3] ?? 0 };
}
/** Поле на n частей под n знаков: в ряд, столбиком или два сверху и один снизу. */
function razdelit(poly, n, vdol) {
  if (n < 2) return [poly];
  const porovnu = (q, m, [a, b]) => { const v = q.map(([x, y]) => a * x + b * y); const [ot, d] = [Math.min(...v), (Math.max(...v) - Math.min(...v)) / m]; return Array.from({ length: m }, (_, i) => srez(srez(q, [a, b, -(ot + d * i)]), [-a, -b, ot + d * (i + 1)])); };
  if (vdol) return porovnu(poly, n, vdol);
  const [w, h] = [0, 1].map((i) => { const v = poly.map((p) => p[i]); return Math.max(...v) - Math.min(...v); });
  if (w > h * 1.6 || (n === 2 && w > h * 0.7)) return porovnu(poly, n, [1, 0]);
  if (h > w * 1.5 || n === 2) return porovnu(poly, n, [0, 1]);
  const [verh, niz] = porovnu(poly, 2, [0, 1]);
  return [...porovnu(verh, 2, [1, 0]), niz];
}

const bukvaIz = (o) => [...(o.bukva ?? '').trim()].slice(0, 3).join('');
/** Буква фамилии или номер класса — тоже знак, ширина зависит от того, что написали. */
const znakIz = (D, o, z) => { if (z !== 'bukva') return D.figury[z]; const b = bukvaIz(o); return b ? { bukva: b, ramka: [0, -70, shirina(b, 100, true), 70] } : undefined; };

const IZGIB = { volna: (x) => 3.4 * Math.sin(((x - 60) / 120) * Math.PI * 5), holm: (x) => 14 * ((x - 60) / 60) ** 2 };
const SERED = [60, 66];
export const SKOLKO = [1, 2, 3];
const pamyat = new Map();
/** Поля щита: контуры, линии между ними и места знаков. Всё в поле 120 × 140. */
export function uchastki(D, o) {
  const del = D.deleniya[o.delenie];
  const shchit = tochki(D.shchity[o.shchit].d);
  const celyy = o.kayma ? szhat(shchit, 0.87, SERED) : shchit;
  const g = IZGIB[del.izgib] ?? (() => 0);
  const tuda = (t) => t.map(([x, y]) => [x, y - g(x)]);
  const obratno = (t) => t.flatMap((p, i) => { const q = t[(i + 1) % t.length]; const kol = del.izgib && i < t.length && Math.abs(p[1] - q[1]) < 1e-6 && Math.abs(p[0] - q[0]) > 15 ? 48 : 1; return Array.from({ length: kol }, (_, j) => { const x = p[0] + ((q[0] - p[0]) * j) / kol; return [x, p[1] + g(x)]; }); });
  const osnova = tuda(celyy);
  const shchitok = del.polya.at(-1).vnutri ? szhat(shchit, del.polya.at(-1).vnutri, [60, 63]) : null;
  const linii = del.linii.flatMap((l) => otrezki(osnova, l)).map((t) => { const p = obratno([...t, t[1]]); return put(p.slice(0, p.length - (del.izgib ? 1 : 0)), false); });
  const polya = del.polya.map((q, i) => {
    const kuski = q.vnutri ? [shchitok] : q.okna.map((okno) => obratno(okno.reduce(srez, osnova)));
    const svoy = o.polya[i] ?? {};
    const n = q.tolko ? (q.tolko.includes(svoy.n) ? svoy.n : q.tolko[0] ?? 0) : svoy.n ?? q.n ?? 1;
    const znak = n && znakIz(D, o, svoy.z);
    let mesta = [];
    if (znak) {
      const [x, y, w, h] = znak.ramka;
      const klyuch = [o.shchit, o.delenie, !!o.kayma, i, n, r2(w / h)].join();
      if (!pamyat.has(klyuch)) {
        const chasti = kuski.length === n ? kuski : razdelit(kuski[0], n, q.vdol);
        const m = chasti.map((p) => mesto(p, [...storony(p), ...(shchitok && !q.vnutri ? storony(shchitok) : [])], w / Math.max(w, h), h / Math.max(w, h), q.vnutri ? null : shchitok));
        pamyat.set(klyuch, { m, k: Math.min(...m.map((p) => p.k)) });
      }
      const { m, k } = pamyat.get(klyuch);
      const s = (k / Math.max(w, h)) * (n > 1 ? 0.8 : 0.84);
      mesta = m.map((p) => [p.x - (x + w / 2) * s, p.y - (y + h / 2) * s, s]);
    }
    return { d: kuski.map((t) => put(t)).join(''), kuski, mesta, znak };
  });
  return { polya, linii, shchitok: shchitok && put(shchitok), celyy };
}

/* ---------- Знаки ---------- */
const METALL = { zoloto: '#ffd34d', serebro: '#ffffff' };
/** Как на старинных гербах: вся фигура одного цвета, линии остаются. */
const odnim = (chasti, c) => chasti.filter((q) => !q.cvet).map((q) => (q.blik || (q.ch && !q.c) ? q : { ...q, ...(q.c || q.d.includes('Z') ? { c } : {}), lc: undefined }));
/** Знак в точке T: белая кайма видна на любом поле. zerkalo — отражение. */
function postavit(chasti, T, { cvetno, lw, krasit, zerkalo, i, kayma = 1.1 }) {
  const vid = METALL[krasit] ? odnim(chasti, METALL[krasit]) : chasti;
  const list = spiskom(vid, T, { cvetno, lw, i });
  const obvodka = cvetno && kayma ? list.filter((q) => q.stroke).map(({ d, m }) => ({ d, m, stroke: '#ffffff', lw: lw + 2 * kayma, ...(i === undefined ? {} : { i }) })) : [];
  return [...obvodka, ...list].map((q) => (zerkalo ? { ...q, zerkalo } : q));
}

/* ---------- Лента: буквы стоят по дуге ---------- */
const [RAD, POLOV] = [330, 9];
const naDuge = (y, r, gr) => { const a = (gr * Math.PI) / 180; return [SER + r * Math.sin(a), y - RAD + r * Math.cos(a)]; };
function lentaS(y, c, slova, cvetno = true) {
  const p = (r, gr) => naDuge(y, RAD + r, gr).map(r2).join(' ');
  const poloska = (a, b, v, vyrez = '') => { const [R1, R2] = [RAD + v - POLOV, RAD + v + POLOV]; return `M${p(v - POLOV, a)}A${R1} ${R1} 0 0 0 ${p(v - POLOV, b)}${vyrez && b > 0 ? `L${p(v, b - 1.7)}` : ''}L${p(v + POLOV, b)}A${R2} ${R2} 0 0 1 ${p(v + POLOV, a)}${vyrez && a < 0 ? `L${p(v, a + 1.7)}` : ''}Z`; };
  const [T0, T1, T2] = [12, 9.6, 16.2];
  const list = [poloska(-T2, -T1, 6, 'v'), poloska(T1, T2, 6, 'v')].map((d) => ({ d, fill: c, stroke: TUSH, lw: 0.9 }));
  list.push({ d: [-1, 1].map((z) => `M${p(POLOV, z * T0)}L${p(POLOV, z * T1)}L${p(POLOV + 6, z * T1)}Z`).join(''), fill: !cvetno ? '#ffffff' : c === '#ffffff' ? '#c9ced4' : smes(c, 0.35), stroke: TUSH, lw: 0.9 });
  list.push({ d: poloska(-T0, T0, 0), fill: c, stroke: TUSH, lw: 0.9 });
  const m = list.map((q) => ({ ...q, m: [0, 0, 1] }));
  const t = slova.trim();
  if (!t) return m;
  const mesta = 2 * RAD * Math.sin((T0 * Math.PI) / 180) - 9;
  const size = Math.min(9.4, (9.4 * mesta) / shirina(t, 9.4, true));
  let s = -shirina(t, size, true) / 2;
  for (const b of t) {
    const w = shirina(b, size, true);
    const gr = ((s + w / 2) / (RAD + size * 0.35)) * (180 / Math.PI);
    const [x, yb] = naDuge(y, RAD + size * 0.35, gr);
    if (b !== ' ') m.push({ t: b, x, y: yb, size, ug: -gr });
    s += w;
  }
  return m;
}
const smes = (c, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;

/* ---------- Весь герб ---------- */
const kegl = (t, w, bolshe) => Math.min(bolshe, (bolshe * w) / shirina(t, bolshe, true));
/** Где щит на листе и какого он размера. Без названия и без ленты он становится посередине. */
export function razmery(D, o) {
  const nad = D.nad[o.nad];
  const K = (D.vokrug[o.vokrug]?.z ? 0.9 : 1.0667);
  const [verh, niz] = [(nad?.h ?? 4) + (o.shchit === 'dom' ? 14 * K : 0), 140 * K + (o.lenta ? 32 : 2)];
  const pole = [o.nazvanie?.trim() ? 38 : 12, H - 14];
  const y0 = pole[0] + Math.max(0, (pole[1] - pole[0] - verh - niz) / 2) + verh;
  return { K, x0: SER - 60 * K, y0, ot: y0 - verh, doo: y0 + niz };
}
/** o: shchit, delenie, polya: [{ c, z, n, k }], kayma, nad, vokrug, nazvanie, lenta (цвет или пусто), deviz, cvetno. */
export function sobrat(D, o) {
  const cvetno = o.cvetno !== false;
  const { K, x0, y0 } = razmery(D, o);
  const T = [x0, y0, K];
  const vMeste = ([x, y, k]) => [x0 + x * K, y0 + y * K, k * K];
  const belyy = (c) => (cvetno ? c : '#ffffff');
  const { polya, linii, shchitok, celyy } = uchastki(D, o);
  const [nad, vokrug] = [D.nad[o.nad], D.vokrug[o.vokrug]];
  const list = [];
  const kusok = (chasti, x, y, k = 1, q = {}) => list.push(...postavit(chasti, [x, y, k], { cvetno, lw: 0.9, kayma: 0, ...q }));
  if (vokrug?.szadi) for (const zerkalo of [false, true]) kusok(vokrug.szadi, SER, y0, 1, { zerkalo });
  const verh = y0 + ({ germ: 4, krug: 4, serdce: 9, dom: -14 }[o.shchit] ?? 0) * K;
  if (nad?.szadi) kusok(nad.szadi, SER, nad.plechi ? y0 + (D.shchity[o.shchit].plechi ?? 0) * K : verh);

  const kontur = D.shchity[o.shchit].d;
  list.push({ d: kontur, m: T, fill: belyy(o.kayma || '#ffffff') });
  polya.forEach((q, i) => list.push({ d: q.d, m: T, fill: belyy(o.polya[i]?.c ?? '#ffffff'), i }));
  for (const d of linii) list.push({ d, m: T, stroke: TUSH, lw: 0.9 });
  if (o.kayma) list.push({ d: kontur, m: [x0 + 60 * K * 0.13, y0 + 66 * K * 0.13, K * 0.87], stroke: TUSH, lw: 0.9 });
  if (shchitok) list.push({ d: shchitok, m: T, fill: belyy(o.polya[polya.length - 1]?.c ?? '#ffffff'), stroke: TUSH, lw: 1.1, i: polya.length - 1 });
  polya.forEach((q, i) => {
    const { k: krasit } = o.polya[i] ?? {};
    for (const m of q.mesta.map(vMeste)) {
      if (q.znak.bukva) list.push({ t: q.znak.bukva, x: m[0] + (q.znak.ramka[2] / 2) * m[2], y: m[1], size: 100 * m[2], znak: METALL[krasit] ?? '#ffffff', i });
      else list.push(...postavit(q.znak.chasti, m, { cvetno, lw: 0.85, krasit, i }));
    }
  });
  list.push({ d: kontur, m: T, stroke: TUSH, lw: 1.9 });

  if (nad?.speredi) kusok(nad.speredi, SER, nad.plechi ? y0 + (D.shchity[o.shchit].plechi ?? 0) * K : verh);
  const znakNad = (id, x, y, visota, zerkalo) => { const { ramka: [a, b, w, h], chasti } = D.figury[id]; const k = Math.min(visota / h, (visota * 1.35) / w); kusok(chasti, SER + x - (zerkalo ? -1 : 1) * (a + w / 2) * k, verh + y - (b + h) * k, k, { zerkalo }); };
  if (nad?.z) znakNad(nad.z, 0, -2.5, nad.h - 5);
  for (const q of nad?.znaki ?? []) znakNad(q.z, q.x, -3, 27, q.zerkalo);
  if (vokrug?.z) {
    const { ramka: [a, b, w, h], chasti } = D.figury[vokrug.z];
    const k = Math.min(48 / w, 70 / h);
    const krai = Math.max(...[0.35, 0.55, 0.75].map((d) => Math.max(...vstrechi(storony(celyy), 60, (122 - h * k * d) / K, 1, 0)))) * K;
    const x = Math.max(krai - 6, 100 - 48 - (W / 2 - 100) - 6);
    for (const zerkalo of [false, true]) kusok(chasti, SER + (zerkalo ? -1 : 1) * (x - a * k), y0 + 122 - (b + h) * k, k, { zerkalo, kayma: 0.8 });
  }
  if (o.lenta) list.push(...lentaS(y0 + 140 * K + 13, belyy(o.lenta), o.deviz ?? '', cvetno));
  const z = o.nazvanie?.trim();
  if (z) list.push({ t: z, x: SER, y: 28, size: kegl(z, W - 36, 13), zag: true });
  return list;
}

/* ---------- Что значит герб ---------- */
const S_BOLSHOY = (s) => s[0].toUpperCase() + s.slice(1);
/** Строки рассказа о гербе; у каждой есть образец: цвет, знак или лента. */
export function opisanie(D, o) {
  const [iz, bylo] = [[], new Set()];
  const dobavit = (id, t, q) => { if (bylo.has(id)) return; bylo.add(id); iz.push({ t, ...q }); };
  const { polya } = uchastki(D, o);
  for (const { c } of [...polya.map((_, i) => o.polya[i] ?? {}), { c: o.kayma }]) if (D.cveta[c]) dobavit(c, `${S_BOLSHOY(D.cveta[c].n)} цвет — ${D.cveta[c].s}.`, { c });
  const klass = o.tema === 'klass';
  const znak = (z, im = D.figury[z].n) => {
    if (z === 'bukva') return dobavit(z, klass ? `«${bukvaIz(o)}» — это наш класс.` : `Буква «${bukvaIz(o)}» — начало нашей фамилии.`, { bukva: bukvaIz(o) });
    const q = D.figury[z];
    return dobavit(z, `${im} — ${q.s}. ${(klass && q.tk) || q.t}`, { z });
  };
  polya.forEach((q, i) => { if (q.mesta.length) znak(o.polya[i].z); });
  const nad = D.nad[o.nad];
  if (nad) { if (nad.z) znak(nad.z, `${D.figury[nad.z].n} над щитом`); else dobavit(`nad-${o.nad}`, `${nad.im} — ${nad.s}. ${(klass && nad.tk) || nad.t}`, { ukr: nad }); }
  const vokrug = D.vokrug[o.vokrug];
  if (vokrug) { if (vokrug.z) znak(vokrug.z, vokrug.im); else dobavit(`v-${o.vokrug}`, `${vokrug.im} — ${vokrug.s}. ${(klass && vokrug.tk) || vokrug.t}`, { ukr: vokrug, dvoe: true }); }
  if (o.lenta && o.deviz?.trim()) dobavit('deviz', `Наш девиз: «${o.deviz.trim().replace(/[«»"]/g, '')}».`, { lenta: o.lenta });
  return iz;
}
/** Маленький образец вокруг точки x, y: цвет щитком, знак, украшение или лента. */
export function obrazec(D, q, x, y, storona, cvetno = true, lw = 0.5) {
  const stavim = (chasti, [a, b, w, h], zerkalo) => { const k = storona / Math.max(w, h); return postavit(chasti, [x - (zerkalo ? -1 : 1) * (a + w / 2) * k, y - (b + h / 2) * k, k], { cvetno, lw: q.dvoe ? lw * 0.4 : lw, kayma: 0, zerkalo }); }; // у венка листья мелкие, толстая линия их съест
  const znak = (z) => stavim(D.figury[z].chasti, D.figury[z].ramka);
  if (q.bukva) { const size = Math.min(storona * 0.95, (storona * storona) / shirina(q.bukva, storona, true)); return [{ t: q.bukva, x, y: y + size * 0.35, size, znak: '#ffd34d' }]; }
  if (q.z) return znak(q.z);
  if (q.ukr?.ik) return znak(q.ukr.ik);
  if (q.ukr) return (q.dvoe ? [false, true] : [false]).flatMap((zerkalo) => stavim([...(q.ukr.szadi ?? []), ...(q.ukr.speredi ?? [])], q.ukr.ramka, zerkalo));
  if (q.lenta) return lentaS(0, cvetno ? q.lenta : '#ffffff', '', cvetno).map((p) => { const k = (storona * 1.15) / 184; return { ...p, m: [x - SER * k, y + 3 * k, k], lw }; });
  if (q.c) return [{ d: D.shchity.fr.d, m: [x - (60 * storona) / 140, y - storona / 2, storona / 140], fill: cvetno ? q.c : '#ffffff', stroke: TUSH, lw }];
  return [];
}
/** Перенос по словам. */
export function stroki(t, size, w, zhirnyy = false) {
  const o = [''];
  for (const s of t.split(/\s+/)) { const p = `${o.at(-1)} ${s}`.trim(); if (!o.at(-1) || shirina(p, size, zhirnyy) <= w) o[o.length - 1] = p; else o.push(s); }
  return o;
}
/** Второй лист: образец и слева направо рассказ. teksty — строки человека, если он их поправил. */
export function listZnacheniy(D, o, teksty) {
  const cvetno = o.cvetno !== false;
  const auto = opisanie(D, o);
  const nachalo = (t) => t.split(/ — |:/)[0].trim().toLowerCase(); // строку поправили, а образец у неё прежний
  const vse = teksty ? teksty.map((t, i) => ({ ...(auto.find((q) => nachalo(q.t) === nachalo(t)) ?? (teksty.length === auto.length ? auto[i] : {})), t })) : auto;
  const list = [{ t: 'Что значит наш герб', x: SER, y: 30, size: 11 }];
  const z = o.nazvanie?.trim();
  if (z) list.push({ t: z, x: SER, y: 40, size: kegl(z, W - 60, 6.4) });
  const shag = Math.min(24, 232 / Math.max(1, vse.length));
  const storona = Math.min(18, shag - 3);
  vse.forEach((q, i) => {
    const y = 48 + shag * i;
    const [x, seredina] = [32, y + shag / 2];
    list.push(...obrazec(D, q, x, seredina, storona, cvetno));
    let size = 6;
    while (size > 3.6 && stroki(q.t, size, 142).length * size * 1.25 > shag - 1) size -= 0.2;
    const s = stroki(q.t, size, 142);
    s.forEach((t, j) => list.push({ t, x: 47, y: seredina + size * 0.35 + (j - (s.length - 1) / 2) * size * 1.25, size, sleva: true }));
  });
  return list;
}

/** Имя файла готового герба: gerb-semi-lev, gerb-5-klassa. */
export const faylGerba = (tema, id) => (tema !== 'klass' ? `gerb-semi-${id}` : id.startsWith('klass-') ? `gerb-${id.slice(6)}-klassa` : `gerb-klassa-${id}`);

/* ---------- Придумать за человека ---------- */
/** Цвета полей буквами: А — густой, Б — светлый, В — ещё один; соседи всегда разные. */
const UZOR = { celyy: 'А', rassechyon: 'АБ', peresechyon: 'АБ', skoshen: 'АБ', chetyre: 'АББА', dva_odin: 'АБВ', odin_dva: 'БАВ', vilka: 'АБВ', glava: 'АБ', poyas: 'АБА', stolb: 'АББ', perevyaz: 'АБА', stropilo: 'АБВ', shchitok: 'АББАВ', volna: 'БА', holm: 'БА' };
const GUSTYE = ['#e0354a', '#4a86c8', '#8cc573', '#b89be0', '#f59a3c'];
const SVETLYE = ['#ffd34d', '#ffffff', '#a9d5f2', '#ffb3c6'];
const kidat = (kub) => (a) => a[Math.min(a.length - 1, Math.floor(kub() * a.length))];
const bezPovtora = (iz, a, bylo) => { const svezhie = a.filter((q) => !bylo.includes(q)); const q = iz(svezhie.length ? svezhie : a); bylo.push(q); return q; };
/** Полей стало больше — новые получают цвет и знак, которых на щите ещё нет. */
export function dopolnit(D, o, kub = Math.random) {
  const iz = kidat(kub);
  const [znaki, cveta] = [['bukva', ...o.polya.map((q) => q.z)], o.polya.map((q) => q.c)];
  const polya = [...o.polya];
  while (polya.length < D.deleniya[o.delenie].polya.length) polya.push({ c: bezPovtora(iz, [...SVETLYE, ...GUSTYE], cveta), z: bezPovtora(iz, D.gruppy[o.tema === 'klass' ? 'shkola' : 'dom'].idy, znaki) });
  return { ...o, polya };
}
/** Новый герб целиком. kub — случайное число от 0 до 1. */
export function sluchaynyy(D, tema, kub = Math.random) {
  const iz = kidat(kub);
  const [shchit, delenie] = [D.shchity, D.deleniya].map((q) => iz(Object.keys(q)));
  const [a, b] = [iz(GUSTYE), iz(SVETLYE)];
  const cveta = { А: a, Б: b, В: iz([...GUSTYE, ...SVETLYE].filter((c) => c !== a && c !== b)) };
  const [glavnaya, ...drugie] = tema === 'klass' ? ['shkola', 'zveri', 'uvlechenie', 'priroda', 'starina'] : ['dom', 'zveri', 'priroda', 'uvlechenie', 'delo'];
  const znaki = ['bukva'];
  const polya = [...UZOR[delenie]].map((v, i) => { const q = D.deleniya[delenie].polya[i]; return { c: cveta[v], z: bezPovtora(iz, D.gruppy[i ? iz(drugie) : glavnaya].idy, znaki), ...(q.tolko ? { n: iz(q.tolko) } : {}) }; });
  return { shchit, delenie, polya, nad: shchit === 'dom' ? '' : iz(['', ...Object.keys(D.nad)]), vokrug: iz(['', 'lavr', ...Object.keys(D.vokrug)]), kayma: kub() < 0.15 ? a : '', lenta: iz(D.lenty), deviz: iz(D.devizy[tema]) };
}

/* ---------- На экран ---------- */
const chisto = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Название раскраски пустое внутри: его тоже раскрашивают. */
export const bukvy = (q, cvetno) => (q.znak ? { vnutri: cvetno ? q.znak : '#ffffff', kray: TUSH, lw: r2(Math.max(0.7, q.size * 0.06)) } : q.zag && !cvetno ? { vnutri: '#ffffff', kray: TUSH, lw: 0.9 } : { vnutri: TUSH });
export function vSvg(list, cvetno = true) {
  const slovo = (q) => { const { vnutri: v, kray, lw } = bukvy(q, cvetno); return `<text ${q.ug ? `transform="translate(${r2(q.x)} ${r2(q.y)}) rotate(${r2(q.ug)})"` : `x="${r2(q.x)}" y="${r2(q.y)}"`} font-size="${r2(q.size)}"${q.i === undefined ? '' : ` data-pole="${q.i}"`}${q.sleva ? '' : ' text-anchor="middle" font-weight="700"'} fill="${v}"${kray ? ` stroke="${kray}" stroke-width="${lw}" stroke-linejoin="round" paint-order="stroke"` : ''}>${chisto(q.t)}</text>`; };
  return list.map((q) => (q.t ? slovo(q) : `<path d="${q.d}"${q.i === undefined ? '' : ` data-pole="${q.i}"`} transform="translate(${r2(q.m[0])} ${r2(q.m[1])}) scale(${q.zerkalo ? '-' : ''}${Math.round(q.m[2] * 1e4) / 1e4} ${Math.round(q.m[2] * 1e4) / 1e4})" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${r2(q.lw / q.m[2])}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`)).join('');
}
