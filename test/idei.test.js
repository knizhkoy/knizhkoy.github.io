// Генератор идей «Что нарисовать»: у каждой части есть рисунок по шагам, рисунок не повторяется, ссылка другу открывает ту же идею.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHASTI, chast, fraza, izAdresa, sluchaynaya, vAdres } from '../site/js/engine/idei.js';

const STRANICA = new URL('../site/shablony/chto-narisovat/', import.meta.url);

test('у каждой части идеи есть шаги и картинка', () => {
  CHASTI.forEach((vse, i) => Object.keys(vse).forEach((k) => {
    const { slova, papka, id } = chast(i, k);
    const dir = new URL(papka, STRANICA);
    assert.match(k, /^[a-z]+$/, 'ключ попадает в адрес');
    assert.ok(JSON.parse(readFileSync(new URL('risunki.json', dir), 'utf8'))[id], `${slova}: ${papka}${id}`);
    assert.ok(existsSync(new URL(`risunok-${id}.webp`, dir)), `${slova}: ${papka}${id}`);
  }));
});

test('случайная идея не берёт один рисунок дважды и меняет только то, что просили', () => {
  for (let n = 0; n < 500; n += 1) {
    const a = sluchaynaya();
    assert.equal(new Set(a.map((k, i) => chast(i, k)).map((q) => q.papka + q.id)).size, 3, a.join(' '));
    const b = sluchaynaya(a, 1);
    assert.deepEqual([b[0], b[2]], [a[0], a[2]]);
    assert.notEqual(b[1], a[1]);
    sluchaynaya(a).forEach((k, i) => assert.notEqual(k, a[i]));
  }
});

test('ссылка открывает ту же идею, испорченная ничего не ломает', () => {
  const ideya = ['panda', 'shar', 'raduga'];
  assert.equal(fraza(ideya), 'Панда летит на воздушном шаре на радуге');
  assert.equal(fraza(ideya, 1), 'Панда');
  assert.deepEqual(izAdresa(vAdres(ideya, 2)), { ideya, uroven: 2 });
  for (const h of ['', '#pechat', '#ideya=', '#ideya=panda.shar.raduga', '#ideya=panda.shar.raduga.4', '#ideya=constructor.shar.raduga.2', '#ideya=snegovik.snegovik.raduga.2']) assert.equal(izAdresa(h), null, h);
});
