import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PARY, RAZDELY } from '../scripts/lib/otlichiya.mjs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';

const PAPKA = new URL('../site/shablony/naydi-otlichiya/', import.meta.url);
const str = readFileSync(new URL('index.html', PAPKA), 'utf8');
const json = JSON.parse(readFileSync(new URL('otlichiya.json', PAPKA), 'utf8'));
const vse = PARY.filter((q) => existsSync(new URL(`${q.id}-2.webp`, PAPKA)));

test('у каждой пары не меньше пяти отличий, места внутри картинки, подписи не повторяются', () => {
  assert.ok(vse.length >= 25);
  assert.equal(new Set(PARY.map((q) => q.id)).size, PARY.length);
  for (const q of vse) {
    assert.ok(RAZDELY[q.r], q.r);
    assert.ok(q.otl.length >= 5, q.id);
    assert.equal(new Set(q.otl.map((o) => o.t)).size, q.otl.length, q.id);
    for (const o of q.otl) for (const [x1, y1, x2, y2] of [o.m, ...(o.eshche ?? [])]) assert.ok(x1 >= 0 && y1 >= 0 && x2 <= 800 && y2 <= 600 && x2 - x1 > 11 && y2 - y1 > 11, `${q.id}: ${o.t}`);
  }
});

test('места отличий не накрывают друг друга почти целиком: нажатие попадает в одно', () => {
  const s = ([x1, y1, x2, y2]) => (x2 - x1) * (y2 - y1);
  for (const q of vse) q.otl.forEach((a, i) => q.otl.slice(i + 1).forEach((b) => {
    const [x, y] = [Math.min(a.m[2], b.m[2]) - Math.max(a.m[0], b.m[0]), Math.min(a.m[3], b.m[3]) - Math.max(a.m[1], b.m[1])];
    if (x > 0 && y > 0) assert.ok((x * y) / Math.min(s(a.m), s(b.m)) < 0.7, `${q.id}: «${a.t}» и «${b.t}»`);
  }));
});

test('картинки, листы и места для игры на месте', () => {
  assert.deepEqual(Object.keys(json), vse.map((q) => q.id));
  for (const q of vse) {
    assert.equal(json[q.id].o.length, q.otl.length, q.id);
    for (const f of [`${q.id}.webp`, `${q.id}-2.webp`, `mini-${q.id}.webp`, `../../pdf/naydi-otlichiya/otlichiya-${q.id}.pdf`, `otlichiya-${q.id}.webp`]) assert.ok(est(new URL(f, PAPKA)), f);
    assert.ok(str.includes(`data-id="${q.id}"`) && str.includes(`data-igrat="${q.id}"`), q.id);
  }
});
