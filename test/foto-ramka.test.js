// Фото в рамку: снимок закрывает всё окно, окно заходит под рамку, рамки в PDF прозрачные, листы нарезаются ровно.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { naDiske } from '../scripts/lib/pdf-otdelno.mjs';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { PDFDocument, PDFRawStream } from 'pdf-lib';
import { BLIZHE, celikom, naListe, okno, ulozhit, vidno } from '../site/js/engine/foto-ramka.js';
import { fayl, pole, RAMKI, razmery } from '../site/js/engine/ramki.js';

const FOTO = [{ w: 3000, h: 4000 }, { w: 4000, h: 3000 }, { w: 500, h: 500 }, { w: 4000, h: 900 }];
const pochti = (a, b, t) => assert.ok(Math.abs(a - b) < 0.02, `${t}: ${a} и ${b}`);

test('место для фото есть в каждой рамке и не меньше места для текста', () => {
  for (const id of Object.keys(RAMKI)) for (const lezha of [false, true]) {
    const [o, p, [W, H]] = [okno(id, lezha), pole(id, lezha), razmery(lezha)];
    const kto = `${id} ${lezha ? 'лёжа' : 'стоя'}`;
    assert.ok(o.x >= 0 && o.y >= 0 && o.x + o.w <= W && o.y + o.h <= H, kto);
    assert.ok(o.w > W * 0.6 && o.h > H * 0.55, `${kto}: окно не щель`);
    const zahod = Math.max(o.x - p.x, o.y - p.y, p.x + p.w - o.x - o.w, p.y + p.h - o.y - o.h);
    assert.ok(zahod < 4.01, `${kto}: надпись ложится на фото, а не на рисунок рамки (${zahod} мм)`); // до 4 мм белого поля у рамок с паспарту
  }
});

test('снимок закрывает окно целиком, как его ни двигай; «Целиком» показывает весь', () => {
  for (const f of FOTO) for (const lezha of [false, true]) {
    const o = okno('ded-moroz', lezha);
    for (const mesto of [{ mash: 1, x: 0, y: 0 }, { mash: 1, x: 900, y: -900 }, { mash: 2.5, x: -900, y: 900 }, { mash: 99, x: 0, y: 0 }]) {
      const u = ulozhit(f, o, mesto);
      assert.ok(u.mash <= BLIZHE);
      assert.ok(u.x <= o.x + 0.01 && u.y <= o.y + 0.01 && u.x + u.w >= o.x + o.w - 0.01 && u.y + u.h >= o.y + o.h - 0.01, 'без пустых полос');
      const { otkuda: a, kuda: b } = vidno(f, o, u);
      for (const [q, w] of [['x', o.x], ['y', o.y], ['w', o.w], ['h', o.h]]) pochti(b[q], w, q);
      assert.ok(a.x >= -0.01 && a.y >= -0.01 && a.x + a.w <= f.w + 0.01 && a.y + a.h <= f.h + 0.01, 'не дальше края снимка');
      pochti(a.w / b.w, a.h / b.h, 'снимок не вытянут');
    }
    const u = ulozhit(f, o, { mash: 0, x: 500, y: 500 });
    pochti(u.mash, celikom(f, o), 'меньше, чем целиком, не бывает');
    assert.ok(u.w <= o.w + 0.01 && u.h <= o.h + 0.01 && u.x >= o.x - 0.01 && u.y >= o.y - 0.01, 'весь снимок внутри окна');
  }
});

test('на лист встают одно, два или четыре фото без зазоров', () => {
  for (const lezha of [false, true]) for (const [n, w, h] of [[1, 210, 297], [2, 148.5, 210], [4, 105, 148.5]]) {
    const { list: [W, H], mesta } = naListe(n, lezha);
    assert.equal(mesta.length, n);
    for (const m of mesta) {
      assert.deepEqual([Math.min(m.w, m.h), Math.max(m.w, m.h)], [w, h]);
      assert.equal(m.w > m.h, lezha);
      assert.ok(m.x >= 0 && m.y >= 0 && m.x + m.w <= W && m.y + m.h <= H);
    }
    assert.equal(mesta.reduce((s, m) => s + m.w * m.h, 0), W * H, 'лист занят весь');
  }
});

// подложка браузера: белый прямоугольник во весь лист; порядок записи свой у браузера и у szhat-pdf.py
const PODLOZHKA = /(?:^|\s)1 1 1 rg\s+(?:\/G\d+ gs\s+)?0 0 (?:794 1123|1123 794) re\s+f/;

test('рамка в PDF без белой подложки: иначе она закроет снимок', async () => {
  assert.match('1 1 1 RG 1 1 1 rg\n/G3 gs\n0 0 794 1123 re\nf\n', PODLOZHKA);
  for (const id of Object.keys(RAMKI)) for (const lezha of [false, true]) {
    const ramka = naDiske(`ramki-a4/${fayl(id, { lezha })}.pdf`); if (!ramka) continue; // на GitHub второго репозитория рядом нет
    const doc = await PDFDocument.load(readFileSync(ramka), { updateMetadata: false });
    const list = doc.context.enumerateIndirectObjects().filter(([, x]) => x instanceof PDFRawStream).map(([, x]) => { try { return inflateSync(x.contents).toString('latin1'); } catch { return ''; } }).find((t) => /^\.2[34]\d* 0 0 -\.2[34]\d* 0 /.test(t));
    assert.ok(list, `${id}: рисунок прочитан`);
    assert.doesNotMatch(list, PODLOZHKA, `${id}: ${lezha ? 'лёжа' : 'стоя'}`);
  }
});
