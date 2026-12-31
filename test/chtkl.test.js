import assert from 'node:assert/strict';
import test from 'node:test';
import { statSync } from 'node:fs';
import { KLASSY, RAZDELY, proveritTest, schitatSlova, sobratTest, tekstyKlassa, voprosyRazdela, vseVoprosy } from '../site/js/engine/chtkl.js';

test('структура классов и разделов: 13 разделов, минимум 12 вопросов в каждом', () => {
  assert.deepEqual(KLASSY, [2, 3, 4]);
  assert.equal(RAZDELY.length, 13);
  for (const g of KLASSY) {
    for (const r of RAZDELY) {
      const qs = voprosyRazdela(g, r.k);
      assert.ok(qs.length >= 12, `${g} ${r.k}: ${qs.length}`);
      const pos = [0, 0, 0, 0];
      for (const q of qs) {
        assert.equal(new Set(q.otvety).size, 4, `дубли вариантов: ${g} ${r.k} ${q.vopros}`);
        assert.ok(q.podskazka.length >= 10, `короткая подсказка: ${g} ${r.k}`);
        assert.ok(q.poyasnenie.length >= 15, `короткое пояснение: ${g} ${r.k}`);
        pos[q.verno] += 1;
      }
      assert.ok(Math.min(...pos) >= 2, `перекос позиций ${g} ${r.k}: ${pos}`);
    }
  }
});

test('авторские тексты: по 6 на класс, точный объём слов и по 6 вопросов', () => {
  const normy = { 2: [80, 100], 3: [120, 150], 4: [160, 200] };
  const vseIds = new Set();
  for (const g of KLASSY) {
    const ts = tekstyKlassa(g);
    assert.equal(ts.length, 6, `текстов для ${g} класса`);
    const [lo, hi] = normy[g];
    for (const t of ts) {
      assert.ok(!vseIds.has(t.id), `повтор id текста ${t.id}`);
      vseIds.add(t.id);
      const w = schitatSlova(t.tekst);
      assert.ok(w >= lo && w <= hi, `${t.id}: ${w} слов (нужно ${lo}–${hi})`);
      assert.equal(t.voprosy.length, 6, `${t.id}: вопросов`);
      for (const q of t.voprosy) {
        assert.equal(new Set(q.otvety).size, 4, `дубли вариантов в ${t.id}`);
        assert.ok(q.podskazka.length >= 8 && q.poyasnenie.length >= 12);
      }
    }
  }
});

test('нет повторов вопросов между классами и запрещённых символов', () => {
  const seen = new Set();
  for (const g of KLASSY) {
    for (const q of vseVoprosy(g)) {
      const key = q.vopros.toLowerCase().trim();
      assert.ok(!seen.has(key), `повтор вопроса между классами: ${q.vopros}`);
      seen.add(key);
      const vsyo = `${q.vopros} ${q.otvety.join(' ')} ${q.podskazka} ${q.poyasnenie}`;
      assert.ok(!/\u2014/.test(vsyo), `длинное тире: ${q.vopros}`);
    }
  }
});

test('сборка и проверка тестов: длины 10, 15, 20 и подсчёт слабых тем', () => {
  for (const g of KLASSY) {
    for (const d of [10, 15, 20]) {
      const t = sobratTest(g, 'vse', d, 7);
      assert.equal(t.length, d);
      const allRight = proveritTest(t, t.map((q) => q.verno));
      assert.equal(allRight.itog, d);
      assert.equal(allRight.slabye.length, 0);
      const allWrong = proveritTest(t, t.map((q) => (q.verno + 1) % 4));
      assert.equal(allWrong.itog, 0);
      assert.ok(allWrong.slabye.length >= 1);
    }
  }
});

test('размер каждого файла движка строго до 300 КБ', () => {
  for (const f of ['chtkl.js', 'chtkl-2.js', 'chtkl-3.js', 'chtkl-4.js']) {
    const sz = statSync(new URL(`../site/js/engine/${f}`, import.meta.url)).size;
    assert.ok(sz < 300 * 1024, `${f}: ${sz} байт`);
  }
});
