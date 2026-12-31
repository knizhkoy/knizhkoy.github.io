import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ch,
  fmt,
  fmtDec,
  generirovat,
  KLASSY,
  kPeriod,
  parseOtvet,
  poluchitSyuzhety,
  proveritOtvet,
  rat,
  rEq,
  skl,
  sobratNabor,
  TEKSTY,
  TEMY,
} from '../site/js/engine/zad56.js';
import { NABORY } from '../scripts/lib/zad56-nabor.mjs';
import { listyZad } from '../site/js/engine/zad56-list.js';
import { shirina } from '../site/js/engine/shirina.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const ALLOWED_SVG_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
const BAD_STRINGS = ['\u2014', 'NaN', 'undefined', 'null', '[object'];

test('skl, fmt, fmtDec, ch, kPeriod, parseOtvet работают точно', () => {
  assert.equal(skl(1, ['задача', 'задачи', 'задач']), 'задача');
  assert.equal(skl(2, ['задача', 'задачи', 'задач']), 'задачи');
  assert.equal(skl(5, ['задача', 'задачи', 'задач']), 'задач');
  assert.equal(skl(11, ['задача', 'задачи', 'задач']), 'задач');
  assert.equal(skl(21, ['задача', 'задачи', 'задач']), 'задача');
  assert.equal(fmt(12500), '12\u00a0500');
  assert.equal(fmtDec(1234.5, 2), '1\u00a0234,5');
  assert.equal(ch(23, ['час', 'часа', 'часов']), '23\u00a0часа');
  assert.equal(kPeriod('100 руб.'), '100 руб.');
  assert.equal(kPeriod('15 км'), '15 км.');

  assert.ok(rEq(parseOtvet('3/4'), rat(3, 4)));
  assert.ok(rEq(parseOtvet('0,75'), rat(3, 4)));
  assert.ok(rEq(parseOtvet('0.75'), rat(3, 4)));
  assert.ok(rEq(parseOtvet('1 1/2'), rat(3, 2)));
  assert.ok(rEq(parseOtvet('−5'), rat(-5, 1)));
  assert.ok(rEq(parseOtvet('-5'), rat(-5, 1)));
  assert.equal(parseOtvet('3/0'), null);
  assert.equal(parseOtvet('абв'), null);
});

test('у каждой из 24 тем не меньше 12 уникальных сюжетов (по id)', () => {
  const globalIds = new Set();
  for (const g of KLASSY) {
    assert.equal(TEMY[g].length, 12, `В ${g} классе должно быть 12 тем`);
    for (const [tema] of TEMY[g]) {
      const syuzhety = poluchitSyuzhety(g, tema);
      const ids = new Set(syuzhety.map((s) => s.id));
      assert.ok(ids.size >= 12, `Класс ${g}, тема ${tema}: найдено ${ids.size} уникальных id (нужно >= 12)`);
      for (const id of ids) {
        assert.ok(!globalIds.has(id), `Повтор глобального id сюжета: ${id}`);
        globalIds.add(id);
      }
    }
  }
});

test('массовая генерация: 500 задач на каждую тему (12 000 задач), независимая проверка ответов и SVG', () => {
  let total = 0;
  for (const g of KLASSY) {
    for (const [tema] of TEMY[g]) {
      const seenIds = new Set();
      for (let i = 0; i < 500; i++) {
        const u = (i % 3) + 1;
        const seed = g * 100000 + i * 37 + tema.length * 13;
        const z = generirovat(g, tema, u, seed);
        total++;
        seenIds.add(z.syuzhetId);

        assert.equal(z.klass, g);
        assert.equal(z.tema, tema);
        assert.ok(z.uslovie && z.uslovie.length >= 15, `Пустое условие: ${z.syuzhetId}`);
        assert.ok(Array.isArray(z.kratkaya) && z.kratkaya.length >= 2, `Краткая запись: ${z.syuzhetId}`);
        assert.ok(z.podskazka && z.podskazka.length >= 8, `Подсказка: ${z.syuzhetId}`);
        assert.ok(Array.isArray(z.shagi) && z.shagi.length >= 1, `Шаги: ${z.syuzhetId}`);
        assert.ok(z.otvetPolnyy && z.otvetPolnyy.length >= 1, `Полный ответ: ${z.syuzhetId}`);
        assert.ok(typeof z.otvet === 'number' && Number.isFinite(z.otvet), `Нечисловой ответ в ${z.syuzhetId}`);
        assert.ok(Array.isArray(z.otvetRat) && z.otvetRat[1] !== 0n, `Деление на ноль в otvetRat: ${z.syuzhetId}`);

        // Независимая сверка точной дроби и числового ответа
        const ratVal = Number(z.otvetRat[0]) / Number(z.otvetRat[1]);
        assert.ok(Math.abs(ratVal - z.otvet) < 1e-6, `Расхождение otvet (${z.otvet}) и otvetRat (${ratVal}) в ${z.syuzhetId}`);

        const blob = [z.uslovie, z.podskazka, z.otvetPolnyy, z.sposob2, ...z.kratkaya, ...z.shagi].join(' | ');
        for (const bad of BAD_STRINGS) {
          assert.ok(!blob.includes(bad), `Запрещённая строка "${bad}" в ${z.syuzhetId}: ${blob}`);
        }
        assert.ok(!/руб\.\./.test(blob), `Двойная точка после руб. в ${z.syuzhetId}`);
        assert.ok(!/[^\w]NaN/.test(blob), `NaN в ${z.syuzhetId}`);

        // Проверка SVG
        if (z.svg) {
          assert.ok(!/aria-label/i.test(z.svg), `aria-label в SVG для ${z.syuzhetId}`);
          const tags = [...z.svg.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)\b/g)].map((m) => m[1].toLowerCase());
          for (const tag of tags) {
            assert.ok(ALLOWED_SVG_TAGS.has(tag), `Запрещённый SVG-тег <${tag}> в ${z.syuzhetId}`);
          }
        }

        // Проверка принятия верного и отклонения неверного ответа
        if (i < 6) {
          assert.equal(proveritOtvet(z, String(z.otvet), z.ed).ok, true, `Не принят верный ответ ${z.otvet} в ${z.syuzhetId}`);
          assert.equal(proveritOtvet(z, String(z.otvet + 13), z.ed).ok, false, `Принят неверный ответ в ${z.syuzhetId}`);
        }
      }
      assert.ok(seenIds.size >= 12, `Класс ${g}, тема ${tema}: встретилось ${seenIds.size} сюжетов`);
    }
  }
  assert.equal(total, 12000);
});

test('sobratNabor обеспечивает разнообразие вариантов без повторов сюжетов', () => {
  for (const g of KLASSY) {
    const topics = TEMY[g].map(([id]) => id);
    for (const kol of [4, 6, 8]) {
      const list = sobratNabor(g, topics.slice(0, 4), kol, 107 + g * 10 + kol);
      assert.equal(list.length, kol);
      const ids = new Set(list.map((z) => z.syuzhetId));
      assert.equal(ids.size, kol, `Повтор сюжета в наборе ${g} класса (${kol} задач)`);
    }
  }
});

test('тексты двух страниц соответствуют ограничениям', () => {
  const raznye = new Set();
  for (const g of KLASSY) {
    const T = TEKSTY[g];
    assert.equal(T.papka, `zadachi-${g}-klass`);
    assert.ok(T.title.length <= 55, `title ${g}: ${T.title.length} (с « | Книжкой» не больше 65)`);
    assert.ok(T.description.length >= 140 && T.description.length <= 160, `description ${g}: ${T.description.length}`);
    assert.equal(T.razbor.length, 8);
    assert.equal(T.voprosy.length, 8);
    const vse = JSON.stringify(T);
    assert.ok(!vse.includes('\u2014') && !/заняти/i.test(vse), `длинное тире или лишнее слово, ${g} класс`);
    raznye.add(T.title).add(T.h1).add(T.description).add(T.vstup);
  }
  assert.equal(raznye.size, 8, 'тексты классов не должны совпадать');
});

test('размеры всех созданных файлов сайта строго меньше 300 КБ', () => {
  for (const f of ['zad56.js', 'zad56-slova.js', 'zad56-pom.js', 'zad56-syuzhety-5.js', 'zad56-syuzhety-6.js', 'zad56-teksty.js', 'zad56-list.js']) {
    assert.ok(fs.statSync(path.join(rootDir, 'site/js/engine', f)).size < 300 * 1024, f);
  }
});

test('наборы листов: по 14 комплектов на класс, без повторов и мусора', () => {
  assert.deepEqual(Object.keys(NABORY), ['zad565', 'zad566']);
  const vse = [...NABORY.zad565.LISTY, ...NABORY.zad566.LISTY];
  for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(vse.map((l) => l[k])).size, 28, `повтор поля ${k}`);
  for (const [key, g] of [['zad565', 5], ['zad566', 6]]) {
    const N = NABORY[key];
    assert.equal(N.id, `zadachi-${g}-klass`);
    assert.equal(N.LISTY.length, 14);
    for (const el of N.LISTY) {
      assert.ok(el.id.startsWith(`${N.id}-k${g}-`), el.id);
      const stranicy = el.listy();
      assert.ok(stranicy.length >= 2, `у ${el.id} меньше двух страниц`);
      for (const s of stranicy) assert.ok(!/NaN|undefined|\[object|\u2014/.test(s), el.id);
    }
  }
});

test('на листах: строки в пределах листа, шрифт от 4,6 мм, обращение на «ты»', () => {
  for (const g of KLASSY) {
    for (const [tema] of TEMY[g]) {
      for (const s of poluchitSyuzhety(g, tema)) {
        for (let seed = 1; seed <= 10; seed++) {
          const z = generirovat(g, tema, 1 + (seed % 3), seed, { syuzhetId: s.id });
          for (const otvety of [false, true]) {
            for (const e of listyZad('Лист', 'Реши.', [z, z, z, z], otvety).flat()) {
              if (!e.t) continue;
              const w = shirina(e.t, e.size, e.zhirno);
              assert.ok((e.sleva ? e.x + w : e.x + w / 2) <= 198 && e.y <= 282, `${s.id}: ${e.t}`);
              assert.ok(e.size >= 4.6, `${s.id}: мелкий шрифт`);
              assert.ok(!/[а-яё](йте|ите)(?![а-яё])/.test(e.t), `${s.id}: «вы» на листе: ${e.t}`);
            }
          }
        }
      }
    }
  }
});
