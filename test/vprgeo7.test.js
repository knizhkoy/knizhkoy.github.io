import test from 'node:test';
import assert from 'node:assert/strict';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprgeo7-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritKlimatTablicu, proveritOtvet,
  rasschitatPlotnost, sobratVariant, summaBallov, svgZadaniya,
} from '../site/js/engine/vprgeo7.js';

const ALLOWED_NAMES = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);

test('структура и параметры ВПР 2027 (география 7 класс)', () => {
  assert.equal(META.year, 2027);
  assert.equal(META.totalTasks, 17);
  assert.equal(META.maxPoints, 18);
  assert.equal(META.minutes, 90);
  assert.deepEqual(META.scale, [4, 9, 15, 18]);
  assert.equal(TYPE_ORDER.length, 17);
  assert.equal(STRUCTURE.length, 17);
  const sumStruct = STRUCTURE.reduce((a, r) => a + Number(r[2]), 0);
  assert.equal(sumStruct, 18);
});

test('достаточное количество уникальных заданий по каждому номеру', () => {
  for (const tp of TYPE_ORDER) {
    const list = TASKS.filter((t) => t.type === tp);
    const minNeed = tp === '7' ? 10 : tp === '17' ? 8 : 12;
    assert.ok(list.length >= minNeed, `Тип ${tp}: ожидалось >= ${minNeed}, получено ${list.length}`);
    assert.equal(new Set(list.map((t) => t.id)).size, list.length, `Повтор id в типе ${tp}`);
  }
});

test('нет длинного тире, все поля заполнены, допустимые имена', () => {
  const dump = JSON.stringify({ META, STRUCTURE, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer !== undefined && t.hint && t.steps.length > 0 && t.fakt, `Пустое поле в ${t.id}`);
    // Проверяем, что если встречаются распространённые имена, они из разрешённого списка
    for (const bad of ['Саша', 'Даша', 'Вася', 'Дима', 'Маша', 'Таня', 'Сергей', 'Аня', 'Максим', 'Настя']) {
      assert.equal(t.prompt.includes(bad), false, `${t.id}: недопустимое имя ${bad}`);
    }
  }
  assert.ok(ALLOWED_NAMES.has('Коля'));
});

test('выборные вопросы: 4 уникальных варианта, сбалансированные позиции ответов', () => {
  for (const tp of ['1', '3', '4', '6', '8', '9', '10', '11', '13', '15', '16']) {
    const list = TASKS.filter((t) => t.type === tp);
    const counts = { '1': 0, '2': 0, '3': 0, '4': 0 };
    for (const t of list) {
      assert.equal(t.options.length, 4, `${t.id}: не 4 варианта`);
      assert.equal(new Set(t.options).size, 4, `${t.id}: есть дубликаты вариантов`);
      assert.ok(counts[t.answer] !== undefined, `${t.id}: неверный номер ответа ${t.answer}`);
      counts[t.answer] += 1;
    }
    for (const k of ['1', '2', '3', '4']) {
      assert.ok(counts[k] >= 2, `Тип ${tp}: позиция ${k} встречается только ${counts[k]} раз`);
    }
  }
});

test('независимый пересчёт заданий 5 (максимальная высота профиля с округлением до 100 м)', () => {
  for (const t of TASKS.filter((x) => x.type === '5')) {
    const { heights, segRange } = t.data;
    const seg = heights.slice(segRange[0], segRange[1] + 1);
    const want = Math.round(Math.max(...seg) / 100) * 100;
    assert.equal(Number(t.answer), want, `${t.id}: ожидалось ${want}, получено ${t.answer}`);
  }
});

test('независимый пересчёт и частичные баллы (2/1/0) для задания 7', () => {
  const months = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  for (const t of TASKS.filter((x) => x.type === '7')) {
    const { temps, prec, expected, askMax } = t.data;
    assert.equal(expected.tJan, temps[0], `${t.id}: tJan`);
    assert.equal(expected.tJul, temps[6], `${t.id}: tJul`);
    assert.equal(expected.amp, Math.max(...temps) - Math.min(...temps), `${t.id}: amp`);
    assert.equal(expected.prec, prec.reduce((a, b) => a + b, 0), `${t.id}: prec`);
    const targetP = askMax ? Math.max(...prec) : Math.min(...prec);
    assert.equal(expected.month, months[prec.indexOf(targetP)], `${t.id}: month`);

    // Проверка начисления 2 / 1 / 0 баллов
    assert.equal(proveritKlimatTablicu(t, expected).bally, 2);
    assert.equal(proveritKlimatTablicu(t, { ...expected, prec: expected.prec + 100 }).bally, 1);
    assert.equal(proveritKlimatTablicu(t, { ...expected, prec: expected.prec + 100, amp: expected.amp + 5 }).bally, 0);
  }
});

test('независимый пересчёт заданий 12 (порядок населения), 13 (возраст) и 14 (плотность)', () => {
  for (const t of TASKS.filter((x) => x.type === '12')) {
    const { rows, asc } = t.data;
    const sorted = [...rows].sort((a, b) => (asc ? a.pop - b.pop : b.pop - a.pop));
    assert.equal(t.answer, sorted.map((r) => r.num).join(''), t.id);
  }
  for (const t of TASKS.filter((x) => x.type === '13')) {
    const { rows, young, adult, old } = t.data;
    const found = rows.find((r) => r.young === young && r.adult === adult && r.old === old);
    assert.ok(found, t.id);
    assert.equal(t.answer, String(found.num), t.id);
  }
  for (const t of TASKS.filter((x) => x.type === '14')) {
    const { popMln, areaThs } = t.data;
    const want = Math.round((popMln * 1000) / areaThs);
    assert.equal(Number(t.answer), want, t.id);
    assert.equal(rasschitatPlotnost(popMln, areaThs).rounded, want);
  }
});

test('SVG-рисунки строятся без ошибок и NaN/undefined', () => {
  for (const t of TASKS.filter((x) => x.svgType && x.svgType !== 'table_pop')) {
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg'), `${t.id}: не SVG`);
    assert.equal(/NaN|undefined|null/.test(svg), false, `${t.id}: мусор в SVG`);
  }
});

test('готовые варианты (8) и 300 случайных вариантов: сумма 18 баллов, без пустот', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 17);
    assert.equal(summaBallov(v), 18);
    assert.equal(new Set(v.map((t) => t.id)).size, 17);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 17);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 18);
  }
});

test('шкала отметок 2027, нормализация и план подготовки', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(4), 2);
  assert.equal(ocenkaPoBallam(5), 3);
  assert.equal(ocenkaPoBallam(9), 3);
  assert.equal(ocenkaPoBallam(10), 4);
  assert.equal(ocenkaPoBallam(15), 4);
  assert.equal(ocenkaPoBallam(16), 5);
  assert.equal(ocenkaPoBallam(18), 5);
  assert.equal(normOtvet('  Ёлка , 12! '), 'елка.12');
  assert.equal(proveritOtvet(TASKS[0], ` ${TASKS[0].answer} `).verno, true);
  const v = gotovyyVariant(0);
  const fullScores = v.map((t) => t.points);
  assert.equal(itogVariantBally(v, fullScores), 18);
  const plan = podgotovkaPoTemam(['7', '14'], '2027-04-20', new Date('2027-04-01'));
  assert.equal(plan.topics[0].type, '7');
  assert.equal(plan.potentialPts, 3);
});
