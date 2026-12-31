// Печатные листы А4 самостоятельных работ 7–8 классов: два варианта с линией разреза,
// ответы с ходом решения – отдельными листами. Используется на странице (list-pdf.js) и в scripts/lib/smk78-nabor.mjs.
import { shirina } from './shirina.js';
import { abzac as formuly } from './konr78-tekst.js';
import { DROB } from './smk78-obsh.js';
import { sEd } from './smk78.js';
import { risunok, sdvinut } from './smk78-risunki.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
/** Кегль на листе, мм (>= 4,8 мм). */
export const KEGL = 4.86;
const X = 12;
const W = 186;
const n2 = (v) => Math.round(v * 100) / 100;

const levo = (t, x, y, size = KEGL, o = {}) => ({ t: String(t), x: n2(x), y: n2(y), size, c: INK, sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#777777') => ({ d: `M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`, m: [0, 0, 1], stroke: c, lw });

/** Записи задачи – в разметку konr78-tekst: дроби с чертой {a|b} и степени ^{n} (в PT Sans нет знаков ⁴…⁹). */
const NADSTR = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export function vRazmetku(s) {
  return String(s ?? '')
    .replace(/\u2014/g, '–')
    .replace(DROB, (m, a, b, c, d) => `{${a ?? c}|${(b ?? d).replace(/^\(|\)$/g, '')}}`)
    .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^{${[...m].map((c) => (c === '⁻' ? '−' : NADSTR.indexOf(c))).join('')}}`)
    .replace(/x; y/g, 'x;\u00a0y');
}

/** Абзац шириной w от верхнего края yTop. */
export function abzac(text, x, yTop, w, o = {}) {
  const r = formuly(vRazmetku(text), x, yTop, w, KEGL, o);
  return { els: r.list, h: r.niz - yTop };
}

const zagolovokKegl = (t) => { let s = 5.4; while (s > KEGL && shirina(t, s, true) > 178) s -= 0.2; return n2(s); };

/** Обращение на «ты» для печатных листов. */
function naTy(t) {
  return String(t ?? '')
    .replace(/Вычислите/g, 'Вычисли')
    .replace(/Найдите/g, 'Найди')
    .replace(/Решите/g, 'Реши')
    .replace(/Сократите/g, 'Сократи')
    .replace(/Упростите/g, 'Упрости')
    .replace(/Вынесите/g, 'Вынеси')
    .replace(/Раскройте/g, 'Раскрой')
    .replace(/Приведите/g, 'Приведи')
    .replace(/Запишите/g, 'Запиши')
    .replace(/запишите/g, 'запиши')
    .replace(/Напишите/g, 'Напиши')
    .replace(/Составьте/g, 'Составь')
    .replace(/Подумайте/g, 'Подумай')
    .replace(/вычислите/g, 'вычисли')
    .replace(/найдите/g, 'найди')
    .replace(/подставьте/g, 'подставь');
}

function blokiZadaniy(vObj) {
  const maxShir = 172;
  return vObj.zadaniya.map((z, i) => {
    const q = `${i + 1}${z.zvezdochka ? '*' : ''}. ${naTy(z.vopros)}`;
    const ris = z.ris ? risunok(z.ris) : null;
    const shir = ris ? Math.min(maxShir, W - ris.w - 6) : maxShir;
    const text = abzac(q, X, 0, shir);
    const h = ris ? Math.max(text.h + 6.5, ris.h) : text.h + 7.5;
    const risovat = (top, vys) => {
      const els = text.els.map((e) => (e.d ? { ...e, m: [0, top, 1] } : { ...e, y: n2(e.y + top) }));
      if (ris) els.push(...sdvinut(ris.els, X + W - ris.w, top));
      const niz = top + vys - 1.8;
      const x = ris ? X + shir - 62 : 114;
      const xStart = Math.max(X, x);
      const lineLen = ris ? Math.min(48, X + shir - xStart - 16) : 64;
      els.push(levo('Ответ:', xStart, niz, KEGL, { c: MUTED }), lin(xStart + 16, niz + 0.6, xStart + 16 + Math.max(30, lineLen), niz + 0.6));
      return els;
    };
    return { h, risovat };
  });
}

function blokiOtvetov(vObj, bezVoprosa) {
  return vObj.zadaniya.map((z, i) => {
    const n = `${i + 1}${z.zvezdochka ? '*' : ''}.`;
    const q = bezVoprosa ? null : abzac(`${n} ${naTy(z.vopros)}`, X, 0, 172);
    const a = abzac(`${bezVoprosa ? `${n} ` : ''}${z.razbor}`, X + (bezVoprosa ? 0 : 6), 0, 166, { c: OTV });
    const o = abzac(`Ответ: ${sEd(z)} (${z.bally}\u00a0${z.bally === 1 ? 'балл' : 'балла'}).`, X + 6, 0, 166, { c: OTV, zhirno: true });
    const chasti = [q, a, o].filter(Boolean);
    const h = chasti.reduce((s, c) => s + c.h, 0) + 1.0;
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

function polosa(vObj, top, niz, otvety) {
  const head = `${vObj.klass} класс. ${vObj.temaNazv}. Вариант ${vObj.variant}${otvety ? ': ответы' : ''}`;
  const out = [levo(head, X, top + 5.2, zagolovokKegl(head), { zhirno: true, c: otvety ? OTV : INK })];
  let y = top + 8.5;
  if (!otvety) {
    out.push(
      levo('Имя', X, top + 12.6),
      lin(22, top + 13.3, 98, top + 13.3),
      levo('Дата', 105, top + 12.6),
      lin(117, top + 13.3, 152, top + 13.3),
      levo(`Баллы: ___ из ${vObj.maxBally}`, 158, top + 12.6),
    );
    y = top + 16;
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

/** Массив листов А4; каждый лист – массив элементов для vSvg / listyPdf. */
export function rabotaVListy(rabota, otvety = false) {
  const vars = rabota.varianty;
  if (vars.length === 1) return [polosa(vars[0], 8, 280, otvety)];
  const pages = [];
  for (let i = 0; i < vars.length; i += 2) {
    const els = [...polosa(vars[i], 6, 141, otvety)];
    for (let x = 10; x < 198; x += 4.5) els.push(lin(x, 144.5, x + 2.6, 144.5, 0.28, '#666666'));
    els.push(...polosa(vars[i + 1], 146, 281, otvety));
    pages.push(els);
  }
  return pages;
}

export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf }) {
  const nazv = `Самостоятельная работа, ${rabota.klass} класс – ${rabota.temaNazv}${otvety ? ' (ответы)' : ''}`;
  const listy = rabotaVListy(rabota, otvety).map((l) => [...l, levo('книжкой.рф', 176, 289, 3.4, { c: '#777777' })]);
  const bytes = await listyPdf(listy, shrift, nazv);
  savePdf(bytes, `samostoyatelnaya-${rabota.klass}kl-${rabota.temaId}${otvety ? '-otvety' : ''}.pdf`);
  return bytes;
}
