import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { NABORY, TEMY, VOZRAST, VSE } from '../site/js/engine/konsultacii.js';
import { listySbornika } from '../site/js/engine/sbornik-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { LISTY } from '../scripts/lib/kons-listy.mjs';

const PLOHO = /undefined|null|NaN|—|\[object|\|/;
// PDF лежат во втором репозитории
const url = (f) => new URL(`../site/${/^[\w-]+\.pdf$/.test(f) ? 'pdf' : 'shablony'}/konsultacii-dlya-roditeley/${f}`, import.meta.url);

test('Консультации: 60 разных, у каждой пять советов, картинка, группа и лист', () => {
  assert.equal(VSE.length, 60); assert.equal(new Set(VSE.map((q) => q.n)).size, 60); assert.equal(new Set(VSE.map((q) => q.r)).size, 60);
  for (const q of VSE) {
    assert.ok(TEMY[q.t] && q.z.every((z) => TEMY[z] && z !== q.t) && q.g.length && q.g.every((g) => VOZRAST[g - 1]) && q.s.length === 5 && !PLOHO.test(JSON.stringify(q)), q.n);
    for (const t of [q.v, ...q.s, q.ne, q.i]) assert.match(t, /^[А-ЯЁ].*[.?!]»?$/, `${q.n}: ${t}`);
    for (const f of [`kartinki/${q.r}.webp`, `${q.id}.pdf`]) assert.ok(est(url(f)), f);
  }
  for (const g of VOZRAST.keys()) assert.ok(VSE.filter((q) => q.g.includes(g + 1)).length >= 8, VOZRAST[g]);
});

test('Консультации: в подборке для группы только то, что этой группе по возрасту', () => {
  const GRUPPA = { 'ranniy-vozrast': 1, 'mladshaya-gruppa': 2, 'srednyaya-gruppa': 3, 'starshaya-gruppa': 4, 'podgotovitelnaya-gruppa': 5 };
  for (const [id, n, , nomera] of NABORY) {
    assert.equal(new Set(nomera).size, nomera.length, n);
    for (const i of nomera) assert.ok(VSE[i] && (!GRUPPA[id] || VSE[i].g.includes(GRUPPA[id])), `${n}: ${VSE[i]?.n}`);
    for (const r of ['pdf', 'webp']) assert.ok(est(url(`konsultacii-${id}.${r}`)), id);
  }
  for (const { n, alt, t } of LISTY) assert.ok(n && alt && t);
});

test('Консультации: свой лист не выходит за поля, на странице всё по одному разу', () => {
  for (const q of listySbornika('kons', VSE, 'Проверка').flat()) if (q.t && q.sleva) assert.ok(q.x + shirina(q.t, q.size, q.zhirno) < 200 && q.y > 30 && q.y < 286, q.t);
  const html = readFileSync(url('index.html'), 'utf8');
  assert.deepEqual([...html.matchAll(/data-n="(\d+)"/g)].map((q) => Number(q[1])).sort((a, b) => a - b), [...VSE.keys()]);
  for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(est(url(src)), src);
  for (const [, src] of html.matchAll(/href="([^":#]+\.pdf)"/g)) assert.ok(est(url(src)), src);
  for (const [, a] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${a}"`), a);
  const id = [...html.matchAll(/ id="([^"]+)"/g)].map((q) => q[1]); assert.equal(new Set(id).size, id.length);
  assert.doesNotMatch(html.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g, ' '), PLOHO);
});
