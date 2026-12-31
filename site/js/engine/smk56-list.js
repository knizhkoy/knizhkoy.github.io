// Печатные листы А4 самостоятельных работ 5–6 классов: два варианта с линией разреза (один вариант – на весь лист),
// ответы с ходом решения – отдельными листами. Используется на странице (list-pdf.js) и в scripts/lib/smk56-nabor.mjs.
import { shirina } from './shirina.js';
import { kusochki } from './drob-pokaz.js';
import { risunok, sdvinut } from './smk56-risunki.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
/** Самый мелкий кегль на листе, мм. */
export const KEGL = 4.8;
const X = 12;
const W = 186;
const n2 = (v) => Math.round(v * 100) / 100;

const levo = (t, x, y, size = KEGL, o = {}) => ({ t: String(t), x: n2(x), y: n2(y), size, c: INK, sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#777777') => ({ d: `M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`, m: [0, 0, 1], stroke: c, lw });

/** Строка с дробями от точки x на базовой линии y; дроби тем же кеглем, что и текст. */
function stroka(ryad, x0, y, { c = INK, zhirno = false } = {}) {
  const els = [];
  let x = x0;
  const nad = (t, xx, yy) => els.push(levo(t, xx, yy, KEGL, { c, ...(zhirno ? { zhirno: true } : {}) }));
  const sh = (t) => shirina(t, KEGL, zhirno);
  const tekst = (t) => {
    const chisto = t.trim();
    if (chisto) nad(chisto, x + sh(t.slice(0, t.length - t.trimStart().length)), y);
    x += sh(t);
  };
  for (const q of ryad) {
    if (typeof q === 'string') { tekst(q); continue; }
    if (q.w) { tekst(q.w); x += 0.8; }
    const a = sh(q.c); const b = sh(q.z); const w = Math.max(a, b) + 1.4;
    const cherta = y - KEGL * 0.34;
    nad(q.c, x + (w - a) / 2, cherta - 1);
    nad(q.z, x + (w - b) / 2, cherta + KEGL * 0.86);
    els.push(lin(x + 0.2, cherta, x + w - 0.2, cherta, 0.3, c));
    x += w;
  }
  return { els, w: x - x0 };
}

/** Единицу не отрываем от числа, а «x; y» – не разрываем. */
const nerazryvno = (s) => s
  .replace(/(\d) (?=(?:см|мм|дм|км|м|кг|г|ч|мин|руб\.?)(?![а-яё]))/g, '$1\u00a0')
  .replace(/x; y/g, 'x;\u00a0y');

/** Текст делим на «слова»: куски без пробела (дробь не отрывается от точки и скобки). */
function slova(text) {
  const out = [[]];
  for (const q of kusochki(nerazryvno(String(text).replace(/\u2014/g, '–')))) {
    if (typeof q !== 'string') { out.at(-1).push(q); continue; }
    q.split(' ').forEach((s, i) => {
      if (i) out.push([]);
      if (s) out.at(-1).push(s);
    });
  }
  return out.filter((s) => s.length);
}

/** Абзац шириной w: { els, h }. Строки с дробями выше обычных. */
export function abzac(text, x, yTop, w, o = {}) {
  const stroki = [];
  let cur = [];
  for (const s of slova(text)) {
    const next = cur.length ? [...cur, ' ', ...s] : [...s];
    if (cur.length && stroka(next, 0, 0, o).w * 1.03 > w) { stroki.push(cur); cur = [...s]; } else cur = next;
  }
  if (cur.length) stroki.push(cur);
  const els = [];
  let y = yTop;
  for (const r of stroki) {
    const drob = r.some((q) => typeof q !== 'string');
    const verh = KEGL * (drob ? 1.3 : 0.95);
    els.push(...stroka(r, x, y + verh, o).els);
    y += verh + KEGL * (drob ? 0.85 : 0.3);
  }
  return { els, h: y - yTop };
}

const zagolovokKegl = (t) => { let s = 5.6; while (s > KEGL && shirina(t, s, true) > W) s -= 0.2; return n2(s); };

/** Блоки заданий варианта: у каждого своя наименьшая высота и отрисовка от верха. */
function blokiZadaniy(vObj) {
  return vObj.zadaniya.map((z, i) => {
    const q = `${i + 1}${z.zvezdochka ? '*' : ''}. ${z.vopros}`;
    const ris = z.ris ? risunok(z.ris) : null;
    const snizu = ris && ris.w > 80;
    const shir = ris && !snizu ? W - ris.w - 3 : W;
    const text = abzac(q, X, 0, shir);
    const h = ris ? (snizu ? text.h + ris.h + 6.5 : Math.max(text.h + 8, ris.h)) : text.h + 8;
    const risovat = (top, vys) => {
      const els = text.els.map((e) => (e.d ? { ...e, m: [0, top, 1] } : { ...e, y: n2(e.y + top) }));
      if (ris) els.push(...sdvinut(ris.els, snizu ? X + 10 : X + W - ris.w, snizu ? top + text.h : top));
      const niz = top + vys - 1.5;
      const x = snizu || !ris ? 112 : X + shir - 72;
      els.push(levo('Ответ:', x, niz, KEGL, { c: MUTED }), lin(x + 16, niz + 0.6, x + 16 + (snizu || !ris ? 68 : 54), niz + 0.6));
      return els;
    };
    return { h, risovat };
  });
}

/** Блоки ответов: задание, ход решения, ответ. bezVoprosa – если иначе не помещается. */
function blokiOtvetov(vObj, bezVoprosa) {
  return vObj.zadaniya.map((z, i) => {
    const n = `${i + 1}${z.zvezdochka ? '*' : ''}.`;
    const q = bezVoprosa ? null : abzac(`${n} ${z.vopros}`, X, 0, W);
    const a = abzac(`${bezVoprosa ? `${n} ` : ''}${z.razbor}`, X + (bezVoprosa ? 0 : 6), 0, W - 6, { c: OTV });
    const o = abzac(`Ответ: ${z.otvet} (${z.bally}\u00a0${z.bally === 1 ? 'балл' : 'балла'}).`, X + 6, 0, W - 6, { c: OTV, zhirno: true });
    const chasti = [q, a, o].filter(Boolean);
    const h = chasti.reduce((s, c) => s + c.h, 0) + 0.8;
    const risovat = (top) => {
      const els = [];
      let y = top;
      for (const c of chasti) {
        els.push(...c.els.map((e) => (e.d ? { ...e, m: [0, y, 1] } : { ...e, y: n2(e.y + y) })));
        y += c.h;
      }
      return els;
    };
    return { h, risovat };
  });
}

/** Один вариант в полосе от top до niz. */
function polosa(vObj, top, niz, otvety) {
  const head = `${vObj.klass} класс. ${vObj.temaNazv}. Вариант ${vObj.variant}${otvety ? ': ответы' : ''}`;
  const out = [levo(head, X, top + 5, zagolovokKegl(head), { zhirno: true, c: otvety ? OTV : INK })];
  let y = top + 8;
  if (!otvety) {
    out.push(levo('Имя', X, top + 12.5), lin(22, top + 13.2, 100, top + 13.2), levo('Дата', 106, top + 12.5), lin(118, top + 13.2, 155, top + 13.2), levo('Баллы: ___ из 6', 162, top + 12.5));
    y = top + 15;
  }
  const mesto = niz - y;
  let bloki = otvety ? blokiOtvetov(vObj, false) : blokiZadaniy(vObj);
  const vsego = () => bloki.reduce((s, b) => s + b.h, 0);
  if (otvety && vsego() > mesto) bloki = blokiOtvetov(vObj, true);
  const zapas = (mesto - vsego()) / bloki.length;
  if (zapas < 0) throw new Error(`не помещается на лист: ${vObj.temaId}, вариант ${vObj.variant}, нужно ещё ${(vsego() - mesto).toFixed(1)} мм`);
  for (const b of bloki) {
    const vys = b.h + zapas;
    out.push(...b.risovat(y, vys));
    y += vys;
  }
  return out;
}

/** Массив листов; каждый лист – массив частей для vSvg / listyPdf. */
export function rabotaVListy(rabota, otvety = false) {
  const vars = rabota.varianty;
  if (vars.length === 1) return [polosa(vars[0], 8, 281, otvety)];
  const pages = [];
  for (let i = 0; i < vars.length; i += 2) {
    const els = [...polosa(vars[i], 6, 141, otvety)];
    for (let x = 8; x < 200; x += 4.5) els.push(lin(x, 145.5, x + 2.6, 145.5, 0.28, '#666666'));
    els.push(...polosa(vars[i + 1], 147, 281, otvety));
    pages.push(els);
  }
  return pages;
}

/** Собрать и отдать PDF в браузере. */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf }) {
  const nazv = `Самостоятельная работа, ${rabota.klass} класс – ${rabota.temaNazv}${otvety ? ' (ответы)' : ''}`;
  const bytes = await listyPdf(rabotaVListy(rabota, otvety), shrift, nazv);
  savePdf(bytes, `samostoyatelnaya-${rabota.klass}kl-${rabota.temaId}${otvety ? '-otvety' : ''}.pdf`);
  return bytes;
}
