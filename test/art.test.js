import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as A from '../site/js/engine/artikulyaciya.js';
import * as V from '../site/js/engine/viktoriny.js';
import { triVarianta } from '../site/js/engine/sbornik.js';
import { listySbornika } from '../site/js/engine/sbornik-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { EMBLEMY, NABORY_LISTOV } from '../scripts/lib/art-listy.mjs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';

const PLOHO = /undefined|null|NaN|—|\[object|\|/;
const PAPKI = { 'artikulyacionnaya-gimnastika': ['art', A], viktoriny: ['vikt', V] };
const url = (p, f) => new URL(`../site/shablony/${p}/${f}`, import.meta.url);

test('Артикуляционная гимнастика: описания, картинки и комплексы на месте', () => {
  assert.equal(new Set(A.VSE.map((q) => q.n)).size, 36);
  for (const q of A.VSE) {
    assert.ok(q.t < 3 && A.VOZRAST[q.k - 1] && q.kak && q.s && q.sm && q.st.length === 2 && !PLOHO.test(JSON.stringify(q)), q.n);
    for (const r of [q.r, q.m].filter(Boolean)) assert.ok(existsSync(url('artikulyacionnaya-gimnastika', `kartinki/${r}.webp`)), r);
    for (const z of q.z ?? []) assert.match(A.TEMY[z][1], /Р|Л|С, З|Ш, Ж/);
  }
  for (const k of A.KOMPLEKSY) assert.ok(k.z.length >= 3 && k.z.length <= 6 && k.z.every((i) => A.VSE[i]), k.n);
  // Малышам не достаются упражнения для старших
  for (const [id, k] of [['malysham', 1], ['3-4-goda', 1], ['4-5-let', 2]]) for (const i of A.KOMPLEKSY.find((q) => q.id === id).z) assert.ok(A.VSE[i].k <= k, `${id}: ${A.VSE[i].n}`);
});

test('Викторины: в каждой теме 15 вопросов, по пять на возраст, верный ответ один', () => {
  assert.equal(V.VSE.length, 225); assert.equal(EMBLEMY.length, V.TEMY.length);
  for (const t of V.TEMY.keys()) for (const k of [1, 2, 3]) assert.equal(V.VSE.filter((q) => q.t === t && q.k === k).length, 5, `${V.TEMY[t][1]} ${k}`);
  const mesta = [0, 0, 0];
  for (const q of V.VSE) {
    const v = triVarianta(q); assert.equal(new Set(v).size, 3, q.v); assert.deepEqual(triVarianta(q), v);
    mesta[v.indexOf(q.da)]++; assert.ok(/\?$/.test(q.v) && /[.!]$/.test(q.f) && !PLOHO.test(JSON.stringify(q)), q.v);
  }
  for (const n of mesta) assert.ok(n > 50, `верные ответы стоят по местам неровно: ${mesta}`);
});

test('Артикуляционная и викторины: свой лист не выходит за поля, на странице всё по одному разу', () => {
  for (const [papka, [razdel, { VSE }]] of Object.entries(PAPKI)) {
    const listy = listySbornika(razdel, VSE, 'Проверка');
    for (const q of listy.flat()) if (q.t && q.sleva) assert.ok(q.x + shirina(q.t, q.size, q.zhirno) < 200 && q.y > 30 && q.y < 286, q.t);
    const html = readFileSync(url(papka, 'index.html'), 'utf8');
    assert.deepEqual([...html.matchAll(/data-n="(\d+)"/g)].map((q) => Number(q[1])).sort((a, b) => a - b), [...VSE.keys()]);
    for (const { id, n, alt, t } of NABORY_LISTOV[papka].LISTY) for (const r of ['pdf', 'webp']) assert.ok(n && alt && t && (est(url(papka, `${id}.${r}`)) || est(url(papka, `../../pdf/${papka}/${id}.${r}`))), `${id}.${r}`);
    for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(existsSync(url(papka, src)), src);
    for (const [, src] of html.matchAll(/href="([^":#]+\.pdf)"/g)) assert.ok(est(url(papka, src)), src);
    for (const [, a] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${a}"`), `${papka}#${a}`);
    assert.equal(new Set([...html.matchAll(/ id="([^"]+)"/g)].map((q) => q[1])).size, [...html.matchAll(/ id="([^"]+)"/g)].length, `${papka}: id повторяются`);
    assert.doesNotMatch(html.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g, ' '), PLOHO);
  }
});
