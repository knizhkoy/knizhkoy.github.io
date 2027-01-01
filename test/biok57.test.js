import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, statSync } from 'node:fs';
import { KLASSY, SHEMY, imyaTemy, itogi, naborVoprosov, naVy, proveritOtvet, shemaSvg, temy, vernyyTekst, voprosy } from '../site/js/engine/biok57.js';
import plantLife from '../site/js/engine/testbio-plant_life.js';

test('структура банков: 5–7 классы, не меньше 14 вопросов на тему', () => {
  assert.deepEqual(KLASSY, [5, 6, 7]);
  for (const g of KLASSY) {
    const ts = temy(g);
    assert.ok(ts.length >= 9, `класс ${g}: тем ${ts.length}`);
    for (const [k, n] of ts) {
      assert.ok(k && n, `пустая тема в ${g} классе`);
      const list = voprosy(g, k);
      assert.ok(list.length >= 14, `класс ${g}, тема ${k}: ${list.length} < 14`);
    }
  }
});

test('нет повторов вопросов между классами и с общей страницей testbio-plant_life', () => {
  const plantSet = new Set(plantLife.map((x) => x[0].toLowerCase().replace(/\s+/g, ' ').trim()));
  const seen = new Set();
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all')) {
      assert.ok(q.q && q.q.trim().length > 10, `короткий вопрос: ${q.q}`);
      assert.ok(q.h && q.h.trim().length > 8, `короткая подсказка: ${q.q}`);
      assert.ok(q.e && q.e.trim().length > 12, `короткое пояснение: ${q.q}`);
      const blob = JSON.stringify(q);
      assert.equal(blob.includes('\u2014'), false, `длинное тире в вопросе: ${q.q}`);
      const norm = q.q.toLowerCase().replace(/\s+/g, ' ').trim();
      assert.equal(seen.has(norm), false, `повтор вопроса: ${q.q}`);
      assert.equal(plantSet.has(norm), false, `совпадение с testbio-plant_life: ${q.q}`);
      seen.add(norm);
    }
  }
});

test('четыре вида вопросов, уникальные варианты, баланс позиций и длины', () => {
  for (const g of KLASSY) {
    const all = voprosy(g, 'all');
    const types = new Set(all.map((q) => q.typ));
    assert.ok(types.has('one') && types.has('multi') && types.has('order') && types.has('tf'), `не все типы в ${g}`);
    const pos = [0, 0, 0, 0];
    let oneTotal = 0;
    let oneLongest = 0;
    for (const q of all) {
      if (q.typ === 'one') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли вариантов: ${q.q}`);
        assert.ok(q.v >= 0 && q.v <= 3);
        pos[q.v]++;
        oneTotal++;
        const maxLen = Math.max(...q.o.map((x) => x.length));
        if (q.o[q.v].length === maxLen && q.o.filter((x) => x.length === maxLen).length === 1) oneLongest++;
      } else if (q.typ === 'multi') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли multi: ${q.q}`);
        assert.ok(Array.isArray(q.v) && q.v.length >= 2);
      } else if (q.typ === 'order') {
        assert.ok(Array.isArray(q.items) && q.items.length >= 3);
        assert.equal(new Set(q.items.map((x) => x.trim().toLowerCase())).size, q.items.length, `дубли order: ${q.q}`);
        assert.equal(q.v.length, q.items.length);
        assert.equal(new Set(q.v).size, q.items.length);
        assert.ok(q.v.some((x, i) => x !== i), `пункты уже стоят по порядку: ${q.q}`);
      } else if (q.typ === 'tf') {
        assert.equal(typeof q.v, 'boolean');
        assert.equal(q.o.length, 2);
      }
      assert.ok(vernyyTekst(q).length > 0);
    }
    const mesta = all.filter((q) => q.typ === 'one').map((q) => q.v);
    assert.ok(mesta.filter((x, i) => i && x === (mesta[i - 1] + 1) % 4).length < mesta.length / 2, `буквы верных ответов идут по кругу в ${g}`);
    assert.ok(Math.max(...pos) - Math.min(...pos) <= 2, `дисбаланс позиций ${g}: ${pos}`);
    assert.ok(oneLongest * 3 <= oneTotal, `верный чаще всего самый длинный в ${g}: ${oneLongest}/${oneTotal}`);
  }
});

test('контурные схемы SVG содержат только допустимые теги, не меньше 8 заданий со схемой на класс', () => {
  const allowed = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
  for (const id of Object.keys(SHEMY)) {
    const svg = shemaSvg(id, 1);
    assert.equal(svg.includes('<ellipse'), false, `ellipse в схеме ${id}`);
    for (const m of svg.matchAll(/<([a-z0-9]+)/gi)) {
      assert.ok(allowed.has(m[1].toLowerCase()), `запрещённый тег ${m[1]} в ${id}`);
    }
  }
  for (const g of KLASSY) {
    const cnt = voprosy(g, 'all').filter((q) => q.shema && shemaSvg(q.shema, q.mark || 0).includes('<svg')).length;
    assert.ok(cnt >= 8, `класс ${g}: мало вопросов со схемами (${cnt})`);
  }
});

test('движок: выборка 10/15/20, проверка ответов и подсчёт тем для повторения', () => {
  for (const g of KLASSY) {
    for (const len of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', len, 19 + g);
      assert.equal(s.length, len);
      const resOk = itogi(g, s, s.map((q) => q.v));
      assert.equal(resOk.verno, len);
      assert.equal(resOk.povtorit.length, 0);
      const resEmpty = itogi(g, s, s.map(() => null));
      assert.equal(resEmpty.verno, 0);
      assert.ok(resEmpty.povtorit.length > 0);
    }
    const tk = temy(g)[0][0];
    assert.equal(imyaTemy(g, tk), temy(g)[0][1]);
    const tSet = naborVoprosov(g, tk, 10, 5);
    assert.equal(tSet.length, 10);
    assert.ok(tSet.every((q) => q.t === tk));
    const qOne = voprosy(g, 'all').find((q) => q.typ === 'one');
    assert.equal(proveritOtvet(qOne, qOne.v).ok, true);
    assert.equal(proveritOtvet(qOne, (qOne.v + 1) % 4).ok, false);
  }
});

test('размер каждого файла движка, страницы и листов меньше 300 КБ', () => {
  const files = [
    '../site/js/engine/biok57.js',
    '../site/js/engine/biok57-d5.js',
    '../site/js/engine/biok57-d6.js',
    '../site/js/engine/biok57-d7.js',
    '../site/js/engine/biok57-shemy.js',
    '../site/js/biok57-stranica.js',
    '../scripts/lib/biok57-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(existsSync(url), `нет файла ${rel}`);
    const sz = statSync(url).size;
    assert.ok(sz < 300 * 1024, `файл ${rel} слишком большой: ${sz}`);
  }
});

test('рисунки: верный ответ – та часть, на которую указывает цифра', () => {
  let n = 0;
  for (const g of KLASSY) {
    for (const q of voprosy(g).filter((x) => x.shema)) {
      const s = SHEMY[q.shema], chast = s.parts[q.mark];
      assert.ok(chast, `нет части ${q.mark} на ${q.shema}`);
      assert.ok(q.q.includes(String(q.mark)), `в вопросе нет цифры ${q.mark}: ${q.q}`);
      assert.deepEqual(Object.keys(s.metki), Object.keys(s.parts));
      if (/^Как помогают/.test(q.q)) continue;
      const otvet = (q.typ === 'one' ? q.o[q.v] : q.q).toLowerCase();
      if (q.typ === 'tf') assert.equal(q.v, true);
      assert.ok(chast.split(/[ (]/).filter((w) => w.length > 3).some((w) => otvet.includes(w.slice(0, 4))), `${q.q}: ${otvet} – на рисунке ${chast}`);
      n++;
    }
  }
  assert.ok(n >= 30, `проверено рисунков: ${n}`);
});

test('порядок: верный только один, ответ по буквам и по пунктам сходится', () => {
  for (const g of KLASSY) {
    for (const q of voprosy(g)) {
      assert.equal(proveritOtvet(q, q.v).ok, true, q.q);
      if (q.typ === 'order') assert.equal(proveritOtvet(q, q.items.map((_, i) => i)).ok, false, q.q);
      if (q.typ === 'multi') assert.equal(proveritOtvet(q, [0, 1, 2, 3]).ok, false, q.q);
      if (q.typ === 'one') assert.equal([0, 1, 2, 3].filter((i) => proveritOtvet(q, i).ok).length, 1, q.q);
    }
  }
});

test('на странице вопросы и подсказки обращаются на «вы»', () => {
  assert.equal(naVy('Не путай и сравни. Двигайся вверх.'), 'Не путайте и сравните. Двигайтесь вверх.');
  assert.equal(naVy('Какой выбор верный?'), 'Какой выбор верный?');
  for (const g of KLASSY) for (const q of voprosy(g)) assert.equal(/(^|[.!?] )(Вспомни|Подумай|Выбери|Расставь|Сравни|Найди|Ищи|Начни|Проверь)[ ,:]/.test(naVy(`${q.q} ${q.h}`)), false, q.q);
});
