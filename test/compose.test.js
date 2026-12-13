// Автопроверка сборки PDF. Запуск: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PDFDocument, degrees, rgb } from 'pdf-lib';
import { planBooklet, planSignatures, planMiniBook8 } from '../site/js/engine/layouts.js';
import { MM, paperPt, loadSource, composeSpreads, composeMiniBook8, imagesToPdf, composeDuplexTestSheet } from '../site/js/engine/compose.js';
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