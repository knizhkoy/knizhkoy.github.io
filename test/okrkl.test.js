import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, statSync } from 'node:fs';
import { KLASSY, imyaTemy, itogi, naborVoprosov, proveritOtvet, temy, vernyyTekst, voprosy } from '../site/js/engine/okrkl.js';

test('структура банков: 2–4 классы, все темы имеют не меньше 12 вопросов', () => {
  assert.deepEqual(KLASSY, [2, 3, 4]);
  for (const g of KLASSY) {
    const ts = temy(g);
    assert.ok(ts.length >= 12, `класс ${g}: мало тем`);
    for (const [k, n] of ts) {
      assert.ok(k && n, `пустая тема в ${g} классе`);
      const list = voprosy(g, k);
      assert.ok(list.length >= 12, `класс ${g}, тема ${k}: ${list.length} < 12`);
    }
  }
});

test('все вопросы заполнены, без длинного тире и без повторов внутри и между классами', () => {
  const seen = new Set();
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all')) {
      assert.ok(q.q && q.q.trim().length > 10, `короткий вопрос: ${q.q}`);
      assert.ok(q.h && q.h.trim().length > 5, `пустая подсказка: ${q.q}`);
      assert.ok(q.e && q.e.trim().length > 10, `пустое пояснение: ${q.q}`);
      const blob = JSON.stringify(q);
      assert.equal(blob.includes('—'), false, `длинное тире в вопросе: ${q.q}`);
      assert.equal(/краснодар/i.test(blob), false, `запрещённый город в вопросе: ${q.q}`);
      const norm = q.q.toLowerCase().replace(/\s+/g, ' ').trim();
      assert.equal(seen.has(norm), false, `повтор вопроса: ${q.q}`);
      seen.add(norm);
    }
  }
});

test('все четыре типа вопросов корректны, варианты уникальны и позиции верных сбалансированы', () => {
  for (const g of KLASSY) {
    const all = voprosy(g, 'all');
    const types = new Set(all.map((q) => q.typ));
    assert.ok(types.has('one') && types.has('multi') && types.has('order') && types.has('tf'), `не все типы в ${g}`);
    const pos = [0, 0, 0, 0];
    for (const q of all) {
      if (q.typ === 'one') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли вариантов: ${q.q}`);
        assert.ok(q.v >= 0 && q.v <= 3);
        pos[q.v]++;
      } else if (q.typ === 'multi') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли вариантов multi: ${q.q}`);
        assert.ok(Array.isArray(q.v) && q.v.length >= 2);
      } else if (q.typ === 'order') {
        assert.ok(Array.isArray(q.items) && q.items.length >= 3);
        assert.equal(new Set(q.items.map((x) => x.trim().toLowerCase())).size, q.items.length, `дубли order: ${q.q}`);
        assert.equal(q.v.length, q.items.length);
        assert.equal(new Set(q.v).size, q.items.length);
      } else if (q.typ === 'tf') {
        assert.equal(typeof q.v, 'boolean');
        assert.equal(q.o.length, 2);
      }
      assert.ok(vernyyTekst(q).length > 0);
    }
    const maxPos = Math.max(...pos);
    const minPos = Math.min(...pos);
    assert.ok(maxPos - minPos <= 2, `дисбаланс позиций ${g}: ${pos}`);
  }
});

test('движок: выборка 10/15/20, проверка всех типов ответов и подсчёт тем для повторения', () => {
  for (const g of KLASSY) {
    for (const len of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', len, 42 + g);
      assert.equal(s.length, len);
      const ansOk = s.map((q) => q.v);
      const resOk = itogi(g, s, ansOk);
      assert.equal(resOk.verno, len);
      assert.equal(resOk.povtorit.length, 0);

      const ansEmpty = s.map(() => null);
      const resEmpty = itogi(g, s, ansEmpty);
      assert.equal(resEmpty.verno, 0);
      assert.ok(resEmpty.povtorit.length > 0);
    }
    const tk = temy(g)[0][0];
    assert.equal(imyaTemy(g, tk), temy(g)[0][1]);
    const tSet = naborVoprosov(g, tk, 10, 7);
    assert.equal(tSet.length, 10);
    assert.ok(tSet.every((q) => q.t === tk));
    const qOne = voprosy(g, 'all').find((q) => q.typ === 'one');
    assert.equal(proveritOtvet(qOne, qOne.v).ok, true);
    assert.equal(proveritOtvet(qOne, (qOne.v + 1) % 4).ok, false);
  }
});

test('размер каждого файла движка и страницы меньше 300 КБ', () => {
  const files = [
    '../site/js/engine/okrkl.js',
    '../site/js/engine/okrkl-d2.js',
    '../site/js/engine/okrkl-d3.js',
    '../site/js/engine/okrkl-d4.js',
    '../site/js/okrkl-stranica.js',
    '../scripts/lib/okrkl-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(existsSync(url), `нет файла ${rel}`);
    const sz = statSync(url).size;
    assert.ok(sz < 300 * 1024, `файл ${rel} слишком большой: ${sz}`);
  }
});
