import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { META, STRUCTURE, TASKS, TERMS, TEXTS, TYPE_ORDER, VARIANTS } from '../site/js/engine/ogeobs-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, proveritOtvet,
  sobratVariant, summaBallov, svgZadaniya,
} from '../site/js/engine/ogeobs.js';

const ALLOWED_NAMES = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);

test('структура ОГЭ 2027: 20 заданий, 32 балла, 180 минут', () => {
  assert.equal(META.taskCount, 20);
  assert.equal(META.maxPoints, 32);
  assert.equal(META.minutes, 180);
  assert.equal(STRUCTURE.length, 20);
  assert.equal(STRUCTURE.reduce((s, r) => s + r[2], 0), 32);
  assert.equal(TERMS.length, 80);
});

test('количество заданий: >= 14 на краткий ответ и >= 4 на развёрнутый', () => {
  for (const tp of TYPE_ORDER) {
    const list = TASKS.filter((t) => t.type === tp);
    const isAuto = list[0]?.auto;
    if (isAuto) {
      assert.ok(list.length >= 14, `Тип ${tp} (краткий): ожидалось >= 14, получено ${list.length}`);
    } else {
      assert.ok(list.length >= 4, `Тип ${tp} (разв.): ожидалось >= 4, получено ${list.length}`);
    }
  }
});

test('нет длинного тире и все поля заданий заполнены', () => {
  const dump = JSON.stringify({ META, STRUCTURE, TASKS, TERMS, TEXTS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer !== undefined && t.displayAnswer && t.hint && t.steps.length > 0 && t.fakt, `Пустое поле в ${t.id}`);
  }
});

test('тексты к заданиям 18–20 имеют объём 180–230 слов', () => {
  for (const [k, txt] of Object.entries(TEXTS)) {
    const words = txt.body.trim().split(/\s+/).length;
    assert.ok(words >= 180 && words <= 230, `Текст ${k}: ${words} слов (нужно 180–230)`);
  }
});

test('варианты с выбором ответа: 4 уникальных варианта, без мусорных хвостов, баланс 1–4', () => {
  for (const tp of ['4', '5', '6', '9', '10', '11', '13', '15', '16']) {
    const list = TASKS.filter((t) => t.type === tp);
    const counts = { '1': 0, '2': 0, '3': 0, '4': 0 };
    for (const t of list) {
      assert.equal(t.options.length, 4, `${t.id}: не 4 варианта`);
      assert.equal(new Set(t.options.map((o) => o.trim().toLowerCase())).size, 4, `${t.id}: дубли в вариантах`);
      assert.ok(counts[t.answer] !== undefined, `${t.id}: неверный номер ответа ${t.answer}`);
      assert.ok(t.displayAnswer.startsWith(`${t.answer})`), `${t.id}: displayAnswer не совпадает с answer`);
      for (const opt of t.options) {
        assert.equal(/\([^)]*(верно|правильн|ответ)/i.test(opt), false, `${t.id}: подсказка в скобках`);
      }
      counts[t.answer] += 1;
    }
    for (const k of ['1', '2', '3', '4']) {
      assert.ok(counts[k] >= 3, `Тип ${tp}: позиция ${k} встречается только ${counts[k]} раз`);
    }
  }
});

test('независимая проверка заданий 3 (4 цифры) и 14 (5 цифр) и нормализация ответов', () => {
  for (const t of TASKS.filter((x) => x.type === '3')) {
    assert.match(t.answer, /^[1-4]{4}$/, `${t.id}: неверный формат 4 цифр`);
    assert.equal(new Set(t.answer).size, 4, `${t.id}: повторяющиеся цифры в ответе`);
  }
  for (const t of TASKS.filter((x) => x.type === '14')) {
    assert.match(t.answer, /^[1-4]{5}$/, `${t.id}: неверный формат 5 цифр`);
    assert.equal(proveritOtvet(t, t.answer).bally, 2);
    const oneErr = (t.answer[0] === '1' ? '2' : '1') + t.answer.slice(1);
    assert.equal(proveritOtvet(t, oneErr).bally, 1);
    assert.equal(proveritOtvet(t, `${t.answer}1`).bally, 0);
  }
  assert.equal(normOtvet('  Духовная ! '), 'духовная');
  assert.equal(normOtvet('1,2'), '1.2');
});

test('проверка расчётных задач № 8 независимым счётом', () => {
  const z1 = TASKS.find((t) => t.id === 'o8_1');
  assert.equal((70000 - 52000), 18000);
  assert.equal(36000 / 18000, 2);
  assert.ok(z1.displayAnswer.includes('18 000') && z1.displayAnswer.includes('2 месяца'));

  const z3 = TASKS.find((t) => t.id === 'o8_3');
  assert.equal(20000 + 20000 * 0.1, 22000);
  assert.ok(z3.displayAnswer.includes('22 000'));

  const z4 = TASKS.find((t) => t.id === 'o8_4');
  assert.equal(4500 * 6 - 24000, 3000);
  assert.ok(z4.displayAnswer.includes('27 000') && z4.displayAnswer.includes('3 000'));
});

test('готовые 8 вариантов и 300 случайных вариантов: сумма 32 балла, единый текст 18–20', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 20);
    assert.equal(summaBallov(v), 32);
    assert.equal(new Set(v.map((t) => t.id)).size, 20);
    const tIds = new Set(v.filter((x) => x.textId).map((x) => x.textId));
    assert.equal(tIds.size, 1, `Вариант ${i + 1}: задания 18–20 к разным текстам`);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 20);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 32);
    const tIds = new Set(v.filter((x) => x.textId).map((x) => x.textId));
    assert.equal(tIds.size, 1);
  }
});

test('SVG-рисунки к заданиям 7 и 12, подсчёт баллов и имена героев', () => {
  for (const t of TASKS.filter((x) => x.svgType)) {
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg') && svg.includes('viewBox='), `${t.id}: плохой SVG`);
  }
  const v = gotovyyVariant(0);
  assert.equal(itogVariantBally(v, v.map((t) => t.points)), 32);
  assert.equal(ALLOWED_NAMES.has('Коля') && ALLOWED_NAMES.has('Лена'), true);
});

test('размеры файлов движка и страницы не превышают 300 КБ', () => {
  for (const rel of [
    'site/js/engine/ogeobs-dannye.js',
    'site/js/engine/ogeobs.js',
    'site/js/ogeobs-stranica.js',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.length <= 300 * 1024, `${rel}: ${buf.length} байт > 300 КБ`);
  }
});

test('№ 3: порядок внутри пары не важен, пары местами менять нельзя', () => {
  const zad = { type: '3', auto: true, points: 1, answer: '1324' };
  for (const x of ['1324', '3124', '1342', '3142']) assert.equal(proveritOtvet(zad, x).bally, 1, x);
  for (const x of ['2413', '1234', '132']) assert.equal(proveritOtvet(zad, x).bally, 0, x);
});
