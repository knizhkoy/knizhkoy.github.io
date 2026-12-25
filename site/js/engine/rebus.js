// Ребусы: слово раскладывается на картинки, буквы, числа и ноты. Один и тот же ребус идёт на экран, в картинку и в PDF.
// Картинки R: { слово: { x: [левый край, правый край], ch: части рисунка } }, поле рисунка 100 × 100.
// Части ребуса:
//   { k: 'кот', a, b, zam: ['к', 'т'], pere } — картинка; a и b — сколько букв убрать в начале и в конце, zam — замена буквы, pere — вверх ногами
//   { t: 'шк' } — буквы; { n: 100 } — число; { nota: 'ми' }
//   { v: 'о', x: часть } — «в О»: часть внутри буквы; { na: X, x: часть } — «на X»: часть стоит на X; { pod: X, x: часть } — «под X»: часть под X
import { shirina } from './shirina.js';
import { spiskom } from './semya.js';

export const CHISLA = { 1: 'один', 2: 'два', 3: 'три', 5: 'пять', 6: 'шесть', 7: 'семь', 8: 'восемь', 10: 'десять', 40: 'сорок', 100: 'сто' };
export const NOTY = ['до', 'ре', 'ми', 'фа', 'соль', 'ля', 'си'];
/** В ребусах «ё» и «е» — одна буква. */
export const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
const naoborot = (s) => [...s].reverse().join('');

/* ---------- Запись одной строкой: «'кот:к=т '' ~нос +шк #100 @ми в(о|+да) на(+г|+рада) под(+у|+шка)» ---------- */

const CHAST = /^(в|на|под)\((.+?)\|(.+)\)$/;
function izZapisi(s) {
  const p = s.match(CHAST);
  if (p) return p[1] === 'в' ? { v: p[2], x: izZapisi(p[3]) } : { [p[1] === 'на' ? 'na' : 'pod']: izZapisi(p[2]), x: izZapisi(p[3]) };
  if (s[0] === '+') return { t: s.slice(1) };
  if (s[0] === '#') return { n: Number(s.slice(1)) };
  if (s[0] === '@') return { nota: s.slice(1) };
  const [, pere, a, k, z, b] = s.match(/^(~?)('*)([а-яё]+)(:[а-яё]=[а-яё])?('*)$/) ?? [];
  if (!k) throw new Error(`не понимаю часть ребуса «${s}»`);
  return { k, a: a.length, b: b.length, ...(pere ? { pere: true } : {}), ...(z ? { zam: [z[1], z[3]] } : {}) };
}
export const razbor = (zapis) => zapis.trim().split(/\s+/).map(izZapisi);
const vZapis = (q) => q.v ? `в(${q.v}|${vZapis(q.x)})` : q.na ? `на(${vZapis(q.na)}|${vZapis(q.x)})` : q.pod ? `под(${vZapis(q.pod)}|${vZapis(q.x)})` : q.t ? `+${q.t}` : q.n ? `#${q.n}` : q.nota ? `@${q.nota}` : `${q.pere ? '~' : ''}${"'".repeat(q.a)}${q.k}${q.zam ? `:${q.zam.join('=')}` : ''}${"'".repeat(q.b)}`;
export const zapis = (chasti) => chasti.map(vZapis).join(' ');

/* ---------- Чтение ---------- */

const chitatChast = (q) => {
  if (q.v) return `в${q.v}${chitatChast(q.x)}`;
  if (q.na) return `на${chitatChast(q.na)}${chitatChast(q.x)}`;
  if (q.pod) return `под${chitatChast(q.pod)}${chitatChast(q.x)}`;
  if (q.t) return q.t;
  if (q.n) return CHISLA[q.n];
  if (q.nota) return q.nota;
  let s = q.pere ? naoborot(q.k) : q.k;
  s = s.slice(q.a, s.length - q.b);
  return q.zam ? norm(s).replaceAll(norm(q.zam[0]), q.zam[1]) : s;
};
/** Что получится, если прочитать ребус. */
export const prochitat = (chasti) => chasti.map(chitatChast).join('');
/** Какие картинки в ребусе. */
export const kartinki = (chasti) => chasti.flatMap((q) => (q.k ? [q.k] : [q.na, q.pod, q.x].filter(Boolean).flatMap((x) => kartinki([x]))));

/* ---------- Составить ---------- */

/** Что разрешено на каждом уровне: сколько запятых с одной стороны и какие хитрости. Меньше число — охотнее берём. */
export const UROVNI = {
  1: { imya: 'лёгкий', zap: 1, n: 0.9 },
  2: { imya: 'средний', zap: 2, n: 0.6 },
  3: { imya: 'трудный', zap: 3, n: 0.6, zam: 0.8, pere: 0.75, nota: 0.75, v: 0.3, na: 0.35 },
};
/** Эти картинки вверх ногами выглядят так же: переворачивать их нечестно. */
const KRUGLYE = new Set('мяч луна солнце сушка монета шина колесо ромашка клевер конфета кость рама ковёр пончик кольцо звезда глаз компас руль лёд рот лом лента перо'.split(' '));
/** Одинаковые случайные числа для одного и того же слова и номера: ребус можно открыть снова. */
const sluchay = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };

/** Все способы показать кусок слова одной частью: [цена, часть]. */
function sposoby(kusok, slova, u, celoe) {
  const out = [];
  const L = kusok.length;
  const n = norm(kusok);
  const [chislo] = Object.entries(CHISLA).find(([, s]) => s === n) ?? [];
  if (chislo) out.push([u.n, { n: Number(chislo) }]);
  if (u.nota && NOTY.includes(n)) out.push([u.nota, { nota: n }]);
  if (L <= 3) out.push([1.15 + (L - 1) * 0.75, { t: kusok }]);
  if (L < 2) return out;
  for (const k of slova) {
    if (k.length < L || k.length > L + 2 * u.zap || norm(k) === celoe) continue;
    for (const pere of u.pere && !KRUGLYE.has(k) ? [false, true] : [false]) {
      const w = norm(pere ? naoborot(k) : k);
      for (let a = 0; a <= Math.min(u.zap, k.length - L); a++) {
        const b = k.length - L - a;
        if (b > u.zap || a + b > L + 1 || (u.zap === 1 && a + b > 1)) continue;
        const s = w.slice(a, a + L);
        const cena = 1 + (a + b) * 0.34 + (a && b ? 0.25 : 0) - L * 0.16 + (pere ? u.pere : 0);
        if (s === n) { if (!(pere && s === naoborot(s))) out.push([cena, { k, a, b, ...(pere ? { pere } : {}) }]); continue; }
        if (!u.zam || a + b > 1) continue;
        const i = [...s].findIndex((c, j) => c !== n[j]);
        const bukva = (pere ? naoborot(k) : k)[a + i]; // под картинкой с «ё» так и пишем: Ё = М
        if (s.replaceAll(s[i], n[i]) === n && !(bukva === 'ё' && s.replace(s[i], '').includes('е'))) out.push([cena + u.zam, { k, a, b, zam: [bukva, n[i]], ...(pere ? { pere } : {}) }]);
      }
    }
  }
  return out;
}

/** Ребусы к слову, лучшие первыми. slova — слова, к которым есть картинки; nomer — другой набор случайных предпочтений. */
export function sostavit(slovo, slova, { uroven = 2, nomer = 0, skolko = 6 } = {}) {
  const s = slovo.toLowerCase().replace(/[^а-яё]/g, '');
  if (s.length < 2) return [];
  const u = UROVNI[uroven];
  const r = sluchay(`${s}${uroven}${nomer}`);
  const lyubov = new Map(slova.map((k) => [k, nomer ? r() * 0.9 : 0])); // в другом варианте нравятся другие картинки
  const celoe = norm(s);
  const zaran = new Map();
  const vse = (i, j) => { const q = `${i}-${j}`; if (!zaran.has(q)) zaran.set(q, sposoby(s.slice(i, j), slova, u, celoe).map(([c, x]) => [c + (x.k ? lyubov.get(x.k) : 0), x]).sort((a, b) => a[0] - b[0]).slice(0, 14)); return zaran.get(q); };
  const luchshie = Array.from({ length: s.length + 1 }, () => []);
  luchshie[0] = [{ cena: 0, chasti: [], est: '' }];
  const dobavit = (j, q) => { luchshie[j].push(q); };
  for (let i = 0; i < s.length; i++) {
    luchshie[i] = luchshie[i].sort((a, b) => a.cena - b.cena).slice(0, 24);
    for (const p of luchshie[i]) {
      const shag = (j, cena, ...chasti) => { const novye = kartinki(chasti); if (novye.some((k) => p.est.includes(`|${k}|`)) || (p.chasti.at(-1)?.t && chasti[0].t)) return; dobavit(j, { cena: p.cena + cena, chasti: [...p.chasti, ...chasti], est: `${p.est}${novye.map((k) => `|${k}|`).join('')}` }); };
      for (let j = i + 1; j <= s.length; j++) for (const [c, x] of vse(i, j)) shag(j, c, x);
      if (u.v && s.startsWith('во', i)) for (let j = i + 3; j <= s.length; j++) for (const [c, x] of vse(i + 2, j)) if (!x.zam && !x.pere) shag(j, c + u.v, { v: 'о', x });
      if (u.na) for (const [predlog, dl] of [['на', 2], ['под', 3]]) if (norm(s).startsWith(predlog, i)) for (let m = i + dl + 1; m <= Math.min(i + dl + 3, s.length - 1); m++) for (let j = m + 1; j <= s.length; j++) for (const [c, x] of vse(m, j)) if (!x.zam && !x.pere) shag(j, c + 0.9 + u.na, { [predlog === 'на' ? 'na' : 'pod']: { t: s.slice(i + dl, m) }, x });
    }
  }
  const byli = new Set();
  return luchshie[s.length]
    .filter((q) => q.est || q.chasti.some((x) => x.n || x.nota)) // одни буквы — не ребус
    .map((q) => ({ ...q, cena: q.cena + (q.chasti.length === 1 ? 0.8 : 0) }))
    .sort((a, b) => a.cena - b.cena)
    .filter((q) => { const z = kartinki(q.chasti).join(); if (byli.has(z)) return false; byli.add(z); return true; })
    .slice(0, skolko);
}

/** Разные ребусы к одному слову, лучшие первыми. На своём уровне не нашлось — берём труднее. */
export function varianty(slovo, slova, uroven) {
  for (let u = uroven; u <= 3; u++) {
    const vse = new Map();
    for (const nomer of [0, 1, 2, 3]) for (const q of sostavit(slovo, slova, { uroven: u, nomer })) { const z = zapis(q.chasti); if (!vse.has(z)) vse.set(z, { chasti: q.chasti, cena: q.cena + nomer * 0.1, uroven: u }); }
    if (vse.size) return [...vse.values()].sort((a, b) => a.cena - b.cena);
  }
  return [];
}
/** Номер варианта, где меньше картинок, которые на листе уже есть. */
export const nepohozhiy = (vse, byli) => vse.map((q, i) => [q.cena + kartinki(q.chasti).filter((k) => byli.has(k)).length * 1.2, i]).sort((a, b) => a[0] - b[0])[0]?.[1] ?? 0;

/* ---------- Нарисовать ---------- */

const TUSH = '#222222';
const SINIY = '#2b5f9e';
/** Запятая ростом 1, хвостик вниз и влево. */
const ZAPYATAYA = 'M.32 0C.62 0 .78 .22 .72 .5C.66 .78 .44 .98 .16 1.04C.32 .88 .4 .76 .4 .62C.16 .64 0 .5 0 .32C0 .12 .14 0 .32 0Z';
const [BUKVA, SHAG] = [0.86, 0.17]; // размер букв и промежуток — в долях картинки

/** Часть ребуса в долях высоты картинки: ширина и что нарисовать. Список — для vSvg(), холста и PDF. */
function chast(q, R, cvetno, lw) {
  const slovo = (t, size, c = TUSH) => ({ w: shirina(t, size, true), list: [{ t, x: shirina(t, size, true) / 2, y: 0.5 + size * 0.35, size, c: cvetno ? c : TUSH }] });
  if (q.t) return slovo(q.t.toUpperCase(), BUKVA);
  if (q.n) return slovo(String(q.n), BUKVA, SINIY);
  if (q.nota) {
    const i = NOTY.indexOf(q.nota);
    const y = 0.84 - i * 0.07; // «до» стоит на добавочной линейке под станом
    const lin = (d, w = 0.018) => ({ d, m: [0, 0, 1], stroke: TUSH, lw: w });
    return { w: 1.05, list: [...[0, 1, 2, 3, 4].map((j) => lin(`M0 ${(0.21 + j * 0.14).toFixed(2)}H1.05`)), ...(R['нота'] ? spiskom(R['нота'].ch, [-0.06, 0.02, 0.0092], { cvetno: false, lw: lw * 0.6 }) : []), ...(i === 0 ? [lin('M.62 .91H.94', 0.018)] : []), { d: `M${0.68} ${y + 0.07}a.1 .068 -18 1 1 .19 -.05a.1 .068 -18 1 1 -.19 .05Z`, m: [0, 0, 1], fill: TUSH }, lin(`M.87 ${(y + 0.02).toFixed(3)}V${(y - 0.42).toFixed(3)}`, 0.028)] };
  }
  const vlozhit = (p, x, y, k) => p.list.map((e) => (e.t ? { ...e, x: x + e.x * k, y: y + e.y * k, size: e.size * k } : { ...e, m: [x + e.m[0] * k, y + e.m[1] * k, e.m[2] * k], ...(e.lw ? { lw: e.lw * k } : {}) }));
  if (q.v) {
    const p = chast(q.x, R, cvetno, lw * 1.6);
    const k = Math.min(0.6 / p.w, 0.56);
    return { w: 1.04, list: [{ d: 'M.055 .5A.465 .47 0 1 1 .985 .5A.465 .47 0 1 1 .055 .5Z', m: [0, 0, 1], fill: '#ffffff', stroke: TUSH, lw: 0.095 }, ...vlozhit(p, (1.04 - p.w * k) / 2, 0.5 - k / 2, k)] }; // буква «О» кольцом: внутри должно поместиться слово
  }
  if (q.na || q.pod) {
    const [verh, niz] = (q.na ? [q.x, q.na] : [q.pod, q.x]).map((x) => chast(x, R, cvetno, lw * 1.4));
    const [kv, kn] = [verh, niz].map((p) => (p.list.every((e) => e.t) ? 0.72 : 0.46)); // буквы ниже картинки, их можно взять крупнее
    const w = Math.max(verh.w * kv, niz.w * kn, 0.7) + 0.12;
    return { w, list: [...vlozhit(verh, (w - verh.w * kv) / 2, kv > 0.5 ? 0.45 - 0.8 * kv - (verh.list.some((e) => /[ДЦЩ]/.test(e.t)) ? 0.08 : 0) : 0, kv), { d: `M0 .5H${w.toFixed(3)}`, m: [0, 0, 1], stroke: TUSH, lw: 0.035 }, ...vlozhit(niz, (w - niz.w * kn) / 2, kn > 0.5 ? 0.55 - 0.2 * kn : 0.54, kn)] };
  }
  const zapyatye = (n, x) => Array.from({ length: n }, (_, i) => ({ d: ZAPYATAYA, m: [x + i * 0.2, 0.02, 0.2], fill: cvetno ? '#e0254a' : TUSH }));
  const ris = R[q.k];
  if (!ris) throw new Error(`нет картинки «${q.k}»`);
  const sleva = q.a * 0.2 + (q.a ? 0.05 : 0);
  const [x0, x1] = [ris.x[0] / 100, ris.x[1] / 100]; // поля вокруг узкой картинки не нужны: запятая должна стоять вплотную к своей
  const w = x1 - x0;
  return {
    w: sleva + w + q.b * 0.2 + (q.b ? 0.05 : 0),
    niz: q.zam ? 0.3 : 0,
    list: [...zapyatye(q.a, 0), ...spiskom(ris.ch, q.pere ? [sleva + x1, 1, -0.01] : [sleva - x0, 0, 0.01], { cvetno, lw }), ...zapyatye(q.b, sleva + w + 0.05), ...(q.zam ? [{ t: `${q.zam[0].toUpperCase()} = ${q.zam[1].toUpperCase()}`, x: sleva + w / 2, y: 1.25, size: 0.27, c: cvetno ? SINIY : TUSH }] : [])],
  };
}
/** Ребус целиком: { w, h, list } в долях высоты картинки. */
function celikom(chasti, R, cvetno, lw) {
  let x = 0;
  let h = 1;
  const list = [];
  for (const q of chasti) {
    const p = chast(q, R, cvetno, lw);
    for (const e of p.list) list.push(e.t ? { ...e, x: e.x + x } : { ...e, m: [e.m[0] + x, e.m[1], e.m[2]] });
    x += p.w + SHAG;
    h = Math.max(h, 1 + (p.niz ?? 0));
  }
  return { w: x - SHAG, h, list };
}
/** Ребус в прямоугольнике [x, y, w, h] листа, не крупнее bolshe миллиметров на картинку. R — картинки: { слово: части }. */
export function narisovat(chasti, R, [x, y, w, h], { cvetno = true, bolshe = 40, lw = 0.5 } = {}) {
  const proba = celikom(chasti, R, cvetno, 0.02);
  const k = Math.min(bolshe, w / proba.w, h / proba.h);
  const q = celikom(chasti, R, cvetno, lw / k);
  const [x0, y0] = [x + (w - q.w * k) / 2, y + (h - q.h * k) / 2];
  return q.list.map((e) => (e.t ? { ...e, x: x0 + e.x * k, y: y0 + e.y * k, size: e.size * k } : { ...e, m: [x0 + e.m[0] * k, y0 + e.m[1] * k, e.m[2] * k], ...(e.lw ? { lw: e.lw * k } : {}) }));
}

/** Один ребус отдельной картинкой: { w, h, list } в миллиметрах, картинки высотой 40. */
export function otdelno(chasti, R, { cvetno = true } = {}) {
  const { w, h } = celikom(chasti, R, cvetno, 0.02);
  const [W, H] = [w * 40 + 6, h * 40 + 6];
  return { w: W, h: H, list: narisovat(chasti, R, [3, 3, w * 40, h * 40], { cvetno, bolshe: 40, lw: 0.75 }) };
}

const f = (n) => String(Math.round(n * 1000) / 1000);
export const cvetBukv = (q) => ({ vnutri: q.c ?? TUSH });
/** Для экрана и листов: только разметка внутри <svg>. */
export const vSvg = (list) => list.map((q) => (q.t
  ? `<text x="${f(q.x)}" y="${f(q.y)}" font-size="${f(q.size)}" textLength="${f(shirina(q.t, q.size, !q.sleva || q.zhirno))}" lengthAdjust="spacingAndGlyphs" text-anchor="${q.sleva ? 'start' : 'middle'}" font-weight="${q.sleva && !q.zhirno ? 400 : 700}" fill="${q.c ?? TUSH}">${q.t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</text>`
  : `<path d="${q.d}" transform="translate(${f(q.m[0])} ${f(q.m[1])}) scale(${Math.round(q.m[2] * 1e5) / 1e5})" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${f(q.lw / Math.abs(q.m[2]))}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`)).join('');
