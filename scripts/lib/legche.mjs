// Облегчить PDF без потери вида: Chrome пишет координаты с пятью лишними знаками, это почти весь вес листа.
// Округляем так, чтобы точка сдвинулась не больше чем на 0,005 мм, и сжимаем сильнее. Надписи и шрифты не трогаем.
import { deflateSync, inflateSync } from 'node:zlib';
import { PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFArray } from 'pdf-lib';

const PREDEL = 0.015; // пункта
const TOCHKI = { m: 2, l: 2, c: 6, v: 4, y: 4, re: 4 };
const CVETA = new Set(['rg', 'RG', 'g', 'G', 'k', 'K', 'sc', 'SC', 'scn', 'SCN']);
const korotko = (x, d) => { const s = x.toFixed(d); const t = s.includes('.') ? s.replace(/\.?0+$/, '') : s; return t === '-0' || t === '' ? '0' : t.replace(/^(-?)0\./, '$1.'); };

/** Поток рисунка: числа рядом с командами линий короче, остальное как было. null — поток не понят, оставить прежним. */
export function okruglit(t) {
  const out = [];
  const stek = [];
  let mashtab = 1; // во сколько раз текущие единицы больше пункта
  let znaki = 2;
  const schitat = () => { znaki = Math.max(0, Math.ceil(Math.log10(mashtab / (2 * PREDEL)))); };
  schitat();
  let chisla = []; // операнды до команды
  const RE = /\s+|%[^\r\n]*|\((?:[^()\\]|\\[\s\S]|\((?:[^()\\]|\\[\s\S])*\))*\)|<<|>>|<[0-9A-Fa-f\s]*>|\/[^\s()<>[\]{}/%]*|[[\]{}]|[^\s()<>[\]{}/%]+/gy;
  let i = 0;
  while (i < t.length) {
    RE.lastIndex = i;
    const m = RE.exec(t);
    if (!m) return null;
    i = RE.lastIndex;
    const s = m[0];
    if (/^\s|^%/.test(s)) continue;
    if (/^[-+.\d]/.test(s) || /^[(</[\]>{}]/.test(s)) { chisla.push(s); continue; }
    if (s === 'BI') return null;
    if (s === 'true' || s === 'false' || s === 'null') { chisla.push(s); continue; }
    if (s === 'q') stek.push(mashtab);
    if (s === 'Q') { mashtab = stek.pop() ?? 1; schitat(); }
    if (s === 'cm') {
      const [a, b, c, d] = chisla.slice(-6).map(Number);
      if (chisla.length !== 6 || [a, b, c, d].some(Number.isNaN)) return null;
      mashtab *= Math.max(Math.hypot(a, b), Math.hypot(c, d));
      schitat();
    } else if (TOCHKI[s]) {
      if (chisla.length !== TOCHKI[s]) return null;
      chisla = chisla.map((x) => korotko(Number(x), znaki));
    } else if (s === 'w') chisla = chisla.map((x) => korotko(Number(x), znaki + 1));
    else if (CVETA.has(s)) chisla = chisla.map((x) => (/^[-+.\d]/.test(x) ? korotko(Number(x), 4) : x));
    out.push(chisla.length ? `${chisla.join(' ')} ${s}` : s);
    chisla = [];
  }
  return chisla.length ? null : out.join('\n');
}

export async function legche(bytes) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const N = (s) => PDFName.of(s);
  const risunki = new Set(); // потоки страниц
  for (const p of doc.getPages()) {
    const c = p.node.get(N('Contents'));
    const vse = c instanceof PDFRef ? (doc.context.lookup(c) instanceof PDFArray ? doc.context.lookup(c).asArray() : [c]) : c instanceof PDFArray ? c.asArray() : [];
    if (vse.length === 1) risunki.add(vse[0]?.toString()); // рисунок, разрезанный на куски, не трогаем: команда может начаться в одном и кончиться в другом
  }
  for (const [ref, o] of doc.context.enumerateIndirectObjects()) {
    if (!(o instanceof PDFRawStream) || o.dict.get(N('Filter'))?.toString() !== '/FlateDecode' || o.dict.has(N('DecodeParms'))) continue;
    const bylo = inflateSync(o.contents);
    const nash = risunki.has(ref.toString()) || o.dict.get(N('Subtype'))?.toString() === '/Form';
    const stalo = nash ? okruglit(bylo.toString('latin1')) : null;
    const z = deflateSync(stalo === null ? bylo : Buffer.from(stalo, 'latin1'), { level: 9, memLevel: 9 });
    if (z.length >= o.contents.length) continue;
    o.dict.set(N('Length'), PDFNumber.of(z.length));
    doc.context.assign(ref, PDFRawStream.of(o.dict, new Uint8Array(z)));
  }
  return doc.save();
}
