// Солнечная система: числа о планетах, места на орбитах, вес и возраст, рисунки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { chislo, dney, dolgota, letNa, naMeste, nebo, NEBO, okon, planeta, PLANETY, sleduyushchiy, stroki, vesNa } from '../site/js/engine/planety.js';

const PAPKA = 'site/shablony/solnechnaya-sistema/';

test('восемь планет по порядку, год подчиняется третьему закону Кеплера', () => {
  assert.equal(PLANETY.map((p) => p.n).join(' '), 'Меркурий Венера Земля Марс Юпитер Сатурн Уран Нептун');
  for (const [i, p] of PLANETY.entries()) {
    if (i) assert.ok(p.a > PLANETY[i - 1].a, p.n);
    const god = (p.a / 149.6) ** 1.5 * 365.25;
    assert.ok(Math.abs(god / p.god - 1) < 0.01, `${p.n}: год ${p.god}, по расстоянию ${god.toFixed(1)}`);
  }
});

test('планеты стоят на своих местах: равноденствие и встреча Юпитера с Сатурном в 2020 году', () => {
  const na = (d) => dney(new Date(`${d}T14:46:00Z`));
  assert.ok(Math.abs(dolgota('zemlya', na('2026-03-20')) - 180) < 1, 'в весеннее равноденствие Земля на 180°');
  const [yu, sa] = ['yupiter', 'saturn'].map((id) => dolgota(id, na('2020-11-02')));
  assert.ok(Math.abs(yu - sa) < 1, `${yu} и ${sa}`);
  for (const p of PLANETY) { // за местный год планета возвращается туда же
    const [a, b] = [dolgota(p.id, 9000), dolgota(p.id, 9000 + p.god)];
    assert.ok(Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) < 1, p.n);
  }
});

test('вес и возраст на других планетах', () => {
  assert.equal(Math.round(vesNa(nebo('luna'), 60)), 10);
  assert.equal(Math.round(vesNa(nebo('yupiter'), 30)), 71);
  const [rod, seychas] = [dney(Date.UTC(2017, 8, 1, 12)), dney(Date.UTC(2026, 11, 25, 12))];
  assert.equal(letNa(nebo('mars'), rod, seychas).toFixed(1), '5.0');
  for (const p of PLANETY) { const s = sleduyushchiy(p, rod, seychas); assert.ok(s > seychas && s - seychas <= p.god, p.n); }
});

test('рисунки: своя метка у каждого, раскраска без цвета, числа в карточке', () => {
  const metki = NEBO.flatMap((p) => [planeta(p.id), planeta(p.id), planeta(p.id, { kontur: true })]).map((s) => s.match(/clipPath id="([^"]+)"/)[1]);
  assert.equal(new Set(metki).size, metki.length);
  for (const p of NEBO) {
    for (const [, c] of naMeste(p.id, 10, 10, 5, { kontur: true }).matchAll(/(?:fill|stroke)="(#[^"]+)"/g)) assert.match(c, /^#(fff|222)$/, `${p.n} ${c}`);
    assert.doesNotMatch(naMeste(p.id, 10, 10, 5), /NaN|undefined/);
    assert.ok(stroki(p).every(([a, b]) => a && b), p.n);
  }
  assert.equal(stroki(nebo('saturn'))[1][1], '1\u00a0432 миллиона километров');
  assert.equal(chislo(142984.5), '142\u00a0984,5');
  assert.deepEqual([1, 3, 11, 12, 25, 101].map((n) => okon(n, 'год', 'года', 'лет')), ['год', 'года', 'лет', 'лет', 'лет', 'год']);
});

test('у каждой планеты есть карточка и раскраска', () => {
  const html = readFileSync(`${PAPKA}index.html`, 'utf8');
  for (const p of NEBO) for (const f of [`planeta-${p.id}.pdf`, `raskraska-${p.id}.pdf`]) { const u = `../../pdf/solnechnaya-sistema/${f}`; assert.ok(est(new URL(`../${PAPKA}${u}`, import.meta.url)), f); assert.ok(html.includes(`href="${u}"`), f); }
  assert.ok(html.includes(`${[...new Set([...html.matchAll(/href="\.\.\/\.\.\/pdf\/solnechnaya-sistema\/([\w-]+\.pdf)"/g)].map((m) => m[1]))].length} файлов для печати`), 'число файлов в первом абзаце');
});
