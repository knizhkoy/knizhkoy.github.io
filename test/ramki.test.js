// Рамки А4: файлы на месте, текст не заходит на рисунки, Word с рамкой собирается.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { FOTO, RAMKI as NARISOVANO } from '../scripts/lib/ramki.mjs';
import { docxRamka } from '../site/js/engine/docx-ramka.js';
import { fayl, gotovyy, krupnost, pole, RAMKI, razlozhit, razmery, TEKSTY } from '../site/js/engine/ramki.js';

const D = new URL('../site/shablony/ramki-a4/', import.meta.url);
const VIDY = [false, true].flatMap((lezha) => [false, true].map((chb) => ({ lezha, chb })));

test('у каждой рамки четыре вида, PNG прозрачный и на весь лист', () => {
  assert.deepEqual(Object.entries(RAMKI).map(([id, r]) => [id, r.n, r.r, r.p, r.c, r.f]), Object.entries(NARISOVANO).map(([id, r]) => [id, r.name, r.razdel, r.polya, r.cvet, FOTO[id]]), 'список свежий: node scripts/make-ramki.mjs karty');
  for (const id of Object.keys(RAMKI)) for (const v of VIDY) {
    const f = fayl(id, v);
    for (const tip of ['pdf', 'webp']) assert.ok(est(new URL(tip === 'pdf' ? `../../pdf/ramki-a4/${f}.pdf` : `${f}.webp`, D)), `${f}.${tip}`);
    const b = readFileSync(new URL(`${f}.png`, D));
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], v.lezha ? [2339, 1654] : [1654, 2339], f);
    assert.ok(b.includes('tRNS'), `${f}: середина прозрачная`);
  }
});

test('готовые тексты помещаются в любую рамку и не заходят на рисунки', () => {
  for (const id of Object.keys(RAMKI)) for (const lezha of [false, true]) for (const obrazec of Object.keys(TEKSTY)) {
    const p = pole(id, lezha);
    const kto = `${id} ${lezha ? 'лёжа' : 'стоя'} ${obrazec}`;
    const { stroki, vlezlo } = razlozhit(gotovyy(obrazec, id), p);
    assert.ok(vlezlo, kto);
    for (const q of stroki) {
      assert.ok(q.x >= p.x - 0.01 && q.x + q.w <= p.x + p.w + 0.01, `${kto}: ${q.t}`);
      assert.ok(q.y - q.size * 0.7 >= p.y && q.y <= p.y + p.h, `${kto}: ${q.t}`);
    }
    for (let i = 1; i < stroki.length; i++) assert.ok(stroki[i].y > stroki[i - 1].y, 'строки идут сверху вниз');
  }
});

test('длинный текст: буквы мельче, а слишком длинный честно не помещается; числа не отрываются', () => {
  const p = pole('ugolki', false);
  const [korotko, dlinno] = [1, 30].map((n) => razlozhit({ tekst: 'Птицы зимой прилетают к кормушке. '.repeat(n) }, p));
  assert.ok(korotko.stroki[0].size > dlinno.stroki[0].size && dlinno.vlezlo);
  assert.equal(razlozhit({ tekst: 'Птицы зимой прилетают к кормушке. '.repeat(400) }, p).vlezlo, false);
  assert.deepEqual(razlozhit({}, p).stroki, []);
  for (const { t } of razlozhit({ tekst: 'Собрание пройдёт в пятницу, 15 января, в кабинете 12, на втором этаже' }, { ...p, w: 60 }).stroki) assert.ok(!/ 1[25]$|^января|^12/.test(t.replace(/\u00a0/g, ' ')), t);
  assert.ok(razlozhit({ tekst: 'Раз\n\nДва\nТри' }, p).abzacy[1].sverhu > razlozhit({ tekst: 'Раз\n\nДва\nТри' }, p).abzacy[2].sverhu, 'пустая строка — отступ больше');
});

test('Word: рамка лежит за текстом во весь лист, на каждой странице — в колонтитуле', () => {
  const png = new Uint8Array([137, 80, 78, 71]);
  for (const vezde of [false, true]) for (const lezha of [false, true]) {
    const [w, h] = razmery(lezha);
    const { abzacy } = razlozhit({ zag: 'Кошки & <собаки>', tekst: 'Раз\nДва', podpis: 'Аня' }, pole('elka', lezha), krupnost(1));
    const t = new TextDecoder('latin1').decode(docxRamka({ png, w, h, polya: RAMKI.elka.p, abzacy, cvet: 'c0392b', alt: 'Рамка "Ёлка"', vezde }));
    const chast = (imya) => { const i = t.indexOf(`${imya}<?xml`); assert.ok(i > 0, imya); return t.slice(i, t.indexOf('PK\u0003\u0004', i)); };
    const doc = chast('word/document.xml');
    const gde = vezde ? chast('word/header1.xml') : doc;
    assert.ok(gde.includes('behindDoc="1"') && gde.includes(`<wp:extent cx="${w * 36000}" cy="${h * 36000}"/>`));
    assert.equal(doc.includes('<w:drawing>'), !vezde);
    assert.equal(doc.includes('w:orient="landscape"'), lezha);
    assert.ok(doc.includes('&amp;') && doc.includes('&lt;'));
    assert.ok(t.includes('word/media/ramka.png') && t.includes('Extension="png"'));
    assert.ok(chast(vezde ? 'word/_rels/header1.xml.rels' : 'word/_rels/document.xml.rels').includes('media/ramka.png'));
  }
});
