import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  MAX_SCORE, SCALE, TASKS_META, mark, total, isVowel, countWords,
  getVariants, randomVariant, getBankByNumber, checkTask, buildStudyPlan,
} from '../site/js/engine/vpru5.js';
import { CHAST1, UDARENIYA } from '../site/js/engine/vpru5-slova.js';
import { CHAST2 } from '../site/js/engine/vpru5-teksty.js';

test('сумма баллов = 35 и шкала отметок 2027 года', () => {
  const sum = TASKS_META.reduce((s, m) => s + m.max, 0);
  assert.equal(sum, 35);
  assert.equal(MAX_SCORE, 35);
  assert.deepEqual(SCALE, [17, 23, 29, 35]);
  assert.equal(mark(0), 2);
  assert.equal(mark(17), 2);
  assert.equal(mark(18), 3);
  assert.equal(mark(23), 3);
  assert.equal(mark(24), 4);
  assert.equal(mark(29), 4);
  assert.equal(mark(30), 5);
  assert.equal(mark(35), 5);
});

test('объёмы всех текстов: списывание 90–100 слов, чтение не менее 150 слов', () => {
  assert.equal(CHAST1.length, 12);
  assert.equal(CHAST2.length, 12);
  assert.equal(UDARENIYA.length, 12);
  for (const c of CHAST1) {
    const wc = countWords(c.full);
    assert.ok(wc >= 90 && wc <= 100, `${c.title}: ${wc} слов`);
  }
  for (const c of CHAST2) {
    const wc = countWords(c.text);
    assert.ok(wc >= 150, `${c.title}: ${wc} слов`);
  }
});

test('проверка всех 12 наборов ударений (№ 4) и частичных баллов', () => {
  const bank4 = getBankByNumber(4);
  assert.equal(bank4.length, 12);
  for (const t of bank4) {
    assert.equal(t.words.length, 4);
    for (const w of t.words) {
      assert.ok(isVowel(w.w[w.pos]), `не гласная: ${w.w}[${w.pos}]`);
    }
    const right = t.words.map((w) => w.pos);
    assert.equal(checkTask(t, right).score, 2);
    const oneErr = right.slice();
    oneErr[0] = -1;
    assert.equal(checkTask(t, oneErr).score, 1);
    const twoErr = right.slice();
    twoErr[0] = -1;
    twoErr[1] = -1;
    assert.equal(checkTask(t, twoErr).score, 0);
  }
});

test('проверка автоответов и частичных баллов (№ 6, 8, 10) с е/ё и пробелами', () => {
  const b6 = getBankByNumber(6);
  const b8 = getBankByNumber(8);
  const b10 = getBankByNumber(10);
  for (const t of b6) {
    assert.equal(checkTask(t, `  ${t.answer}! `).score, 1);
    assert.equal(checkTask(t, '99').score, 0);
  }
  for (const t of b8) {
    assert.equal(checkTask(t, { a: t.answerA.replace(/ё/g, 'е').toUpperCase(), b: t.answerB.replace(/ё/g, 'е') }).score, 2);
    assert.equal(checkTask(t, { a: t.answerA, b: 'неверно' }).score, 1);
    assert.equal(checkTask(t, { a: 'неверно', b: t.answerB }).score, 1);
    assert.equal(checkTask(t, { a: '', b: '' }).score, 0);
  }
  for (const t of b10) {
    assert.equal(checkTask(t, ` ${t.answer.toUpperCase()}. `).score, 1);
    assert.equal(checkTask(t, 'неизвестно').score, 0);
  }
});

test('самооценка развёрнутых заданий и ограничение по максимуму', () => {
  const v = getVariants(1)[0];
  const t1 = v.tasks[0];
  assert.equal(checkTask(t1, { k1: 4, k2: 3, k3: 2 }).score, 9);
  assert.equal(checkTask(t1, { k1: 2, k2: 1, k3: 2 }).score, 5);
  assert.equal(checkTask(t1, { k1: 99, k2: 99, k3: 99 }).score, 9);
  const scores = v.tasks.map((t) => t.max);
  assert.equal(total(scores, v.tasks), 35);
});

test('разнообразие ответов и отсутствие повторов в 8 вариантах', () => {
  const vars = getVariants(8);
  assert.equal(new Set(vars.map((v) => v.part1Title)).size, 8);
  assert.equal(new Set(vars.map((v) => v.part2Title)).size, 8);
  const t6Answers = new Set(getBankByNumber(6).map((t) => t.answer));
  const t10Answers = new Set(getBankByNumber(10).map((t) => t.answer));
  assert.ok(t6Answers.size >= 3, 'ответы № 6 должны быть разнообразны');
  assert.ok(t10Answers.size >= 3, 'ответы № 10 должны быть разнообразны');
});

test('300 собранных вариантов без пустых мест', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (let i = 0; i < 300; i++) {
    const v = randomVariant(rng);
    assert.equal(v.tasks.length, 10);
    assert.equal(v.tasks.reduce((s, t) => s + t.max, 0), 35);
    for (const t of v.tasks) {
      assert.ok(t.prompt && t.prompt.length > 5);
      assert.ok(t.hint && t.hint.length > 5);
      assert.ok(t.steps && t.steps.length > 5);
      assert.ok(t.sample && t.sample.length > 3);
    }
  }
});

test('план подготовки по дате', () => {
  const p = buildStudyPlan([1, 4, 8], '2027-04-28', new Date('2027-04-18T12:00:00'));
  assert.equal(p.daysLeft, 10);
  assert.equal(p.days.length, 10);
  const past = buildStudyPlan([2], '2020-01-01', new Date('2027-04-18T12:00:00'));
  assert.equal(past.daysLeft, 0);
});

test('без длинного тире и размер файлов < 300 КБ', () => {
  const files = [
    'site/js/engine/vpru5.js',
    'site/js/engine/vpru5-slova.js',
    'site/js/engine/vpru5-teksty.js',
    'site/js/vpru5-stranica.js',
  ];
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    assert.ok(!text.includes('\u2014'), `найдено длинное тире в ${f}`);
    assert.ok(statSync(f).size < 300 * 1024, `${f} больше 300 КБ`);
  }
});
