// Проверки движка ВПР по русскому языку 6 класс (по описанию 2027 года).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  buildVariantTasks,
  checkMulti,
  checkShort,
  checkStress,
  mark,
  MAX_SCORE,
  planByDays,
  randomVariant,
  TASK_META,
  topicBank,
  total,
  VARIANTS,
  weakTopics,
  wordCount,
} from '../site/js/engine/vpru6.js';

test('сумма баллов равна 38 и совпадает с официальным описанием 2027', () => {
  const expected = [9, 9, 2, 1, 2, 3, 2, 3, 1, 4, 2];
  assert.equal(TASK_META.length, 11);
  assert.deepEqual(TASK_META.map((m) => m.points), expected);
  assert.equal(expected.reduce((a, b) => a + b, 0), 38);
  assert.equal(MAX_SCORE, 38);
  assert.equal(total(expected), 38);
  assert.equal(total(expected.map(() => 0)), 0);
  assert.equal(total(expected.map((x) => x + 5)), 38);
});

test('шкала перевода первичных баллов в отметку', () => {
  assert.equal(mark(0), 2);
  assert.equal(mark(18), 2);
  assert.equal(mark(19), 3);
  assert.equal(mark(24), 3);
  assert.equal(mark(25), 4);
  assert.equal(mark(31), 4);
  assert.equal(mark(32), 5);
  assert.equal(mark(38), 5);
  assert.throws(() => mark(-1));
  assert.throws(() => mark(39));
});

test('объёмы текстов во всех 8 вариантах соответствуют описанию 2027', () => {
  assert.equal(VARIANTS.length, 8);
  for (const v of VARIANTS) {
    const c = wordCount(v.copyClean);
    const r = wordCount(v.readText);
    assert.ok(c >= 100 && c <= 110, `Вариант ${v.id}: текст для списывания ${c} слов`);
    assert.ok(r >= 180, `Вариант ${v.id}: текст для чтения ${r} слов`);
  }
});

test('в каждом типе задания не меньше 12 вариантов из банка', () => {
  for (let n = 1; n <= 11; n++) {
    const bank = topicBank(n);
    assert.ok(bank.length >= 12, `№ ${n}: найдено ${bank.length} заданий`);
    const prompts = new Set(bank.map((x) => x.prompt + JSON.stringify(x.words ?? x.fields ?? '') + (x.copyText ?? '') + (x.variantTema ?? '')));
    assert.equal(prompts.size, bank.length, `№ ${n}: есть дубликаты`);
  }
});

test('автопроверка кратких ответов № 4 и № 9 с нормализацией', () => {
  const seen9 = new Set();
  for (const v of VARIANTS) {
    const tasks = buildVariantTasks(v);
    const t4 = tasks[3];
    const t9 = tasks[8];
    assert.equal(checkShort(t4, `  ${t4.answer.toUpperCase()}! `).score, 1);
    assert.equal(checkShort(t4, 'неверный ответ').score, 0);
    assert.equal(checkShort(t9, t9.answer.replace(/ё/g, 'е')).score, 1);
    assert.equal(checkShort(t9, '').score, 0);
    seen9.add(t9.answer);
  }
  assert.ok(seen9.size >= 2, 'Ответы № 9 должны быть разнообразны');
});

test('частичные баллы для № 11 (0, 1, 2)', () => {
  for (const v of VARIANTS) {
    const t11 = buildVariantTasks(v)[10];
    const a0 = t11.fields[0].answer;
    const a1 = t11.fields[1].answer;
    assert.equal(checkMulti(t11, [a0, a1]).score, 2);
    assert.equal(checkMulti(t11, [a0.toUpperCase(), 'ошибка']).score, 1);
    assert.equal(checkMulti(t11, ['ошибка', a1.replace(/ё/g, 'е')]).score, 1);
    assert.equal(checkMulti(t11, ['ошибка', '']).score, 0);
  }
});

test('частичные баллы и разнообразие ударений в № 5', () => {
  const positions = new Set();
  for (const v of VARIANTS) {
    const t5 = buildVariantTasks(v)[4];
    const right = t5.words.map((w) => w.vowelIndex);
    right.forEach((p) => positions.add(p));
    assert.equal(checkStress(t5, right).score, 2);
    assert.equal(checkStress(t5, [right[0], right[1], right[2], -1]).score, 1);
    assert.equal(checkStress(t5, [right[0], right[1], -1, -1]).score, 1);
    assert.equal(checkStress(t5, [right[0], -1, -1, -1]).score, 0);
    assert.equal(checkStress(t5, [-1, -1, -1, -1]).score, 0);
  }
  assert.ok(positions.size >= 4, 'Позиции ударений должны различаться');
});

test('300 собранных вариантов без пустых полей и с суммой 38', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = randomVariant(seed * 7919);
    assert.equal(v.tasks.length, 11);
    assert.equal(v.tasks.reduce((s, t) => s + t.points, 0), 38);
    assert.ok(wordCount(v.copyClean) >= 100 && wordCount(v.copyClean) <= 110);
    assert.ok(wordCount(v.readText) >= 180);
    for (const t of v.tasks) {
      assert.ok(String(t.prompt).trim().length > 10);
      assert.ok(String(t.hint).trim().length > 10);
    }
  }
});

test('диагностика слабых тем и план по дням', () => {
  const scores = [5, 9, 2, 0, 1, 3, 2, 3, 1, 4, 2];
  const weak = weakTopics(scores);
  assert.deepEqual(weak.map((x) => x.n), [1, 4, 5]);
  const plan = planByDays(weak, 5);
  assert.equal(plan.length, 3);
  assert.equal(planByDays([], 5).length, 1);
});

test('размер файлов до 300 КБ, без длинного тире', () => {
  const files = [
    'site/js/engine/vpru6-slova.js',
    'site/js/engine/vpru6-slova2.js',
    'site/js/engine/vpru6.js',
    'site/js/vpru6-stranica.js',
  ];
  for (const f of files) {
    assert.ok(statSync(f).size < 300 * 1024, `${f} больше 300 КБ`);
    const txt = readFileSync(f, 'utf8');
    assert.ok(!txt.includes('\u2014'), `${f} содержит длинное тире`);
  }
});

test('все импорты страницы существуют в движке', async () => {
  const engine = await import('../site/js/engine/vpru6.js');
  const zadSrc = readFileSync('site/js/engine/zadachka.js', 'utf8');
  const src = readFileSync('site/js/vpru6-stranica.js', 'utf8');
  const m1 = src.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/vpru6\.js'/);
  assert.ok(m1, 'Не найден import из vpru6.js');
  for (const name of m1[1].split(',').map((s) => s.trim()).filter(Boolean)) {
    assert.ok(name in engine, `Нет экспорта ${name} в vpru6.js`);
  }
  const m2 = src.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/zadachka\.js'/);
  assert.ok(m2, 'Не найден import из zadachka.js');
  for (const name of m2[1].split(',').map((s) => s.trim()).filter(Boolean)) {
    assert.ok(new RegExp(`export (?:const|function) ${name}\\b`).test(zadSrc), `Нет экспорта ${name} в zadachka.js`);
  }
});
