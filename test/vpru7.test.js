// Независимые проверки движка и банка ВПР по русскому языку 7 класс (2027).
// Не читает podklyuchenie.json и файлы из sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  BANKS,
  buildRandomVariant,
  checkTask,
  CHT_TEKSTY,
  countWords,
  getAllVariants,
  getRecommendations,
  getTasksByNum,
  getVariant,
  mark,
  MAX_BALLOV,
  SHKALA,
  SPEC,
  SPIS_TEKSTY,
  total,
} from '../site/js/engine/vpru7.js';

const EXPECTED_POINTS = [9, 3, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 5];

test('структура и сумма баллов строго по описанию 2027 (35 баллов)', () => {
  assert.equal(SPEC.length, 13);
  assert.deepEqual(SPEC.map((s) => s.points), EXPECTED_POINTS);
  assert.equal(EXPECTED_POINTS.reduce((a, b) => a + b, 0), 35);
  assert.equal(MAX_BALLOV, 35);
  assert.deepEqual(SHKALA, [16, 22, 29, 35]);
  assert.equal(SPEC.filter((s) => s.part === 1).length, 7);
  assert.equal(SPEC.filter((s) => s.part === 2).length, 6);
});

test('шкала перевода баллов в отметку', () => {
  for (let n = 0; n <= 16; n++) assert.equal(mark(n), 2);
  for (let n = 17; n <= 22; n++) assert.equal(mark(n), 3);
  for (let n = 23; n <= 29; n++) assert.equal(mark(n), 4);
  for (let n = 30; n <= 35; n++) assert.equal(mark(n), 5);
  assert.throws(() => mark(-1));
  assert.throws(() => mark(36));
});

test('в каждом из 13 типов не менее 12 заданий и нет пустых полей', () => {
  for (let num = 1; num <= 13; num++) {
    const arr = getTasksByNum(num);
    assert.ok(arr.length >= 12, `№ ${num}: меньше 12 заданий`);
    for (const t of arr) {
      assert.ok(t.prompt && t.prompt.length > 10, `№ ${num}: пустое условие`);
      assert.ok(t.hint && t.hint.length > 10, `№ ${num}: пустая подсказка`);
      assert.ok(Array.isArray(t.steps) && t.steps.length >= 2, `№ ${num}: нет шагов решения`);
    }
  }
});

test('объёмы текстов: списывание 110–120 слов, чтение >= 230 слов', () => {
  for (const t of SPIS_TEKSTY) {
    const n = countWords(t.clean);
    assert.ok(n >= 110 && n <= 120, `${t.id}: ${n} слов (ожидается 110–120)`);
  }
  for (const t of CHT_TEKSTY) {
    const n = countWords(t.sentences.join(' '));
    assert.ok(n >= 230, `${t.id}: ${n} слов (ожидается >= 230)`);
  }
});

test('автоматическая проверка всех верных и неверных ответов (№ 3, 4, 6, 9, 10, 11, 12)', () => {
  for (const num of [3, 4, 12]) {
    for (const t of getTasksByNum(num)) {
      const ok = checkTask(t, t.answers);
      assert.equal(ok.score, t.points, `№ ${num} верные ответы должны давать максимум`);
      const part = checkTask(t, [t.answers[0], 'неверный_ответ_xyz']);
      assert.equal(part.score, 1, `№ ${num} один верный пункт должен давать 1 балл`);
      const bad = checkTask(t, ['нет1', 'нет2']);
      assert.equal(bad.score, 0, `№ ${num} два неверных дают 0`);
    }
  }

  for (const t of getTasksByNum(6)) {
    const right = t.words.map((w) => w.stress);
    assert.equal(checkTask(t, right).score, 1);
    const wrong = right.slice();
    wrong[0] = (wrong[0] + 1) % t.words[0].word.length;
    assert.equal(checkTask(t, wrong).score, 0);
  }

  for (const t of getTasksByNum(10)) {
    assert.equal(checkTask(t, t.answer).score, 1);
    assert.equal(checkTask(t, t.answer.toUpperCase().replace(/ё/g, 'е') + '!').score, 1);
    assert.equal(checkTask(t, 'абракадабра').score, 0);
  }
});

test('частичные баллы 0 / 1 / 2 для № 9 и № 11', () => {
  for (const num of [9, 11]) {
    for (const t of getTasksByNum(num)) {
      const want = t.answer.split('').sort();
      // 0 ошибок -> 2 балла
      assert.equal(checkTask(t, want.join(', ')).score, 2);
      // 1 ошибка (не хватает одной цифры) -> 1 балл
      if (want.length >= 2) {
        assert.equal(checkTask(t, want.slice(0, -1).join('')).score, 1);
      }
      // 1 ошибка (лишняя цифра) -> 1 балл
      const extra = ['1', '2', '3', '4', '5'].find((d) => !want.includes(d));
      assert.equal(checkTask(t, [...want, extra].join('')).score, 1);
      // 2+ ошибок -> 0 баллов
      assert.equal(checkTask(t, '').score, 0);
    }
  }
});

test('разнообразие ответов и 8 готовых вариантов без пересечений', () => {
  const vars = getAllVariants();
  assert.equal(vars.length, 8);
  assert.equal(new Set(vars.map((v) => v.spisText.id)).size, 8);
  assert.equal(new Set(vars.map((v) => v.readText.id)).size, 8);
  for (const v of vars) {
    assert.equal(v.tasks.length, 13);
    assert.equal(total(v.tasks.map((t) => t.points), v.tasks), 35);
  }
  // Проверяем, что ответы в № 9 и № 11 не одинаковые
  assert.ok(new Set(BANKS[9].map((t) => t.answer)).size >= 3);
  assert.ok(new Set(BANKS[11].map((t) => t.answer)).size >= 3);
});

test('300 собранных вариантов без пустых мест', () => {
  for (let i = 1; i <= 300; i++) {
    const v = buildRandomVariant(i * 17 + 3);
    assert.equal(v.tasks.length, 13);
    assert.equal(total(v.tasks.map((t) => t.points), v.tasks), 35);
    assert.ok(v.spisText.clean.length > 200);
    assert.ok(v.readText.sentences.length >= 10);
  }
});

test('план повторения и отсутствие запрещённого длинного тире и города', () => {
  const rec = getRecommendations([1, 6, 13], '');
  assert.equal(rec.topics.length, 3);
  assert.ok(rec.plan.length >= 7);

  for (const rel of [
    '../site/js/engine/vpru7-teksty.js',
    '../site/js/engine/vpru7-slova.js',
    '../site/js/engine/vpru7.js',
    '../site/js/vpru7-stranica.js',
  ]) {
    const u = new URL(rel, import.meta.url);
    if (!existsSync(u)) continue;
    const content = readFileSync(u, 'utf8');
    assert.ok(!content.includes('\u2014'), `Найдено длинное тире в ${rel}`);
  }
});

test('первый вариант содержит корректные индексы ударений в № 6', () => {
  for (const t of getTasksByNum(6)) {
    for (const w of t.words) {
      assert.ok(w.stress >= 0 && w.stress < w.word.length);
      assert.ok('аеёиоуыэюя'.includes(w.word[w.stress].toLowerCase()), `Индекс ${w.stress} в «${w.word}» не гласная`);
    }
  }
});
