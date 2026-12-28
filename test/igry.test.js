import { adres, est } from '../scripts/lib/pdf-otdelno.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as F from '../site/js/engine/fizminutki.js';
import * as P from '../site/js/engine/palchikovaya.js';
import { listySbornika } from '../site/js/engine/sbornik-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY_LISTOV } from '../scripts/lib/igry-listy.mjs';

const PLOHO = /undefined|null|NaN|—|\[object|\|/;
const PAPKI = { fizminutki: ['fizm', F], 'palchikovaya-gimnastika': ['palch', P] };
const url = (p, f) => new URL(`../site/shablony/${p}/${f}`, import.meta.url);

test('Физминутки и пальчиковые игры: у каждой строки есть движение и картинка', () => {
  for (const [papka, [, { VSE, TEMY, VOZRAST }]] of Object.entries(PAPKI)) {
    assert.equal(VSE.length, 60);
    assert.equal(new Set(VSE.map((q) => q.n)).size, 60, `${papka}: названия повторяются`);
    for (const i of TEMY.keys()) assert.ok(VSE.some((q) => q.t === i), TEMY[i][1]);
    for (const q of VSE) {
      assert.ok(TEMY[q.t] && VOZRAST[q.k - 1] && q.z.length >= 4 && q.v && !PLOHO.test(JSON.stringify(q)), q.n);
      for (const [s, d, r] of q.z) assert.ok(s && d && existsSync(url(papka, `kartinki/${r}.webp`)), `${q.n}: ${s}`);
    }
  }
});

test('Физминутки и пальчиковые игры: свой лист не выходит за поля, на странице всё по одному разу', () => {
  for (const [papka, [razdel, { VSE }]] of Object.entries(PAPKI)) {
    const listy = listySbornika(razdel, VSE, 'Проверка');
    for (const q of listy.flat()) if (q.t && q.sleva) assert.ok(q.x + shirina(q.t, q.size, q.zhirno) < 200 && q.y > 30 && q.y < 286, q.t);
    const html = readFileSync(url(papka, 'index.html'), 'utf8');
    assert.deepEqual([...html.matchAll(/data-n="(\d+)"/g)].map((q) => Number(q[1])).sort((a, b) => a - b), [...VSE.keys()]);
    for (const { id, n, alt, t } of NABORY_LISTOV[papka].LISTY) for (const r of ['pdf', 'webp']) assert.ok(n && alt && t && est(new URL(`../site/shablony/${adres(`${papka}/${id}.${r}`)}`, import.meta.url)), `${id}.${r}`);
    for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(existsSync(url(papka, src)), src);
    for (const [, a] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${a}"`), `${papka}#${a}`);
    assert.doesNotMatch(html.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g, ' '), PLOHO);
  }
});
