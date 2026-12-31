import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BANKI,
  CHTENIE_TEKSTY,
  MAX_BALL,
  SHKALA,
  SPISYV_TEKSTY,
  ZADANIYA_META,
  gotovyyVariant,
  otmetka,
  planPodgotovki,
  proveritOtvet,
  shemaSvg5,
  shemaSvg6,
  slovaCount,
  sobratVariant,
  summaBallov
} from '../site/js/engine/vpru8.js';

test('сумма баллов и структура 12 заданий строго по описанию 2027 года', () => {
  const expected = [9, 1, 2, 1, 1, 2, 5, 2, 2, 1, 6, 2];
  assert.equal(ZADANIYA_META.length, 12);
  assert.deepEqual(ZADANIYA_META.map((m) => m.ball), expected);
  assert.equal(expected.reduce((a, b) => a + b, 0), 34);
  assert.equal(MAX_BALL, 34);
  assert.deepEqual(SHKALA, [16, 21, 27, 34]);
  assert.equal(ZADANIYA_META.filter((m) => m.chast === 1).length, 7);
  assert.equal(ZADANIYA_META.filter((m) => m.chast === 2).length, 5);
});

test('шкала перевода первичных баллов в отметку', () => {
  assert.equal(otmetka(0), 2);
  assert.equal(otmetka(16), 2);
  assert.equal(otmetka(17), 3);
  assert.equal(otmetka(21), 3);
  assert.equal(otmetka(22), 4);
  assert.equal(otmetka(27), 4);
  assert.equal(otmetka(28), 5);
  assert.equal(otmetka(34), 5);
  assert.throws(() => otmetka(-1));
  assert.throws(() => otmetka(35));
});

test('объёмы текстов: списывание 120–140 слов, чтение >= 280 слов', () => {
  assert.equal(SPISYV_TEKSTY.length, 8);
  assert.equal(CHTENIE_TEKSTY.length, 8);
  for (const sp of SPISYV_TEKSTY) {
    const n = slovaCount(sp.full);
    assert.ok(n >= 120 && n <= 140, `${sp.id}: ожидалось 120–140 слов, получено ${n}`);
  }
  for (const ch of CHTENIE_TEKSTY) {
    const n = slovaCount(ch.predlozheniya.join(' '));
    assert.ok(n >= 280, `${ch.id}: ожидалось >= 280 слов, получено ${n}`);
  }
});

test('все задания в банках (№ 2–12) содержат по 12 примеров и корректно проверяются', () => {
  for (let num = 2; num <= 12; num++) {
    const list = BANKI[num];
    assert.ok(list.length >= 12, `№ ${num}: меньше 12 заданий`);
    if ([2, 3, 4, 5, 8, 9, 10].includes(num)) {
      for (const item of list) {
        const zad = { ...item, num, ball: ZADANIYA_META[num - 1].ball };
        const fullScore = proveritOtvet(zad, item.answer);
        assert.equal(fullScore, zad.ball, `№ ${num} (${item.id}) не засчитан верный ответ`);
      }
    }
  }
});

test('учёт ё/е, регистра, пробелов и знаков препинания при проверке', () => {
  const z4 = { ...BANKI[4][1], num: 4, ball: 1 }; // определённо-личное
  assert.equal(proveritOtvet(z4, '  ОПРЕДЕЛЕННО-ЛИЧНОЕ. '), 1);
  assert.equal(proveritOtvet(z4, 'безличное'), 0);

  const z2 = { ...BANKI[2][0], num: 2, ball: 1 };
  assert.equal(proveritOtvet(z2, [' Согласование ', 'стол из  дерева.']), 1);
  assert.equal(proveritOtvet(z2, ['согласование', 'неверно']), 0);
});

test('частичные баллы для № 3, № 8 и № 9', () => {
  const z3 = { ...BANKI[3][0], num: 3, ball: 2 };
  assert.equal(proveritOtvet(z3, ['Коля начал готовить', 'СГС']), 2);
  assert.equal(proveritOtvet(z3, ['Коля начал готовить', 'ПГС']), 1);
  assert.equal(proveritOtvet(z3, ['неверно', 'сгс']), 1);
  assert.equal(proveritOtvet(z3, ['неверно', 'пгс']), 0);

  const z8 = { ...BANKI[8][0], num: 8, ball: 2 }; // answer: '24'
  assert.equal(proveritOtvet(z8, '42'), 2);
  assert.equal(proveritOtvet(z8, '2, 4'), 2);
  assert.equal(proveritOtvet(z8, '2'), 1);
  assert.equal(proveritOtvet(z8, '245'), 1);
  assert.equal(proveritOtvet(z8, '15'), 0);

  const z9 = { ...BANKI[9][0], num: 9, ball: 2 }; // answer: '13'
  assert.equal(proveritOtvet(z9, '31'), 2);
  assert.equal(proveritOtvet(z9, '1'), 1);
  assert.equal(proveritOtvet(z9, '123'), 1);
  assert.equal(proveritOtvet(z9, '45'), 0);
});

test('разнообразие ответов в банках', () => {
  const a4 = new Set(BANKI[4].map((x) => x.answer));
  assert.equal(a4.size, 5, 'в № 4 должны быть все 5 видов односоставных предложений');
  const a5 = new Set(BANKI[5].map((x) => x.answer));
  assert.ok(a5.size >= 3, 'в № 5 нужны разные номера верных предложений');
  const a8 = new Set(BANKI[8].map((x) => x.answer));
  assert.ok(a8.size >= 3, 'в № 8 нужны разные пары цифр');
  const a12 = new Set(BANKI[12].map((x) => x.answerNum));
  assert.equal(a12.size, 4, 'в № 12 должны встречаться все позиции 1–4');
});

test('8 готовых и 300 собранных вариантов без пустых мест и с суммой 34', () => {
  const spIds = new Set();
  const chIds = new Set();
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.tasks.length, 12);
    assert.equal(summaBallov(v.tasks.map((t) => t.ball)), 34);
    spIds.add(v.spisyv.id);
    chIds.add(v.chtenie.id);
  }
  assert.equal(spIds.size, 8);
  assert.equal(chIds.size, 8);

  for (let s = 1; s <= 300; s++) {
    const v = sobratVariant(s * 17);
    assert.equal(v.tasks.length, 12);
    assert.equal(new Set(v.tasks.map((t) => t.num)).size, 12);
    assert.equal(summaBallov(v.tasks.map((t) => t.ball)), 34);
    for (const t of v.tasks) assert.ok(t.prompt && t.podskazka && t.hod);
  }
});

test('SVG-схемы № 5 и № 6 содержат только разрешённые теги', () => {
  const allowed = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
  for (const s of ['gen-colon', 'dash-gen', 'rep-and', 'rep-no', 'double-but']) {
    const svg = shemaSvg5(s);
    for (const m of svg.matchAll(/<(\w+)/g)) {
      assert.ok(allowed.has(m[1]), `недопустимый SVG-тег <${m[1]}> в № 5`);
    }
  }
  for (const k of ['opred', 'obst']) {
    const svg = shemaSvg6(k);
    for (const m of svg.matchAll(/<(\w+)/g)) {
      assert.ok(allowed.has(m[1]), `недопустимый SVG-тег <${m[1]}> в № 6`);
    }
  }
});

test('отсутствие длинного тире в файлах движка', () => {
  for (const f of ['site/js/engine/vpru8.js', 'site/js/engine/vpru8-slova.js', 'site/js/engine/vpru8-bank.js']) {
    const txt = readFileSync(f, 'utf8');
    assert.equal(txt.includes('—'), false, `найдено длинное тире в ${f}`);
  }
});

test('план подготовки по ошибкам строится на нужное число дней', () => {
  const pl = planPodgotovki([3, 8, 12], 10);
  assert.equal(pl.steps.length, 10);
  assert.deepEqual(pl.temy.map((t) => t.num), [3, 8, 12]);
});
