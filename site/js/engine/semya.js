// Рисунок «Моя семья»: собираем людей из готовых частей и ставим рядом за руки. Части лежат в lyudi.json (scripts/lib/lyudi.mjs).
// Одни и те же линии идут на экран, в картинку и в PDF. Размеры в миллиметрах листа А4 лёжа.
import { shirina } from './shirina.js';

export const [W, H] = [297, 210];
export const PREDEL = 12; // больше людей на лист не помещается
const [BOK, NIZ, ZAGOLOVOK] = [13, 185, 23];
const TUSH = '#222222';

const smes = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
/** Буквы вместо цвета: волосы, одежда, она же темнее, низ, кожа, румянец. */
const kraski = ({ cv, co = '#8fc1ea', ck = '#ffdcc0' }) => ({ V: cv, O: co, T: smes(co, '#000000', 0.22), N: co === '#4a86c8' ? '#5b6b82' : '#4f6f9f', K: ck, R: smes(ck, '#ff5a4f', 0.42) });
const NOL = [0, 0, 1];
const vmeste = ([X, Y, K], [x, y, k]) => [X + x * K, Y + y * K, K * k];

/** Человек или зверь целиком в поле 100 × 100: части снизу вверх, где ладони, сколько места занимает. */
export function figura(D, o) {
  const kr = kraski(o);
  const p = (chasti = [], m = NOL) => chasti.map((q) => ({ ...q, m, ...(q.c ? { c: kr[q.c] ?? q.c } : {}), ...(q.lc ? { lc: kr[q.lc] ?? q.lc } : {}) }));
  const celyy = D.zveri[o.zver] ?? D.celye[o.celyy];
  if (celyy) return { chasti: p(celyy.chasti), kisti: celyy.kisti, shirina: celyy.shirina, niz: celyy.niz, verh: 2 };
  const t = D.tela[o.telo];
  const [[x, y, r], [x0, y0, r0]] = [D.golovy[o.telo], D.golovy.m];
  const k = r / r0;
  const naG = [x - x0 * k, y - y0 * k, k]; // причёски нарисованы для одной головы, остальным подходят по размеру
  const od = t.odezhda[o.odezhda];
  const v = D.volosy[o.volosy];
  const dop = (o.dop ?? []).map((i) => D.dop[i]);
  const vniz = t.ruki && o.rost > 88;
  const kisti = vniz ? t.kistiVniz : t.kisti;
  return {
    chasti: [...p((o.telo === 'd' && v.szadiD) || v.szadi, naG), ...p(od.niz), ...p(vniz ? t.rukiVniz : t.ruki), ...p(od.d), ...p(t.golova), ...p(D.lico.rumyanec, naG), ...p(v.speredi, naG), ...dop.flatMap((q) => p(q.pod, naG)), ...p(t.brovi), ...p(D.lico.glaza, naG), ...p(v.nad, naG), ...dop.flatMap((q) => p(q.d, naG))],
    kisti, shirina: [kisti[0][0] - 4.5, kisti[1][0] + 4.5], niz: 96.5, verh: o.volosy === 'puchok' || o.dop?.includes('shapka') ? -7 : 1,
  };
}

/** Люди в ряд: ладонь соседа ложится на ладонь. Возвращает места при масштабе 1 и ширину ряда. */
function ryad(lyudi) {
  const mesta = [];
  let pravo = 0;
  for (const q of lyudi) {
    const k = q.o.rost / 100;
    const { kisti: [L, P], shirina: [a, b] } = q.f;
    const pred = mesta.at(-1);
    let x = -a * k;
    if (pred) x = pred.ladon !== null && L ? pred.ladon - L[0] * k - 2.6 : pravo - (pred.ladon !== null || L ? 3 : -2) - a * k;
    mesta.push({ ...q, x, k, ladon: P ? x + P[0] * k : null });
    pravo = Math.max(pravo, x + b * k);
  }
  return { mesta, w: pravo };
}
const VZROSLYY = (o) => o.telo === 'm' || o.telo === 'zh';

/** Где кто стоит: до шести в ряд, а большая семья в два ряда, взрослые сзади. */
export function rasstavit(D, lyudi) {
  const vse = lyudi.map((o, i) => ({ o, i, f: figura(D, o) }));
  const mesto = W - 2 * BOK;
  const odin = ryad(vse);
  if (!vse.length) return { mesta: [], s: 1 };
  const postavit = ({ mesta, w }, s, niz, szadi) => mesta.map((q) => ({ i: q.i, o: q.o, f: q.f, k: q.k * s, x: (W - w * s) / 2 + q.x * s, y: niz - q.f.niz * q.k * s, niz, szadi }));
  const s1 = Math.min(1.12, mesto / odin.w);
  if (s1 >= 0.64 || vse.length < 5) return { mesta: postavit(odin, s1, NIZ, false), s: s1 };
  let szadi = vse.filter((q) => VZROSLYY(q.o));
  let speredi = vse.filter((q) => !VZROSLYY(q.o));
  if (szadi.length < 2 || speredi.length < 2) { const n = Math.ceil(vse.length / 2); [szadi, speredi] = [vse.slice(0, n), vse.slice(n)]; }
  const [A, B] = [ryad(szadi), ryad(speredi)];
  const s = Math.min(0.92, mesto / A.w, mesto / B.w);
  return { mesta: [...postavit(A, s, NIZ - 34 * s, true), ...postavit(B, s, NIZ, false)], s };
}

const seredina = (q) => q.x + ((q.f.shirina[0] + q.f.shirina[1]) / 2) * q.k;
const kegl = (t, w, bolshe, menshe) => { let size = bolshe; while (size > menshe && shirina(t, size, true) > w) size -= 0.25; return size; };

/** Части рисунка в цвете или пустые, как для раскраски: { d, m: [x, y, масштаб], fill, stroke, lw, i }. */
export const spiskom = (chasti, T = NOL, { cvetno = true, lw = 1.05, i } = {}) => chasti.flatMap((q) => {
  const el = { d: q.d, m: vmeste(T, q.m ?? NOL), ...(i === undefined ? {} : { i }) };
  if (q.blik) return { ...el, fill: '#ffffff' };
  if (q.cvet) return cvetno ? { ...el, fill: q.c } : [];
  if (q.zapl) return { ...el, fill: (cvetno && q.c) || '#ffffff' };
  if (q.ch && (cvetno || !q.c)) return { ...el, fill: q.c ?? TUSH };
  return { ...el, ...(q.ch || q.d.includes('Z') ? { fill: (cvetno && q.c) || '#ffffff' } : {}), stroke: (cvetno && q.lc) || TUSH, lw };
});

/** Весь лист списком: части людей и фона, а ещё слова { t, x, y, size }. i — номер человека, чтобы нажимать на него. */
export function sobrat(D, { lyudi, fon, nazvanie = '', podpisi = true, cvetno = true }) {
  const { mesta, s } = rasstavit(D, lyudi);
  const list = spiskom(D.fony[fon]?.chasti ?? [], NOL, { cvetno, lw: 0.9 });
  const lw = 1.05 * Math.max(0.62, Math.min(1, s));
  // взрослые рисуются раньше: ладошка ребёнка ложится сверху
  const poryadok = [...mesta].sort((a, b) => b.szadi - a.szadi || VZROSLYY(b.o) - VZROSLYY(a.o));
  for (const q of poryadok) list.push(...spiskom(q.f.chasti, [q.x, q.y, q.k], { cvetno, lw, i: q.i }));
  if (podpisi) for (const q of mesta) {
    const t = (q.o.imya ?? '').trim();
    if (!t) continue;
    const x = seredina(q);
    const w = Math.min(2 * Math.min(x, W - x) - 12, ...mesta.filter((p) => p !== q && p.szadi === q.szadi).map((p) => Math.abs(seredina(p) - x))) - 1.5; // места до соседей
    const size = kegl(t, w, 8.5 * Math.max(0.72, Math.min(1, s)), 3.4);
    list.push({ t, x, y: q.szadi ? q.niz - (q.f.niz - q.f.verh) * q.k - 2 : q.niz + 3 + size, size, i: q.i });
  }
  const z = nazvanie.trim();
  if (z) list.push({ t: z, x: W / 2, y: ZAGOLOVOK, size: kegl(z, W - 60, 15, 6), zag: true });
  return list;
}

const f = (n) => String(Math.round(n * 100) / 100);
const chisto = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Слова читаются на любом фоне: белая кайма. Название на раскраске пустое внутри, его тоже раскрашивают. */
export const bukvy = (q, cvetno) => (!cvetno && q.zag ? { vnutri: '#ffffff', kray: TUSH, lw: 1.1 } : { vnutri: TUSH, kray: '#ffffff', lw: q.size * 0.3 });
/** Лист для экрана. */
export function vSvg(list, cvetno = true) {
  const slovo = (q) => { const { vnutri, kray, lw } = bukvy(q, cvetno); return `<text x="${f(q.x)}" y="${f(q.y)}" font-size="${f(q.size)}" text-anchor="middle" font-weight="700"${q.i === undefined ? '' : ` data-chel="${q.i}"`} fill="${vnutri}" stroke="${kray}" stroke-width="${f(lw)}" stroke-linejoin="round" paint-order="stroke">${chisto(q.t)}</text>`; };
  return list.map((q) => (q.t ? slovo(q) : `<path d="${q.d}"${q.i === undefined ? '' : ` data-chel="${q.i}"`} transform="translate(${f(q.m[0])} ${f(q.m[1])}) scale(${Math.round(q.m[2] * 1e4) / 1e4})" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${f(q.lw / q.m[2])}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`)).join('');
}