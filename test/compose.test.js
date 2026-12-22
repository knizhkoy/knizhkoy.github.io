// Автопроверка сборки PDF. Запуск: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PDFDocument, degrees, rgb } from 'pdf-lib';
import { planBooklet, planSignatures, planMiniBook8, posterPlans } from '../site/js/engine/layouts.js';
import { MM, paperPt, loadSource, composeSpreads, composeMiniBook8, composePoster, composePerSheet, composeBig, mergeToPdf, imagesToPdf, composeDuplexTestSheet } from '../site/js/engine/compose.js';
import { makeMiniBookTemplate } from '../site/js/engine/templates.js';

const FONT = 'C:\\Windows\\Fonts\\arial.ttf';
const hasFont = existsSync(FONT);

/** Простой исходник: count страниц wMm×hMm с прямоугольником (без шрифтов). */
async function makeSource(count, wMm, hMm, rotateEvery = 0) {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= count; i++) {
    const p = doc.addPage([wMm * MM, hMm * MM]);
    p.drawRectangle({ x: 10, y: 10, width: wMm * MM - 20, height: hMm * MM - 20, borderColor: rgb(0, 0, 0), borderWidth: 2 });
    if (rotateEvery && i % rotateEvery === 0) p.setRotation(degrees(90));
  }
  return doc.save();
}

test('готовый файл не тяжелее исходника: лишней копии страниц в нём нет', async () => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < 8; i++) {
    const p = doc.addPage([210 * MM, 297 * MM]);
    for (let j = 0; j < 400; j++) p.drawLine({ start: { x: (j * 7919 + i * 31) % 595, y: (j * 104729) % 841 }, end: { x: (j * 1299709) % 595, y: (j * 15485863 + i) % 841 }, thickness: 0.5 + (j % 7) / 10 });
  }
  const src = await doc.save();
  const plan = planMiniBook8(8);
  for (const [name, bytes] of [
    ['брошюра', (await composeSpreads(src, planBooklet(8))).bytes],
    ['малышка', (await composeMiniBook8(src, plan)).bytes],
    ['по 2 на листе', await composePerSheet(src, 2)],
  ]) assert.ok(bytes.length < src.length * 1.3, `${name}: ${bytes.length} при исходнике ${src.length}`);
});

/** Минимальный PNG одного цвета (для проверки картинок). */
function makePng(w, h, [r, g, b]) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // бит на канал
  ihdr[9] = 2; // RGB
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

async function pageSizes(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((p) => [Math.round(p.getWidth()), Math.round(p.getHeight())]);
}

const A4L = paperPt('A4').map(Math.round);

test('брошюра 24 стр. А5 → 12 сторон А4 альбомно, без уменьшения', async () => {
  const src = await makeSource(24, 148, 210);
  const { bytes, info } = await composeSpreads(src, planBooklet(24));
  const sizes = await pageSizes(bytes);
  assert.equal(sizes.length, 12);
  assert.ok(sizes.every(([w, h]) => w === A4L[0] && h === A4L[1]));
  assert.equal(info.scale, 1);
  assert.deepEqual(info.warnings, []);
});

test('для принтера без двусторонней печати: отдельно лица и обороты', async () => {
  const src = await makeSource(24, 148, 210);
  const fronts = await composeSpreads(src, planBooklet(24), { faces: 'front' });
  const backs = await composeSpreads(src, planBooklet(24), { faces: 'back', reverseBacks: true });
  assert.equal((await pageSizes(fronts.bytes)).length, 6);
  assert.equal((await pageSizes(backs.bytes)).length, 6);
});

test('страницы А4 на листе А4 уменьшаются и об этом есть предупреждение', async () => {
  const src = await makeSource(8, 210, 297);
  const { info } = await composeSpreads(src, planBooklet(8));
  assert.ok(info.scale < 0.71 && info.scale > 0.7, `масштаб ${info.scale}`);
  assert.equal(info.warnings.length, 1);
  assert.match(info.warnings[0], /уменьшены до 71%/);
});

test('повёрнутые страницы и переворот по длинной стороне не ломают сборку', async () => {
  const src = await makeSource(16, 148, 210, 3);
  const { bytes } = await composeSpreads(src, planSignatures(16), { flip: 'long' });
  assert.equal((await pageSizes(bytes)).length, 8);
});

test('книга из тетрадей: 100 стр. 140×210 → 50 сторон', async () => {
  const src = await makeSource(100, 140, 210);
  const { bytes, info } = await composeSpreads(src, planSignatures(100));
  assert.equal((await pageSizes(bytes)).length, 50);
  assert.equal(info.sheets, 25);
  assert.equal(info.scale, 1);
});

test('число страниц файла и плана должно совпадать', async () => {
  const src = await makeSource(10, 148, 210);
  await assert.rejects(composeSpreads(src, planBooklet(12)), /В файле 10 стр\., а план рассчитан на 12/);
});

test('книжка из одного листа: один лист А4 альбомно', async () => {
  const src = await makeSource(8, 74, 105);
  const { bytes } = await composeMiniBook8(src, planMiniBook8(8));
  assert.deepEqual(await pageSizes(bytes), [A4L]);
  const six = await makeSource(6, 100, 100);
  const r6 = await composeMiniBook8(six, planMiniBook8(6), { guides: false });
  assert.equal((await pageSizes(r6.bytes)).length, 1);
});

test('книжка из картинок (PNG) собирается', async () => {
  const colors = [[220, 50, 50], [50, 160, 60], [40, 90, 220], [240, 200, 20]];
  const images = Array.from({ length: 8 }, (_, i) => ({ type: 'png', bytes: makePng(30 + i * 5, 40, colors[i % 4]) }));
  const pdf = await imagesToPdf(images);
  assert.equal((await pageSizes(pdf)).length, 8);
  const { bytes } = await composeMiniBook8(pdf, planMiniBook8(8));
  assert.equal((await pageSizes(bytes)).length, 1);
});

test('пробный лист и шаблон книжки-малышки (шрифт с кириллицей)', { skip: !hasFont && 'нет шрифта Arial' }, async () => {
  const fontBytes = readFileSync(FONT);
  const sheet = await composeDuplexTestSheet({ fontBytes });
  assert.equal((await pageSizes(sheet)).length, 2);
  const tpl = await makeMiniBookTemplate({ fontBytes });
  assert.equal((await pageSizes(tpl)).length, 8);
  const { bytes } = await composeMiniBook8(tpl, planMiniBook8(8));
  assert.equal((await pageSizes(bytes)).length, 1);
});

test('битый или «не PDF» файл — понятная ошибка по-русски, а не техническая', async () => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < 6; i++) doc.addPage([100, 100]);
  const good = await doc.save();
  await assert.rejects(loadSource(good.subarray(0, Math.floor(good.length / 3))), /повреждён, недокачан или это не PDF/);
  await assert.rejects(loadSource(new TextEncoder().encode('PK not a pdf at all')), /повреждён, недокачан или это не PDF/);
  assert.equal((await loadSource(good)).getPageCount(), 6);
});

test('пустые страницы без содержимого (/Contents нет) — сборка не падает', async () => {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= 6; i++) {
    const p = doc.addPage([148 * MM, 210 * MM]);
    if (i % 2) p.drawRectangle({ x: 10, y: 10, width: 50, height: 50, color: rgb(0, 0, 0) });
  }
  const src = await doc.save();
  const { bytes } = await composeSpreads(src, planBooklet(6));
  assert.equal((await PDFDocument.load(bytes)).getPageCount(), 4);
  const mini = await composeMiniBook8(src, planMiniBook8(6));
  assert.equal((await PDFDocument.load(mini.bytes)).getPageCount(), 1);
});
test('заполненная PDF-форма (и другие пометки для печати) не пропадает при раскладке', async () => {
  const { PDFName, PDFDict, PDFRawStream } = await import('pdf-lib');
  const { inflateSync } = await import('node:zlib');
  const TEXT = 'FORMTEXT123';
  const HEX = Buffer.from(TEXT, 'latin1').toString('hex').toUpperCase();
  const doc = await PDFDocument.create();
  for (let i = 1; i <= 4; i++) doc.addPage([148 * MM, 210 * MM]);
  const field = doc.getForm().createTextField('name');
  field.setText(TEXT);
  field.addToPage(doc.getPage(0), { x: 50, y: 400, width: 250, height: 30 });
  const src = await doc.save();

  // всё, что реально рисуется на стороне листа: XObject'ы страницы, вложенные тоже
  function drawn(out, page) {
    let text = '';
    const seen = new Set();
    const walk = (resources) => {
      const xo = resources && resources.lookup(PDFName.of('XObject'));
      if (!(xo instanceof PDFDict)) return;
      for (const [, ref] of xo.entries()) {
        if (seen.has(String(ref))) continue;
        seen.add(String(ref));
        const s = out.context.lookup(ref);
        if (!(s instanceof PDFRawStream)) continue;
        const raw = Buffer.from(s.contents);
        try {
          text += inflateSync(raw).toString('latin1');
        } catch {
          text += raw.toString('latin1');
        }
        walk(s.dict.lookup(PDFName.of('Resources')));
      }
    };
    walk(page.node.Resources());
    const t = text.toUpperCase();
    return t.includes(HEX) || t.includes(TEXT);
  }

  const { bytes } = await composeSpreads(src, planBooklet(4));
  const out = await PDFDocument.load(bytes);
  // брошюра из 4 стр.: 1-я сторона листа — 4 | 1, форма на ней
  assert.ok(drawn(out, out.getPage(0)), 'текст формы есть на 1-й стороне листа');
  assert.ok(!drawn(out, out.getPage(1)), 'на обороте текста формы нет');
  const mini = await composeMiniBook8(src, planMiniBook8(4));
  const outMini = await PDFDocument.load(mini.bytes);
  assert.ok(drawn(outMini, outMini.getPage(0)), 'и в книжке из листа');
});
test('альбомные страницы среди книжных поворачиваются набок, а не уменьшают всю книгу', async () => {
  const { spreadLayout } = await import('../site/js/engine/compose.js');
  // дневник практики А4 на 15 стр., стр. 7 и 8 — альбомные таблицы
  const doc = await PDFDocument.create();
  for (let i = 1; i <= 15; i++) {
    const [w, h] = i === 7 || i === 8 ? [297, 210] : [210, 297];
    doc.addPage([w * MM, h * MM]).drawRectangle({ x: 5, y: 5, width: 20, height: 20, color: rgb(0, 0, 0) });
  }
  const { info } = await composeSpreads(await doc.save(), planBooklet(15));
  assert.ok(Math.abs(info.scale - 0.707) < 0.005, `масштаб как у обычной брошюры А5 из А4, а не 50%: ${info.scale}`);
  assert.deepEqual(info.rotatedPages, [7, 8]);
  assert.deepEqual(info.shrunkPages, []);
  assert.ok(info.warnings.some((w) => /Альбомные страницы \(7, 8\) повёрнуты набок/.test(w)));

  // чертёж А3 в документе А4: поворачивается и уменьшается отдельно, остальные — как обычно
  const lay = spreadLayout([[210, 297], [210, 297], [420, 297], [210, 297]], 148.5, 210);
  assert.deepEqual(lay.rotated, [3]);
  assert.deepEqual(lay.shrunk, [3]);
  assert.ok(Math.abs(lay.scale - 0.707) < 0.005);
  assert.ok(Math.abs(lay.pageScale[2] - 0.5) < 0.005);

  // книга целиком из альбомных страниц не крутится; квадратные страницы — тоже
  assert.deepEqual(spreadLayout([[297, 210], [297, 210], [210, 297]], 210, 297).rotated, [3]);
  assert.deepEqual(spreadLayout([[297, 210], [297, 210]], 210, 297).rotated, []);
  assert.deepEqual(spreadLayout([[148, 210], [150, 150]], 148.5, 210).rotated, []);
});
test('недокачанный PDF (оборван между объектами) — понятная ошибка, а не книжка без последних страниц', async () => {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= 24; i++) doc.addPage([420, 595]).drawText(String(i), { x: 40, y: 500, size: 40 });
  const full = Buffer.from(await doc.save({ useObjectStreams: false }));
  const ends = [...full.toString('latin1').matchAll(/endobj\s*/g)].map((m) => m.index + m[0].length);
  const cut = full.subarray(0, ends[Math.floor(ends.length / 2)]); // половина объектов, конца файла нет
  await assert.rejects(loadSource(cut), /скачан не до конца: в нём должно быть 24 стр\./);
  assert.equal((await loadSource(full)).getPageCount(), 24); // целый файл — как обычно
});
test('PDF с /UserUnit (чертежи): размер страницы считается в настоящих миллиметрах', async () => {
  const { PDFName, PDFNumber } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  for (let i = 0; i < 4; i++) {
    // единица страницы — 2 пункта: в единицах страницы 74×105, на деле — А5 148×210 мм
    const p = doc.addPage([(148 / 2) * MM, (210 / 2) * MM]);
    p.node.set(PDFName.of('UserUnit'), PDFNumber.of(2));
    p.drawRectangle({ x: 5, y: 5, width: 20, height: 20, color: rgb(0, 0, 0) });
  }
  const { info } = await composeSpreads(await doc.save(), planBooklet(4));
  assert.deepEqual(info.pageSizeMm, [148, 210]);
  assert.equal(info.scale, 1, 'А5 на листе А4 — в натуральную величину, а не вдвое меньше');
});

test('плакат: картинка помещается в сетку, больше листов — крупнее картинка', () => {
  for (const [w, h] of [[300, 400], [400, 300], [1000, 1000], [3000, 400], [210, 297]]) {
    const plans = posterPlans(w, h);
    assert.ok(plans.length >= 4, `${w}×${h}: есть из чего выбрать`);
    plans.forEach((p, i) => {
      assert.equal(p.sheetCount, p.cols * p.rows);
      assert.ok(p.sheetCount >= 2 && p.sheetCount <= 30);
      assert.ok(Math.abs(p.w / p.h - w / h) < 1e-6, 'пропорции сохранены');
      assert.ok(p.x >= -1e-9 && p.y >= -1e-9 && p.x + p.w <= p.cols * p.cell[0] + 1e-6 && p.y + p.h <= p.rows * p.cell[1] + 1e-6);
      if (i) assert.ok(p.w > plans[i - 1].w && p.sheetCount > plans[i - 1].sheetCount);
    });
  }
  assert.throws(() => posterPlans(0, 10));
});

test('плакат: по странице А4 на лист, картинка в файле одна на все листы', async () => {
  const pdf = await imagesToPdf([{ type: 'png', bytes: makePng(300, 400, [200, 30, 30]) }]);
  for (const plan of posterPlans(300, 400)) {
    const { bytes } = await composePoster(pdf, plan);
    const doc = await PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), plan.sheetCount);
    const { width, height } = doc.getPage(0).getSize();
    assert.deepEqual([Math.round(width / MM), Math.round(height / MM)], plan.sheetMm);
    assert.ok(bytes.length < pdf.length + 3000 + plan.sheetCount * 1500, `${plan.sheetCount} листов: ${bytes.length} байт`);
  }
});

// Фото сайт отдаёт как JPG, а JPG в Node не сделать — фото проверяются в браузере (e2e «фото в PDF»).
test('фото в PDF: страницы нескольких PDF — подряд и в своём размере', async () => {
  const pdf = await makeSource(3, 148, 210);
  const out = await PDFDocument.load(await mergeToPdf([{ pdf }, { pdf: await makeSource(1, 297, 210) }]));
  assert.equal(out.getPageCount(), 4);
  assert.deepEqual(out.getPages().map((p) => Math.round(p.getSize().width / MM)), [148, 148, 148, 297]);
});

test('размер рисунка: 2 и 4 на листе, большой из 4 листов', async () => {
  const mm = (doc) => doc.getPages().map((p) => { const { width, height } = p.getSize(); return [Math.round(width / MM), Math.round(height / MM)].join('x'); });
  const open = async (bytes) => mm(await PDFDocument.load(bytes));
  const [tall, wide] = [await makeSource(1, 210, 297), await makeSource(1, 297, 210)];
  assert.deepEqual(await open(await composePerSheet(tall, 2)), ['297x210']);
  assert.deepEqual(await open(await composePerSheet(wide, 2)), ['210x297']);
  assert.deepEqual(await open(await composePerSheet(tall, 4)), ['210x297']);
  assert.deepEqual(await open(await composePerSheet(wide, 4)), ['297x210']);
  assert.equal((await open(await composePerSheet(await makeSource(5, 210, 297, 5), 4))).length, 2); // пять разных — на двух листах
  assert.equal((await open(await composePerSheet(await makeSource(2, 210, 297), 4, true))).length, 2); // четыре задания, на втором листе четыре ответа
  assert.equal((await open(await composeBig(tall))).length, 4);
  assert.equal((await open(await composeBig(await makeSource(3, 210, 297)))).length, 12);
  assert.equal((await open(await composeBig(await makeSource(5, 210, 297), true))).length, 4); // задание с ответами: большим — только задание
  await assert.rejects(async () => composeBig(await makeSource(5, 210, 297)), { many: true });
  // Подсказка на сайте обещает 38 × 54 см
  const big = posterPlans(210, 297).find((p) => p.sheetCount === 4);
  assert.deepEqual([Math.round(big.w / 10), Math.round(big.h / 10)], [38, 54]);
});
