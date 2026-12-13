// Реальные задания людей (набор ChatGPT, 13.12.2026; полный список — ПРОВЕРКА_ChatGPT_13-12.md):
// по каждому — похожий PDF и сборка, как на сайте. Ничего не должно падать; ошибки — понятные,
// по-русски; заполненные формы и пометки для печати не пропадают; одна большая или альбомная
// страница не уменьшает всю книгу. Фото с телефона, HEIC и PDF с паролем здесь не повторить —
// их проверяет браузер (e2e/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { PDFDocument, PDFName, PDFDict, PDFRawStream, degrees, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { planBooklet, planSignatures, planMiniBook8 } from '../site/js/engine/layouts.js';
import { MM, composeSpreads, composeMiniBook8 } from '../site/js/engine/compose.js';

const A4 = [210, 297];
const A5 = [148, 210];
const A3 = [420, 297];
const L4 = [297, 210];
const FONT = 'C:\\Windows\\Fonts\\arial.ttf';
const MARK_PRINT = '0.123 0.456 0.789 rg';
const MARK_NOPRINT = '0.321 0.654 0.987 rg';

async function makeSource(t) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = t.form ? await doc.embedFont(readFileSync(FONT), { subset: true }) : null;
  for (let i = 1; i <= t.n; i++) {
    const [w, h] = (t.sizes && t.sizes[i]) || (t.sizeFn && t.sizeFn(i)) || t.size;
    const edge = (t.bleed || 0) + (t.marks ? 10 : 0); // вылеты и метки реза вокруг обрезного формата
    const p = doc.addPage([(w + 2 * edge) * MM, (h + 2 * edge) * MM]);
    const o = edge * MM;
    if (edge) {
      p.setTrimBox(o, o, w * MM, h * MM);
      p.setBleedBox(o - t.bleed * MM, o - t.bleed * MM, (w + 2 * t.bleed) * MM, (h + 2 * t.bleed) * MM);
    }
    if (t.blank && t.blank.includes(i)) continue; // совсем пустая страница — без содержимого
    p.drawRectangle({ x: o + 8, y: o + 8, width: w * MM - 16, height: h * MM - 16, borderColor: rgb(0, 0, 0), borderWidth: 1.5 });
    p.drawText(String(i), { x: o + 20, y: o + 20, size: 24 });
    if (t.rotate && t.rotate[i]) p.setRotation(degrees(t.rotate[i]));
  }
  if (font) {
    const form = doc.getForm();
    const name = form.createTextField('fio');
    name.setText('Иванова Мария Сергеевна');
    name.addToPage(doc.getPage(0), { x: 60, y: 600, width: 300, height: 28, font });
    const box = form.createCheckBox('done');
    box.addToPage(doc.getPage(4), { x: 60, y: 500, width: 20, height: 20 });
    box.check();
    form.updateFieldAppearances(font);
  }
  if (t.annots) {
    const ctx = doc.context;
    const add = (pageIdx, marker, flags) => {
      const ap = ctx.register(ctx.stream(`${marker} 0 0 100 40 re f`, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 100, 40] }));
      const annot = ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'Square', Rect: [100, 100, 300, 180], F: flags, AP: { N: ap } }));
      doc.getPage(pageIdx).node.addAnnot(annot);
    };
    add(2, MARK_PRINT, 4); // видна при печати
    add(3, MARK_NOPRINT, 0); // без флага «печатать» — в файл для печати попасть не должна
  }
  const bytes = await doc.save();
  return t.truncate ? bytes.subarray(0, bytes.length - 3000) : bytes;
}

/** Что реально рисуется на сторонах листа: маркеры и число впечатанных пометок. */
async function drawn(bytes, needles) {
  const out = await PDFDocument.load(bytes);
  const found = new Set();
  let annots = 0;
  for (const page of out.getPages()) {
    const seen = new Set();
    const walk = (res) => {
      const xo = res && res.lookup(PDFName.of('XObject'));
      if (!(xo instanceof PDFDict)) return;
      for (const [name, ref] of xo.entries()) {
        if (seen.has(String(ref))) continue;
        seen.add(String(ref));
        if (String(name).includes('Annot')) annots++;
        const s = out.context.lookup(ref);
        if (!(s instanceof PDFRawStream)) continue;
        const raw = Buffer.from(s.contents);
        let txt;
        try {
          txt = inflateSync(raw).toString('latin1');
        } catch {
          txt = raw.toString('latin1');
        }
        for (const n of needles) if (txt.includes(n)) found.add(n);
        walk(s.dict.lookup(PDFName.of('Resources')));
      }
    };
    walk(page.node.Resources());
  }
  return { found, annots };
}

const TASKS = [
  { id: 1, m: 'm', n: 8, size: A4, what: 'Word «Моя семья», А4' },
  { id: 2, m: 'm', n: 5, size: A5, what: 'Google Docs, 5 стр. А5' },
  { id: 4, m: 'm', n: 8, size: [105, 148], what: 'Canva А6' },
  { id: 5, m: 'm', n: 8, size: [338.67, 190.5], what: 'слайды PowerPoint 16:9' },
  { id: 6, m: 'm', n: 8, size: A5, blank: [3, 6], what: 'прописи, стр. 3 и 6 пустые' },
  { id: 9, m: 'm', n: 1, size: A4, what: '1 страница' },
  { id: 10, m: 'm', n: 9, size: A4, error: /Брошюр/, what: '9 страниц в книжке из листа' },
  { id: 11, m: 'm', n: 8, size: A4, rotate: { 2: 90, 3: 180, 4: 270 }, what: 'сканы с поворотом 90/180/270' },
  { id: 12, m: 'm', n: 8, size: [70, 100], sizes: { 1: [80, 110] }, what: 'обложка крупнее страниц' },
  { id: 13, m: 'b', n: 12, size: A4, what: '12 стр. А4' },
  { id: 14, m: 'b', n: 15, size: A4, sizes: { 7: L4, 8: L4 }, rotated: [7, 8], scale: 0.707, what: 'две альбомные таблицы' },
  { id: 15, m: 'b', n: 32, size: A4, what: '32 стр.' },
  { id: 16, m: 'b', n: 63, size: A4, what: '63 стр.' },
  { id: 17, m: 'b', n: 65, size: A4, what: '65 стр. — больше 64' },
  { id: 18, m: 'b', n: 23, size: A4, form: true, what: 'заполненная форма, кириллица, флажок' },
  { id: 19, m: 'b', n: 28, size: A4, sizes: { 10: A3, 20: A3, 25: A5 }, rotated: [10, 20], shrunk: [10, 20], scale: 0.707, what: 'чертежи А3 и страница А5' },
  { id: 20, m: 'b', n: 37, size: A4, annots: true, what: 'пометки: для печати и без флага' },
  { id: 22, m: 'b', n: 6, size: A5, bleed: 3, marks: true, scale: 1, what: 'А5, вылеты 3 мм, метки реза' },
  { id: 23, m: 'b', n: 19, size: A4, sizeFn: (i) => [190 + ((i * 7) % 25), 260 + ((i * 11) % 40)], what: 'сканы разного размера' },
  { id: 24, m: 'b', n: 24, size: [215.9, 279.4], what: 'Letter' },
  { id: 26, m: 'b', n: 31, size: [105, 148], what: 'А6, 31 стр.' },
  { id: 27, m: 'b', n: 20, size: L4, rotated: [], what: 'все страницы альбомные' },
  { id: 28, m: 'b', n: 40, size: A5, bleed: 3, marks: true, scale: 1, what: 'InDesign А5 с TrimBox/BleedBox' },
  { id: 29, m: 't', n: 160, size: A5, blank: [12, 13, 48, 49, 100], what: '160 стр., пустые без содержимого' },
  { id: 30, m: 't', n: 187, size: A5, what: '187 стр., нечётно' },
  { id: 31, m: 't', n: 241, size: A4, what: '241 стр. А4' },
  { id: 33, m: 't', n: 504, size: [130, 200], what: '504 стр.' },
  { id: 34, m: 't', n: 130, size: A5, sizes: { 1: [305, 210], 130: [305, 210] }, rotated: [1, 130], shrunk: [1, 130], scale: 1, what: 'обложка-разворот' },
  { id: 35, m: 't', n: 96, size: L4, sizeFn: (i) => (i % 5 === 0 ? A4 : L4), what: 'альбомные схемы + книжные легенды' },
  { id: 38, m: 't', n: 203, size: A5, sizeFn: (i) => (i % 40 === 0 ? A3 : i % 15 === 0 ? A4 : i % 23 === 0 ? [150, 150] : A5), what: 'А5 + А4 + А3 + квадрат' },
  { id: 39, m: 't', n: 129, size: A5, blank: [16, 17, 32, 33, 128], what: 'пустые страницы на стыках тетрадей' },
  { id: 40, m: 't', n: 216, size: A4, truncate: true, error: /повреждён/, what: 'недокачанный PDF' },
];

for (const t of TASKS) {
  const skip = t.form && !existsSync(FONT) ? 'нет шрифта Arial' : false;
  test(`задание ${t.id}: ${t.what}`, { skip }, async () => {
    const src = await makeSource(t);
    const build = async () => {
      if (t.m === 'm') return composeMiniBook8(src, planMiniBook8(t.n));
      const plan = t.m === 'b' ? planBooklet(t.n) : planSignatures(t.n, { maxPages: 16 });
      return { ...(await composeSpreads(src, plan, { paper: 'A4' })), plan };
    };
    if (t.error) {
      await assert.rejects(build(), (e) => t.error.test(e.message) && /[а-яё]/i.test(e.message));
      return;
    }
    const { bytes, info, plan } = await build();
    assert.equal((await PDFDocument.load(bytes)).getPageCount(), t.m === 'm' ? 1 : plan.sheetCount * 2);
    for (const w of info.warnings) assert.match(w, /[а-яё]/i, 'предупреждения — по-русски');
    if (t.scale !== undefined) assert.ok(Math.abs(info.scale - t.scale) < 0.005, `масштаб ${info.scale}`);
    if (t.rotated) assert.deepEqual(info.rotatedPages, t.rotated);
    if (t.shrunk) assert.deepEqual(info.shrunkPages, t.shrunk);
    if (t.form) {
      const { found, annots } = await drawn(bytes, ['/Tx BMC']);
      assert.ok(found.has('/Tx BMC'), 'текст поля формы напечатается');
      assert.equal(annots, 2, 'поле и флажок впечатаны');
    }
    if (t.annots) {
      const { found } = await drawn(bytes, [MARK_PRINT, MARK_NOPRINT]);
      assert.ok(found.has(MARK_PRINT), 'пометка для печати видна');
      assert.ok(!found.has(MARK_NOPRINT), 'пометка без флага «печатать» не попала');
    }
  });
}
