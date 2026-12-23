// Листы школьного проекта: что на каком листе и где стоит, в миллиметрах.
// Раскладка одна на всех: предпросмотр на странице, PDF и готовые листы. Содержание листов берёт и файл Word.
import { slitno } from './pismo.js';
import { shirina } from './shirina.js';

export const W = 210;
export const H = 297;
const X = 22; // слева запас под дырокол
const SH = 176;
const NIZ = 280; // ниже номер страницы
/** Картинка листа: рисунок 297 × 181 во всю ширину. */
export const KART = [SH, (SH * 181) / 297];
const VERH = 42;
const [CHYORNYJ, SERYJ, LINIYA] = ['#222222', '#5b5b5b', '#8f8f8f'];

/** Что войдёт в проект. D — данные страницы (proekt.json); o — выбор: { listy, vidy — кто отмечен, svoi — свои страницы, imya, klass, shkola, uchitel, gorod, god }.
 *  → [{ tip, zag, … }] по порядку; у каждого листа, кроме обложки, есть nomer. */
export function sobrat(D, o) {
  const vidy = Object.entries(D.vidy).filter(([id]) => o.vidy.includes(id)).map(([id, v]) => ({ kart: id, ...v }));
  const rasskazy = [
    ...vidy.map((v) => ({ tip: 'rasskaz', id: v.kart, zag: v.zag, korotko: v.korotko ?? v.zag, kart: v.kart, lenta: v.cvet, bloki: v.bloki, fakt: v.fakt })),
    ...(o.svoi ?? []).map((s) => ({ tip: 'rasskaz', ...s, zag: s.zag || D.svoy, korotko: s.zag || D.svoy, lenta: s.lenta || '', bloki: s.bloki, svoy: true })),
  ];
  const fakty = vidy.slice(0, 2).map((v, i) => (i ? v.fakt.charAt(0).toUpperCase() + v.fakt.slice(1) : v.fakt)).join(' ');
  const vse = D.listy.flatMap((l) => {
    if (l.tip === 'vidy') return rasskazy;
    if (!o.listy.includes(l.id)) return [];
    const list = { ...l, zag: l.name, korotko: l.name };
    if (l.tip === 'oblozhka') Object.assign(list, { tema: D.tema, podzag: D.podzag, nad: D.nad, ...Object.fromEntries(['imya', 'klass', 'shkola', 'uchitel', 'gorod', 'god'].map((k) => [k, (o[k] ?? '').trim()])) });
    if (l.bloki) list.bloki = l.bloki.map(([k, t]) => [k, t === '{fakty}' ? fakty : t]).filter(([, t]) => t);
    if (l.tip === 'cveta') list.cveta = Object.entries(D.cveta).map(([id, [cvet, name, , chto]]) => ({ cvet, name, chto, kto: rasskazy.filter((r) => r.lenta === id).map((r) => malaya(r.korotko)) }));
    return [list];
  });
  vse.forEach((l, i) => { l.nomer = l.tip === 'oblozhka' ? 0 : i + 1; });
  for (const l of vse) if (l.tip === 'soderzhanie') l.punkty = vse.slice(vse.indexOf(l) + 1).map((q) => [q.korotko || q.zag, q.nomer]);
  return vse;
}
const malaya = (t) => t.charAt(0).toLowerCase() + t.slice(1);

/* ---------- Кирпичики: строка, линия, фигура, картинка ---------- */

const tekst = (t, x, y, size, { b = false, c = CHYORNYJ, gde = 'l', kontur } = {}) => { const w = shirina(t, size, b); return { t, x: gde === 'l' ? x : gde === 'c' ? x - w / 2 : x - w, y, size, b, c, w, kontur }; };
const liniya = (x1, x2, y) => ({ d: `M${f(x1)} ${f(y)}H${f(x2)}`, l: LINIYA, lw: 0.35 });
const f = (n) => String(Math.round(n * 100) / 100);
const ryad = (x1, x2, y, n, shag) => Array.from({ length: n }, (_, i) => liniya(x1, x2, y + i * shag));
/** Закладка с вырезом внизу. */
const lenta = (x, y, w, h, c) => ({ d: `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}L${f(x + w / 2)} ${f(y + h - w * 0.42)}L${f(x)} ${f(y + h)}Z`, c, l: CHYORNYJ, lw: 0.6 });
const korobka = (x, y, w, h, r, c) => ({ d: `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`, c, l: CHYORNYJ, lw: 0.6 });

/** Абзац из кусков [текст, жирный] строками не шире w → [[{ t, b, x }]]. */
function abzac(kuski, size, w) {
  const out = [[]];
  let x = 0;
  for (const [t, b] of kuski) {
    for (const s of slitno(t)) {
      const dl = shirina(s, size, b);
      if (x && x + dl > w) { out.push([]); x = 0; }
      const pred = out.at(-1).at(-1);
      if (pred && pred.b === b) pred.t += ` ${s}`; else out.at(-1).push({ t: s, b, x });
      x += dl + shirina(' ', size, b);
    }
  }
  return out;
}
const postavit = (stroki, x, y, size, shag, akcent) => stroki.flatMap((s, i) => s.map((q) => tekst(q.t, x + q.x, y + i * shag, size, { b: q.b, c: q.b ? akcent : CHYORNYJ })));

/** Заголовок слева сверху: длинный мельче, очень длинный в две строки. */
function zagolovok(t, w, akcent) {
  const size = Math.min(11, Math.max(8.4, (11 * w) / shirina(t, 11, true)));
  const stroki = abzac([[t, true]], size, w).slice(0, 2);
  return stroki.map((s, i) => tekst(s[0].t, X, (stroki.length > 1 ? 18 : 26) + i * size * 1.05, size, { b: true, c: akcent }));
}

/* ---------- Листы ---------- */

function rasskaz(l, { cvetno, gotovo, cveta, akcent }) {
  const [zalivka, nazvanie, korotko] = cveta?.[l.lenta] ?? [];
  const out = zagolovok(l.zag, zalivka ? 148 : SH, akcent);
  if (zalivka) out.push(lenta(180, -1, 14, 35, cvetno ? zalivka : '#ffffff'), tekst(`${nazvanie}: ${korotko}`, X, 35.500, 4.8, { c: SERYJ }));
  const sKart = l.kart || l.svoy;
  if (l.kart) out.push({ kart: l.kart, x: X, y: VERH, w: KART[0], h: KART[1] });
  else if (l.svoy) out.push(korobka(X, VERH, KART[0], KART[1], 5, '#ffffff'), tekst('Место для рисунка или фото', X + SH / 2, VERH + KART[1] / 2, 5, { gde: 'c', c: '#9a9a9a' }));
  const verh = sKart ? VERH + KART[1] + 5 : VERH;
  const mesto = NIZ - verh;
  if (!gotovo) return [...out, ...pisat([...l.bloki.map(([k]) => k), ...(l.fakt || l.svoy ? ['Интересно'] : [])], verh, mesto, akcent)];
  const est = l.bloki.filter(([, t]) => t);
  const pusto = l.bloki.filter(([, t]) => !t).map(([k]) => k); // на своей странице часть строк могли не заполнить: оставляем линейки
  let size = sKart ? 6.2 : 7;
  let abz; let fakt; let zanyato;
  for (; ; size -= 0.1) {
    abz = est.map(([k, t]) => abzac([[`${k}:`, true], [t, false]], size, SH));
    fakt = l.fakt ? abzac([['Интересно:', true], [l.fakt, false]], size, SH - 12) : null;
    zanyato = abz.reduce((s, a) => s + a.length * size * 1.32, 0) + Math.max(0, abz.length - 1) * size * 0.55 + (fakt ? fakt.length * size * 1.32 + 12 : 0) + pusto.length * 19;
    if (zanyato <= mesto || size < 4) break;
  }
  const [shag, prosvet] = [size * 1.32, size * 0.55 + Math.min(2.4, (mesto - zanyato) / (abz.length + 1))];
  let y = verh + size * 0.95;
  for (const a of abz) { out.push(...postavit(a, X, y, size, shag, akcent)); y += a.length * shag + prosvet; }
  if (pusto.length) { out.push(...pisat(pusto, y - size * 0.95, Math.min(pusto.length * 20, NIZ - y - (fakt ? fakt.length * shag + 12 : 0)), akcent)); y += pusto.length * 20; }
  if (fakt) {
    const h = fakt.length * shag + 7;
    const sverhu = Math.min(y - size * 0.95 + 2, NIZ - h);
    out.push(korobka(X, sverhu, SH, h, 4, cvetno ? '#fff3c4' : '#ffffff'), ...postavit(fakt, X + 6, sverhu + 3.500 + size * 0.95, size, shag, akcent));
  }
  return out;
}
/** «Где живёт: ______» — строчки, чтобы написать самому. */
function pisat(slova, verh, mesto, akcent) {
  const n = Math.min(6, Math.max(2, Math.floor(mesto / 10 / slova.length)));
  const shag = Math.min(10.5, mesto / (n * slova.length + 0.2));
  return slova.flatMap((s, i) => {
    const y = verh + shag * (0.85 + i * n);
    const k = tekst(`${s}:`, X, y, 5.6, { b: true, c: akcent });
    return [k, liniya(X + k.w + 2, X + SH, y + 0.8), ...ryad(X, X + SH, y + shag + 0.8, n - 1, shag)];
  });
}
/** Шесть картинок столбиком, рядом с каждой слово и пояснение. */
function karty(l, { gotovo, akcent }) {
  const n = l.karty.length;
  const dy = 234 / n;
  const x = X + 45;
  const w = X + SH - x;
  return [...zagolovok(l.zag, SH, akcent), { kart: l.id, x: X, y: VERH, w: 36, h: 234 }, ...l.karty.flatMap(([k, t], i) => {
    const seredina = VERH + dy * i + dy / 2 - 1.5;
    if (!gotovo) return [tekst(k, x, seredina - 7, 6.4, { b: true, c: akcent }), ...ryad(x, x + w, seredina + 4, 2, 10)];
    const a = abzac([[t, false]], 5.8, w);
    const y = seredina - (a.length * 7.8 + 9) / 2 + 6;
    return [tekst(k, x, y, 6.8, { b: true, c: akcent }), ...postavit(a, x, y + 9, 5.8, 7.8, akcent)];
  })];
}
function cvetaStranic(l, { cvetno, gotovo, akcent }) {
  const dy = 232 / l.cveta.length;
  return [...zagolovok(l.zag, SH, akcent), ...l.cveta.flatMap(({ cvet, name, chto, kto }, i) => {
    const y = VERH + dy * i;
    const out = [lenta(X, y, 16, 29, cvetno ? cvet : '#ffffff'), tekst(name, X + 24, y + 7, 6.8, { b: true })];
    if (!gotovo) return [...out, ...ryad(X + 24, X + SH, y + 17, 2, 10)];
    const a = abzac([[chto, false]], 5.6, SH - 24);
    out.push(...postavit(a, X + 24, y + 15.500, 5.6, 7.4, akcent));
    if (kto.length) {
      let size = 5;
      let k = abzac([['В этом проекте:', true], [`${kto.join(', ')}.`, false]], size, SH - 24);
      while (k.length > 2 && size > 3.4) { size -= 0.2; k = abzac([['В этом проекте:', true], [`${kto.join(', ')}.`, false]], size, SH - 24); }
      out.push(...postavit(k, X + 24, y + 15.500 + a.length * 7.4 + 0.6, size, size * 1.3, SERYJ));
    }
    return out;
  })];
}
function soderzhanie(l, { akcent }) {
  const shag = Math.min(11, 236 / Math.max(1, l.punkty.length));
  const size = Math.min(6.2, shag * 0.68);
  const tochka = shirina('. ', size);
  return [...zagolovok(l.zag, SH, akcent), ...l.punkty.flatMap(([t, n], i) => {
    const y = VERH + shag * (i + 0.7);
    const [a, b] = [tekst(t, X, y, size), tekst(String(n), X + SH, y, size, { gde: 'r' })];
    const k = Math.floor((b.x - 3 - a.x - a.w - 2) / tochka);
    return k > 0 ? [a, tekst('. '.repeat(k).trim(), b.x - 3, y, size, { gde: 'r', c: SERYJ }), b] : [a, b];
  })];
}
function spisok(l, { akcent }) {
  const out = zagolovok(l.zag, SH, akcent);
  let y = VERH + 6;
  l.punkty.forEach((t, i) => {
    const a = abzac([[t, false]], 5.6, SH - 9);
    out.push(tekst(`${i + 1}.`, X, y, 5.6), ...postavit(a, X + 9, y, 5.6, 7.6, akcent));
    y += a.length * 7.6 + 3.4;
  });
  if (l.eshche) out.push(tekst(l.eshche, X, y + 5, 5.6, { b: true, c: akcent }), ...ryad(X, X + SH, y + 16, Math.min(6, Math.floor((NIZ - y - 14) / 11) + 1), 11));
  return out;
}
function oblozhka(l, { cvetno, akcent }) {
  const cx = X + SH / 2;
  const out = [];
  const shk = abzac([[l.shkola, false]], 5, SH).filter((s) => s.length).slice(0, 3);
  shk.forEach((s, i) => out.push(tekst(s[0].t, cx, 22 + i * 7, 5, { gde: 'c' })));
  if (!shk.length) out.push(liniya(X + 16, X + SH - 16, 23));
  if (l.nad) out.push(tekst(l.nad, cx, 48, 7, { gde: 'c' }));
  const size = Math.min(24, (24 * (SH - 4)) / shirina(l.tema, 24, true));
  const niz = 53 + size * 0.86;
  out.push(tekst(l.tema, cx, niz, size, cvetno ? { b: true, gde: 'c', c: akcent } : { b: true, gde: 'c', c: '#ffffff', kontur: 0.7 }));
  if (l.podzag) out.push(tekst(l.podzag, cx, niz + 12.500, 7.6, { gde: 'c' }));
  const [kw, kh] = [160, (160 * 210) / 297];
  out.push({ kart: l.id, x: cx - kw / 2, y: 98, w: kw, h: kh });
  [['Автор', l.imya], ['Класс', l.klass], ['Учитель', l.uchitel]].forEach(([k, v], i) => {
    const y = 226 + i * 11.500;
    const s = tekst(`${k}:`, 96, y, 5.8, { b: true });
    out.push(s, v ? tekst(v, 96 + 27, y, Math.min(5.8, (5.8 * 75) / shirina(v, 5.8))) : liniya(96 + 27, X + SH, y + 0.8));
  });
  const gde = [l.gorod, l.god].filter(Boolean).join(', ');
  if (gde) out.push(tekst(gde, cx, 279, 5.4, { gde: 'c' }));
  return out;
}
const LISTY = { rasskaz, karty, cveta: cvetaStranic, soderzhanie, spisok, oblozhka };

/** Лист из sobrat() → [{ t, x, y, size, b, c, w, kontur? } | { d, c?, l?, lw } | { kart, x, y, w, h }].
 *  o: cvetno — цветной или раскраска; gotovo — готовый текст или строчки; cveta — цвета страниц; akcent — цвет заголовков. */
export function razlozhit(l, { cvetno = true, gotovo = true, cveta, akcent = '#c8102e' } = {}) {
  const out = LISTY[l.tip](l, { cvetno, gotovo, cveta, akcent: cvetno ? akcent : CHYORNYJ });
  if (l.nomer) out.push(tekst(String(l.nomer), X + SH / 2, 289, 4.8, { gde: 'c', c: SERYJ }));
  out.push(tekst('книжкой.рф', X + SH, 289, 3, { gde: 'r', c: '#8b8b8b' }));
  return out;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Рисунок листа. kartinka(q) → разметка картинки q.kart в прямоугольнике q. */
export const vSvg = (chto, kartinka) => chto.map((q) => {
  if (q.kart) return kartinka(q);
  if (q.d) return `<path d="${q.d}" fill="${q.c ?? 'none'}"${q.l ? ` stroke="${q.l}" stroke-width="${q.lw}" stroke-linejoin="round"` : ''}/>`;
  return `<text x="${f(q.x)}" y="${f(q.y)}" font-size="${f(q.size)}" textLength="${f(q.w)}" lengthAdjust="spacingAndGlyphs" style="text-anchor:start;font-weight:${q.b ? 700 : 400};fill:${q.c}${q.kontur ? `;stroke:${CHYORNYJ};stroke-width:${q.kontur}` : ''}">${esc(q.t)}</text>`;
}).join('');
