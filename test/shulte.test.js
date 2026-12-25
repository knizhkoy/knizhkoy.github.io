import { test } from 'node:test';
import assert from 'node:assert/strict';
import { itog, opisanie, poryadok, tablica, vCentre } from '../site/js/engine/shulte.js';
import { listShulte } from '../site/js/engine/shulte-list.js';

const VSE = [['chisla', 3], ['chisla', 4], ['chisla', 5], ['chisla', 6], ['chisla', 7], ['obratno', 5], ['gorbov', 7], ['rus', 4], ['rus', 5], ['lat', 5]];

test('в каждой таблице все числа или буквы по одному разу', () => {
  for (const [vid, n] of VSE) for (let z = 1; z < 30; z++) {
    const { kl } = tablica(vid, n, z);
    const nado = poryadok(vid, n);
    assert.equal(kl.length, n * n);
    assert.deepEqual([...kl].sort((a, b) => a.i - b.i).map((q) => [q.t, !!q.k]), nado.map((q) => [q.t, !!q.k]), vid);
    assert.equal(new Set(nado.map((q) => q.t + (q.k ? 'к' : ''))).size, n * n, vid);
  }
});

test('одинаковое зерно даёт ту же таблицу, другое — другую; соседние числа редко стоят рядом', () => {
  const cifry = (z) => tablica('chisla', 5, z).kl.map((q) => q.t).join();
  assert.equal(cifry(77), cifry(77));
  assert.equal(new Set(Array.from({ length: 120 }, (_, i) => cifry(500 + i * 101))).size, 120);
  let ryadom = 0;
  for (let z = 1; z <= 50; z++) { const { kl } = tablica('chisla', 5, z); kl.forEach((q, i) => { if (i % 5 < 4 && Math.abs(q.i - kl[i + 1].i) === 1) ryadom++; if (i < 20 && Math.abs(q.i - kl[i + 5].i) === 1) ryadom++; }); }
  assert.ok(ryadom / 50 < 0.6, `в среднем ${ryadom / 50}`);
});

test('порядок: обратный от 25 до 1, красно-чёрная начинается 1, 24, 2, 23 и кончается 25 чёрной, буквы с Ё', () => {
  assert.equal(poryadok('obratno', 5).map((q) => q.t).join(' ').slice(0, 11), '25 24 23 22');
  const g = poryadok('gorbov', 7);
  assert.deepEqual(g.slice(0, 5).map((q) => q.t + (q.k ? 'к' : 'ч')), ['1ч', '24к', '2ч', '23к', '3ч']);
  assert.deepEqual(g.slice(-2).map((q) => q.t + (q.k ? 'к' : 'ч')), ['1к', '25ч']);
  assert.equal(g.filter((q) => q.k).length, 24);
  assert.equal(poryadok('rus', 5).map((q) => q.t).join(''), 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧ');
  assert.equal(poryadok('lat', 5).at(-1).t, 'Y');
});

test('подсчёт по пяти таблицам и середина таблицы', () => {
  const q = itog([50, 46, 44, 45, 45]);
  assert.equal(q.er, 46);
  assert.equal(q.vr.toFixed(2), '1.09');
  assert.equal(q.pu.toFixed(2), '0.98');
  assert.deepEqual(Array.from({ length: 25 }, (_, i) => i).filter((i) => vCentre(i, 5)), [12]);
  assert.deepEqual(Array.from({ length: 16 }, (_, i) => i).filter((i) => vCentre(i, 4)), [5, 6, 9, 10]);
  assert.match(opisanie({ vid: 'rus', n: 4 })[1], /от А до О$/);
});

test('лист: всё внутри А4, числа внутри своих клеток', () => {
  for (const na of [1, 2, 4]) for (const raznye of [false, true]) {
    const list = listShulte(Array.from({ length: na }, (_, i) => tablica('chisla', 7, 900 + i)), { raznye, cvet: true }, 4);
    const t = list.filter((q) => q.t);
    assert.equal(t.filter((q) => /^\d+$/.test(q.t)).length, 49 * na + (na === 1 ? 5 : 0));
    for (const q of t) assert.ok(q.x > 9 && q.x < 201 && q.y > 9 && q.y < 291, `${q.t}: ${q.x} ${q.y}`);
  }
});
