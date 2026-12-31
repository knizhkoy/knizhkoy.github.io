// Раскладка печатных листов А4 и PDF для контрольных работ 7 и 8 классов.
// Используется и на странице (через list-pdf.js), и в scripts/lib/konr78-nabor.mjs.
import { abzac } from './konr78-tekst.js';
import { chertezhChasti } from './konr78-chert.js';

const OTV = '#b30062';
const SERY = '#444444';
const NIZ = 280;
const X = 14, SHIR = 182;
const BUKVY = ['А', 'Б', 'В', 'Г'];

const center = (t, y, size, c) => ({ t, x: 105, y, size, zhirno: true, ...(c ? { c } : {}) });
const levo = (t, x, y, size, o = {}) => ({ t, x, y, size, sleva: true, ...o });
const lin = (x1, y1, x2, y2, c = '#999999', lw = 0.22) => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const sdvig = (list, dy) => list.map((q) => (q.t ? { ...q, y: q.y + dy } : { ...q, m: [q.m[0], q.m[1] + dy, q.m[2]] }));
const shapka = (zag, pod) => [center(zag, 16, 6.4), { t: pod, x: 105, y: 23, size: 4.8, c: SERY }];

/** Условие с вариантами ответа и чертежом справа: { list (от y = 0), tekst, chert, cw }. */
function blok(z, n, size) {
  const cw = z.chert ? z.chert.w : 0;
  const w = SHIR - (cw ? cw + 4 : 0);
  const a = abzac(`${n}. ${z.vopros}`, X, 0, w, size);
  const list = [...a.list];
  let y = a.niz;
  if (z.varianty) {
    const korotkie = z.varianty.every((t) => t.length <= (cw ? 18 : 34));
    const kol = korotkie ? 2 : 1;
    for (let i = 0; i < 4; i += kol) {
      let niz = y;
      for (let j = 0; j < kol; j += 1) {
        const o = abzac(`${BUKVY[i + j]}) ${z.varianty[i + j]}`, X + 5 + j * (w / 2), y + 0.4, w / kol - 6, 4.8);
        list.push(...o.list);
        niz = Math.max(niz, o.niz);
      }
      y = niz;
    }
  }
  if (z.chert) list.push(...chertezhChasti(z.chert, X + SHIR - cw, 0.5));
  return { list, tekst: y, chert: z.chert ? z.chert.h + 1 : 0, cw };
}

function zadaniyaList(rabota) {
  const out = [
    ...shapka(`${rabota.klass} класс · ${rabota.predmetNazv} · вариант ${rabota.variant}`, `${rabota.temaNazv}. Реши задания и запиши ответы.`),
    levo('Имя', X, 31, 4.8), lin(27, 32, 118, 32, SERY, 0.3), levo('Дата', 126, 31, 4.8), lin(141, 32, 196, 32, SERY, 0.3),
  ];
  const start = 37;
  let size = 5.2;
  let bloki;
  const ZAZOR = 3;
  const minimum = (b) => Math.max(b.tekst + 9, b.chert);
  for (;;) {
    bloki = rabota.zadaniya.map((z, i) => blok(z, i + 1, size));
    const nado = bloki.reduce((s, b) => s + minimum(b) + ZAZOR, 0);
    if (nado <= NIZ - start || size <= 4.8) break;
    size = Math.round((size - 0.2) * 10) / 10;
  }
  // свободное место делим так, чтобы блоки по возможности были одной высоты
  let lo = 0, hi = NIZ - start;
  for (let i = 0; i < 30; i += 1) {
    const h = (lo + hi) / 2;
    if (bloki.reduce((s, b) => s + Math.max(minimum(b), h) + ZAZOR, 0) > NIZ - start + ZAZOR) hi = h; else lo = h;
  }
  let y = start;
  bloki.forEach((b, i) => {
    const h = Math.max(minimum(b), lo);
    out.push(...sdvig(b.list, y));
    const stroki = [];
    for (let ly = y + b.tekst + 7.5; ly <= y + h - 0.5; ly += 8.5) stroki.push(ly);
    if (!stroki.length) stroki.push(y + h - 1);
    stroki.forEach((ly, k) => {
      const x2 = b.cw && ly < y + b.chert + 2.5 ? X + SHIR - b.cw - 3 : X + SHIR;
      if (k === stroki.length - 1) out.push(levo('Ответ:', X + 2, ly - 0.6, 4.8), lin(X + 19, ly, x2, ly, '#555555', 0.3));
      else out.push(lin(X + 2, ly, x2, ly));
    });
    y += h + ZAZOR;
    if (i < bloki.length - 1) out.push(lin(X, y - ZAZOR / 2 - 0.3, X + SHIR, y - ZAZOR / 2 - 0.3, '#d8dee6', 0.3));
  });
  return out;
}

/** Колонка ответов одной работы: куски от y = 0 и полная высота. */
function kolonka(rabota, x, w, size) {
  const kuski = rabota.zadaniya.map((z) => {
    const otvet = z.varianty ? `${BUKVY[z.vernoIdx]}) ${z.otvet}` : z.otvet;
    const a = abzac(`${z.nomer}. Ответ: ${otvet}`, x, 0, w, size, { zhirno: true, c: OTV });
    const chisloB = z.bally === 1 ? '1 балл' : `${z.bally} балла`;
    const r = abzac(`${z.razbor}\n(${chisloB})`, x + 3, a.niz + 0.4, w - 3, size, { c: '#222222' });
    return { list: [...a.list, ...r.list], h: r.niz };
  });
  return { kuski, h: kuski.reduce((s, k) => s + k.h, 0) };
}
function ulozhit(k, y0, out) {
  const zazor = Math.min(9, Math.max(1.5, (NIZ - y0 - k.h) / k.kuski.length));
  let y = y0;
  for (const q of k.kuski) { out.push(...sdvig(q.list, y)); y += q.h + zazor; }
}
const podoshlo = (rabota, x, w, y0, sizes) => {
  for (const size of sizes) {
    const k = kolonka(rabota, x, w, size);
    if (k.h + 1.5 * k.kuski.length <= NIZ - y0) return { k, size };
  }
  return null;
};
const RAZMERY = [6.2, 6, 5.8, 5.6, 5.4, 5.2, 5, 4.8];

function otvetyList(rabota) {
  const out = shapka(`${rabota.klass} класс · ${rabota.predmetNazv}: ответы`, `${rabota.temaNazv}. Вариант ${rabota.variant}. Решения по действиям.`);
  const p = podoshlo(rabota, X, SHIR, 29, RAZMERY);
  if (!p) throw new Error(`${rabota.tema}: ответы не помещаются`);
  ulozhit(p.k, 30, out);
  return out;
}

/** Ответы двух вариантов: по возможности на одном листе в две колонки, иначе по листу на вариант. */
export function otvetyDvuh(r1, r2) {
  const y0 = 37;
  for (const size of RAZMERY.slice(3)) {
    const k = [kolonka(r1, X, 87, size), kolonka(r2, X + 95, 87, size)];
    if (k.every((c) => c.h + 1.5 * c.kuski.length <= NIZ - y0)) {
      const out = shapka(`${r1.klass} класс · ${r1.predmetNazv}: ответы`, `${r1.temaNazv}. Решения по действиям.`);
      out.push(levo('Вариант 1', X, 32, 5.2, { zhirno: true }), levo('Вариант 2', X + 95, 32, 5.2, { zhirno: true }), lin(X + 91, 28, X + 91, NIZ, '#999999', 0.3));
      ulozhit(k[0], y0, out);
      ulozhit(k[1], y0, out);
      return [out];
    }
  }
  return [otvetyList(r1), otvetyList(r2)];
}

/** Один лист заданий или один лист ответов. */
export const rabotaVListy = (rabota, otvety = false) => [otvety ? otvetyList(rabota) : zadaniyaList(rabota)];

/** Памятка или справочный лист: разделы [заголовок, [строки]]; кегль подбирается под высоту листа. */
export function spravkaVList(zagolovok, podzag, sekcii) {
  for (let size = 7; size >= 4.8; size = Math.round((size - 0.2) * 10) / 10) {
    const out = shapka(zagolovok, podzag);
    let y = 30;
    for (const [title, stroki] of sekcii) {
      out.push({ d: `M${X} ${y}h${SHIR}v${size * 1.9}h${-SHIR}Z`, m: [0, 0, 1], fill: '#fff3c9', stroke: '#222222', lw: 0.25 });
      out.push(levo(title, X + 4, y + size * 1.3, size, { zhirno: true, c: OTV }));
      y += size * 1.9 + 2.5;
      for (const s of stroki) {
        const a = abzac(s, X + 3, y, SHIR - 6, size);
        out.push(...a.list);
        y = a.niz + size * 0.35;
      }
      y += size * 0.7;
    }
    if (y <= NIZ) return out;
  }
  throw new Error(`${zagolovok}: не помещается`);
}

/** Скачивание PDF прямо в браузере через engine/list-pdf.js. */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf }) {
  const pages = rabotaVListy(rabota, otvety);
  const name = `kontrolnaya-${rabota.klass}kl-${rabota.tema}-v${rabota.variant}${otvety ? '-otvety' : ''}.pdf`;
  const bytes = await listyPdf(pages, shrift, rabota.nazv);
  savePdf(bytes, name);
  return bytes;
}
