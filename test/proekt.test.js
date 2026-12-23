// Школьные проекты: слова помещаются на листе, содержание не врёт, файл Word целый, данные страницы свежие.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { docxProekt } from '../site/js/engine/docx-proekt.js';
import { proektPdf } from '../site/js/engine/proekt-pdf.js';
import { H, razlozhit, sobrat, vSvg } from '../site/js/engine/proekt.js';

const LIB = new URL('../scripts/lib/', import.meta.url);
const VSE = await Promise.all(readdirSync(LIB).filter((f) => /^proekt-(?!znachki)[\w-]+\.mjs$/.test(f)).map(async (f) => import(new URL(f, LIB))));
const KTO = { imya: 'Константинопольская Александра', klass: '2 «А»', shkola: 'Муниципальное бюджетное общеобразовательное учреждение «Средняя общеобразовательная школа № 5 с углублённым изучением отдельных предметов имени первых учителей»', uchitel: 'Рождественская Анастасия Константиновна', gorod: 'Самара', god: '2027' };
const DLINNO = 'Щедрое широкое предложение, которое ребёнок написал сам, чтобы рассказать обо всём сразу. '.repeat(3).slice(0, 255);
const svoya = (D, t = '') => ({ id: 'svoe-1', zag: t && 'Белоголовый сип', lenta: t && Object.keys(D.cveta ?? {})[0], fakt: t.slice(0, 195), bloki: Object.values(D.svoiSlova)[0].map((k) => [k, t]) });
const vsyo = (D, svoi = [], kto = KTO) => sobrat(D, { ...kto, vidy: Object.keys(D.vidy), listy: D.listy.map((l) => l.id), svoi });
const VIDY = [[true, true], [true, false], [false, true], [false, false]].map(([cvetno, gotovo]) => ({ cvetno, gotovo }));

test('каждая страница проекта собрана из свежих данных, картинки на месте', () => {
  assert.ok(VSE.length);
  for (const P of VSE) {
    const dir = new URL(`../site/shablony/${P.PAPKA}/`, import.meta.url);
    assert.deepEqual(JSON.parse(readFileSync(new URL('proekt.json', dir), 'utf8')), JSON.parse(JSON.stringify(P.DANNYE)), `${P.PAPKA}: запустите scripts/make-proekt.mjs`);
    const html = readFileSync(new URL('index.html', dir), 'utf8');
    for (const id of Object.keys(P.VIDY)) {
      assert.ok(html.includes(`name="vid" value="${id}"`), id);
      for (const f of [`${id}.pdf`, `${id}.webp`, `${id}-raskraska.pdf`, `${id}-raskraska.webp`, `mini-${id}.webp`]) assert.ok(existsSync(new URL(`kart/${f}`, dir)), f);
    }
    for (const l of P.LISTY) if (l.id !== 'vidy') assert.ok(html.includes(`name="list" value="${l.id}"`), l.id);
  }
});

test('слова не выходят за поля и не налезают друг на друга, мелко не бывает', () => {
  for (const { DANNYE: D } of VSE) for (const o of VIDY) for (const t of ['', 'Коротко.', DLINNO]) {
    for (const l of vsyo(D, [svoya(D, t)])) {
      const chto = razlozhit(l, { ...o, cveta: D.cveta, akcent: D.akcent });
      const gde = `${l.zag}, ${JSON.stringify(o)}`;
      const slova = chto.filter((q) => q.t);
      for (const q of slova) {
        assert.ok(q.x >= 21.9 && q.x + q.w <= 198.1 && q.y > 8 && q.y <= 290, `${gde}: «${q.t}» ${q.x} ${q.y}`);
        assert.ok(q.size >= (q.t === 'книжкой.рф' ? 3 : 3.4), `${gde}: «${q.t}» мелко, ${q.size}`);
      }
      for (const [i, a] of slova.entries()) for (const b of slova.slice(i + 1)) assert.ok(Math.abs(a.y - b.y) > Math.min(a.size, b.size) * 0.7 || a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5, `${gde}: «${a.t}» и «${b.t}»`);
      for (const k of chto.filter((q) => q.kart)) {
        assert.ok(k.x >= 0 && k.x + k.w <= 210 && k.y + k.h <= H);
        for (const q of slova) assert.ok(q.y < k.y || q.y - q.size * 0.75 > k.y + k.h || q.x + q.w < k.x || q.x > k.x + k.w, `${gde}: «${q.t}» на картинке`);
      }
    }
  }
});

test('содержание: страницы идут подряд, номера совпадают; без обложки нумерация с первой', () => {
  for (const { DANNYE: D } of VSE) {
    const listy = vsyo(D);
    const s = listy.find((l) => l.tip === 'soderzhanie');
    if (s) for (const [t, n] of s.punkty) assert.equal(listy[n - 1].korotko, t);
    assert.equal(listy[0].nomer, 0);
    assert.deepEqual(sobrat(D, { ...KTO, vidy: Object.keys(D.vidy).slice(0, 2), listy: [], svoi: [] }).map((l) => l.nomer), [1, 2]);
    // порядок отметок не важен: листы стоят так, как на странице
    assert.deepEqual(sobrat(D, { ...KTO, vidy: Object.keys(D.vidy).reverse(), listy: [], svoi: [] }).map((l) => l.id), Object.keys(D.vidy));
  }
});

test('рассказы: после слова с двоеточием маленькая буква, в конце точка, чужой текст не ломает лист', () => {
  for (const { DANNYE: D } of VSE) {
    for (const [id, v] of Object.entries(D.vidy)) for (const [k, t] of [...v.bloki, ['Интересно', v.fakt]]) {
      assert.match(t, /[.!?»]$/, `${id}: ${k}`);
      assert.ok(t.length <= 150, `${id}: ${k}, ${t.length} знаков`);
    }
    const [l] = sobrat(D, { ...KTO, vidy: [], listy: [], svoi: [svoya(D, '<b>"&')] });
    assert.ok(!vSvg(razlozhit(l, { cveta: D.cveta }), () => '').includes('<b>'));
  }
});

/** Части файла Word: наш zip без сжатия, поэтому текст лежит в нём как есть. */
const chasti = (b) => Object.fromEntries(Buffer.from(b).toString('latin1').split('PK\x03\x04').slice(1).map((s) => { const n = s.charCodeAt(22) + 256 * s.charCodeAt(23); return [s.slice(26, 26 + n), Buffer.from(s.slice(26 + n).split('PK\x01\x02')[0], 'latin1').toString('utf8')]; }));
test('Word: теги закрыты, картинки названы и лежат в файле, текст можно править', () => {
  for (const { DANNYE: D } of VSE) for (const o of VIDY) for (const t of ['', '<b>"& свой текст']) {
    const listy = vsyo(D, [svoya(D, t)]);
    const imena = [...new Set(listy.flatMap((l) => (l.karty ? l.karty.map((_, i) => `${l.id}-${i}`) : l.kart ? [l.kart] : l.tip === 'oblozhka' ? [l.id] : [])))];
    const f = chasti(docxProekt(listy, { ...o, cveta: D.cveta, akcent: D.akcent }, Object.fromEntries(imena.map((i) => [i, new Uint8Array([1, 2, 3])]))));
    for (const [imya, x] of Object.entries(f)) if (/\.(xml|rels)$/.test(imya)) {
      const stek = [];
      for (const [, konec, tag, , sam] of x.matchAll(/<(\/?)([\w:]+)((?:[^>"]|"[^"]*")*?)(\/?)>/g)) if (konec) assert.equal(stek.pop(), tag, imya); else if (!sam) stek.push(tag);
      assert.equal(stek.length, 0, imya);
    }
    const doc = f['word/document.xml'];
    const svyazi = Object.fromEntries([...f['word/_rels/document.xml.rels'].matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map((m) => [m[1], m[2]]));
    for (const [, id] of doc.matchAll(/r:(?:id|embed)="([^"]+)"/g)) assert.ok(f[`word/${svyazi[id]}`], id);
    assert.equal(Object.keys(f).filter((n) => n.includes('media/')).length, imena.length);
    assert.equal(doc.includes('undefined'), false);
    assert.equal(doc.includes('свой текст'), Boolean(t) && o.gotovo);
    assert.equal((doc.match(/w:val="Heading1"/g) ?? []).length, listy.length - listy.filter((l) => ['oblozhka', 'soderzhanie'].includes(l.tip)).length, 'каждый лист попадёт в содержание');
  }
});

test('PDF: листов столько же, картинка остаётся рисунком и не лежит дважды', async () => {
  const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(new URL(`../site/fonts/PTSans-${n}.ttf`, import.meta.url))));
  for (const P of VSE) {
    const D = P.DANNYE;
    const [id] = Object.keys(D.vidy);
    const kart = new Uint8Array(readFileSync(new URL(`../site/shablony/${P.PAPKA}/kart/${id}.pdf`, import.meta.url)));
    const listy = sobrat(D, { ...KTO, vidy: [id], listy: ['soderzhanie', 'istochniki'], svoi: [] });
    const b = await proektPdf(listy, { cveta: D.cveta, akcent: D.akcent }, { [id]: { pdf: kart } }, shrifty, 'Проба');
    assert.equal((await PDFDocument.load(b)).getPageCount(), listy.length);
    assert.ok(b.length < kart.length + 60000, `${P.PAPKA}: ${b.length}`);
  }
});
