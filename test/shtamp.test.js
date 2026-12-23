// Рамка по ГОСТу: размеры, штампы без дыр, слова внутри клеток, файл Word; простая рамка для Word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { docxGranicy, LINII, OTSTUPY, STRANICY } from '../site/js/engine/docx-granicy.js';
import { docxShtamp } from '../site/js/engine/docx-shtamp.js';
import { FORMY, list, LISTY, mesto, nomerNaListe, PT, ramka, VIDY, vmestit } from '../site/js/engine/shtamp.js';
import { shirina as arial } from '../site/js/engine/shirina-arial.js';
import { GOTOVYE, NOMERA } from '../scripts/lib/gost.mjs';

const D = { razrab: 'Щербакова М. Ю.', prov: 'Петрова А. С.', tkontr: 'Ким О. Р.', nkontr: 'Сидоров П. П.', utv: 'Жданов Ф. Ф.', shifr: 'КП.09.02.07.21.15 ПЗ', nazvanie: 'Мост & <река>', org: 'Городской колледж, гр. ИС-21', lit: 'У', list: '2', listov: '25', massa: '1,2', masshtab: '1:1', material: 'Сталь 45 ГОСТ 1050-2013', nomer: '3', data: '15.01.27' };
const DLINNO = { ...D, nazvanie: 'Проектирование системы электроснабжения и освещения механического цеха машиностроительного завода с расчётом заземления и молниезащиты', org: 'Государственный политехнический колледж имени первых строителей, группа ЭС-41' };
const VSE = Object.entries(VIDY).flatMap(([vid, { formaty }]) => formaty.map((f) => [vid, f]));

test('рамка: слева 20 мм, с других сторон 5; штамп в правом нижнем углу рамки', () => {
  for (const [f, [w, h]] of Object.entries(LISTY)) {
    const r = ramka(f);
    assert.deepEqual([r.x, r.y, w - r.x - r.w, h - r.y - r.h], [20, 5, 5, 5], f);
  }
  const razmery = { forma1: [185, 55], forma2: [185, 40], forma2a: [185, 15], shkola: [145, 22] };
  for (const [vid, f] of VSE) for (const forma of VIDY[vid].listy) {
    const sh = FORMY[forma](D);
    if (razmery[forma]) assert.deepEqual([sh.w, sh.h], razmery[forma]);
    const [m, r] = [mesto(f, sh), ramka(f)];
    assert.ok(m.x >= r.x && m.x + sh.w === r.x + r.w && m.y + sh.h === r.y + r.h, `${vid} ${f}`);
  }
});

test('клетки закрывают штамп целиком и не налезают друг на друга; слова помещаются', () => {
  for (const [forma, sobrat] of Object.entries(FORMY)) for (const d of [{}, D, DLINNO]) {
    const { w, h, kletki } = sobrat(d);
    assert.equal(kletki.reduce((s, c) => s + c.w * c.h, 0), w * h, forma);
    for (const [i, a] of kletki.entries()) {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= w && a.y + a.h <= h);
      for (const b of kletki.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${forma}: ${a.t} и ${b.t}`);
      const { r, stroki } = vmestit(a.t, a.w, a.h, a.r);
      assert.ok(r >= 5.5, `${forma}: «${a.t}» слишком мелко, ${r}`);
      for (const s of stroki) assert.ok(arial(s, r * PT) <= a.w - 1.79, `${forma}: ${s}`);
      assert.ok(stroki.length * r * PT * 1.15 <= a.h);
      assert.equal(stroki.join(' '), a.t.trim().replace(/ +/g, ' '), 'ни слова не потеряно');
    }
  }
});

test('лист: номера идут подряд, пустая форма не ломается, графы слева не выходят за лист', () => {
  assert.deepEqual([0, 1].map((i) => nomerNaListe('zapiska', D, i)), ['2', '3']);
  assert.equal(nomerNaListe('zapiska', { list: '' }, 1), '');
  for (const [vid, f] of VSE) for (const d of [{}, D, DLINNO]) for (const bok of [false, true]) for (const i of VIDY[vid].listy.keys()) {
    const l = list(vid, i, f, d, { bok });
    for (const q of l.linii) assert.ok(Math.min(q.x1, q.x2) >= (bok ? 8 : 20) - 0.01 && Math.max(q.x1, q.x2) <= l.W - 5 + 0.01 && Math.min(q.y1, q.y2) >= 5 - 0.01 && Math.max(q.y1, q.y2) <= l.H - 5 + 0.01);
    for (const q of l.stroki) assert.ok(q.t.trim() && q.x > 8 && q.x < l.W - 5 && q.y > 5 && q.y < l.H - 5, q.t);
  }
});

/** Части файла Word: наш zip без сжатия, поэтому текст лежит в нём как есть. */
const chasti = (b) => Object.fromEntries(Buffer.from(b).toString('latin1').split('PK\x03\x04').slice(1).map((s) => { const n = s.charCodeAt(22) + 256 * s.charCodeAt(23); return [s.slice(26, 26 + n), Buffer.from(s.slice(26 + n).split('PK\x01\x02')[0], 'latin1').toString('utf8')]; }));
/** Теги закрыты попарно, все связи ведут к файлам, все файлы названы в списке типов. */
function celyy(f) {
  for (const [imya, t] of Object.entries(f)) {
    const stek = [];
    for (const [, konec, tag, , sam] of t.matchAll(/<(\/?)([\w:]+)((?:[^>"]|"[^"]*")*?)(\/?)>/g)) if (konec) assert.equal(stek.pop(), tag, imya); else if (!sam) stek.push(tag);
    assert.equal(stek.length, 0, imya);
  }
  const svyazi = Object.fromEntries([...f['word/_rels/document.xml.rels'].matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  for (const cel of Object.values(svyazi)) assert.ok(f[`word/${cel}`] && f['[Content_Types].xml'].includes(`PartName="/word/${cel}"`), cel);
  for (const [, id] of f['word/document.xml'].matchAll(/r:id="([^"]+)"/g)) assert.ok(svyazi[id], id);
}
test('Word: рамка в верхнем колонтитуле, штамп — ровная таблица в нижнем, номера листов ставит Word', () => {
  for (const [vid, f] of VSE) for (const d of [{}, D]) for (const bok of [false, true]) {
    const c = chasti(docxShtamp(vid, f, d, { bok }));
    celyy(c);
    const doc = c['word/document.xml'];
    const dva = VIDY[vid].listy.length > 1;
    assert.equal(doc.includes('<w:titlePg/>'), dva);
    assert.equal((doc.match(/<w:headerReference/g) ?? []).length, dva ? 2 : 1);
    for (const [imya, t] of Object.entries(c)) {
      if (imya.includes('header')) assert.ok(t.includes('<v:rect'), imya);
      for (const [tabl] of t.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>/g)) {
        const shir = [...tabl.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((m) => Number(m[1]));
        let verh = [];
        for (const [stroka] of tabl.matchAll(/<w:tr>[\s\S]*?<\/w:tr>/g)) {
          let i = 0;
          const tut = [];
          for (const [, tc] of stroka.matchAll(/<w:tc>([\s\S]*?)<\/w:tc>/g)) {
            const n = Number(tc.match(/gridSpan w:val="(\d+)"/)?.[1] ?? 1);
            assert.equal(Number(tc.match(/tcW w:w="(\d+)"/)[1]), shir.slice(i, i + n).reduce((a, b) => a + b, 0), 'клетка шириной в свои колонки');
            const slito = tc.match(/<w:vMerge( w:val="restart")?\/>/);
            if (slito && !slito[1]) assert.ok(verh.includes(`${i}:${n}`), 'продолжение стоит под своей клеткой');
            if (slito) tut.push(`${i}:${n}`);
            i += n;
          }
          assert.equal(i, shir.length, `${imya}: строка во всю ширину`);
          verh = tut;
        }
      }
    }
    const niz = Object.entries(c).filter(([k]) => k.includes('footer')).map(([, t]) => t).join('');
    assert.equal(/instrText[^>]*> PAGE </.test(niz), d === D && ['zapiska', 'dalshe'].includes(vid), `${vid}: номер сам`);
    if (d === D && vid === 'zapiska') assert.ok(niz.includes('Мост &amp; &lt;река>') || niz.includes('Мост &amp; &lt;река&gt;'));
    if (d === D && vid !== 'pusto' && vid !== 'shkola') assert.ok(doc.includes('<w:pgNumType w:start="2"/>'));
  }
  assert.ok(chasti(docxShtamp('zapiska', 'a4', { ...D, list: '1', listov: '' }))['word/footer1.xml'].includes(' NUMPAGES '), 'всего листов — тоже само');
});

test('готовые рамки на сайте собраны этим же кодом', () => {
  for (const [f, vid, format, , , bok] of Object.values(GOTOVYE).flat()) assert.ok(readFileSync(new URL(`../site/shablony/ramka-po-gostu/${f}.docx`, import.meta.url)).equals(Buffer.from(docxShtamp(vid, format, NOMERA[vid] ?? {}, { bok }))), `${f}: запустите scripts/make-gost.mjs`);
});

test('простая рамка: обычные границы страниц, которые Word понимает', () => {
  for (const liniya of Object.keys(LINII)) for (const otstup of Object.keys(OTSTUPY)) for (const stranicy of Object.keys(STRANICY)) {
    const c = chasti(docxGranicy({ liniya, cvet: 'siniy', otstup: Number(otstup), stranicy, lezha: liniya === 'tochki' }));
    celyy(c);
    const [, atr, vnutri] = c['word/document.xml'].match(/<w:pgBorders ([^>]*)>([\s\S]*?)<\/w:pgBorders>/);
    assert.equal(atr, `w:display="${stranicy}" w:offsetFrom="page"`);
    const storony = [...vnutri.matchAll(/<w:(\w+) w:val="(\w+)" w:sz="(\d+)" w:space="(\d+)"/g)];
    assert.deepEqual(storony.map((m) => m[1]), ['top', 'left', 'bottom', 'right']);
    for (const [, , , sz, space] of storony) assert.ok(sz >= 2 && sz <= 96 && space <= 31);
  }
});
