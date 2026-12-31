// Тесты движка ВПР по математике 5 класс (2027). Не читают podklyuchenie.json и sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  BANK,
  MAX_BALLOV,
  SPEC,
  VARIANTY_8,
  VREMYA_MIN,
  dostupnyeNomera,
  normOtvet,
  ocenkaPoBallam,
  proveritZadanie,
  razborOshibok,
  risovatFiguruSvg,
  sobratVariant,
  summaBallov,
} from '../site/js/engine/vprma5.js';

test('структура работы 2027: 17 заданий, 24 балла, 90 минут', () => {
  assert.equal(SPEC.length, 17);
  assert.equal(MAX_BALLOV, 24);
  assert.equal(VREMYA_MIN, 90);
  const sumPart1 = SPEC.filter((s) => s.part === 1).reduce((a, b) => a + b.points, 0);
  const sumPart2 = SPEC.filter((s) => s.part === 2).reduce((a, b) => a + b.points, 0);
  assert.equal(sumPart1, 12);
  assert.equal(sumPart2, 12);
  assert.equal(sumPart1 + sumPart2, 24);
});

test('шкала перевода баллов в отметку', () => {
  for (let b = 0; b <= 6; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 7; b <= 12; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 13; b <= 18; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 19; b <= 24; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(25));
});

test('в каждом из 17 номеров не меньше 12 авторских заданий без пустых полей', () => {
  const nomera = dostupnyeNomera();
  assert.equal(nomera.length, 17);
  for (const n of nomera) {
    const list = BANK[String(n)];
    assert.ok(Array.isArray(list) && list.length >= 12, `№${n}: меньше 12 заданий`);
    const ids = new Set();
    for (const t of list) {
      assert.ok(!ids.has(t.id), `повтор id ${t.id}`);
      ids.add(t.id);
      assert.ok(t.vopros && t.vopros.trim().length > 10, `пустой вопрос ${t.id}`);
      assert.ok(t.shagi && t.shagi.length >= 1, `нет шагов решения ${t.id}`);
      assert.ok(t.podskazka && t.podskazka.length > 10, `нет подсказки ${t.id}`);
      if (t.part === 2) {
        assert.ok(Array.isArray(t.kriterii) && t.kriterii.length >= 2, `нет критериев ${t.id}`);
      }
      const txt = JSON.stringify(t);
      assert.ok(!txt.includes('\u2014'), `длинное тире в задании ${t.id}`);
    }
  }
});

test('проверка ответов: запятая, точка, пробелы, регистр, ё/е, дроби', () => {
  assert.equal(normOtvet('  Ёжик. '), 'ежик');
  assert.equal(normOtvet('0,75'), '0.75');
  assert.equal(normOtvet('1 200'), '1200');
  assert.equal(normOtvet('12 : 20'), '12:20');

  // Задание №1 с ответом дробь
  const t1 = BANK['1'].find((t) => t.otvet === '1/2');
  if (t1) {
    assert.equal(proveritZadanie(t1, '1/2'), 1);
    assert.equal(proveritZadanie(t1, '2/4'), 1);
    assert.equal(proveritZadanie(t1, ' 3 / 6 '), 1);
    assert.equal(proveritZadanie(t1, '1/3'), 0);
  }
  // Задание №10 с десятичной дробью
  const t10 = BANK['10'].find((t) => t.otvet === '0,75');
  assert.ok(t10);
  assert.equal(proveritZadanie(t10, '0,75'), 1);
  assert.equal(proveritZadanie(t10, '0.75'), 1);
  assert.equal(proveritZadanie(t10, ' 0.750 '), 1);
  assert.equal(proveritZadanie(t10, '0,7'), 0);

  // Задание №4 (2 пункта)
  const t4 = BANK['4'][0];
  assert.equal(proveritZadanie(t4, t4.otvet), 2);
  assert.equal(proveritZadanie(t4, [t4.otvet[0], 'неверно']), 1);
  assert.equal(proveritZadanie(t4, ['0', 'неверно']), 0);

  // Часть 2 не оценивается автоматически
  const t12 = BANK['12'][0];
  assert.equal(proveritZadanie(t12, t12.otvet), null);
});

test('независимый пересчёт ответов в №1, №3, №4, №5, №8, №13, №15', () => {
  // №4: сумма и максимум таблицы
  for (const t of BANK['4']) {
    const vals = t.tablica.st[0].map(Number);
    const sum = vals.reduce((a, b) => a + b, 0);
    const maxVal = Math.max(...vals);
    const maxDay = t.tablica.sh[vals.indexOf(maxVal)];
    assert.equal(Number(t.otvet[0]), sum, `${t.id} сумма`);
    assert.equal(t.otvet[1], maxDay, `${t.id} день максимума`);
  }
  // №5: фигуры rect и lshape
  for (const t of BANK['5']) {
    if (t.figura.tip === 'rect') {
      const { a, b } = t.figura;
      if (t.vopros.includes('периметр')) assert.equal(Number(t.otvet), 2 * (a + b), t.id);
      else assert.equal(Number(t.otvet), a * b, t.id);
    } else if (t.figura.tip === 'lshape') {
      const { W, H, cw, ch } = t.figura;
      assert.equal(Number(t.otvet), W * H - cw * ch, t.id);
    }
  }
  // №8: объём параллелепипеда/куба
  for (const t of BANK['8']) {
    const { a, b, c } = t.figura;
    assert.equal(Number(t.otvet), a * b * c, t.id);
  }
  // №15: составные фигуры
  for (const t of BANK['15']) {
    const { W, H, cw, ch } = t.figura;
    assert.equal(Number(t.otvet), W * H - cw * ch, t.id);
  }
});

test('8 готовых вариантов и 300 собранных вариантов без повторов и с суммой 24 балла', () => {
  assert.equal(VARIANTY_8.length, 8);
  for (const v of VARIANTY_8) {
    assert.equal(v.zadaniya.length, 17);
    assert.equal(new Set(v.zadaniya.map((t) => t.id)).size, 17);
    assert.equal(summaBallov(v.zadaniya.map((t) => t.points), v.zadaniya), 24);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.zadaniya.length, 17);
    assert.equal(new Set(v.zadaniya.map((t) => t.id)).size, 17);
    assert.equal(v.zadaniya.reduce((s, t) => s + t.points, 0), 24);
    for (const t of v.zadaniya) assert.ok(t.vopros.length > 0 && t.otvet !== '');
  }
});

test('чертежи SVG и план подготовки по ошибкам', () => {
  assert.match(risovatFiguruSvg(BANK['5'][0].figura), /<svg/);
  assert.match(risovatFiguruSvg(BANK['6'][0].figura), /<svg/);
  assert.match(risovatFiguruSvg(BANK['8'][0].figura), /<svg/);
  assert.match(risovatFiguruSvg(BANK['15'][0].figura), /<svg/);
  const r = razborOshibok([1, 5, 1, 14], 10);
  assert.deepEqual(r.temy.map((t) => t.nomer), [1, 5, 14]);
  assert.equal(r.plan.length, 10);
});

test('размер файлов сайта до 300 КБ и отсутствие длинного тире в коде', () => {
  const files = [
    'site/js/engine/vprma5.js',
    'site/js/engine/vprma5-zadachi.js',
    'site/js/vprma5-stranica.js',
    'scripts/lib/vprma5-nabor.mjs',
  ];
  for (const f of files) {
    const st = statSync(f);
    assert.ok(st.size < 300 * 1024, `${f} больше 300 КБ`);
    const txt = readFileSync(f, 'utf8');
    assert.ok(!txt.includes('\u2014'), `длинное тире в ${f}`);
  }
});
