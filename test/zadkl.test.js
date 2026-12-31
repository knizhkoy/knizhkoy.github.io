import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ch,
  fmt,
  generirovat,
  KLASSY,
  poluchitSyuzhety,
  proveritOtvet,
  skl,
  sobratNabor,
  TEKSTY_VSE,
  TEMY,
} from '../site/js/engine/zadkl.js';
import { NABORY } from '../scripts/lib/zadkl-nabor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const ALLOWED_SVG_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
const BAD_WORDS = ['—', 'NaN', 'undefined', 'null', '[object'];

test('skl, fmt, ch работают корректно', () => {
  const forms = ['тетрадь', 'тетради', 'тетрадей'];
  assert.equal(skl(1, forms), 'тетрадь');
  assert.equal(skl(2, forms), 'тетради');
  assert.equal(skl(4, forms), 'тетради');
  assert.equal(skl(5, forms), 'тетрадей');
  assert.equal(skl(11, forms), 'тетрадей');
  assert.equal(skl(14, forms), 'тетрадей');
  assert.equal(skl(21, forms), 'тетрадь');
  assert.equal(skl(22, forms), 'тетради');
  assert.equal(fmt(12500), '12\u00a0500');
  assert.equal(ch(23, forms), '23\u00a0тетради');
});

test('у каждой из 36 тем не меньше 12 разных сюжетов (по id)', () => {
  for (const g of KLASSY) {
    assert.equal(TEMY[g].length, 12, `В ${g} классе должно быть 12 тем`);
    for (const [tema] of TEMY[g]) {
      const syuzhety = poluchitSyuzhety(g, tema);
      const ids = new Set(syuzhety.map((s) => s.id));
      assert.ok(
        ids.size >= 12,
        `Класс ${g}, тема ${tema}: найдено ${ids.size} уникальных id (нужно >= 12)`,
      );
    }
  }
});

test('массовая генерация: 500 задач на каждую тему (18 000 задач), проверка полей, границ и SVG', () => {
  let total = 0;
  for (const g of KLASSY) {
    for (const [tema] of TEMY[g]) {
      const seenIds = new Set();
      for (let i = 0; i < 500; i++) {
        const uroven = (i % 3) + 1;
        const seed = g * 100000 + i * 37 + tema.length * 13;
        const z = generirovat(g, tema, uroven, seed);
        total++;
        seenIds.add(z.syuzhetId);

        assert.equal(z.klass, g);
        assert.equal(z.tema, tema);
        assert.ok(z.uslovie && z.uslovie.length >= 15, `Пустое условие: ${g}/${tema}`);
        assert.ok(Array.isArray(z.kratkaya) && z.kratkaya.length >= 2, `Краткая запись: ${g}/${tema}`);
        assert.ok(z.podskazka && z.podskazka.length >= 8, `Подсказка: ${g}/${tema}`);
        assert.ok(Array.isArray(z.shagi) && z.shagi.length >= 1, `Шаги: ${g}/${tema}`);
        assert.ok(z.otvetPolnyy && z.otvetPolnyy.length >= 2, `Полный ответ: ${g}/${tema}`);
        assert.ok(typeof z.otvet === 'number' && Number.isFinite(z.otvet) && z.otvet >= 0, `Неверный ответ ${z.otvet} в ${z.syuzhetId}`);

        const textBlob = [z.uslovie, z.podskazka, z.otvetPolnyy, ...z.kratkaya, ...z.shagi].join(' | ');
        for (const bad of BAD_WORDS) {
          assert.ok(!textBlob.includes(bad), `Запрещённая строка "${bad}" в ${z.syuzhetId}: ${textBlob}`);
        }
        assert.ok(!/руб\.\./.test(textBlob), `Двойная точка после руб. в ${z.syuzhetId}: ${textBlob}`);

        // Проверка тегов SVG и отсутствия aria-label
        if (z.svg) {
          assert.ok(!/aria-label/i.test(z.svg), `aria-label в SVG для ${z.syuzhetId}`);
          const tags = [...z.svg.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)\b/g)].map((m) => m[1].toLowerCase());
          for (const tag of tags) {
            assert.ok(ALLOWED_SVG_TAGS.has(tag), `Запрещённый SVG-тег <${tag}> в ${z.syuzhetId}`);
          }
        }

        // Независимая проверка арифметического знака "=" в шагах решения (простые выражения)
        for (const sh of z.shagi) {
          const m = sh.match(/^\s*(?:\d+\)\s*)?(\d+(?:\s\d{3})*)\s*([+−:·])\s*(\d+(?:\s\d{3})*)\s*=\s*(\d+(?:\s\d{3})*)/);
          if (m) {
            const a = Number(m[1].replace(/\s/g, ''));
            const op = m[2];
            const b = Number(m[3].replace(/\s/g, ''));
            const c = Number(m[4].replace(/\s/g, ''));
            let exp = null;
            if (op === '+') exp = a + b;
            else if (op === '−') exp = a - b;
            else if (op === '·') exp = a * b;
            else if (op === ':' && b !== 0) exp = a / b;
            if (exp !== null && Number.isInteger(exp)) {
              assert.equal(c, exp, `Арифметическая ошибка в шаге "${sh}" (${z.syuzhetId}): ожидалось ${exp}, получено ${c}`);
            }
          }
        }

        // Проверка ответа через proveritOtvet
        if (i < 5) {
          const okRes = proveritOtvet(z, String(z.otvet), z.ed || '');
          assert.equal(okRes.ok, true, `proveritOtvet отклонил верный ответ ${z.otvet} в ${z.syuzhetId}`);
          const badRes = proveritOtvet(z, String(z.otvet + 7), z.ed || '');
          assert.equal(badRes.ok, false, `proveritOtvet принял неверный ответ в ${z.syuzhetId}`);
        }
      }
      assert.ok(seenIds.size >= 12, `Класс ${g}, тема ${tema}: за 500 генераций встретилось только ${seenIds.size} сюжетов`);
    }
  }
  assert.equal(total, 18000);
});

test('sobratNabor не повторяет сюжеты внутри одного листа', () => {
  for (const g of KLASSY) {
    const allTopics = TEMY[g].map(([id]) => id);
    for (const kol of [4, 6, 8]) {
      const nabor = sobratNabor(g, allTopics.slice(0, 4), kol, 107 + g * 10 + kol);
      assert.equal(nabor.length, kol);
      const ids = new Set(nabor.map((z) => z.syuzhetId));
      assert.equal(ids.size, kol, `Повтор сюжета в наборе ${g} класса (${kol} задач)`);
    }
  }
});

test('тексты трёх страниц уникальны, без длинного тире', () => {
  const titles = new Set();
  const descs = new Set();
  for (const g of KLASSY) {
    const T = TEKSTY_VSE[g];
    assert.ok(T.title.length <= 65, `Title ${g} класса длиннее 65: ${T.title.length}`);
    assert.ok(!titles.has(T.title), `Дубликат title в ${g} классе`);
    assert.ok(!descs.has(T.description), `Дубликат description в ${g} классе`);
    titles.add(T.title);
    descs.add(T.description);
    assert.equal(T.razbor8.length, 8, `В ${g} классе должно быть 8 задач в разборе`);
    assert.equal(T.voprosy.length, 8, `В ${g} классе должно быть 8 частых вопросов`);
    const blob = JSON.stringify(T);
    assert.ok(!blob.includes('—'), `Длинное тире в текстах ${g} класса`);
    assert.ok(!/руб\.\./.test(blob), `Двойная точка после руб. в текстах ${g} класса`);
    assert.ok(!/за пять минут|за минуту/i.test(blob), `Запрещённая фраза о времени в текстах ${g} класса`);
  }
});

test('печатных листов по 14 на каждый класс с верными папками', () => {
  const pairs = [
    ['zadkl2', 'zadachi-2-klass'],
    ['zadkl3', 'zadachi-3-klass'],
    ['zadkl4', 'zadachi-4-klass'],
  ];
  for (const [key, papka] of pairs) {
    const nab = NABORY[key];
    assert.ok(nab, `Нет набора ${key}`);
    assert.equal(nab.id, papka, `Неверная папка у ${key}: ${nab.id}`);
    assert.equal(nab.LISTY.length, 14, `В ${key} должно быть 14 листов, получено ${nab.LISTY.length}`);
    const ids = new Set(nab.LISTY.map((e) => e.id));
    assert.equal(ids.size, 14, `Дублирующиеся id листов в ${key}`);
    for (const el of nab.LISTY) {
      const pages = typeof el.listy === 'function' ? el.listy() : el.listy;
      assert.ok(Array.isArray(pages) && pages.length >= 2, `У листа ${el.id} должно быть минимум 2 страницы (задания + ответы)`);
      const s = JSON.stringify({ id: el.id, n: el.n, alt: el.alt, t: el.t, pages });
      assert.ok(!s.includes('—'), `Длинное тире на листе ${el.id}`);
      assert.ok(!`${el.n} ${el.alt} ${el.t}`.includes('книжкой.рф'), `URL сайта в метаданных листа ${el.id}`);
      assert.ok(!/NaN|undefined|\[object/.test(s), `Мусор на листе ${el.id}`);
    }
  }
});
