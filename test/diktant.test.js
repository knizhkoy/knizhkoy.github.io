import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chasti, otmetka, predlozheniya, slova, sverit } from '../site/js/engine/diktant.js';
import { DIKTANTY } from '../site/js/engine/diktanty-teksty.js';

test('Диктанты: 39 текстов, трудные слова есть в тексте, у каждого задания ответ', () => {
  assert.equal(DIKTANTY.length, 39);
  assert.equal(new Set(DIKTANTY.map((q) => q.id)).size, 39);
  for (const q of DIKTANTY) {
    assert.equal(q.slov, q.t.split(/\s+/).length, q.n);
    assert.equal(q.z.length, 3); assert.equal(q.o.length, 3);
    for (const s of q.trudnye) assert.ok(new RegExp(`(^|[^а-яё])${s}([^а-яё]|$)`, 'i').test(q.t), `${q.n}: ${s}`);
    assert.equal(predlozheniya(q.t).join(' '), q.t, q.n);
    for (const p of predlozheniya(q.t)) { assert.equal(chasti(p).join(' '), p); assert.ok(chasti(p).every((c) => c.split(' ').length <= 7), p); }
  }
  for (const k of [2, 3, 4]) for (const c of [1, 2, 3, 4]) assert.equal(DIKTANTY.filter((q) => q.k === k && q.c === c).length, 3);
});

test('Диктант: свой же текст без ошибок, даже без точек над ё и с лишними пробелами', () => {
  for (const q of DIKTANTY) { const r = sverit(q.t, `  ${q.t.replace(/ё/g, 'е').replace(/ /g, '  ')}`); assert.deepEqual([r.bukvy, r.znaki], [0, 0], q.n); }
});

test('Диктант: ошибка, большая буква, пропуск, лишнее слово, знак', () => {
  const t = 'Жил у Саши рыжий кот. Кот спал в тени, и мы ушли.';
  const vidy = (v) => sverit(t, v).ryad.filter((q) => q.vid !== 'ok').map((q) => `${q.vid}:${q.nado}/${q.est}`);
  assert.deepEqual(vidy('Жыл у Саши рыжий кот. Кот спал в тени, и мы ушли.'), ['oshibka:Жил/Жыл']);
  assert.deepEqual(vidy('Жил у саши рыжий кот. Кот спал в тени, и мы ушли.'), ['bukva:Саши/саши']);
  assert.deepEqual(vidy('Жил у Саши кот. Кот спал в тени, и мы ушли.'), ['propusk:рыжий/']);
  assert.deepEqual(vidy('Жил у Саши рыжий кот. Кот спал там в тени, и мы ушли.'), ['lishnee:/там']);
  assert.deepEqual([sverit(t, 'Жил у Саши рыжий кот. Кот спал в тени и мы ушли').znaki, sverit(t, 'Жил у Саши рыжий кот. Кот спал в тени и мы ушли').bukvy], [2, 0]);
  assert.equal(sverit('Дуб рос. У дуба дуб.', 'Дуп рос. У дуба дуп.').bukvy, 1); // повтор той же ошибки
  assert.equal(sverit(t, '').bukvy, slova(t).length);
  assert.deepEqual([0, 1, 2, 3, 5, 6].map(otmetka), [5, 4, 4, 3, 3, 2]);
});
