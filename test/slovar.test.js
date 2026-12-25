import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { SLOVA, VYRAZHENIYA, klass, mesta, otmetka, poNedelyam, proverit, razobratSlovo, svoiSlova } from '../site/js/engine/slovar.js';
import { VIDY, shirinaSlova } from '../site/js/engine/slovar-list.js';
import { shirina } from '../site/js/engine/shirina.js';

test('словарные слова: все на месте, без повторов, с ударением и трудной буквой', () => {
  assert.deepEqual([1, 2, 3, 4].map((k) => klass(k).length), [30, 66, 69, 90]);
  assert.equal(new Set(SLOVA.map((q) => q.s.toLowerCase())).size, SLOVA.length);
  assert.equal(VYRAZHENIYA.length, 7);
  for (const q of SLOVA) {
    assert.match(q.s[q.u]?.toLowerCase() ?? '', /[аеёиоуыэюя]/, `ударение: ${q.s}`);
    assert.ok(q.t.length, `нет трудной буквы: ${q.s}`);
    assert.ok(q.p.length > 5 && q.f.length > 10, `подсказка и предложение: ${q.s}`);
    assert.ok(!q.f.includes('|') && /[.!?»]$/.test(q.f), q.f);
    if (q.r) assert.ok(existsSync(new URL(`../site/shablony/slovarnye-slova/kartinki/${q.r}.webp`, import.meta.url)), `нет картинки ${q.r}`);
  }
});

test('словарные слова: среди букв на выбор есть верная, и выбирать есть из чего', () => {
  for (const q of SLOVA) {
    let s = q.s.toLowerCase();
    for (const m of mesta(q)) {
      assert.ok(m.v.includes(m.verno), `${q.s}: ${m.v}`);
      assert.ok(m.v.length > 1 && new Set(m.v).size === m.v.length, `${q.s}: ${m.v}`);
      assert.equal(s.slice(m.i, m.i + m.n), m.verno, q.s);
    }
    assert.equal(mesta(q).reduce((n, m) => n + m.n, 0), q.t.length, q.s);
  }
  const vse = (slovo) => mesta(SLOVA.find((q) => q.s === slovo)).map((m) => m.v.join('/'));
  assert.deepEqual(vse('корова'), ['а/о']);
  assert.deepEqual(vse('класс'), ['с/сс']);
  assert.deepEqual(vse('Россия'), ['а/о', 'с/сс']);
  assert.deepEqual(vse('лестница'), ['т/–', 'е/и']);
  assert.deepEqual(vse('сегодня'), ['е/и', 'в/г']);
  assert.deepEqual(vse('язык'), ['я/е/и']);
});
test('словарные слова: проверка, отметка, свой список', () => {
  assert.deepEqual(razobratSlovo("*мОскв'а"), { s: 'Москва', u: 5, t: [1] });
  assert.equal(proverit({ s: 'берёза' }, ' Береза '), '');
  assert.equal(proverit({ s: 'корова' }, 'карова'), 'oshibka');
  assert.equal(proverit({ s: 'Москва' }, 'москва'), 'bukva');
  assert.equal(proverit({ s: 'до свидания' }, 'до  свидания'), '');
  assert.deepEqual([0, 1, 2, 3].map((n) => otmetka(10, n)), [5, 4, 3, 2]);
  assert.deepEqual([0, 2, 4, 5].map((n) => otmetka(20, n)), [5, 4, 3, 2]);
  const svoi = svoiSlova('корова, к(а)стрюля\nтра(мв)ай;  ');
  assert.deepEqual(svoi.map((q) => [q.s, q.t]), [['корова', [1]], ['кастрюля', [1]], ['трамвай', [3, 4]]]);
  assert.deepEqual(poNedelyam(klass(2), 6).map((n) => n.length), [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6]);
});

test('словарные слова: на листах ничего не вылезает за поля', () => {
  for (const [vid, f] of Object.entries(VIDY)) for (const k of [1, 2, 3, 4]) for (const list of f(klass(k), `Словарные слова, ${k} класс`)) for (const q of list) {
    if (q.t === undefined) continue;
    const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
    const [l, r] = q.sleva ? [q.x, q.x + w] : [q.x - w / 2, q.x + w / 2];
    assert.ok(l > 9.9 && r < 200.1 && q.y < 292 && q.y > 9, `${vid} ${k}: ${q.t} ${l.toFixed(1)}…${r.toFixed(1)}, ${q.y}`);
  }
  assert.ok(shirinaSlova(SLOVA[0], 6, true) > 0);
});
