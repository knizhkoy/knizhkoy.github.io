// Собери свою семью: люди собираются из целых частей, помещаются на лист, подписи не наезжают, PDF открывается.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { dannye } from '../scripts/lib/lyudi.mjs';
import { figura, H, PREDEL, rasstavit, sobrat, vSvg, W } from '../site/js/engine/semya.js';
import { semyaPdf } from '../site/js/engine/semya-pdf.js';
import { shirina } from '../site/js/engine/shirina.js';

const D = JSON.parse(readFileSync(new URL('../site/shablony/risunok-moya-semya/lyudi.json', import.meta.url), 'utf8'));
const VSE = Object.values(D.kto).map((o) => ({ ...o, imya: o.n, ck: '#ffdcc0' }));
const semya = (n, s = 0) => Array.from({ length: n }, (_, i) => VSE[(s + i * 7) % VSE.length]);

test('части людей на странице свежие', () => assert.deepEqual(D, JSON.parse(JSON.stringify(dannye())), 'запустите node scripts/make-lyudi.mjs'));

test('у каждого родственника причёска, одежда и цвета есть в списках', () => {
  for (const [vid, o] of Object.entries(D.kto)) {
    if (o.co) assert.ok(D.cveta.odezhda[o.co], `${vid}: одежда ${o.co}`);
    if (!o.telo) { assert.ok(D.zveri[o.zver] ?? D.celye[o.celyy], vid); continue; }
    assert.ok(D.vybor.volosy[o.telo].includes(o.volosy) && D.cveta.volosy[o.cv] && D.tela[o.telo].odezhda[o.odezhda], vid);
    for (const d of o.dop) assert.ok(D.vybor.dop[o.telo].includes(d), `${vid}: ${d}`);
  }
});

test('любая причёска с любой одеждой собирается целиком', () => {
  for (const telo of Object.keys(D.tela)) for (const volosy of D.vybor.volosy[telo]) for (const odezhda of Object.keys(D.tela[telo].odezhda)) {
    const { chasti } = figura(D, { telo, volosy, odezhda, rost: 90, cv: '#7a4a2b', co: '#e2364a', ck: '#ffdcc0', dop: D.vybor.dop[telo] });
    for (const q of chasti) {
      assert.match(q.d, /^M[\d.\s-]/, `${telo} ${volosy} ${odezhda}`);
      assert.ok(!/NaN|undefined/.test(q.d + q.m), `${telo} ${volosy} ${odezhda}`);
      for (const c of [q.c, q.lc]) if (c) assert.match(c, /^#[0-9a-f]{3}([0-9a-f]{3})?$/i, `${telo} ${volosy} ${odezhda}`);
    }
  }
});

test('от одного до двенадцати: все на листе, соседние имена не наезжают', () => {
  for (let n = 1; n <= PREDEL; n++) for (let s = 0; s < VSE.length; s++) {
    const lyudi = semya(n, s);
    for (const { i, f, x, y, k } of rasstavit(D, lyudi).mesta) {
      const [a, b, verh, niz] = [x + f.shirina[0] * k, x + f.shirina[1] * k, y + f.verh * k, y + f.niz * k];
      assert.ok(a > 5 && b < W - 5 && verh > 24 && niz < H - 14, `${n} человек, ${lyudi[i].n}: ${[a, b, verh, niz].map(Math.round)}`);
    }
    const slova = sobrat(D, { lyudi, fon: 'luzhayka' }).filter((q) => q.t);
    slova.forEach((q, j) => {
      for (const p of slova.slice(0, j)) if (Math.abs(p.y - q.y) < Math.min(p.size, q.size)) assert.ok(Math.abs(q.x - p.x) > (shirina(p.t, p.size, true) + shirina(q.t, q.size, true)) / 2 - 0.5, `${n} человек: ${p.t} и ${q.t}`);
    });
  }
});

test('имя с любыми знаками не ломает рисунок и файл', async () => {
  const lyudi = semya(3).map((o) => ({ ...o, imya: '<b>Мама & "Я" ❤' }));
  const list = sobrat(D, { lyudi, fon: 'dom', nazvanie: 'Семья <Ромашкиных>' });
  assert.ok(!/<b>|<Ромаш/.test(vSvg(list)));
  const b = readFileSync(new URL('../site/fonts/PTSans-Bold.ttf', import.meta.url));
  for (const cvetno of [true, false]) {
    const doc = await PDFDocument.load(await semyaPdf(sobrat(D, { lyudi, fon: 'dom', nazvanie: 'Моя семья', cvetno }), cvetno, b, 'Моя семья'));
    assert.equal(doc.getPageCount(), 1);
    assert.deepEqual(Object.values(doc.getPage(0).getSize()).map(Math.round), [842, 595]);
  }
});
