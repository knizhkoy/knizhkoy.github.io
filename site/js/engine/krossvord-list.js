// Листы кроссворда, А4 стоя: сетка, вопросы, ответы. Один список частей идёт на экран, в PNG и в PDF.
import { bukvy, kletki } from './krossvord.js';
import { spiskom } from './semya.js';
import { stroki } from './list.js';
import { shirina } from './shirina.js';

export const [W, H] = [210, 297];
const [LEVO, PRAVO, NIZ] = [13, 197, 283];
const [TUSH, SER] = ['#222222', '#8d8a80'];
const kegl = (t, w, bolshe) => Math.min(bolshe, (bolshe * w) / shirina(t, bolshe, true));
const liniya = (d, stroke = '#b9b6aa', lw = 0.3) => ({ d, m: [0, 0, 1], stroke, lw });
const okruglit = (n) => Number(n.toFixed(2));

/** Сетка в поле [x, y, w, h]: клетки не больше bolshe. s буквами — ответы. Вернёт { list, kl, w, h }. */
export function setkoy(k, [x, y, w, h], { otvety = false, bolshe = 10 } = {}) {
  const kl = Math.min(bolshe, w / k.w, h / k.h);
  const [x0, y0] = [x + (w - kl * k.w) / 2, y];
  const vse = kletki(k);
  const kv = (adresa) => adresa.map((a) => { const [i, j] = a.split(',').map(Number); return `M${okruglit(x0 + i * kl)} ${okruglit(y0 + j * kl)}h${okruglit(kl)}v${okruglit(kl)}h${okruglit(-kl)}Z`; }).join('');
  const glavnye = k.klyuch ? [...vse.keys()].filter((a) => a.startsWith(`${k.klyuch.x},`)) : [];
  const list = [{ d: kv([...vse.keys()]), m: [0, 0, 1], fill: '#ffffff', stroke: TUSH, lw: Math.min(0.4, kl * 0.045) }];
  if (glavnye.length) list.push({ d: kv(glavnye), m: [0, 0, 1], fill: '#ffe27a', stroke: TUSH, lw: Math.min(0.7, kl * 0.08) });
  const byli = new Set();
  for (const s of k.slova) if (!byli.has(s.n)) { byli.add(s.n); list.push({ t: String(s.n), x: okruglit(x0 + s.x * kl + kl * 0.07), y: okruglit(y0 + s.y * kl + kl * 0.31), size: okruglit(kl * 0.3), c: TUSH, sleva: true }); }
  if (otvety) for (const [a, c] of vse) { const [i, j] = a.split(',').map(Number); list.push({ t: c, x: okruglit(x0 + (i + 0.54) * kl), y: okruglit(y0 + (j + 0.82) * kl), size: okruglit(kl * 0.62), c: '#c2185b' }); }
  return { list, kl, w: kl * k.w, h: kl * k.h };
}

const [RAZMER, SHAG] = [4.4, 5.5]; // кегль и строка в ответах, мм
const zaglavie = (nazvanie) => [
  { t: nazvanie, x: W / 2, y: 19, size: kegl(nazvanie, 178, 8.5), c: TUSH },
  { t: 'Имя', x: LEVO, y: 29.5, size: 4.2, c: SER, sleva: true }, liniya('M22 30H118'),
  { t: 'Класс', x: 126, y: 29.5, size: 4.2, c: SER, sleva: true }, liniya('M139 30H197'),
];
const podval = { t: 'книжкой.рф', x: W / 2, y: 291, size: 3, c: SER };

/** Вопросы блоками: заголовок направления, потом строки. Высота каждого блока известна заранее. */
function bloki(k, shir, razmer) {
  const shag = razmer * 1.25;
  const out = [];
  for (const [vniz, zag] of [[false, k.klyuch ? 'Вопросы' : 'По горизонтали'], [true, 'По вертикали']]) {
    const zdes = k.slova.filter((s) => s.vniz === vniz);
    if (!zdes.length) continue;
    out.push({ h: 8, zag: true, chasti: [{ t: zag, x: 0, y: 5, size: 5, c: TUSH, sleva: true, zhirno: true }] });
    for (const s of zdes) {
      const kuski = stroki(s.vopros || `Слово из ${bukvy(s.slovo).length} букв`, shir - 9, razmer);
      out.push({ h: kuski.length * shag + 1.2, chasti: [{ t: `${s.n}.`, x: 0, y: razmer * 0.92, size: razmer, c: TUSH, sleva: true, zhirno: true }, ...kuski.map((t, i) => ({ t, x: 9, y: razmer * 0.92 + i * shag, size: razmer, c: TUSH, sleva: true }))] });
    }
  }
  return out;
}
/** Рисунок к слову, вписанный в поле [x, y, w, h]. */
export function risunok(R, slovo, [x, y, w, h], opcii) {
  const { x: [a, b], ch } = R[slovo.toLowerCase()];
  const m = Math.min(h / 100, w / (b - a));
  return spiskom(ch, [x + (w - (b - a) * m) / 2 - a * m, y + (h - 100 * m) / 2, m], { lw: 0.45, ...opcii });
}
/** Картинки вместо вопросов: номер и рисунок, по шесть в ряд. */
function kartinkami(k, R, y0, cvetno) {
  const list = [];
  let y = y0;
  for (const [vniz, zag] of [[false, 'По горизонтали'], [true, 'По вертикали']]) {
    const zdes = k.slova.filter((s) => s.vniz === vniz);
    if (!zdes.length) continue;
    list.push({ t: zag, x: LEVO, y: y + 5, size: 5, c: TUSH, sleva: true, zhirno: true });
    y += 8;
    zdes.forEach((s, i) => {
      const [x, yy] = [LEVO + (i % 6) * 31, y + Math.floor(i / 6) * 27];
      list.push({ t: `${s.n}.`, x, y: yy + 5, size: 4.8, c: TUSH, sleva: true, zhirno: true }, ...risunok(R, s.slovo, [x + 6, yy, 23, 24], { cvetno }));
    });
    y += Math.ceil(zdes.length / 6) * 27 + 2;
  }
  return list;
}

/** Листы с заданием. voprosy: false — только сетка; R — картинки вместо вопросов. */
export function listy(k, { nazvanie = 'Кроссворд', voprosy = true, R = null, cvetno = true } = {}) {
  if (R) {
    const ryadov = [false, true].reduce((n, v) => { const z = k.slova.filter((s) => s.vniz === v).length; return n + (z ? 10 + Math.ceil(z / 6) * 27 : 0); }, 0);
    const s = setkoy(k, [LEVO, 37, PRAVO - LEVO, NIZ - 42 - ryadov], { bolshe: 11 });
    return [[...zaglavie(nazvanie), ...s.list, ...kartinkami(k, R, 37 + s.h + 5, cvetno), podval]];
  }
  if (!voprosy || !k.slova.some((s) => s.vopros)) return [[...zaglavie(nazvanie), ...setkoy(k, [LEVO, 40, PRAVO - LEVO, NIZ - 42], { bolshe: 13 }).list, podval]];
  const shir = (PRAVO - LEVO - 8) / 2;
  // сетка берёт столько места, чтобы вопросы встали под ней в две колонки, чем крупнее, тем лучше; не выходит — вопросы уходят на второй лист
  let vse;
  let mesto = 0;
  for (const [razmer, kletka] of [[6.2, 11], [5.4, 8.5], [5, 8], [4.6, 7], [4.2, 5.6]]) {
    vse = bloki(k, shir, razmer);
    mesto = NIZ - 43 - (vse.reduce((n, q) => n + q.h, 0) / 2 + razmer * 2);
    if (Math.min(mesto / k.h, (PRAVO - LEVO) / k.w) >= Math.min(kletka, ((PRAVO - LEVO) / k.w) * 0.98)) break;
    mesto = Math.min(mesto / k.h, (PRAVO - LEVO) / k.w) >= 5.6 ? mesto : 0;
  }
  const s = setkoy(k, [LEVO, 37, PRAVO - LEVO, mesto || NIZ - 40], { bolshe: 12 });
  const out = [[...zaglavie(nazvanie), ...s.list, podval]];
  let list = out[0];
  let verh = 37 + s.h + 6;
  if (!mesto) { list = [{ t: `${nazvanie}: вопросы`, x: W / 2, y: 19, size: kegl(`${nazvanie}: вопросы`, 178, 7.5), c: TUSH }, podval]; out.push(list); verh = 28; }
  /** Сколько блоков с номера i встанет в колонку высотой h; заголовок один внизу не остаётся. */
  const kolonka = (i, h) => { let y = 0; let j = i; while (j < vse.length && y + vse[j].h + (vse[j].zag ? vse[j + 1].h : 0) <= h) y += vse[j++].h; return j; };
  for (let i = 0; i < vse.length;) {
    let h = vse.slice(i).reduce((n, q) => n + q.h, 0) / 2;
    while (h < NIZ - verh && kolonka(kolonka(i, h), h) < vse.length) h += 1;
    h = Math.min(h, NIZ - verh);
    // направления по своим колонкам, если обе помещаются
    const vniz = vse.findIndex((q, j) => j > 0 && q.zag);
    const summa = (a, b) => vse.slice(a, b).reduce((n, q) => n + q.h, 0);
    const porovnu = i === 0 && vniz > 0 && Math.max(summa(0, vniz), summa(vniz)) <= NIZ - verh;
    for (const kol of [0, 1]) {
      const j = porovnu ? (kol ? vse.length : vniz) : Math.max(kolonka(i, h), kol === 0 && list.length < 3 ? i + 1 : i);
      let y = verh;
      for (const q of vse.slice(i, j)) { for (const c of q.chasti) list.push({ ...c, x: LEVO + kol * (shir + 8) + c.x, y: okruglit(y + c.y) }); y += q.h; }
      i = j;
    }
    if (i < vse.length) { list = [podval]; out.push(list); verh = 18; }
  }
  return out;
}

/** Лист с ответами: заполненная сетка и слова списком. */
export function otvety(k, { nazvanie = 'Кроссворд' } = {}) {
  const zag = `${nazvanie}: ответы`;
  const poryadok = [false, true].map((v) => k.slova.filter((s) => s.vniz === v)).filter((a) => a.length);
  const teksty = poryadok.flatMap((a) => stroki(`${k.klyuch ? 'Ответы' : a[0].vniz ? 'По вертикали' : 'По горизонтали'}: ${a.map((s) => `${s.n}.\u00a0${s.slovo.toUpperCase()}`).join('; ')}.`, 182, RAZMER));
  if (k.klyuch) teksty.push(`Ключевое слово: ${k.klyuch.slovo}.`);
  const s = setkoy(k, [LEVO, 30, PRAVO - LEVO, NIZ - 36 - teksty.length * SHAG], { otvety: true });
  return [{ t: zag, x: W / 2, y: 19, size: kegl(zag, 178, 7.5), c: TUSH }, ...s.list, ...teksty.map((t, i) => ({ t, x: LEVO, y: okruglit(30 + s.h + 9 + i * SHAG), size: RAZMER, c: TUSH, sleva: true })), podval];
}
