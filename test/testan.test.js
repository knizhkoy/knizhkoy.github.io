import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BANK,
  GLAGOLY,
  OSHIBKI_10,
  TEKSTY,
  TEMY,
  UROVNI,
  VREMENA,
  kontrolnayaListy,
  nachatUroven,
  ocenitUroven,
  ocenkaSlovom,
  otvetUroven,
  podborVoprosov,
  proveritGlagol,
  sledUrovenVopros,
  sobratKontrolnuyu,
  tekstDlyaVoprosa,
} from '../site/js/engine/testan.js';

test('банк содержит не менее 420 вопросов и 12 текстов для чтения', () => {
  assert.ok(BANK.length >= 420, `Ожидалось >= 420 вопросов, получено ${BANK.length}`);
  assert.equal(TEKSTY.length, 12);
  for (const tx of TEKSTY) {
    const words = tx.txt.trim().split(/\s+/).length;
    assert.ok(words >= 60 && words <= 100, `Текст ${tx.id}: ${words} слов`);
  }
});

test('каждый вопрос имеет 4 уникальных варианта, без мусорных приписок в скобках и в конце', () => {
  const seen = new Set();
  const junkRe = /\([^)]*\)|по формуле|в природе|в xvii веке|в xviii веке/i;
  for (const q of BANK) {
    assert.equal(q.o.length, 4, `${q.id}: должно быть 4 варианта`);
    assert.ok(q.a >= 0 && q.a <= 3, `${q.id}: неверный индекс ответа`);
    assert.ok(typeof q.e === 'string' && q.e.trim().length > 5, `${q.id}: пустое объяснение`);
    assert.ok(q.q.trim().length > 0, `${q.id}: пустой вопрос`);

    const norm = q.o.map((x) => String(x).trim().toLowerCase().replace(/\s+/g, ' '));
    assert.equal(new Set(norm).size, 4, `${q.id}: повторяются варианты: ${JSON.stringify(q.o)}`);

    for (let i = 0; i < 4; i++) {
      if (i !== q.a) {
        assert.ok(!junkRe.test(q.o[i]), `${q.id}: мусорная приписка в неверном варианте: ${q.o[i]}`);
      }
    }

    const key = q.t === 'order' ? `${q.q}|${q.o[q.a]}`.toLowerCase() : `${q.q}|${q.f}`.toLowerCase();
    assert.ok(!seen.has(key), `${q.id}: дубликат вопроса: ${key}`);
    seen.add(key);

    if (q.t === 'reading') {
      assert.ok(tekstDlyaVoprosa(q), `${q.id}: не найден текст для чтения`);
    }
  }
});

test('позиции верного ответа распределены поровну, самый длинный верен не чаще трети', () => {
  const dist = [0, 0, 0, 0];
  let longestOk = 0;
  for (const q of BANK) {
    dist[q.a]++;
    const maxLen = Math.max(...q.o.map((x) => String(x).length));
    if (String(q.o[q.a]).length === maxLen && q.o.filter((x) => String(x).length === maxLen).length === 1) {
      longestOk++;
    }
  }
  for (let i = 0; i < 4; i++) {
    const share = dist[i] / BANK.length;
    assert.ok(share >= 0.2 && share <= 0.3, `Позиция ${i}: доля ${(share * 100).toFixed(1)}%`);
  }
  assert.ok(longestOk / BANK.length <= 1 / 3, `Самый длинный верен в ${(100 * longestOk / BANK.length).toFixed(1)}% вопросов`);
});

test('длинного тире нет ни в банке, ни в справочных таблицах', () => {
  const blob = JSON.stringify({ BANK, GLAGOLY, TEKSTY, TEMY, UROVNI, VREMENA, OSHIBKI_10 });
  assert.ok(!blob.includes('—'), 'Найдено длинное тире (—)');
});

test('ровно 100 уникальных неправильных глаголов и проверка форм работает', () => {
  assert.equal(GLAGOLY.length, 100);
  assert.equal(new Set(GLAGOLY.map((g) => g[0])).size, 100);
  assert.equal(proveritGlagol('go', 'WENT', 'gone ').ok, true);
  assert.equal(proveritGlagol('learn', 'learned', 'learnt').ok, true);
  assert.equal(proveritGlagol('get', 'got', 'gotten').ok, true);
  assert.equal(proveritGlagol('write', 'writed', 'written').ok, false);
});

test('адаптивный тест уровня меняет сложность и не повторяет вопросы', () => {
  const s = nachatUroven(30);
  assert.equal(s.slozhnost, 2);
  const v1 = sledUrovenVopros(s, BANK, () => 0.1);
  assert.ok(v1);
  otvetUroven(s, v1, v1.a);
  assert.equal(s.slozhnost, 3);
  const v2 = sledUrovenVopros(s, BANK, () => 0.1);
  assert.ok(v2 && v2.id !== v1.id);
  otvetUroven(s, v2, (v2.a + 1) % 4);
  assert.equal(s.slozhnost, 2);
  const it = ocenitUroven(s);
  assert.ok(['A1', 'A2', 'B1', 'B2', 'C1'].includes(it.kod));
  assert.ok(/ориентир/i.test(it.poyasnenie));
});

test('подбор вопросов, оценка без процентов и сборка контрольной для PDF', () => {
  const pod = podborVoprosov(BANK, { tema: 'past-simple', kol: 10, rand: () => 0.5 });
  assert.equal(pod.length, 10);
  assert.ok(pod.every((x) => x.t === 'past-simple'));

  const oc = ocenkaSlovom(9, 10);
  assert.equal(oc.otmetka, '5');
  assert.ok(!oc.tekst.includes('%'));

  const kr = sobratKontrolnuyu(BANK, { tema: 'vse', kol: 10, variantov: 2, rand: () => 0.3 });
  assert.equal(kr.varianty.length, 2);
  const pages = kontrolnayaListy(kr);
  assert.ok(pages.length >= 4);
});
