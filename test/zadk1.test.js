import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ch,
  fmt,
  generirovat,
  poluchitSyuzhety,
  proveritOtvet,
  skl,
  sobratNabor,
  TEMY,
} from '../site/js/engine/zadk1.js';
import { NABORY } from '../scripts/lib/zadk1-nabor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const ALLOWED_SVG_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
const BAD_STRINGS = ['—', 'NaN', 'undefined', 'null', '[object'];
const BANNED_NAMES = ['Вера', 'Веры', 'Вере', 'Гриша', 'Гриши', 'Грише', 'Аня', 'Ани', 'Саша', 'Саши', 'Дима', 'Димы', 'Ваня', 'Вани', 'Маша', 'Маши', 'Даша', 'Даши'];

function evalStepExpr(expr) {
  const m = String(expr).match(/^(\d+(?:\s*[+−-]\s*\d+)+)\s*=\s*(\d+)/);
  if (!m) return null;
  const tokens = m[1].replace(/−/g, '-').match(/\d+|[+-]/g);
  if (!tokens) return null;
  let acc = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const rhs = Number(tokens[i + 1]);
    acc = op === '+' ? acc + rhs : acc - rhs;
  }
  return { calc: acc, stated: Number(m[2]) };
}

test('skl, fmt и ch работают правильно', () => {
  const f = ['яблоко', 'яблока', 'яблок'];
  assert.equal(skl(1, f), 'яблоко');
  assert.equal(skl(2, f), 'яблока');
  assert.equal(skl(4, f), 'яблока');
  assert.equal(skl(5, f), 'яблок');
  assert.equal(skl(11, f), 'яблок');
  assert.equal(skl(14, f), 'яблок');
  assert.equal(skl(20, f), 'яблок');
  assert.equal(skl(21, f), 'яблоко');
  assert.equal(fmt(12500), '12\u00a0500');
  assert.equal(ch(3, f), '3\u00a0яблока');
});

test('в каждой из 10 тем не меньше 14 уникальных сюжетов', () => {
  assert.equal(TEMY.length, 10);
  for (const [tema] of TEMY) {
    const list = poluchitSyuzhety(tema);
    const ids = new Set(list.map((s) => s.id));
    assert.ok(ids.size >= 14, `Тема ${tema}: ${ids.size} уникальных id (нужно >= 14)`);
  }
});

test('массовая генерация: 500 задач на каждую тему (5 000 задач), пересчёт, SVG и варианты', () => {
  const urovni = [5, 10, 20];
  let checkedExprs = 0;

  for (const [tema] of TEMY) {
    const seenIds = new Set();
    let firstPosCount = 0;

    for (let i = 0; i < 500; i++) {
      const u = urovni[i % urovni.length];
      const z = generirovat(tema, u, 100 + i * 31 + tema.length * 7);
      seenIds.add(z.syuzhetId);

      assert.ok(z.uslovie.length > 8, `Пустое условие: ${tema}`);
      assert.ok(z.podskazka.length > 8, `Пустая подсказка: ${tema}`);
      assert.ok(Array.isArray(z.shagi) && z.shagi.length >= 1, `Нет шагов решения: ${tema}`);
      assert.ok(Number.isInteger(z.otvet) && z.otvet >= 0, `Плохой ответ ${z.otvet} в ${z.syuzhetId}`);

      const blob = `${z.uslovie} ${z.podskazka} ${z.shagi.join(' ')} ${z.otvetPolnyy}`;
      for (const bad of BAD_STRINGS) {
        assert.ok(!blob.includes(bad), `Запрещённая строка «${bad}» в ${z.syuzhetId}: ${blob}`);
      }
      for (const bn of BANNED_NAMES) {
        assert.ok(!new RegExp(`(^|[^а-яёА-ЯЁ])${bn}([^а-яёА-ЯЁ]|$)`).test(blob), `Постороннее имя «${bn}» в ${z.syuzhetId}`);
      }

      // Проверка SVG-тегов и отсутствия aria-label
      for (const svgStr of [z.svg, z.shemaSvg]) {
        assert.ok(svgStr.startsWith('<svg') && svgStr.endsWith('</svg>'), `Битый SVG в ${z.syuzhetId}`);
        assert.ok(!svgStr.includes('aria-label'), `Найден aria-label в SVG ${z.syuzhetId}`);
        for (const m of svgStr.matchAll(/<([a-zA-Z0-9]+)/g)) {
          assert.ok(ALLOWED_SVG_TAGS.has(m[1]), `Недопустимый SVG-тег <${m[1]}> в ${z.syuzhetId}`);
        }
      }

      // Проверка кнопок-вариантов
      assert.ok(Array.isArray(z.varianty) && z.varianty.length >= 4, `Мало вариантов в ${z.syuzhetId}`);
      assert.equal(new Set(z.varianty).size, z.varianty.length, `Дубли в вариантах ${z.syuzhetId}`);
      assert.ok(z.varianty.includes(z.otvet), `Ответ ${z.otvet} отсутствует в вариантах ${z.varianty}`);
      assert.ok(z.varianty.every((v) => Number.isInteger(v) && v >= 0), `Отрицательный вариант в ${z.syuzhetId}`);
      if (z.varianty[0] === z.otvet) firstPosCount++;

      // Независимый пересчёт всех арифметических шагов
      if (tema !== 'logika') {
        let lastVal = null;
        for (const step of z.shagi) {
          const ev = evalStepExpr(step);
          if (ev) {
            checkedExprs++;
            assert.equal(ev.calc, ev.stated, `Ошибка счёта в ${z.syuzhetId}: ${step}`);
            lastVal = ev.calc;
          }
        }
        assert.equal(lastVal, z.otvet, `Последний шаг не совпал с ответом в ${z.syuzhetId}: ${z.shagi.join('; ')}`);
      }
    }

    assert.ok(seenIds.size >= 14, `Тема ${tema}: использовано только ${seenIds.size} сюжетов`);
    assert.ok(firstPosCount < 250, `Тема ${tema}: верный ответ слишком часто первый (${firstPosCount}/500)`);
  }
  assert.ok(checkedExprs >= 4000, `Проверено мало выражений: ${checkedExprs}`);
});

test('sobratNabor даёт разнообразные задачи без повторов', () => {
  const n4 = sobratNabor(['summa', 'ostatok', 'bolshe', 'sravnenie'], 4, 211, 10);
  assert.equal(n4.length, 4);
  assert.equal(new Set(n4.map((z) => z.syuzhetId)).size, 4);
  assert.equal(new Set(n4.map((z) => z.uslovie)).size, 4);

  const n6 = sobratNabor([], 6, 409, 20);
  assert.equal(n6.length, 6);
  assert.equal(new Set(n6.map((z) => z.syuzhetId)).size, 6);
});

test('proveritOtvet корректно обрабатывает ввод', () => {
  const z = generirovat('summa', 10, 109);
  assert.equal(proveritOtvet(z, String(z.otvet)).ok, true);
  assert.equal(proveritOtvet(z, String(z.otvet + 1)).ok, false);
  assert.equal(proveritOtvet(z, '').ok, false);
  assert.equal(proveritOtvet(z, 'abc').ok, false);
  assert.equal(proveritOtvet(z, '-3').ok, false);
});

test('набор из 16 печатных листов zadk1 валиден и не содержит мусора', () => {
  const q = NABORY.zadk1;
  assert.ok(q, 'Нет NABORY.zadk1');
  assert.equal(q.id, 'zadachi-1-klass');
  assert.equal(q.LISTY.length, 16);

  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(q.LISTY.map((x) => x[k])).size, 16, `Повтор поля ${k}`);
  }
  for (const item of q.LISTY) {
    assert.ok(item.id.startsWith('zadachi-1-klass-'), `Неверный префикс id: ${item.id}`);
    const svgs = item.listy();
    assert.ok(svgs.length >= 1, `Пустой лист ${item.id}`);
    for (const svg of svgs) {
      assert.ok(svg.includes('<svg'), `Нет тега <svg> в ${item.id}`);
      for (const bad of ['—', 'NaN', 'undefined', 'null', '[object']) {
        assert.ok(!svg.includes(bad), `Найдено «${bad}» в листе ${item.id}`);
      }
    }
  }
});

test('все файлы сайта zadk1 меньше 300 КБ', () => {
  const files = [
    'site/js/engine/zadk1.js',
    'site/js/engine/zadk1-slova.js',
    'site/js/engine/zadk1-syuzhety-a.js',
    'site/js/engine/zadk1-syuzhety-b.js',
    'site/js/engine/zadk1-teksty.js',
    'site/js/engine/zadk1-list.js',
    'site/js/zadk1-stranica.js',
    'scripts/lib/zadk1-nabor.mjs',
  ];
  for (const rel of files) {
    const stat = fs.statSync(path.join(rootDir, rel));
    assert.ok(stat.size < 300 * 1024, `Файл ${rel} больше 300 КБ (${stat.size} байт)`);
  }
});
