import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { KLASSY, imyaTemy, itogi, naborVoprosov, proveritOtvet, temy, vernyyTekst, voprosy } from '../site/js/engine/obsk89.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/obsk89-nabor.mjs';

test('структура банков: 8 и 9 классы, не меньше 12 тем и 14 вопросов на тему', () => {
  assert.deepEqual(KLASSY, [8, 9]);
  for (const g of KLASSY) {
    const ts = temy(g);
    assert.ok(ts.length >= 12, `класс ${g}: мало тем`);
    for (const [k, n] of ts) {
      assert.ok(k && n, `пустая тема в ${g} классе`);
      const list = voprosy(g, k);
      assert.ok(list.length >= 14, `класс ${g}, тема ${k}: ${list.length} < 14`);
    }
  }
});

test('все вопросы без длинного тире и без повторов', () => {
  const seen = new Set();
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all')) {
      assert.ok(q.q && q.q.trim().length > 10, `короткий вопрос: ${q.q}`);
      assert.ok(q.h && q.h.trim().length > 5, `пустая подсказка: ${q.q}`);
      assert.ok(q.e && q.e.trim().length > 10, `пустое пояснение: ${q.q}`);
      const blob = JSON.stringify(q);
      assert.equal(blob.includes('\u2014'), false, `длинное тире в вопросе: ${q.q}`);
      const norm = q.q.toLowerCase().replace(/\s+/g, ' ').trim();
      assert.equal(seen.has(norm), false, `повтор вопроса: ${q.q}`);
      seen.add(norm);
    }
  }
});

test('четыре типа заданий, уникальные варианты, баланс позиций и длины правильного ответа', () => {
  for (const g of KLASSY) {
    const all = voprosy(g, 'all');
    const types = new Set(all.map((q) => q.typ));
    assert.ok(types.has('one') && types.has('multi') && types.has('order') && types.has('tf'), `не все типы в ${g}`);
    const pos = [0, 0, 0, 0];
    let oneTotal = 0;
    let strictLongest = 0;
    for (const q of all) {
      if (q.typ === 'one') {
        oneTotal++;
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли вариантов: ${q.q}`);
        assert.ok(q.v >= 0 && q.v <= 3);
        pos[q.v]++;
        const vl = q.o[q.v].length;
        const otherMax = Math.max(...q.o.filter((_, i) => i !== q.v).map((x) => x.length));
        if (vl > otherMax) strictLongest++;
      } else if (q.typ === 'multi') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли вариантов multi: ${q.q}`);
        assert.ok(Array.isArray(q.v) && q.v.length === 2);
      } else if (q.typ === 'order') {
        assert.ok(Array.isArray(q.items) && q.items.length >= 3);
        assert.ok(q.v.some((x, i) => x !== i), `варианты уже стоят по порядку: ${q.q}`);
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
    assert.ok(strictLongest <= oneTotal / 3, `правильный слишком часто самый длинный в ${g}: ${strictLongest}/${oneTotal}`);
  }
});

test('движок: выборка 10/15/20, проверка ответов и подсчёт тем для повторения', () => {
  for (const g of KLASSY) {
    for (const len of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', len, 100 + g);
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

test('наборы листов А4: полные имена папок, не меньше 14 листов на класс и уникальные id', () => {
  assert.equal(NABORY.obsk898.id, 'testy-po-obshchestvoznaniyu-8-klass');
  assert.equal(NABORY.obsk899.id, 'testy-po-obshchestvoznaniyu-9-klass');
  assert.ok(NABORY.obsk898.LISTY.length >= 14, 'мало листов для 8 класса');
  assert.ok(NABORY.obsk899.LISTY.length >= 14, 'мало листов для 9 класса');
  for (const key of ['obsk898', 'obsk899', 'obsk89']) {
    const L = NABORY[key].LISTY;
    for (const field of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(L.map((x) => x[field])).size, L.length, `повтор поля ${field} в ${key}`);
    }
  }
});

test('размер каждого файла строго меньше 300 КБ и нет длинного тире в коде', () => {
  const files = [
    '../site/js/engine/obsk89.js',
    '../site/js/engine/obsk89-d8.js',
    '../site/js/engine/obsk89-d9.js',
    '../site/js/obsk89-stranica.js',
    '../scripts/lib/obsk89-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(existsSync(url), `нет файла ${rel}`);
    const sz = statSync(url).size;
    assert.ok(sz < 300 * 1024, `файл ${rel} слишком большой: ${sz}`);
    const txt = readFileSync(url, 'utf8');
    assert.equal(txt.includes('\u2014'), false, `длинное тире в ${rel}`);
  }
});

test('в каждой теме 9 вопросов с одним ответом, 2 с двумя, 1 на порядок и 2 «верно – неверно»', () => {
  for (const g of KLASSY) {
    for (const [k] of temy(g)) {
      const c = { one: 0, multi: 0, order: 0, tf: 0 };
      const list = voprosy(g, k);
      list.forEach((q) => c[q.typ]++);
      assert.deepEqual(c, { one: 9, multi: 2, order: 1, tf: 2 }, `${g} ${k}`);
      assert.equal(new Set(list.filter((q) => q.typ === 'tf').map((q) => q.v)).size, 2, `${g} ${k}: одинаковые ответы «верно – неверно»`);
    }
  }
});

test('задачи с числами: ответ посчитан заново, отдельно от банка', () => {
  const zadachi = [
    [8, 'Выручка кафе', 48000 - 35000],
    [8, 'Пекарня предлагает', 60 - 40, 'Избыток'],
    [8, 'По цене 50 руб.', 80 - 30, 'Дефицит'],
    [8, 'Книга стоила 400', 400 * 108 / 100],
    [8, 'Игорь положил в банк', 20000 * 12 / 100],
    [8, 'Семья взяла 50 000', 50000 * 120 / 100],
    [8, 'Доход семьи – 70 000', 70000 - 45000 - 15000],
    [8, 'Семья откладывает по 6000', 6000 * 12],
    [8, 'Доход семьи – 90 000', 27000 * 100 / 90000],
    [8, 'Работнику начислили', 50000 - 50000 * 13 / 100],
    [8, 'с первых 100 монет', 100 * 10 / 100 + (150 - 100) * 20 / 100],
    [9, 'Экспорт страны – 40', 40 - 55],
    [9, 'Экспорт страны – 70', 70 - 10],
    [9, 'Один юань стоит', 9000 / 12],
    [9, 'Кате 15 лет, в учебном году', 24 / 2],
    [9, 'Обычный отпуск', 31 - 28],
  ];
  const chistyy = (s) => s.replace(/\u00a0/g, ' ');
  for (const [g, nachalo, otvet, slovo = ''] of zadachi) {
    const q = voprosy(g, 'all').filter((x) => chistyy(x.q).includes(nachalo));
    assert.equal(q.length, 1, nachalo);
    const v = chistyy(q[0].o[q[0].v]);
    const chislo = Number(v.replace(/−/g, '-').match(/-?\d[\d ]*/)[0].replace(/ /g, ''));
    assert.equal(chislo, otvet, `${nachalo}: в банке «${v}»`);
    assert.ok(v.startsWith(slovo), `${nachalo}: в банке «${v}»`);
  }
});

test('листы: текст не выходит за края и не ниже 282 мм, буквы не мельче 4,4 мм', () => {
  for (const key of ['obsk898', 'obsk899']) {
    for (const l of NABORY[key].LISTY) {
      const str = l.listy();
      assert.equal(str.length, l.id.endsWith('pamyatka-tem') ? 1 : 3, l.id);
      for (const svg of str) {
        for (const m of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
          if (m[2] === 'книжкой.рф') continue;
          const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
          const [x, y, s] = [Number(a.x), Number(a.y), Number(a['font-size'])];
          const w = shirina(m[2], s, /700/.test(m[1]));
          const x0 = /middle/.test(m[1]) ? x - w / 2 : x;
          assert.ok(x0 >= 8 && x0 + w <= 200, `${l.id}: за краем «${m[2]}»`);
          assert.ok(y <= 282, `${l.id}: низко «${m[2]}»`);
          assert.ok(s >= 4.39, `${l.id}: мелко «${m[2]}»`);
        }
      }
    }
  }
});
